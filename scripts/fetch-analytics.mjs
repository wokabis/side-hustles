// Pulls the last 7 days of page views from GoatCounter (free, privacy-friendly, works on static sites).
// Needs repo secrets/vars: GOATCOUNTER_SITE (the subdomain) and GOATCOUNTER_TOKEN (API token, "Read statistics").
// Without them it writes an empty snapshot and the daily job relies on content research only.
import fs from "node:fs";

const site = process.env.GOATCOUNTER_SITE, token = process.env.GOATCOUNTER_TOKEN;
const out = { generated: new Date().toISOString(), source: "none", topPages: [], topReferrers: [] };

if (site && token) {
  const start = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  const h = { Authorization: `Bearer ${token}`, Accept: "application/json" };
  const base = `https://${site}.goatcounter.com/api/v0`;
  try {
    const hits = await (await fetch(`${base}/stats/hits?limit=20&start=${start}`, { headers: h })).json();
    out.topPages = (hits.hits || []).map((x) => ({ path: x.path, title: x.title, views: x.count }));
    const refs = await (await fetch(`${base}/stats/toprefs?limit=10&start=${start}`, { headers: h })).json().catch(() => ({}));
    out.topReferrers = (refs.stats || []).map((x) => ({ ref: x.name, count: x.count }));
    out.source = "goatcounter";
  } catch (e) {
    console.warn("Analytics fetch failed:", e.message);
  }
} else {
  console.log("GOATCOUNTER_SITE/GOATCOUNTER_TOKEN not set; skipping analytics.");
}
fs.writeFileSync("data/analytics.json", JSON.stringify(out, null, 2) + "\n");
