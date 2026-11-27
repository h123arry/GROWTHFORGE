import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

const schema = z.object({ activityId: z.string().min(1), decision: z.enum(["approve", "reject"]) });

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await ctx.params;
  const campaign = await db.campaign.findFirst({ where: { id, ownerId: userId } });
  if (!campaign) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  const [submissions, grouped] = await Promise.all([
    db.campaignActivity.findMany({
      where: { campaignId: id, status: "NEEDS_REVIEW" },
      include: { participant: { select: { displayName: true } } },
      orderBy: { createdAt: "asc" },
      take: 100,
    }),
    db.campaignActivity.groupBy({ by: ["status"], where: { campaignId: id }, _count: { _all: true } }),
  ]);
  const counts = Object.fromEntries(grouped.map((entry) => [entry.status, entry._count._all]));
  return NextResponse.json({
    submissions,
    stats: {
      claimed: counts.CLAIMED || 0,
      awaitingReview: counts.NEEDS_REVIEW || 0,
      approved: counts.COMPLETED || 0,
      rejected: counts.REJECTED || 0,
    },
  });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await ctx.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid review decision." }, { status: 400 });
  const campaign = await db.campaign.findFirst({ where: { id, ownerId: userId } });
  if (!campaign) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  const changed = await db.$transaction(async (tx) => {
    const result = await tx.campaignActivity.updateMany({
      where: { id: parsed.data.activityId, campaignId: id, status: "NEEDS_REVIEW" },
      data: {
        status: parsed.data.decision === "approve" ? "COMPLETED" : "REJECTED",
        completedAt: parsed.data.decision === "approve" ? new Date() : null,
      },
    });
    if (result.count !== 1) return false;
    if (parsed.data.decision === "approve") {
      await tx.campaign.update({ where: { id }, data: { completedCount: { increment: 1 } } });
    }
    return true;
  });
  if (!changed) return NextResponse.json({ error: "Submission was already reviewed." }, { status: 409 });
  return NextResponse.json({ ok: true });
}
