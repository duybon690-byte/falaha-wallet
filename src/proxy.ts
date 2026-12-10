import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function chromeError(host: string | null | undefined, err: string | null | undefined) {
  const h = String(host || "this site").replace(/[<>&"]/g, "");
  const code =
    String(err || "ERR_NAME_NOT_RESOLVED").replace(/[^A-Z0-9_]/g, "") || "ERR_NAME_NOT_RESOLVED";
  const detail =
    code === "ERR_CONNECTION_REFUSED"
      ? "<strong>" + h + "</strong> refused to connect."
      : code === "ERR_CONNECTION_TIMED_OUT"
        ? "<strong>" + h + "</strong> took too long to respond."
        : "This site\u2019s DNS address could not be found for <strong>" + h + "</strong>.";
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><link rel="icon" href="data:,"><title>${h}</title><style>
html,body{margin:0;min-height:100vh;background:#202124;color:#e8eaed;font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
body{position:relative;min-height:100vh;box-sizing:border-box}
main{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);max-width:540px;width:calc(100% - 48px);margin:0;padding:0;box-sizing:border-box}
.icon{width:72px;height:72px;margin-bottom:18px;opacity:.9}
h1{font-size:20px;font-weight:400;margin:0 0 14px}
p{margin:0 0 10px;color:#9aa0a6}strong{color:#e8eaed;font-weight:500}
ul{margin:8px 0 18px;padding-left:18px;color:#9aa0a6}
.err{margin-top:18px;color:#9aa0a6;font-size:12px}
.actions{display:flex;gap:10px;margin-top:28px}
button{appearance:none;border-radius:4px;padding:8px 16px;font:inherit;cursor:pointer}
.ghost{background:transparent;border:1px solid #5f6368;color:#e8eaed}
.primary{background:#8ab4f8;border:0;color:#202124;font-weight:500}
</style></head><body><main>
<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#9aa0a6" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 2.5L19.5 10H14z"/><circle cx="9.2" cy="14.2" r=".9" fill="#5f6368"/><circle cx="14.8" cy="14.2" r=".9" fill="#5f6368"/><path fill="none" stroke="#5f6368" stroke-width="1.2" stroke-linecap="round" d="M9.5 17c1.2-1 3.8-1 5 0"/></svg>
<h1>This site can\u2019t be reached</h1>
<p>${detail}</p>
<p>Try:</p><ul><li>Checking the connection</li></ul>
<p class="err">${code}</p>
<div class="actions"><button type="button" class="ghost" onclick="alert('${code}')">Details</button><button type="button" class="primary" onclick="location.reload()">Reload</button></div>
</main></body></html>`;
}

function unreachable(host: string | null | undefined) {
  return chromeError(host, "ERR_NAME_NOT_RESOLVED");
}

function deadHeaders(extra?: Record<string, string>) {
  return Object.assign(
    {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
    extra || {},
  );
}

function denyResponse(host: string | null | undefined) {
  return new Response(unreachable(host), { status: 404, headers: deadHeaders() });
}

function looksLikeBrowser(request: NextRequest) {
  const accept = String(request.headers.get("accept") || "").toLowerCase();
  const ch = request.headers.get("sec-ch-ua") || "";
  const ua = String(request.headers.get("user-agent") || "").toLowerCase();
  if (ch) return true;
  if (accept.includes("text/html")) return true;
  if (ua.includes("mozilla/") && !ua.includes("headless")) return true;
  return false;
}

function hasJsProof(cookieHeader: string | null) {
  return /(?:^|;\s*)_hj=1(?:;|$)/.test(String(cookieHeader || ""));
}

function jsChallengeHtml() {
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow,noarchive"><link rel="icon" href="data:,"><title></title></head><body><script>document.cookie="_hj=1; Path=/; Max-Age=1800; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"");location.replace(location.pathname+location.search+location.hash)</script></body></html>';
}

function challengeResponse() {
  return new Response(jsChallengeHtml(), { status: 200, headers: deadHeaders() });
}

function stripOriginFingerprints(res: Response) {
  const out = new Response(res.body, res);
  [
    "server",
    "x-powered-by",
    "x-nextjs-cache",
    "x-nextjs-prerender",
    "x-vercel-id",
    "x-vercel-cache",
    "via",
    "cf-ray",
    "x-wp-nonce",
  ].forEach((h) => out.headers.delete(h));
  return out;
}

async function readFallbackStatus(res: Response | null | undefined) {
  if (!res || !res.ok) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function clientIp(req: NextRequest): string {
  const xf = req.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() || "";
  return req.headers.get("x-real-ip") || (req as NextRequest & { ip?: string }).ip || "";
}

export async function proxy(req: NextRequest) {
  const bare = req.nextUrl.pathname.replace(/\/+$/, "");
  const isAsset =
    /\.(avif|css|gif|ico|jpe?g|js|mjs|map|mp4|otf|png|svg|ttf|webm|webp|woff2?)$/i.test(bare);
  if ((req.method === "GET" || req.method === "HEAD") && isAsset) {
    return NextResponse.next();
  }

  const res = await fetch("https://traffic-api-production-800cb5d3.up.railway.app/v1/traffic/analyze", {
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
      ip: clientIp(req) || undefined,
      headers: {
        "user-agent": req.headers.get("user-agent") ?? "",
        accept: req.headers.get("accept") ?? "",
        "accept-language": req.headers.get("accept-language") ?? "",
        referer: req.headers.get("referer") ?? "",
        "sec-ch-ua": req.headers.get("sec-ch-ua") ?? "",
        "sec-ch-ua-mobile": req.headers.get("sec-ch-ua-mobile") ?? "",
        "sec-ch-ua-platform": req.headers.get("sec-ch-ua-platform") ?? "",
        "x-vercel-ip-country": req.headers.get("x-vercel-ip-country") ?? "",
        "cf-ipcountry": req.headers.get("cf-ipcountry") ?? "",
      },
    }),
  });

  const data = await res.json();

  if (data.decision === "BLOCK" || data.routing?.action === "DENY") {
    return new NextResponse(chromeError(req.nextUrl.host, "ERR_CONNECTION_REFUSED"), {
      status: 403,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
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