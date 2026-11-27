import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await ctx.params;
  try {
    const activity = await db.$transaction(async (tx) => {
      const profile = await tx.participantProfile.findUnique({ where: { userId } });
      if (!profile || !profile.isAvailable) throw new Error("PROFILE_UNAVAILABLE");
      const campaign = await tx.campaign.findFirst({
        where: { id, status: { in: ["QUEUED", "ACTIVE"] }, goal: "CREATOR_AWARENESS", ownerId: { not: userId } },
      });
      if (!campaign) throw new Error("CAMPAIGN_UNAVAILABLE");
      const count = await tx.campaignActivity.count({
        where: { campaignId: id, action: "DISCLOSED_CONTENT_SHARING", status: { not: "REJECTED" } },
      });
      if (count >= campaign.targetActions) throw new Error("CAPACITY_REACHED");
      return tx.campaignActivity.create({
        data: { campaignId: id, participantId: userId, action: "DISCLOSED_CONTENT_SHARING", status: "CLAIMED" },
      });
    }, { isolationLevel: "Serializable" });
    return NextResponse.json({ activity }, { status: 201 });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "";
    if (reason === "PROFILE_UNAVAILABLE") return NextResponse.json({ error: "Your participant profile is paused. Enable participation before joining." }, { status: 400 });
    if (reason === "CAMPAIGN_UNAVAILABLE") return NextResponse.json({ error: "This campaign is no longer accepting participants." }, { status: 409 });
    if (reason === "CAPACITY_REACHED") return NextResponse.json({ error: "This campaign has reached its participant target." }, { status: 409 });
    return NextResponse.json({ error: "You may already have joined this campaign, or its capacity changed. Refresh and try again." }, { status: 409 });
  }
}
