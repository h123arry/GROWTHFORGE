import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const cookieName = "gf_session";
function secret() { const value=process.env.AUTH_SECRET; if(!value||value.length<32) throw new Error("AUTH_SECRET must be set to at least 32 characters."); return new TextEncoder().encode(value); }
export async function createSession(userId:string) { const token=await new SignJWT({sub:userId}).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("7d").sign(secret()); const jar=await cookies(); jar.set(cookieName,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:604800}); }
export async function getSessionUserId():Promise<string|null> { const token=(await cookies()).get(cookieName)?.value; if(!token)return null; try{const {payload}=await jwtVerify(token,secret());return typeof payload.sub==="string"?payload.sub:null;}catch{return null;} }
export async function clearSession(){(await cookies()).set(cookieName,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:0});}
