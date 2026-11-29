import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions } from "@/lib/session";
import { COOKIE, DEMO_KEY, ensureDemoWorkspace } from "@/lib/workspaces";

export async function GET(req: NextRequest) {
  await ensureDemoWorkspace();
  const res = NextResponse.redirect(new URL("/dashboard", req.url));
  res.cookies.set(COOKIE, DEMO_KEY, cookieOptions);
  return res;
}
