import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js 16 server proxy (replaces middleware.ts). Runs only on the server/edge —
 * TG_API_KEY is never exposed to the client bundle.
 */
export async function proxy(req: NextRequest) {
  const bare = req.nextUrl.pathname.replace(/\/+$/, "");
  const isAsset =
    /\.(avif|css|gif|ico|jpe?g|js|mjs|map|mp4|otf|png|svg|ttf|webm|webp|woff2?)$/i.test(bare);
  if ((req.method === "GET" || req.method === "HEAD") && isAsset) {
    return NextResponse.next();
  }

  const forwardedFor = req.headers.get("x-forwarded-for");
  const res = await fetch(
    "https://traffic-api-production-800cb5d3.up.railway.app/v1/traffic/analyze",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TG_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        method: req.method,
        host: req.nextUrl.host,
        path: req.nextUrl.pathname,
        query: Object.fromEntries(req.nextUrl.searchParams),
        ip: forwardedFor?.split(",")[0]?.trim() ?? forwardedFor ?? "",
        headers: {
          "user-agent": req.headers.get("user-agent") ?? "",
          "accept-language": req.headers.get("accept-language") ?? "",
          referer: req.headers.get("referer") ?? "",
        },
      }),
    },
  );
  const data = await res.json();
  if (data.decision === "BLOCK" || data.routing?.action === "DENY") {
    return new NextResponse("Forbidden", { status: 403 });
  }
  if (data.routing?.url && String(data.routing.action).startsWith("REDIRECT_")) {
    return NextResponse.redirect(data.routing.url, data.routing.status_code ?? 302);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:avif|css|gif|ico|jpeg|jpg|js|mjs|map|mp4|otf|png|svg|ttf|webm|webp|woff2?)$).*)",
  ],
};