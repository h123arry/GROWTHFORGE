import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
const schema=z.object({email:z.email(),password:z.string().min(1).max(128)});
export async function POST(req:Request){try{const p=schema.safeParse(await req.json());if(!p.success)return NextResponse.json({error:"Enter your email and password."},{status:400});const user=await db.user.findUnique({where:{email:p.data.email.toLowerCase()}});if(!user||!(await bcrypt.compare(p.data.password,user.passwordHash)))return NextResponse.json({error:"Email or password is incorrect."},{status:401});await createSession(user.id);return NextResponse.json({user:{id:user.id,email:user.email,displayName:user.displayName}});}catch{return NextResponse.json({error:"Login is temporarily unavailable."},{status:500});}}
