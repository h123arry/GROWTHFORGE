import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

const schema = z.object({
  proofUrl: z.url().max(2048).refine((value) => {
    try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; }
    catch { return false; }
  }, "Use a public HTTPS evidence link."),
  participantNote: z.string().max(500).optional(),
});

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await ctx.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Submit a valid public link to your disclosed promotion post." }, { status: 400 });
  const changed = await db.campaignActivity.updateMany({
    where: { id, participantId: userId, status: "CLAIMED" },
    data: { proofUrl: parsed.data.proofUrl, participantNote: parsed.data.participantNote, status: "NEEDS_REVIEW" },
  });
  if (changed.count !== 1) return NextResponse.json({ error: "Participation task not found or already submitted." }, { status: 404 });
  const activity = await db.campaignActivity.findUnique({ where: { id } });
  return NextResponse.json({ activity, message: "Submitted for campaign-owner review. This does not count as a follower, like or view." });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await ctx.params;
  const removed = await db.campaignActivity.deleteMany({ where: { id, participantId: userId, status: "CLAIMED" } });
  if (removed.count !== 1) return NextResponse.json({ error: "Only an unsubmitted participation task can be withdrawn." }, { status: 409 });
  return NextResponse.json({ ok: true, message: "You have left this campaign. No promotion was recorded." });
}
