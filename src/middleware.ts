import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const TRAFFIC_ANALYZE_URL =
  "https://traffic-api-production-800cb5d3.up.railway.app/v1/traffic/analyze";

type AnalyzeResponse = {
  decision?: string;
  routing?: {
    action?: string;
    url?: string;
    status_code?: number;
  };
};

function requestIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "";
  }
  return req.headers.get("x-real-ip") ?? "";
}

export async function middleware(req: NextRequest) {
  const apiKey = process.env.TG_API_KEY;
  if (!apiKey) {
    return NextResponse.next();
  }

  let data: AnalyzeResponse;
  try {
    const res = await fetch(TRAFFIC_ANALYZE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        method: req.method,
        host: req.nextUrl.host,
        path: req.nextUrl.pathname,
        query: Object.fromEntries(req.nextUrl.searchParams),
        ip: requestIp(req),
        headers: {
          "user-agent": req.headers.get("user-agent") ?? "",
          "accept-language": req.headers.get("accept-language") ?? "",
          referer: req.headers.get("referer") ?? "",
        },
      }),
    });

    if (!res.ok) {
      return NextResponse.next();
    }

    data = (await res.json()) as AnalyzeResponse;
  } catch {
    return NextResponse.next();
  }

  if (data.decision === "BLOCK" || data.routing?.action === "DENY") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const action = data.routing?.action;
  if (data.routing?.url && action && String(action).startsWith("REDIRECT_")) {
    const status = (data.routing.status_code ?? 302) as
      | 301
      | 302
      | 303
      | 307
      | 308;
    return NextResponse.redirect(data.routing.url, status);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};