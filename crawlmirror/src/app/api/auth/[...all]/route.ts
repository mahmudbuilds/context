import { NextResponse } from "next/server";
import { authHandler } from "@/lib/auth-server";

export async function GET(request: Request) {
  if (!authHandler) {
    return NextResponse.json(
      {
        error: "Convex Better Auth is not connected yet.",
        hint: "Run `npx convex dev` and set NEXT_PUBLIC_CONVEX_URL and NEXT_PUBLIC_CONVEX_SITE_URL in .env.local.",
      },
      { status: 503 }
    );
  }
  return authHandler.GET(request);
}

export async function POST(request: Request) {
  if (!authHandler) {
    return NextResponse.json(
      {
        error: "Convex Better Auth is not connected yet.",
        hint: "Run `npx convex dev` and set NEXT_PUBLIC_CONVEX_URL and NEXT_PUBLIC_CONVEX_SITE_URL in .env.local.",
      },
      { status: 503 }
    );
  }
  return authHandler.POST(request);
}
