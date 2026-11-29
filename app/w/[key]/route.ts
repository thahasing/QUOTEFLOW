// Magic dashboard link: /w/<key>?p=<slug> → sets the workspace cookie and opens the dashboard.
import { NextResponse, type NextRequest } from "next/server";
import { cookieOptions } from "@/lib/session";
import { COOKIE, getWorkspaceByKey } from "@/lib/workspaces";

export async function GET(req: NextRequest, ctx: { params: Promise<{ key: string }> }) {
  const { key } = await ctx.params;
  const ws = await getWorkspaceByKey(key);
  if (!ws) return NextResponse.redirect(new URL("/?error=workspace", req.url));
  const p = req.nextUrl.searchParams.get("p");
  const res = NextResponse.redirect(new URL(p ? `/dashboard?p=${encodeURIComponent(p)}` : "/dashboard", req.url));
  res.cookies.set(COOKIE, ws.key, cookieOptions);
  return res;
}
