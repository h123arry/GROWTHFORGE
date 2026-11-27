import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
const schema=z.object({proofUrl:z.url().max(2048),participantNote:z.string().max(500).optional()});
export async function POST(req:Request,ctx:{params:Promise<{id:string}>}){const userId=await getSessionUserId();if(!userId)return NextResponse.json({error:"Sign in required."},{status:401});const {id}=await ctx.params;const p=schema.safeParse(await req.json());if(!p.success)return NextResponse.json({error:"Submit a valid public link to your disclosed promotion post."},{status:400});const activity=await db.campaignActivity.findFirst({where:{id,participantId:userId,status:"CLAIMED"},include:{campaign:true}});if(!activity)return NextResponse.json({error:"Participation task not found or already submitted."},{status:404});const updated=await db.campaignActivity.update({where:{id},data:{proofUrl:p.data.proofUrl,participantNote:p.data.participantNote,status:"NEEDS_REVIEW"}});return NextResponse.json({activity:updated,message:"Submitted for campaign-owner review. This does not count as a follower, like or view."});}
