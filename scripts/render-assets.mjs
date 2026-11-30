/**
 * Falaha Wallet — concept product render pipeline.
 *
 * Builds each product view as a CSS 3D scene (extruded rounded solids with SVG face artwork),
 * renders it in headless Chrome via Playwright, and writes optimised WebP/PNG files to public/.
 *
 * These are ORIGINAL CONCEPT RENDERS. They do not depict verified production hardware.
 *
 * Usage: node scripts/render-assets.mjs   (requires `playwright` and `sharp`)
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const tryRequire = (name) => {
  try {
    return require(name);
  } catch {
    return require(path.join("/opt/npm-tools/node_modules", name));
  }
};
const { chromium } = tryRequire("playwright");
const sharp = tryRequire("sharp");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outImages = path.join(root, "public", "images");
const outApp = path.join(root, "src", "app");
const work = fs.mkdtempSync(path.join(os.tmpdir(), "falaha-render-"));
fs.mkdirSync(outImages, { recursive: true });
for (const f of ["InterDisplay-Light.woff", "InterDisplay-Regular.woff", "Inter-Medium.woff", "Cardo-Italic.woff"]) {
  fs.copyFileSync(path.join(root, "public", "fonts", f), path.join(work, f));
}

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */
const C = {
  obsidian: "#090B0F",
  graphite: "#171B22",
  surface: "#202630",
  gold: "#C9A96E",
  goldHi: "#F0DDB0",
  goldLo: "#8C6E3F",
  platinum: "#E6E8EC",
};

/* ------------------------------------------------------------------ */
/* Shared SVG pieces                                                   */
/* ------------------------------------------------------------------ */
const MONO_OUTER = "22,8 78,8 92,22 92,78 78,92 22,92 8,78 8,22";
const MONO_F = "34,24 70,24 64,32 42,32 42,45 62,45 56,53 42,53 42,76 34,76";

const monogram = ({ x, y, size, fill = C.gold, stroke = 2.6, engraved = false }) => {
  const s = size / 100;
  const body = (dx, dy, f, op = 1) => `
    <g transform="translate(${x + dx} ${y + dy}) scale(${s})" opacity="${op}">
      <polygon points="${MONO_OUTER}" fill="none" stroke="${f}" stroke-width="${stroke}" stroke-linejoin="miter"/>
      <polygon points="${MONO_F}" fill="${f}"/>
    </g>`;
  if (!engraved) return body(0, 0, fill);
  // Engraving: dark cut + light lower lip.
  return body(0, 1.2, "#ffffff", 0.09) + body(0, -0.6, "#000000", 0.55) + body(0, 0, fill, 0.9);
};

const defs = (id) => `
  <defs>
    <linearGradient id="${id}-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.goldHi}"/>
      <stop offset="0.45" stop-color="${C.gold}"/>
      <stop offset="1" stop-color="${C.goldLo}"/>
    </linearGradient>
    <radialGradient id="${id}-btn" cx="0.38" cy="0.34" r="0.75">
      <stop offset="0" stop-color="#FBEFD0"/>
      <stop offset="0.35" stop-color="#DDBF86"/>
      <stop offset="0.75" stop-color="#A9874F"/>
      <stop offset="1" stop-color="#6E5530"/>
    </radialGradient>
    <linearGradient id="${id}-glass" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#151920"/>
      <stop offset="0.5" stop-color="#0B0D11"/>
      <stop offset="1" stop-color="#06070A"/>
    </linearGradient>
    <linearGradient id="${id}-metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3A404A"/>
      <stop offset="0.5" stop-color="#262B33"/>
      <stop offset="1" stop-color="#1A1E25"/>
    </linearGradient>
    <radialGradient id="${id}-screenglow" cx="0.5" cy="0.45" r="0.55">
      <stop offset="0" stop-color="${C.gold}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${C.gold}" stop-opacity="0"/>
    </radialGradient>
    <filter id="${id}-brushed" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.0018 0.75" numOctaves="2" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 -0.12"/>
    </filter>
    <filter id="${id}-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/>
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0"/>
    </filter>
  </defs>`;

function guilloche(cx, cy, rMin, rMax, curves, petals, color, opacity) {
  let d = "";
  for (let k = 0; k < curves; k++) {
    const R = rMin + ((rMax - rMin) * k) / (curves - 1);
    const amp = 6 + 10 * Math.sin((k / curves) * Math.PI);
    const phase = (k * Math.PI) / petals / 3;
    let p = "";
    for (let i = 0; i <= 720; i++) {
      const t = (i / 720) * Math.PI * 2;
      const r = R + amp * Math.sin(petals * t + phase);
      p += `${i ? "L" : "M"}${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)}`;
    }
    d += p + "Z";
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="0.7" opacity="${opacity}"/>`;
}

function buttonRings(cx, cy, r) {
  let s = "";
  for (let i = 4; i < r; i += 2.2) {
    s += `<circle cx="${cx}" cy="${cy}" r="${i.toFixed(1)}" fill="none" stroke="${i % 4.4 < 2.2 ? "#ffffff" : "#3a2a10"}" stroke-opacity="${i % 4.4 < 2.2 ? 0.08 : 0.1}" stroke-width="1"/>`;
  }
  return s;
}

/* ------------------------------------------------------------------ */
/* Face artwork                                                        */
/* ------------------------------------------------------------------ */
const HW = { w: 620, h: 1000, r: 70, depth: 84 };
const CARD = { w: 856, h: 540, r: 42, depth: 12 };

const hwFront = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HW.w} ${HW.h}" width="${HW.w}" height="${HW.h}">
  ${defs("hf")}
  <rect width="${HW.w}" height="${HW.h}" rx="${HW.r}" fill="url(#hf-glass)"/>
  <rect x="5" y="5" width="${HW.w - 10}" height="${HW.h - 10}" rx="${HW.r - 5}" fill="none" stroke="url(#hf-gold)" stroke-width="3.5" opacity="0.85"/>
  <rect x="11" y="11" width="${HW.w - 22}" height="${HW.h - 22}" rx="${HW.r - 11}" fill="none" stroke="#000" stroke-width="2" opacity="0.6"/>
  <!-- display window -->
  <rect x="58" y="74" width="504" height="560" rx="30" fill="#040507"/>
  <rect x="58" y="74" width="504" height="560" rx="30" fill="url(#hf-screenglow)"/>
  <rect x="58.5" y="74.5" width="503" height="559" rx="30" fill="none" stroke="#2A303A" stroke-width="1.2"/>
  ${monogram({ x: 250, y: 250, size: 120, fill: C.gold, stroke: 2.2 })}
  <text x="310" y="434" text-anchor="middle" font-family="InterDisplay" font-weight="300" font-size="26" letter-spacing="13" fill="${C.platinum}" opacity="0.92">FALAH</text>
  <rect x="268" y="466" width="84" height="1.4" fill="${C.gold}" opacity="0.6"/>
  <!-- status dots (decorative) -->
  <circle cx="290" cy="584" r="3" fill="${C.gold}" opacity="0.9"/>
  <circle cx="310" cy="584" r="3" fill="#596170"/>
  <circle cx="330" cy="584" r="3" fill="#596170"/>
  <!-- confirmation button -->
  <circle cx="310" cy="808" r="86" fill="#050608"/>
  <circle cx="310" cy="808" r="80" fill="none" stroke="#2A303A" stroke-width="1.5"/>
  <circle cx="310" cy="808" r="70" fill="url(#hf-btn)"/>
  ${buttonRings(310, 808, 70)}
  <circle cx="310" cy="808" r="70" fill="none" stroke="#FFF3D6" stroke-opacity="0.5" stroke-width="1.2"/>
  <circle cx="310" cy="808" r="16" fill="none" stroke="#5A4222" stroke-opacity="0.45" stroke-width="1.4"/>
  <rect width="${HW.w}" height="${HW.h}" rx="${HW.r}" filter="url(#hf-grain)" opacity="0.6"/>
</svg>`;

const hwBack = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HW.w} ${HW.h}" width="${HW.w}" height="${HW.h}">
  ${defs("hb")}
  <rect width="${HW.w}" height="${HW.h}" rx="${HW.r}" fill="url(#hb-metal)"/>
  <rect width="${HW.w}" height="${HW.h}" rx="${HW.r}" filter="url(#hb-brushed)" opacity="0.55"/>
  <rect x="5" y="5" width="${HW.w - 10}" height="${HW.h - 10}" rx="${HW.r - 5}" fill="none" stroke="#5B6270" stroke-width="2" opacity="0.6"/>
  <!-- inlay line -->
  <rect x="0" y="690" width="${HW.w}" height="4" fill="url(#hb-gold)" opacity="0.9"/>
  ${monogram({ x: 235, y: 300, size: 150, fill: "#1A1E24", stroke: 2.4, engraved: true })}
  <text x="310" y="540" text-anchor="middle" font-family="InterDisplay" font-weight="400" font-size="20" letter-spacing="11" fill="#11141A" opacity="0.85">FALAHA WALLET</text>
  <text x="310" y="539" text-anchor="middle" font-family="InterDisplay" font-weight="400" font-size="20" letter-spacing="11" fill="#ffffff" opacity="0.07">FALAHA WALLET</text>
  <text x="310" y="880" text-anchor="middle" font-family="InterDisplay" font-weight="400" font-size="15" letter-spacing="7" fill="#0F1217" opacity="0.8">CONCEPT DESIGN</text>
</svg>`;

const cardFront = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD.w} ${CARD.h}" width="${CARD.w}" height="${CARD.h}">
  ${defs("cf")}
  <linearGradient id="cf-base" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#181B21"/><stop offset="0.55" stop-color="#0D0F13"/><stop offset="1" stop-color="#08090C"/>
  </linearGradient>
  <clipPath id="cf-clip"><rect width="${CARD.w}" height="${CARD.h}" rx="${CARD.r}"/></clipPath>
  <rect width="${CARD.w}" height="${CARD.h}" rx="${CARD.r}" fill="url(#cf-base)"/>
  <g clip-path="url(#cf-clip)">
    ${guilloche(700, 190, 60, 340, 34, 14, C.gold, 0.3)}
    <rect width="${CARD.w}" height="${CARD.h}" filter="url(#cf-brushed)" opacity="0.12"/>
    <rect x="0" y="352" width="${CARD.w}" height="3" fill="url(#cf-gold)"/>
  </g>
  ${monogram({ x: 62, y: 58, size: 74, fill: "url(#cf-gold)", stroke: 3 })}
  <text x="64" y="452" font-family="InterDisplay" font-weight="300" font-size="30" letter-spacing="15" fill="url(#cf-gold)">FALAHA</text>
  <text x="66" y="486" font-family="InterDisplay" font-weight="400" font-size="13" letter-spacing="6" fill="${C.platinum}" opacity="0.55">CARD WALLET</text>
  <rect x="1.5" y="1.5" width="${CARD.w - 3}" height="${CARD.h - 3}" rx="${CARD.r - 1}" fill="none" stroke="url(#cf-gold)" stroke-width="3" opacity="0.9"/>
  <rect width="${CARD.w}" height="${CARD.h}" rx="${CARD.r}" filter="url(#cf-grain)" opacity="0.7"/>
</svg>`;

const cardBack = () => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD.w} ${CARD.h}" width="${CARD.w}" height="${CARD.h}">
  ${defs("cb")}
  <clipPath id="cb-clip"><rect width="${CARD.w}" height="${CARD.h}" rx="${CARD.r}"/></clipPath>
  <rect width="${CARD.w}" height="${CARD.h}" rx="${CARD.r}" fill="url(#cb-metal)"/>
  <g clip-path="url(#cb-clip)">
    <rect width="${CARD.w}" height="${CARD.h}" filter="url(#cb-brushed)" opacity="0.6"/>
    <rect x="0" y="352" width="${CARD.w}" height="3" fill="url(#cb-gold)" opacity="0.85"/>
  </g>
  ${monogram({ x: 384, y: 150, size: 88, fill: "#1B1F26", stroke: 2.6, engraved: true })}
  <text x="428" y="292" text-anchor="middle" font-family="InterDisplay" font-weight="400" font-size="15" letter-spacing="8" fill="#12151A" opacity="0.85">FALAHA CARD WALLET</text>
  <text x="428" y="440" text-anchor="middle" font-family="InterDisplay" font-weight="400" font-size="12" letter-spacing="6" fill="#12151A" opacity="0.75">CONCEPT DESIGN</text>
  <rect x="1.5" y="1.5" width="${CARD.w - 3}" height="${CARD.h - 3}" rx="${CARD.r - 1}" fill="none" stroke="url(#cb-gold)" stroke-width="3" opacity="0.8"/>
</svg>`;

const faces = {
  hwFront: hwFront(),
  hwBack: hwBack(),
  cardFront: cardFront(),
  cardBack: cardBack(),
};
for (const [k, v] of Object.entries(faces)) fs.writeFileSync(path.join(work, `${k}.svg`), v);

/* ------------------------------------------------------------------ */
/* 3D solid builder                                                    */
/* ------------------------------------------------------------------ */
/**
 * An extruded rounded slab: N slices stacked along Z, front + back artwork faces.
 * edge: CSS gradient used for every slice (simulates lit metal edge).
 */
function solid({ dims, front, back, edge, chamfer, sheen = true, id = "s" }) {
  const { w, h, r, depth } = dims;
  const n = Math.max(6, Math.round(depth));
  let slices = "";
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n; // 0 = back face, 1 = front face
    const z = -depth / 2 + depth * u;
    // Rounded-edge lighting: dark at both lips, bright highlight band slightly above centre.
    const band = Math.exp(-Math.pow((u - 0.62) / 0.2, 2));
    const lip = Math.min(1, Math.min(u, 1 - u) * 9);
    const b = (0.45 + 0.85 * band) * (0.55 + 0.45 * lip);
    const isChamfer = chamfer && u > 0.955;
    const bg = isChamfer ? chamfer : edge;
    slices += `<div class="slice" style="transform: translateZ(${z.toFixed(2)}px); background:${bg}; filter: brightness(${(isChamfer ? 1.05 : b).toFixed(3)})"></div>`;
  }
  return `
  <div class="solid ${id}" style="width:${w}px;height:${h}px;">
    <style>
      .${id} .slice, .${id} .face { position:absolute; inset:0; border-radius:${r}px; }
      .${id} .face { backface-visibility:hidden; overflow:hidden; }
      .${id} .face img { width:100%; height:100%; display:block; }
      .${id} .front { transform: translateZ(${depth / 2 + 0.6}px); }
      .${id} .back { transform: rotateY(180deg) translateZ(${depth / 2 + 0.6}px); }
      .${id} .sheen { position:absolute; inset:0; border-radius:${r}px;
        background: linear-gradient(118deg, rgba(255,255,255,0) 26%, rgba(255,255,255,0.075) 41%, rgba(255,255,255,0.0) 52%, rgba(255,255,255,0.03) 70%, rgba(255,255,255,0) 82%); }
    </style>
    ${slices}
    <div class="face front"><img src="${front}.svg" alt="">${sheen ? '<div class="sheen"></div>' : ""}</div>
    <div class="face back"><img src="${back}.svg" alt="">${sheen ? '<div class="sheen"></div>' : ""}</div>
  </div>`;
}

const HW_EDGE =
  "linear-gradient(90deg, #5A616C 0%, #3A404A 10%, #2A2F37 40%, #2A2F37 60%, #3E444E 90%, #5F6672 100%)";
const HW_CHAMFER = "linear-gradient(90deg, #F0DDB0, #C9A96E 50%, #F0DDB0)";
const CARD_EDGE =
  "linear-gradient(90deg, #F3DFB2 0%, #C9A96E 18%, #9B7A45 50%, #C9A96E 82%, #F3DFB2 100%)";

const hwSolid = (id = "hw") =>
  solid({ dims: HW, front: "hwFront", back: "hwBack", edge: HW_EDGE, chamfer: HW_CHAMFER, id });
const cardSolid = (id = "cd") =>
  solid({ dims: CARD, front: "cardFront", back: "cardBack", edge: CARD_EDGE, id });

function page({ width, height, body, background = "transparent", extraCss = "" }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face { font-family: InterDisplay; font-weight:300; src: url(InterDisplay-Light.woff); }
    @font-face { font-family: InterDisplay; font-weight:400; src: url(InterDisplay-Regular.woff); }
    @font-face { font-family: Inter; font-weight:500; src: url(Inter-Medium.woff); }
    @font-face { font-family: Cardo; font-style:italic; src: url(Cardo-Italic.woff); }
    html,body { margin:0; width:${width}px; height:${height}px; background:${background}; overflow:hidden; }
    .stage { position:absolute; inset:0; perspective: 2600px; }
    .center { position:absolute; left:50%; top:50%; transform-style:preserve-3d; }
    .solid { position:absolute; transform-style:preserve-3d; }
    .shadow { position:absolute; border-radius:50%; filter: blur(28px); background: radial-gradient(closest-side, rgba(0,0,0,0.85), rgba(0,0,0,0)); }
    ${extraCss}
  </style></head><body>${body}</body></html>`;
}

/** Place a solid centred at (cx, cy) on the stage with a transform. */
const place = (el, dims, { cx, cy, t, scale = 1 }) => `
  <div class="center" style="left:${cx}px; top:${cy}px; transform: scale(${scale}) ${t};">
    <div style="position:absolute; left:${-dims.w / 2}px; top:${-dims.h / 2}px; transform-style:preserve-3d;">${el}</div>
  </div>`;

const studio = (w, h, glowX = 50, glowY = 42) => `
  radial-gradient(ellipse 55% 50% at ${glowX}% ${glowY}%, rgba(201,169,110,0.10), rgba(201,169,110,0) 70%),
  radial-gradient(ellipse 80% 70% at 50% 45%, #1B2029 0%, #10131A 45%, #090B0F 100%)`;

/* ------------------------------------------------------------------ */
/* Scenes                                                              */
/* ------------------------------------------------------------------ */
const scenes = [];

// HERO — hardware wallet, three-quarter view, transparent with contact shadow.
scenes.push({
  name: "hardware-hero",
  w: 1400,
  h: 1500,
  out: { width: 1400, format: "webp" },
  html: page({
    width: 1400,
    height: 1500,
    body: `<div class="stage" style="perspective:2400px">
      <div class="shadow" style="left:300px; top:1240px; width:860px; height:140px; opacity:.9"></div>
      <div class="shadow" style="left:470px; top:1270px; width:520px; height:70px; filter:blur(10px); opacity:.9"></div>
      ${place(hwSolid("hero"), HW, { cx: 720, cy: 720, t: "rotateX(9deg) rotateY(-30deg) rotateZ(-5deg)", scale: 1.12 })}
    </div>`,
  }),
});

// Hardware views (transparent)
const hwView = (name, t, scale = 1, shadow = true) =>
  scenes.push({
    name,
    w: 1200,
    h: 1400,
    out: { width: 1000, format: "webp" },
    html: page({
      width: 1200,
      height: 1400,
      body: `<div class="stage">
        ${shadow ? `<div class="shadow" style="left:260px; top:1180px; width:680px; height:110px"></div>` : ""}
        ${place(hwSolid(name.replace(/\W/g, "")), HW, { cx: 600, cy: 660, t, scale })}
      </div>`,
    }),
  });
hwView("hardware-front", "rotateX(4deg) rotateY(-8deg)", 1.08);
hwView("hardware-side", "rotateX(6deg) rotateY(-72deg) rotateZ(-2deg)", 1.08);
hwView("hardware-back", "rotateX(5deg) rotateY(158deg)", 1.08);

// Card views (transparent)
const cardView = (name, t, scale = 1, w = 1400, h = 1100) =>
  scenes.push({
    name,
    w,
    h,
    out: { width: 1100, format: "webp" },
    html: page({
      width: w,
      height: h,
      body: `<div class="stage">
        <div class="shadow" style="left:${w / 2 - 430}px; top:${h - 260}px; width:860px; height:120px"></div>
        ${place(cardSolid(name.replace(/\W/g, "")), CARD, { cx: w / 2, cy: h / 2 - 30, t, scale })}
      </div>`,
    }),
  });
cardView("card-front", "rotateX(8deg) rotateY(-12deg) rotateZ(-3deg)", 1.25);
cardView("card-side", "rotateX(58deg) rotateY(-8deg) rotateZ(-24deg)", 1.3);
cardView("card-back", "rotateX(8deg) rotateY(168deg) rotateZ(3deg)", 1.25);
cardView("card-hero", "rotateX(14deg) rotateY(-26deg) rotateZ(-8deg)", 1.3);

// Macro details (opaque studio, depth-of-field via masked blur copy)
const macro = (name, el, dims, t, scale, cx, cy, mask, bg) => {
  const scene = (id) => place(el(id), dims, { cx, cy, t, scale });
  return scenes.push({
    name,
    w: 1600,
    h: 1200,
    out: { width: 1400, format: "webp", opaque: true },
    html: page({
      width: 1600,
      height: 1200,
      background: bg,
      body: `<div class="stage" style="perspective:1800px">${scene(name + "a")}</div>
        <div class="stage" style="perspective:1800px; filter: blur(9px); -webkit-mask-image:${mask}; mask-image:${mask};">${scene(name + "b")}</div>
        <div style="position:absolute; inset:0; background: radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%);"></div>`,
    }),
  });
};
macro(
  "hardware-detail",
  (id) => solid({ dims: HW, front: "hwFront", back: "hwBack", edge: HW_EDGE, chamfer: HW_CHAMFER, id }),
  HW,
  "rotateX(48deg) rotateY(-24deg) rotateZ(-30deg)",
  3.1,
  820,
  -260,
  "linear-gradient(170deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 72%, rgba(0,0,0,1) 100%)",
  studio(1600, 1200, 56, 60),
);
macro(
  "card-detail",
  (id) => solid({ dims: CARD, front: "cardFront", back: "cardBack", edge: CARD_EDGE, id }),
  CARD,
  "rotateX(52deg) rotateY(-14deg) rotateZ(-22deg)",
  3.4,
  1500,
  820,
  "linear-gradient(160deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,1) 100%)",
  studio(1600, 1200, 40, 40),
);

// Lifestyle / studio still life — both products on a stone plinth.
scenes.push({
  name: "studio-pair",
  w: 2000,
  h: 1250,
  out: { width: 1800, format: "webp", opaque: true },
  html: page({
    width: 2000,
    height: 1250,
    background: "#090B0F",
    extraCss: `
      .wall { position:absolute; inset:0; background:
        radial-gradient(ellipse 38% 55% at 50% 38%, rgba(201,169,110,0.16), rgba(201,169,110,0) 70%),
        radial-gradient(ellipse 70% 80% at 50% 30%, #1E232C 0%, #12151B 50%, #090B0F 100%); }
      .floor { position:absolute; left:-10%; right:-10%; top:61%; bottom:0;
        background: linear-gradient(180deg, #1A1E25 0%, #0E1015 40%, #07080B 100%); }
      .floor::before { content:""; position:absolute; inset:0; background: radial-gradient(ellipse 40% 60% at 50% 0%, rgba(201,169,110,0.10), transparent 70%); }
      .grain { position:absolute; inset:0; opacity:.35; mix-blend-mode: overlay;
        background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/></filter><rect width='300' height='300' filter='url(%23n)' opacity='0.5'/></svg>"); }
      .horizon { position:absolute; left:0; right:0; top:61%; height:1px; background: linear-gradient(90deg, transparent, rgba(201,169,110,0.35), transparent); }`,
    body: `<div class="wall"></div><div class="floor"></div><div class="horizon"></div>
      <div class="stage" style="perspective:2800px">
        <div class="shadow" style="left:600px; top:1000px; width:600px; height:90px; opacity:.95"></div>
        <div class="shadow" style="left:980px; top:1010px; width:640px; height:80px; opacity:.85"></div>
        ${place(cardSolid("pairc"), CARD, { cx: 1250, cy: 845, t: "rotateX(12deg) rotateY(-32deg) rotateZ(-7deg)", scale: 0.9 })}
        ${place(hwSolid("pairh"), HW, { cx: 790, cy: 660, t: "rotateX(6deg) rotateY(22deg) rotateZ(3deg)", scale: 0.76 })}
      </div>
      <div class="grain"></div>`,
  }),
});

/* ------------------------------------------------------------------ */
/* Render                                                              */
/* ------------------------------------------------------------------ */
const browser = await chromium.launch();
const ctx = await browser.newContext({ deviceScaleFactor: 1 });
const pageObj = await ctx.newPage();
const only = process.argv.slice(2);

for (const s of scenes) {
  if (only.length && !only.includes(s.name)) continue;
  const file = path.join(work, `${s.name}.html`);
  fs.writeFileSync(file, s.html);
  await pageObj.setViewportSize({ width: s.w, height: s.h });
  await pageObj.goto("file://" + file);
  await pageObj.evaluate(() => document.fonts.ready);
  await pageObj.waitForTimeout(150);
  const png = await pageObj.screenshot({ omitBackground: !s.out.opaque, type: "png" });
  let img = sharp(png).resize({ width: s.out.width });
  const dest = path.join(outImages, `${s.name}.${s.out.format}`);
  if (s.out.format === "webp") img = img.webp({ quality: 84, alphaQuality: 90, effort: 5 });
  await img.toFile(dest);
  console.log("rendered", path.relative(root, dest), Math.round(fs.statSync(dest).size / 1024) + "KB");
}

/* ------------------------------------------------------------------ */
/* Brand marks: favicon (SVG), apple icon, OG image                    */
/* ------------------------------------------------------------------ */
if (!only.length || only.includes("brand")) {
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${C.obsidian}"/>
  <g transform="translate(9 9) scale(0.46)">
    <polygon points="${MONO_OUTER}" fill="none" stroke="${C.gold}" stroke-width="5"/>
    <polygon points="${MONO_F}" fill="${C.gold}"/>
  </g>
</svg>`;
  fs.writeFileSync(path.join(outApp, "icon.svg"), iconSvg);
  fs.writeFileSync(path.join(root, "public", "icons", "falah-mark.svg"), iconSvg);
  await sharp(Buffer.from(iconSvg)).resize(180, 180).png().toFile(path.join(outApp, "apple-icon.png"));
  await sharp(Buffer.from(iconSvg)).resize(32, 32).png().toFile(path.join(root, "public", "icons", "favicon-32.png"));
  await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(path.join(root, "public", "icons", "icon-512.png"));

  fs.copyFileSync(path.join(outImages, "hardware-hero.webp"), path.join(work, "hardware-hero.webp"));
  const og = page({
    width: 1200,
    height: 630,
    background: C.obsidian,
    body: `<div style="position:absolute; inset:0; background: radial-gradient(ellipse 45% 70% at 76% 50%, rgba(201,169,110,0.16), transparent 70%), radial-gradient(ellipse 90% 90% at 70% 50%, #1A1F27, #090B0F 75%);"></div>
      <img src="hardware-hero.webp" style="position:absolute; right:40px; top:-20px; height:700px;">
      <div style="position:absolute; left:80px; top:92px; font-family:InterDisplay; font-weight:300; color:#E6E8EC; font-size:82px; line-height:0.98; letter-spacing:-2.5px;">YOUR ASSETS.<br>YOUR KEYS.<br>YOUR CONTROL.</div>
      <div style="position:absolute; left:82px; top:430px; width:96px; height:2px; background:${C.gold};"></div>
      <div style="position:absolute; left:80px; top:462px; font-family:Inter; font-weight:500; color:#A5ACB8; font-size:24px;">Falaha Wallet — hardware and card cold wallets</div>
      <div style="position:absolute; left:80px; bottom:62px; font-family:InterDisplay; font-weight:400; color:${C.gold}; font-size:22px; letter-spacing:9px;">FALAH</div>`,
  });
  const f = path.join(work, "og.html");
  fs.writeFileSync(f, og);
  await pageObj.setViewportSize({ width: 1200, height: 630 });
  await pageObj.goto("file://" + f);
  await pageObj.evaluate(() => document.fonts.ready);
  const ogPng = await pageObj.screenshot({ type: "png" });
  await sharp(ogPng).png({ compressionLevel: 9, palette: false }).toFile(path.join(outImages, "og-image.png"));
  await sharp(ogPng).jpeg({ quality: 86 }).toFile(path.join(outImages, "og-image.jpg"));
  console.log("rendered brand marks + og-image");
}

await browser.close();
fs.rmSync(work, { recursive: true, force: true });
