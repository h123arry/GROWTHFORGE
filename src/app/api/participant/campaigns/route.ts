import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";
export async function GET(){
 const id=await getSessionUserId();
 if(!id)return NextResponse.json({error:"Sign in required."},{status:401});
 const profile=await db.participantProfile.findUnique({where:{userId:id}});
 if(!profile||!profile.isAvailable)return NextResponse.json({campaigns:[],needsProfile:true});
 const candidates=await db.campaign.findMany({
  where:{ownerId:{not:id},status:{in:["QUEUED","ACTIVE"]},goal:"CREATOR_AWARENESS",activities:{none:{participantId:id,action:"DISCLOSED_CONTENT_SHARING"}}},
  include:{owner:{select:{displayName:true}},_count:{select:{activities:{where:{status:{not:"REJECTED"}}}}}},
  orderBy:{createdAt:"desc"},take:100
 });
 const interests=profile.interests.map(x=>x.toLowerCase());
 const campaigns=candidates.filter(c=>{
  const countryMatch=!c.targetCountry||c.targetCountry.toLowerCase()==="global"||c.targetCountry.toLowerCase()===profile.country.toLowerCase();
  const tags=c.audienceTags.map(x=>x.toLowerCase());
  const interestMatch=tags.length===0||tags.some(tag=>interests.some(interest=>tag.includes(interest)||interest.includes(tag)));
  return countryMatch&&interestMatch&&c._count.activities<c.targetActions;
 });
 return NextResponse.json({campaigns,needsProfile:false});
}
