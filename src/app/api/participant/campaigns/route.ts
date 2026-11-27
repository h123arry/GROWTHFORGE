import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
export async function GET(){const id=await getSessionUserId();if(!id)return NextResponse.json({error:"Sign in required."},{status:401});const profile=await db.participantProfile.findUnique({where:{userId:id}});if(!profile||!profile.isAvailable)return NextResponse.json({campaigns:[],needsProfile:true});const campaigns=await db.campaign.findMany({where:{ownerId:{not:id},status:{in:["QUEUED","ACTIVE"]},goal:"CREATOR_AWARENESS",activities:{none:{participantId:id,action:"DISCLOSED_CONTENT_SHARING"}}},include:{owner:{select:{displayName:true}},_count:{select:{activities:true}}},orderBy:{createdAt:"desc"},take:50});return NextResponse.json({campaigns,needsProfile:false});}
