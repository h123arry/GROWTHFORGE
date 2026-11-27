import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
const schema=z.object({email:z.email().max(254),password:z.string().min(10).max(128),displayName:z.string().trim().min(2).max(50)});
export async function POST(req:Request){try{const p=schema.safeParse(await req.json());if(!p.success)return NextResponse.json({error:"Enter a valid email, name, and password of at least 10 characters."},{status:400});const email=p.data.email.toLowerCase();if(await db.user.findUnique({where:{email}}))return NextResponse.json({error:"An account with this email already exists."},{status:409});const user=await db.user.create({data:{email,displayName:p.data.displayName,passwordHash:await bcrypt.hash(p.data.password,12)}});await createSession(user.id);return NextResponse.json({user:{id:user.id,email:user.email,displayName:user.displayName}},{status:201});}catch{return NextResponse.json({error:"Registration is temporarily unavailable."},{status:500});}}
