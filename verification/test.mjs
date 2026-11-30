import { createRequire } from "node:module";
const require = createRequire("/opt/npm-tools/node_modules/");
const { chromium } = require("playwright");
const BASE = "http://127.0.0.1:4173";
const results = [];
const ok = (name, pass, detail = "") => results.push({ name, pass: !!pass, detail });
const browser = await chromium.launch();

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push("pageerror: " + e.message));
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && page.errors.push(`${m.type()}: ${m.text()}`));
  page.on("response", (r) => r.status() >= 400 && page.errors.push(`${r.status()} ${r.url()}`));
  return page;
}

/* 1. Every page loads without console errors; all images decode */
for (const path of ["/", "/privacy/", "/terms/", "/404.html"]) {
  const p = await newPage();
  await p.goto(BASE + path, { waitUntil: "networkidle" });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
  await p.waitForTimeout(800);
  const imgs = await p.$$eval("img", (els) => els.map((e) => ({ src: e.getAttribute("src"), shown: !!e.offsetParent || e.getClientRects().length > 0, ok: e.complete && e.naturalWidth > 0, alt: e.getAttribute("alt") })));
  const broken = imgs.filter((i) => i.shown && !i.ok);
  const statuses = await Promise.all([...new Set(imgs.map((i) => i.src))].map(async (s) => [s, (await p.request.get(new URL(s, p.url()).href)).status()]));
  const missing = statuses.filter(([, st]) => st !== 200);
  ok(`${path} every image URL returns 200 (${statuses.length} unique)`, missing.length === 0, missing.map((m) => m.join(" ")).join(", "));
  const noAlt = imgs.filter((i) => i.alt === null);
  ok(`${path} loads with no console errors/warnings`, p.errors.length === 0, p.errors.join(" | "));
  ok(`${path} all ${imgs.filter((i) => i.shown).length} visible images decode`, broken.length === 0, broken.map((b) => b.src).join(", "));
  ok(`${path} every <img> has alt`, noAlt.length === 0, noAlt.map((b) => b.src).join(", "));
  const h1 = await p.$$eval("h1", (e) => e.length);
  ok(`${path} has exactly one <h1>`, h1 === 1, `found ${h1}`);
  await p.context().close();
}

/* 2. Internal links: hash targets exist, page links return 200 */
{
  const p = await newPage();
  const seen = new Set();
  const bad = [];
  for (const path of ["/", "/privacy/", "/terms/"]) {
    await p.goto(BASE + path, { waitUntil: "networkidle" });
    const hrefs = await p.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
    for (const h of hrefs) {
      if (seen.has(path + "|" + h)) continue;
      seen.add(path + "|" + h);
      if (h.startsWith("http") && !h.startsWith("https://falahassets.com")) { bad.push(`external ${h}`); continue; }
      if (h.startsWith("https://falahassets.com")) continue; // canonical domain (not served locally)
      const [pth, hash] = h.split("#");
      const target = pth === "" ? path : pth;
      const res = await p.request.get(BASE + target);
      if (res.status() !== 200) bad.push(`${h} → ${res.status()}`);
      if (hash) {
        const html = await res.text();
        if (!html.includes(`id="${hash}"`)) bad.push(`${h} missing #${hash}`);
      }
    }
  }
  ok(`All ${seen.size} internal links resolve (pages 200, anchors exist)`, bad.length === 0, bad.join(" | "));
  await p.context().close();
}

/* 3. Desktop navigation, sticky + transparent→solid header */
{
  const p = await newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  const headerTop = await p.$eval("header", (h) => h.className);
  ok("Header is transparent at top", headerTop.includes("bg-transparent"));
  for (const label of ["Overview", "Wallets", "Security", "Features", "FAQ", "Contact"]) {
    await p.click(`nav[aria-label=Primary] ul >> text=${label}`);
    await p.waitForTimeout(1400);
    const r = await p.evaluate(() => {
      const id = location.hash.slice(1);
      const el = document.getElementById(id);
      return { hash: location.hash, top: el ? Math.round(el.getBoundingClientRect().top) : null };
    });
    ok(`Nav "${label}" scrolls to ${r.hash}`, r.top !== null && Math.abs(r.top) < 120, `section top at ${r.top}px`);
  }
  const headerScrolled = await p.$eval("header", (h) => h.className);
  ok("Header turns solid after scrolling", headerScrolled.includes("bg-obsidian/92"));
  ok("Desktop: navbar 'Discover Wallet' CTA visible", await p.locator('header a:has-text("Discover Wallet")').isVisible());
  const pos = await p.$eval("header", (h) => getComputedStyle(h).position);
  ok("Header is fixed (sticky navigation)", pos === "fixed");
  const active = await p.$eval('nav[aria-label=Primary] a[aria-current="true"]', (a) => a.textContent).catch(() => null);
  ok("Active section is highlighted in nav", active === "Contact", `active=${active}`);
  await p.context().close();
}

/* 4. Hero + CTA buttons */
{
  const p = await newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  const ctas = [
    ["Explore Wallet", "#wallets"],
    ["Discover Security", "#security"],
    ["Discover Wallet", "#wallets"],
    ["Join waitlist", "#contact"],
    ["Explore Falaha Wallet", "#wallets"],
  ];
  for (const [text, hash] of ctas) {
    await p.evaluate(() => window.scrollTo(0, 0));
    const link = p.locator(`a:has-text("${text}")`).first();
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await p.waitForTimeout(1200);
    const h = await p.evaluate(() => location.hash);
    ok(`CTA "${text}" → ${hash}`, h === hash, `got ${h}`);
  }
  await p.context().close();
}

/* 5. Product → showcase deep links and tabs */
{
  const p = await newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.locator('a:has-text("Explore Card Wallet")').scrollIntoViewIfNeeded();
  await p.click('a:has-text("Explore Card Wallet")');
  await p.waitForTimeout(1500);
  let sel = await p.$eval('[role=tab][aria-selected="true"]', (t) => t.textContent);
  ok('"Explore Card Wallet" opens showcase on Card Wallet', sel === "Card Wallet", `selected=${sel}`);
  const stageImg = await p.$eval("#showcase-panel img", (i) => i.getAttribute("src"));
  ok("Showcase stage shows card render", stageImg.includes("card-"), stageImg);
  await p.click('[role=tab]:has-text("Hardware Wallet")');
  await p.waitForTimeout(1200);
  sel = await p.$eval('[role=tab][aria-selected="true"]', (t) => t.textContent);
  const img2 = await p.$$eval("#showcase-panel img", (is) => is.map((i) => i.getAttribute("src")).join(","));
  ok("Showcase tab switches to Hardware Wallet", sel === "Hardware Wallet" && img2.includes("hardware-"), img2);
  // Scroll-driven views
  const views = [];
  for (let i = 0; i < 4; i++) {
    await p.evaluate((i) => document.querySelectorAll("#showcase [data-index]")[i].scrollIntoView({ block: "center", behavior: "instant" }), i);
    await p.waitForTimeout(1100);
    views.push(await p.$eval('#showcase ol button[aria-current="step"]', (b) => b.textContent));
  }
  ok("Scroll drives showcase views Front→Side→Back→Detail", views.join(",") === "Front,Side,Back,Detail", views.join(","));
  await p.goto(BASE + "/#showcase-card", { waitUntil: "networkidle" });
  await p.waitForTimeout(600);
  sel = await p.$eval('[role=tab][aria-selected="true"]', (t) => t.textContent);
  ok("Direct URL /#showcase-card preselects Card Wallet", sel === "Card Wallet", sel);
  await p.context().close();
}

/* 6. FAQ accordion: mouse + keyboard */
{
  const p = await newPage();
  await p.goto(BASE + "/#faq", { waitUntil: "networkidle" });
  const triggers = p.locator("#faq [data-accordion-trigger]");
  const n = await triggers.count();
  ok("FAQ has 7 questions", n === 7, `found ${n}`);
  ok("First FAQ open by default", (await triggers.nth(0).getAttribute("aria-expanded")) === "true");
  await triggers.nth(1).click();
  await p.waitForTimeout(700);
  const st = await Promise.all([0, 1].map((i) => triggers.nth(i).getAttribute("aria-expanded")));
  const panelVisible = await p.locator(`#${(await triggers.nth(1).getAttribute("aria-controls")).replace(/:/g, "\\:")}`).isVisible();
  ok("Clicking Q2 opens it and closes Q1", st[0] === "false" && st[1] === "true" && panelVisible, st.join(","));
  await triggers.nth(1).click();
  await p.waitForTimeout(700);
  ok("Clicking an open question closes it", (await triggers.nth(1).getAttribute("aria-expanded")) === "false");
  await triggers.nth(2).focus();
  await p.keyboard.press("ArrowDown");
  const focused = await p.evaluate(() => document.activeElement.textContent);
  ok("ArrowDown moves focus to next question", focused.includes("How does cold storage work"), focused);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(600);
  ok("Enter toggles focused question", (await triggers.nth(3).getAttribute("aria-expanded")) === "true");
  const aligned = await p.locator("#faq >> text=/planned|design preview|second half of 2026/i").count();
  ok("FAQ uses aligned development / launch language", aligned >= 2, `${aligned}`);
  await p.context().close();
}

/* 7. Waitlist form */
{
  const p = await newPage();
  await p.goto(BASE + "/#contact", { waitUntil: "networkidle" });
  const sent = [];
  p.on("request", (r) => sent.push(`${r.method()} ${r.url()}`));
  await p.click('button:has-text("Join waitlist")');
  await p.waitForTimeout(400);
  const errs = await p.$$eval("#contact [aria-invalid=true]", (e) => e.length);
  ok("Empty waitlist submit shows field errors", errs >= 2, `${errs} invalid`);
  await p.fill("#contact input[name=name]", "Ada Lovelace");
  await p.fill("#contact input[name=email]", "ada@example.com");
  await p.click('button:has-text("Join waitlist")');
  await p.waitForTimeout(600);
  const status = await p.locator("#contact [role=status]").innerText();
  ok("Waitlist success message appears", /email/i.test(status), status.replace(/\n/g, " "));
  const posts = sent.filter((s) => !s.startsWith("GET"));
  ok("Waitlist uses mailto (no hidden server submit)", posts.length === 0, posts.join(", "));
  await p.context().close();
}

/* 8. Mobile navigation */
{
  const p = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  const desktopNavHidden = await p.locator("nav[aria-label=Primary] ul").isHidden();
  ok("Mobile: desktop links hidden", desktopNavHidden);
  const toggle = p.locator('button[aria-controls="mobile-menu"]');
  await toggle.tap();
  await p.waitForTimeout(600);
  ok("Mobile: menu opens", (await toggle.getAttribute("aria-expanded")) === "true" && (await p.locator("#mobile-menu").isVisible()));
  const menuH = await p.$eval("#mobile-menu", (m) => Math.round(m.getBoundingClientRect().height));
  ok("Mobile: menu panel fills the screen below the header", menuH >= 844 - 80, `height ${menuH}px`);
  ok("Mobile: page scroll locked while open", (await p.evaluate(() => document.body.style.overflow)) === "hidden");
  const focusIn = await p.evaluate(() => !!document.activeElement?.closest("#mobile-menu"));
  ok("Mobile: focus moves into menu", focusIn);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(600);
  ok("Mobile: Escape closes menu", (await toggle.getAttribute("aria-expanded")) === "false" && (await p.locator("#mobile-menu").count()) === 0);
  await toggle.tap();
  await p.waitForTimeout(600);
  await p.locator("#mobile-menu >> text=Security").tap();
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ hash: location.hash, top: Math.round(document.getElementById("security").getBoundingClientRect().top), ov: document.body.style.overflow }));
  ok("Mobile: menu link navigates and closes menu", r.hash === "#security" && Math.abs(r.top) < 120 && (await p.locator("#mobile-menu").count()) === 0 && r.ov === "", JSON.stringify(r));
  // gallery swipe
  await p.evaluate(() => document.getElementById("showcase").scrollIntoView());
  await p.waitForTimeout(500);
  const rail = p.locator('#showcase [role=region]');
  await rail.evaluate((el) => el.scrollTo({ left: el.clientWidth * 2, behavior: "instant" }));
  await p.waitForTimeout(600);
  const snap = await rail.evaluate((el) => Math.round(el.scrollLeft / el.clientWidth));
  ok("Mobile: showcase gallery scrolls between views", snap === 2, `slide ${snap}`);
  ok("Mobile: no console errors", p.errors.length === 0, p.errors.join(" | "));
  await p.context().close();
}

/* 9. Horizontal overflow across breakpoints */
for (const [w, h] of [[320, 640], [375, 812], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
  const p = await newPage({ viewport: { width: w, height: h } });
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
  const o = await p.evaluate(() => {
    const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
    const wide = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.right > cw + 1 && getComputedStyle(e).position !== "fixed" && !e.closest("[class*=overflow-hidden],[class*=overflow-x-auto]"); }).slice(0, 3).map((e) => e.tagName + "." + (e.className?.baseVal ?? e.className).toString().slice(0, 40));
    return { sw, cw, wide };
  });
  ok(`No horizontal overflow at ${w}px`, o.sw <= o.cw, `${o.sw} vs ${o.cw} ${o.wide.join(" ; ")}`);
  await p.context().close();
}

/* 10. Reduced motion */
{
  const p = await newPage({ reducedMotion: "reduce" });
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(400);
  const t = await p.$$eval("#hero-title span span", (s) => s.map((x) => x.style.transform));
  ok("Reduced motion: hero headline shown without animation", t.every((x) => x === "none" || x === ""), t.join(","));
  const sb = await p.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  ok("Reduced motion: smooth scrolling disabled", sb === "auto", sb);
  ok("Reduced motion: no errors", p.errors.length === 0, p.errors.join(" | "));
  await p.context().close();
}

/* 11. Keyboard + SEO */
{
  const p = await newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.keyboard.press("Tab");
  const first = await p.evaluate(() => document.activeElement.textContent);
  ok("First Tab focuses 'Skip to content'", first === "Skip to content", first);
  const seo = await p.evaluate(() => ({
    title: document.title,
    desc: document.querySelector('meta[name=description]')?.content,
    canonical: document.querySelector('link[rel=canonical]')?.href,
    og: document.querySelector('meta[property="og:image"]')?.content,
    tw: document.querySelector('meta[name="twitter:card"]')?.content,
    icon: document.querySelector('link[rel=icon]')?.getAttribute("href"),
    lang: document.documentElement.lang,
    ld: !!document.querySelector('script[type="application/ld+json"]'),
  }));
  ok("SEO: title, description, canonical, OG, Twitter, favicon, lang, JSON-LD", seo.title && seo.desc && seo.canonical === "https://falahassets.com/" && seo.og === "https://falahassets.com/images/og-image.png" && seo.tw === "summary_large_image" && seo.icon && seo.lang === "en" && seo.ld, JSON.stringify(seo));
  const faqLd = await p.evaluate(() => {
    const blocks = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
      try {
        return JSON.parse(s.textContent || "");
      } catch {
        return null;
      }
    });
    const page = blocks.find((b) => b && b["@type"] === "FAQPage");
    return page ? (page.mainEntity || []).length : 0;
  });
  ok("SEO: home page FAQPage JSON-LD with 7 questions", faqLd === 7, `${faqLd}`);
  const robots = await (await p.request.get(BASE + "/robots.txt")).text();
  const sitemap = await (await p.request.get(BASE + "/sitemap.xml")).text();
  ok("robots.txt served with sitemap reference", robots.includes("Sitemap: https://falahassets.com/sitemap.xml"), robots.replace(/\n/g, " / "));
  ok("sitemap.xml lists 3 URLs", (sitemap.match(/<loc>/g) || []).length === 3);
  for (const a of ["/images/og-image.png", "/icon.svg", "/apple-icon.png", "/icons/favicon-32.png"]) {
    const s = (await p.request.get(BASE + a)).status();
    ok(`Asset ${a} served`, s === 200, `${s}`);
  }
  await p.context().close();
}

await browser.close();
const passed = results.filter((r) => r.pass).length;
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${!r.pass || process.env.V ? "  — " + r.detail : ""}`);
console.log(`\n${passed}/${results.length} passed`);
