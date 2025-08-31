import { reactStartHandler } from "@/lib/server-auth-utils";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  return await reactStartHandler(request);
}

export async function POST(request: NextRequest) {
  return await reactStartHandler(request);
}

// Use Node.js runtime instead of Edge for Better Auth
export const runtime = "nodejs";