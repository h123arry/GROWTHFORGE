import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
const schema=z.object({title:z.string().trim().min(3).max(80),platform:z.enum(["TikTok","Instagram","YouTube","X","Website","Other"]),targetUrl:z.url().max(2048),goal:z.enum(["PROFILE_VISITS","CONTENT_VIEWS","WEBSITE_CLICKS","CREATOR_AWARENESS"]),targetActions:z.number().int().min(1).max(100000),notes:z.string().max(500).optional(),targetCountry:z.string().trim().max(80).optional(),audienceTags:z.array(z.string().trim().min(1).max(40)).max(12).optional()});
export async function GET(){const userId=await getSessionUserId();if(!userId)return NextResponse.json({error:"Sign in to view campaigns."},{status:401});const campaigns=await db.campaign.findMany({where:{ownerId:userId},orderBy:{createdAt:"desc"},take:100});return NextResponse.json({campaigns});}
export async function POST(req:Request){const userId=await getSessionUserId();if(!userId)return NextResponse.json({error:"Sign in to create a campaign."},{status:401});const p=schema.safeParse(await req.json());if(!p.success)return NextResponse.json({error:"Check the campaign details and try again."},{status:400});const campaign=await db.campaign.create({data:{...p.data,status:"DRAFT",ownerId:userId}});return NextResponse.json({campaign},{status:201});}
