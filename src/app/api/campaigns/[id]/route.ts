import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
const schema=z.object({action:z.enum(["launch","pause","resume","cancel"])});
export async function PATCH(req:Request,ctx:{params:Promise<{id:string}>}){const userId=await getSessionUserId();if(!userId)return NextResponse.json({error:"Sign in required."},{status:401});const {id}=await ctx.params;const p=schema.safeParse(await req.json());if(!p.success)return NextResponse.json({error:"Unsupported campaign action."},{status:400});const campaign=await db.campaign.findFirst({where:{id,ownerId:userId}});if(!campaign)return NextResponse.json({error:"Campaign not found."},{status:404});if(["COMPLETED","CANCELLED"].includes(campaign.status))return NextResponse.json({error:"This campaign is already closed."},{status:409});const status={launch:"QUEUED",pause:"PAUSED",resume:"QUEUED",cancel:"CANCELLED"}[p.data.action] as "QUEUED"|"PAUSED"|"CANCELLED";const updated=await db.campaign.update({where:{id},data:{status}});return NextResponse.json({campaign:updated});}
