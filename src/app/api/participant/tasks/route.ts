import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
export async function GET(){const id=await getSessionUserId();if(!id)return NextResponse.json({error:"Sign in required."},{status:401});const activities=await db.campaignActivity.findMany({where:{participantId:id},include:{campaign:{select:{title:true,platform:true,targetUrl:true,notes:true,owner:{select:{displayName:true}}}}},orderBy:{createdAt:"desc"},take:50});return NextResponse.json({activities});}
