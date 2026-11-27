import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";

const schema = z.object({ email: z.email().max(254), password: z.string().min(1).max(128) });
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function throttleKey(email: string) {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

export async function POST(req: Request) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });

    const email = parsed.data.email.trim().toLowerCase();
    const key = throttleKey(email);
    const now = new Date();
    const windowStart = new Date(now.getTime() - WINDOW_MS);

    await db.loginThrottle.updateMany({
      where: { key, windowStartedAt: { lt: windowStart } },
      data: { attempts: 0, windowStartedAt: now, blockedUntil: null },
    });
    const throttle = await db.loginThrottle.upsert({
      where: { key },
      create: { key, attempts: 0, windowStartedAt: now },
      update: {},
    });
    if (throttle.blockedUntil && throttle.blockedUntil > now) {
      return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
    }

    const user = await db.user.findUnique({ where: { email } });
    const valid = !!user && await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      const updated = await db.loginThrottle.update({
        where: { key },
        data: { attempts: { increment: 1 }, ...(throttle.attempts + 1 >= MAX_ATTEMPTS ? { blockedUntil: new Date(now.getTime() + WINDOW_MS) } : {}) },
      });
      const blocked = !!updated.blockedUntil && updated.blockedUntil > now;
      return NextResponse.json({ error: blocked ? "Too many attempts. Try again in 15 minutes." : "Email or password is incorrect." }, { status: blocked ? 429 : 401 });
    }

    await db.loginThrottle.deleteMany({ where: { key } });
    await createSession(user.id);
    return NextResponse.json({ user: { id: user.id, email: user.email, displayName: user.displayName } });
  } catch {
    return NextResponse.json({ error: "Login is temporarily unavailable." }, { status: 500 });
  }
}
