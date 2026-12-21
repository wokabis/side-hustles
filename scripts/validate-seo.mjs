// Offline SEO gate for the exported site (./out). Run after `next build`.
import fs from "node:fs";
import path from "node:path";

const OUT = "out";
const errors = [], warns = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const pages = walk(OUT).filter((f) => f.endsWith(".html") && !/404\.html$/.test(f) && !/[\\/](404|_not-found|_placeholder)[\\/]/.test(f));
const canonicals = new Map();

for (const f of pages) {
  const html = fs.readFileSync(f, "utf8"), rel = f.replace(OUT, "");
  const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  const d = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const c = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const err = (m) => errors.push(`${rel}: ${m}`);
  if (!t || t.length > 70) err(`title length ${t.length}`);
  if (d.length < 70 || d.length > 175) err(`description length ${d.length}`);
  if (!c || !c.startsWith("http")) err("missing absolute canonical"); else { if (canonicals.has(c)) err(`duplicate canonical with ${canonicals.get(c)}`); canonicals.set(c, rel); }
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) err("must have exactly one h1");
  if (!/<html[^>]*lang="/.test(html)) err("missing html lang");
  if (!/property="og:image"/.test(html) || !/name="twitter:card"/.test(html)) err("missing Open Graph/Twitter tags");
  if (!/name="viewport"/.test(html)) err("missing viewport");
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!blocks.length) err("no JSON-LD");
  for (const b of blocks) {
    try {
      const j = JSON.parse(b[1]);
      if (j["@context"] !== "https://schema.org") err("JSON-LD @context must be https://schema.org");
      for (const n of j["@graph"] || [j]) if (!n["@type"]) err("JSON-LD node without @type");
    } catch { err("invalid JSON-LD"); }
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) err("img without alt");
}
for (const need of ["robots.txt", "sitemap.xml", "feed.xml", "manifest.webmanifest", "404.html", "api/ideas.json", "api/articles.json", ".nojekyll"])
  if (!fs.existsSync(path.join(OUT, need))) errors.push(`missing ${need}`);
if (fs.existsSync(`${OUT}/sitemap.xml`)) {
  const urls = [...fs.readFileSync(`${OUT}/sitemap.xml`, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const u of canonicals.keys()) if (!urls.includes(u)) warns.push(`not in sitemap: ${u}`);
  for (const u of urls) if (!canonicals.has(u)) errors.push(`sitemap URL has no page: ${u}`);
}
console.log(`Checked ${pages.length} pages.`);
warns.forEach((w) => console.warn("WARN", w));
if (errors.length) { errors.forEach((e) => console.error("ERROR", e)); process.exit(1); }
console.log("SEO checks passed.");
