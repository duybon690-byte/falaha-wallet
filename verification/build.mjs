/**
 * Offline static-export harness for the Falaha Wallet Next.js project.
 *
 * Compiles the project's real src/ files with esbuild, server-renders each App Router page with
 * React 19 (renderToString), emits head tags from each page's `metadata` export, builds Tailwind v4
 * CSS from src/app/globals.css, and writes a static site to ./out — mirroring `next build` with
 * `output: "export"`. Packages that can't be installed offline (framer-motion, lucide-react,
 * next/font) are replaced by small shims in ./shims.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const NM = "/opt/npm-tools/node_modules";
const require = createRequire(NM + "/");
const esbuild = require("esbuild");
const { compile } = await import(NM + "/tailwindcss/dist/lib.mjs");

const PROJECT = path.resolve(process.argv[2] ?? path.join(path.dirname(new URL(import.meta.url).pathname), ".."));
const HARNESS = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HARNESS, "out");
const TMP = path.join(HARNESS, ".build");
fs.rmSync(OUT, { recursive: true, force: true });
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });

const t0 = Date.now();
const alias = {
  "framer-motion": path.join(HARNESS, "shims/framer-motion.tsx"),
  "lucide-react": path.join(HARNESS, "shims/lucide-react.tsx"),
  "next/font/local": path.join(HARNESS, "shims/next-font-local.ts"),
};
const common = {
  bundle: true,
  jsx: "automatic",
  alias,
  nodePaths: [NM],
  tsconfig: path.join(PROJECT, "tsconfig.json"),
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
  absWorkingDir: PROJECT,
};

/* ---------------------------------------------------------------- pages */
const pages = [
  { route: "/", file: "src/app/page.tsx", out: "index.html" },
  { route: "/privacy/", file: "src/app/privacy/page.tsx", out: "privacy/index.html" },
  { route: "/terms/", file: "src/app/terms/page.tsx", out: "terms/index.html" },
  { route: "/404", file: "src/app/not-found.tsx", out: "404.html", notFound: true },
];

/* ---------------------------------------------------------- server build */
const serverEntry = path.join(TMP, "server-entry.tsx");
fs.writeFileSync(
  serverEntry,
  `import { renderToString } from "react-dom/server";
import RootLayout, * as layoutMod from ${JSON.stringify(path.join(PROJECT, "src/app/layout.tsx"))};
${pages.map((p, i) => `import * as P${i} from ${JSON.stringify(path.join(PROJECT, p.file))};`).join("\n")}
import robots from ${JSON.stringify(path.join(PROJECT, "src/app/robots.ts"))};
import sitemap from ${JSON.stringify(path.join(PROJECT, "src/app/sitemap.ts"))};
const mods = [${pages.map((_, i) => `P${i}`).join(", ")}];
export function render(i) {
  const Page = mods[i].default;
  return renderToString(<RootLayout><Page /></RootLayout>);
}
export const pageMeta = (i) => mods[i].metadata;
export const rootMeta = layoutMod.metadata;
export const viewport = layoutMod.viewport;
export { robots, sitemap };
`,
);
await esbuild.build({
  ...common,
  entryPoints: [serverEntry],
  outfile: path.join(TMP, "server.cjs"),
  platform: "node",
  format: "cjs",
  loader: { ".css": "empty" },
});
const server = createRequire(import.meta.url)(path.join(TMP, "server.cjs"));

/* ---------------------------------------------------------- client build */
const clientEntries = pages.map((p, i) => {
  const f = path.join(TMP, `client-${i}.tsx`);
  fs.writeFileSync(
    f,
    `import { hydrateRoot } from "react-dom/client";
import RootLayout from ${JSON.stringify(path.join(PROJECT, "src/app/layout.tsx"))};
import Page from ${JSON.stringify(path.join(PROJECT, p.file))};
hydrateRoot(document, <RootLayout><Page /></RootLayout>, {
  onRecoverableError: (e) => console.error("[hydration]", e),
});
`,
  );
  return { in: f, out: `page-${i}` };
});
const clientResult = await esbuild.build({
  ...common,
  entryPoints: clientEntries,
  outdir: path.join(OUT, "_static/js"),
  entryNames: "[name]-[hash]",
  chunkNames: "chunk-[hash]",
  splitting: true,
  format: "esm",
  platform: "browser",
  target: ["chrome110", "safari16", "firefox115"],
  minify: true,
  loader: { ".css": "empty" },
  metafile: true,
});
const entryFiles = {};
for (const [file, info] of Object.entries(clientResult.metafile.outputs)) {
  if (info.entryPoint) {
    const m = info.entryPoint.match(/client-(\d+)\.tsx$/);
    if (m) entryFiles[m[1]] = "/" + path.relative(OUT, path.join(PROJECT, file)).split(path.sep).join("/");
  }
}

/* ------------------------------------------------------------- tailwind */
const twBase = path.join(NM, "tailwindcss");
const globals = fs.readFileSync(path.join(PROJECT, "src/app/globals.css"), "utf8");
const compiler = await compile(globals, {
  base: path.join(PROJECT, "src/app"),
  loadStylesheet: async (id, base) => {
    const p = id === "tailwindcss" ? path.join(twBase, "index.css") : path.join(twBase, id.replace(/^tailwindcss\//, ""));
    return { path: p, base: path.dirname(p), content: fs.readFileSync(p, "utf8") };
  },
});
const candidates = new Set();
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(e.name)) {
      for (const tok of fs.readFileSync(p, "utf8").split(/[\s"'`]+/)) {
        const t = tok.replace(/^[{(,;]+|[,;)}]+$/g, "");
        if (t && t.length < 400) candidates.add(t);
      }
    }
  }
};
walk(path.join(PROJECT, "src"));
const fontCss = `
@font-face{font-family:"Inter Display";font-weight:300;font-display:swap;src:url(/fonts/InterDisplay-Light.woff) format("woff")}
@font-face{font-family:"Inter Display";font-weight:400;font-display:swap;src:url(/fonts/InterDisplay-Regular.woff) format("woff")}
@font-face{font-family:"Inter";font-weight:400;font-display:swap;src:url(/fonts/Inter-Regular.woff) format("woff")}
@font-face{font-family:"Inter";font-weight:500;font-display:swap;src:url(/fonts/Inter-Medium.woff) format("woff")}
@font-face{font-family:"Cardo";font-weight:400;font-display:swap;src:url(/fonts/Cardo-Regular.woff) format("woff")}
@font-face{font-family:"Cardo";font-style:italic;font-weight:400;font-display:swap;src:url(/fonts/Cardo-Italic.woff) format("woff")}
.nf-font-inter-display{--font-inter-display:"Inter Display"}
.nf-font-inter{--font-inter:"Inter"}
.nf-font-cardo{--font-cardo:"Cardo"}
`;
const rawCss = fontCss + compiler.build([...candidates]);
const css = (
  await esbuild.transform(rawCss, { loader: "css", minify: true, target: ["chrome110", "safari16", "firefox115"] })
).code;
const cssName = `/_static/css/site-${Buffer.from(css).length.toString(36)}.css`;
fs.mkdirSync(path.join(OUT, "_static/css"), { recursive: true });
fs.writeFileSync(path.join(OUT, cssName), css);

/* --------------------------------------------------------------- public */
fs.cpSync(path.join(PROJECT, "public"), OUT, { recursive: true });
fs.copyFileSync(path.join(PROJECT, "src/app/icon.svg"), path.join(OUT, "icon.svg"));
fs.copyFileSync(path.join(PROJECT, "src/app/apple-icon.png"), path.join(OUT, "apple-icon.png"));

/* ----------------------------------------------------------------- head */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function head(meta, route) {
  const root = server.rootMeta;
  const base = String(root.metadataBase).replace(/\/$/, "");
  const abs = (u) => (u.startsWith("http") ? u : base + u);
  const titleDefault = root.title.default;
  const title = meta?.title ? root.title.template.replace("%s", meta.title) : titleDefault;
  const description = meta?.description ?? root.description;
  const canonical = meta?.alternates?.canonical ?? (route === "/" ? root.alternates.canonical : null);
  const og = { ...root.openGraph, ...(meta?.openGraph ?? {}) };
  const tw = root.twitter;
  const vp = server.viewport;
  const tags = [
    `<meta charset="utf-8">`,
    `<meta name="viewport" content="width=${vp.width}, initial-scale=${vp.initialScale}">`,
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    `<meta name="application-name" content="${esc(root.applicationName)}">`,
    `<meta name="author" content="${esc(root.authors[0].name)}">`,
    `<meta name="keywords" content="${esc(root.keywords.join(","))}">`,
    `<meta name="creator" content="${esc(root.creator)}">`,
    `<meta name="publisher" content="${esc(root.publisher)}">`,
    `<meta name="robots" content="${route === "/404" ? "noindex" : "index, follow"}">`,
    `<meta name="format-detection" content="telephone=no, address=no, email=no">`,
    `<meta name="theme-color" content="${vp.themeColor}">`,
    `<meta name="color-scheme" content="${vp.colorScheme}">`,
    canonical ? `<link rel="canonical" href="${abs(canonical)}">` : "",
    `<meta property="og:title" content="${esc(meta?.title ? title : og.title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(abs(route === "/404" ? "/" : route))}">`,
    `<meta property="og:site_name" content="${esc(og.siteName)}">`,
    `<meta property="og:locale" content="${og.locale}">`,
    ...og.images.flatMap((im) => [
      `<meta property="og:image" content="${abs(im.url)}">`,
      `<meta property="og:image:width" content="${im.width}">`,
      `<meta property="og:image:height" content="${im.height}">`,
      `<meta property="og:image:alt" content="${esc(im.alt)}">`,
    ]),
    `<meta property="og:type" content="${og.type}">`,
    `<meta name="twitter:card" content="${tw.card}">`,
    `<meta name="twitter:title" content="${esc(meta?.title ? title : tw.title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${abs(tw.images[0])}">`,
    `<link rel="icon" href="/icon.svg" type="image/svg+xml" sizes="any">`,
    `<link rel="icon" href="/icons/favicon-32.png" type="image/png" sizes="32x32">`,
    `<link rel="apple-touch-icon" href="/apple-icon.png" sizes="180x180">`,
    `<link rel="preload" href="/fonts/InterDisplay-Light.woff" as="font" type="font/woff" crossorigin>`,
    `<link rel="preload" href="/fonts/Inter-Regular.woff" as="font" type="font/woff" crossorigin>`,
    route === "/" ? `<link rel="preload" href="/images/hardware-hero.webp" as="image" type="image/webp" fetchpriority="high">` : "",
    `<link rel="stylesheet" href="${cssName}">`,
  ];
  return tags.filter(Boolean).join("");
}

/* ---------------------------------------------------------------- write */
pages.forEach((p, i) => {
  let html = server.render(i);
  const tags = head(server.pageMeta(i), p.route) + `<script type="module" src="${entryFiles[i]}"></script>`;
  if (html.includes("<head>")) html = html.replace("<head>", "<head>" + tags);
  else if (html.includes("<head ")) html = html.replace(/<head [^>]*>/, (m) => m + tags);
  else html = html.replace(/<html([^>]*)>/, `<html$1><head>${tags}</head>`);
  const dest = path.join(OUT, p.out);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, "<!DOCTYPE html>" + html);
});

// robots.txt and sitemap.xml from the App Router metadata routes.
const r = server.robots();
const robotsTxt =
  r.rules.map((rule) => `User-Agent: ${rule.userAgent}\nAllow: ${rule.allow}\n`).join("\n") +
  `\nHost: ${r.host}\nSitemap: ${r.sitemap}\n`;
fs.writeFileSync(path.join(OUT, "robots.txt"), robotsTxt);
const sm = server.sitemap();
fs.writeFileSync(
  path.join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sm
      .map(
        (u) =>
          `<url>\n<loc>${u.url}</loc>\n<lastmod>${u.lastModified.toISOString()}</lastmod>\n<changefreq>${u.changeFrequency}</changefreq>\n<priority>${u.priority}</priority>\n</url>`,
      )
      .join("\n") +
    `\n</urlset>\n`,
);

console.log(`Built ${pages.length} pages in ${Date.now() - t0}ms → ${OUT}`);
console.log(`CSS ${Math.round(css.length / 1024)}KB, candidates ${candidates.size}`);
for (const [f, info] of Object.entries(clientResult.metafile.outputs)) console.log("  js", path.basename(f), Math.round(info.bytes / 1024) + "KB");
