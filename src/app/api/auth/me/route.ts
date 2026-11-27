import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { db } from "@/lib/db";
export async function GET(){const id=await getSessionUserId();if(!id)return NextResponse.json({error:"Not signed in."},{status:401});const user=await db.user.findUnique({where:{id},select:{id:true,email:true,displayName:true}});if(!user)return NextResponse.json({error:"Account not found."},{status:401});return NextResponse.json({user});}
