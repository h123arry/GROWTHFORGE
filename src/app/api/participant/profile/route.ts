import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
const schema=z.object({country:z.string().trim().min(2).max(80),interests:z.array(z.string().trim().min(1).max(40)).min(1).max(12),bio:z.string().max(240).optional(),consent:z.literal(true)});
export async function GET(){const id=await getSessionUserId();if(!id)return NextResponse.json({error:"Sign in required."},{status:401});const profile=await db.participantProfile.findUnique({where:{userId:id}});return NextResponse.json({profile});}
export async function POST(req:Request){const id=await getSessionUserId();if(!id)return NextResponse.json({error:"Sign in required."},{status:401});const p=schema.safeParse(await req.json());if(!p.success)return NextResponse.json({error:"Complete your country, interests and consent."},{status:400});const profile=await db.participantProfile.upsert({where:{userId:id},create:{userId:id,country:p.data.country,interests:p.data.interests,bio:p.data.bio,consentedAt:new Date()},update:{country:p.data.country,interests:p.data.interests,bio:p.data.bio,consentedAt:new Date(),isAvailable:true}});return NextResponse.json({profile});}

export async function DELETE(){const id=await getSessionUserId();if(!id)return NextResponse.json({error:"Sign in required."},{status:401});const profile=await db.participantProfile.updateMany({where:{userId:id},data:{isAvailable:false}});return NextResponse.json({ok:true,paused:profile.count>0});}
