import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"GROWTHFORGE | Real campaigns. Real growth.",description:"Plan and track genuine creator and audience-growth campaigns."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
