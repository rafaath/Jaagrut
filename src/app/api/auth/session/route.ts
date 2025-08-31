import { NextRequest, NextResponse } from "next/server";
import { createAuth } from "@/lib/auth";

const auth = createAuth();

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    
    return NextResponse.json({ session });
  } catch (error) {
    console.error("Session fetch error:", error);
    return NextResponse.json({ session: null });
  }
}

export const runtime = "nodejs";