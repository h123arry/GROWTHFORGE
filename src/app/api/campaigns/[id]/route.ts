import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

const schema = z.object({ action: z.enum(["launch", "pause", "resume", "cancel"]) });
const transitions = {
  launch: { from: ["DRAFT"] as const, to: "QUEUED" as const },
  pause: { from: ["QUEUED", "ACTIVE"] as const, to: "PAUSED" as const },
  resume: { from: ["PAUSED"] as const, to: "QUEUED" as const },
  cancel: { from: ["DRAFT", "QUEUED", "ACTIVE", "PAUSED"] as const, to: "CANCELLED" as const },
};

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await ctx.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Unsupported campaign action." }, { status: 400 });
  const campaign = await db.campaign.findFirst({ where: { id, ownerId: userId } });
  if (!campaign) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  const transition = transitions[parsed.data.action];
  if (!(transition.from as readonly string[]).includes(campaign.status)) {
    return NextResponse.json({ error: "Cannot " + parsed.data.action + " a campaign in " + campaign.status.toLowerCase() + " status." }, { status: 409 });
  }
  if ((parsed.data.action === "launch" || parsed.data.action === "resume") && campaign.goal !== "CREATOR_AWARENESS") {
    return NextResponse.json({ error: "Only Creator Awareness campaigns can enter the opt-in participant network in this release." }, { status: 400 });
  }
  const changed = await db.campaign.updateMany({
    where: { id, ownerId: userId, status: { in: [...transition.from] } },
    data: { status: transition.to },
  });
  if (changed.count !== 1) return NextResponse.json({ error: "Campaign status changed. Refresh and try again." }, { status: 409 });
  const updated = await db.campaign.findUnique({ where: { id } });
  return NextResponse.json({ campaign: updated });
}
