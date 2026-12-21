// Daily research + content update. Only touches data/*.json, public/images and reports/ (never source code).
import fs from "node:fs";
import { askJson } from "./llm.mjs";

const read = (f) => JSON.parse(fs.readFileSync(`data/${f}`, "utf8"));
const write = (f, o) => fs.writeFileSync(`data/${f}`, JSON.stringify(o, null, 2) + "\n");
const today = new Date().toISOString().slice(0, 10);

const ideas = read("ideas.json"), articles = read("articles.json");
const log = read("research-log.json"), analytics = read("analytics.json"), site = read("site.json");

// ---------- duplicate detection ----------
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2);
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
const jaccard = (a, b) => { const A = new Set(a), B = new Set(b); const i = [...A].filter((x) => B.has(x)).length; return i / (A.size + B.size - i || 1); };
const shingles = (s, n = 4) => { const w = norm(s), out = []; for (let i = 0; i + n <= w.length; i++) out.push(w.slice(i, i + n).join(" ")); return out; };

const known = [...ideas.map((i) => i.title), ...articles.map((a) => a.title), ...log.topics];
const knownSlugs = new Set([...ideas.map((i) => i.slug), ...articles.map((a) => a.slug)]);
const isDuplicateTopic = (t) => knownSlugs.has(slugify(t)) || known.some((k) => jaccard(norm(k), norm(t)) >= 0.5);
const isDuplicateBody = (text) => {
  const mine = new Set(shingles(text));
  return articles.some((a) => {
    const other = shingles([a.intro, ...a.sections.flatMap((s) => s.paragraphs)].join(" "));
    return other.length && other.filter((x) => mine.has(x)).length / other.length > 0.25;
  });
};

// ---------- 1. research: choose a new topic ----------
const system = "You are an SEO content strategist. Reply with JSON only, no commentary.";
const topicPrompt = `Site: ${site.name} (${site.description}).
Existing titles (DO NOT repeat or paraphrase): ${JSON.stringify(known)}.
Top pages last 7 days from analytics: ${JSON.stringify(analytics.topPages.slice(0, 10))}.
Top referrers: ${JSON.stringify(analytics.topReferrers.slice(0, 5))}.
Propose 5 NEW, distinct beginner-friendly article topics about side hustles that fill content gaps and relate to what readers already visit.
Return {"topics":[{"title":"...","relatedIdeas":["slug from ${ideas.map((i) => i.slug).join(", ")}"],"keywords":["..."]}]}`;

const { topics } = await askJson(system, topicPrompt, (o) => Array.isArray(o.topics) && o.topics.length > 0);
const pick = topics.find((t) => t?.title && !isDuplicateTopic(t.title));
if (!pick) { console.log("No non-duplicate topic found today; nothing to publish."); process.exit(0); }

// ---------- 2. write the article ----------
const articlePrompt = `Write an accurate, helpful, original article titled "${pick.title}" for beginners.
Rules: no income guarantees or invented statistics, no brand claims you cannot support, plain language, US English.
Return JSON: {"title":"<=60 chars","description":"140-155 chars","intro":"2-3 sentences","sections":[{"heading":"...","paragraphs":["...","..."]}],"faq":[{"q":"...","a":"..."}],"keywords":["..."]}
Use 4 to 5 sections with 2 paragraphs each and 3 FAQ items.`;

const valid = (o) => {
  const ok = o && typeof o.title === "string" && o.title.length <= 70 && typeof o.description === "string" && o.description.length >= 80 && o.description.length <= 170
    && typeof o.intro === "string" && Array.isArray(o.sections) && o.sections.length >= 3
    && o.sections.every((s) => s.heading && Array.isArray(s.paragraphs) && s.paragraphs.length && s.paragraphs.every((p) => typeof p === "string" && p.length > 40))
    && Array.isArray(o.faq) && o.faq.every((f) => f.q && f.a);
  if (!ok) throw new Error("schema");
  if (isDuplicateBody([o.intro, ...o.sections.flatMap((s) => s.paragraphs)].join(" "))) throw new Error("duplicate body");
  return true;
};
const draft = await askJson(system, articlePrompt, valid);

const slug = slugify(draft.title);
if (knownSlugs.has(slug)) { console.log("Slug exists; skipping."); process.exit(0); }
const related = (pick.relatedIdeas || []).filter((s) => ideas.some((i) => i.slug === s));

// ---------- 3. optional hero image from Pollinations (JPEG, small watermark) ----------
let image;
try {
  const prompt = encodeURIComponent(`flat illustration, ${draft.title}, bright colors, cork board`);
  const r = await fetch(`https://image.pollinations.ai/prompt/${prompt}?width=960&height=540&seed=${Date.now() % 1000}`, { signal: AbortSignal.timeout(60_000) });
  if (r.ok && (r.headers.get("content-type") || "").includes("image")) {
    fs.mkdirSync("public/images/articles", { recursive: true });
    fs.writeFileSync(`public/images/articles/${slug}.jpg`, Buffer.from(await r.arrayBuffer()));
    image = `/images/articles/${slug}.jpg`;
  }
} catch (e) { console.warn("Image skipped:", e.message); }

articles.push({
  slug, title: draft.title, description: draft.description, keywords: (draft.keywords || pick.keywords || []).slice(0, 8),
  intro: draft.intro, sections: draft.sections, faq: draft.faq, relatedIdeas: related,
  ...(image ? { image } : {}), published: today, updated: today,
});
write("articles.json", articles);
log.topics = [...log.topics, pick.title, draft.title].slice(-300);
write("research-log.json", log);

// ---------- 4. analytics-driven tweak: surface the most-viewed ideas first ----------
const views = new Map(analytics.topPages.map((p) => [p.path.replace(/^\/|\/$/g, ""), p.views]));
const score = (slug) => views.get(`ideas/${slug}`) || 0;
if (analytics.topPages.length) {
  site.featuredOrder = [...ideas].map((i) => i.slug).sort((a, b) => score(b) - score(a) || site.featuredOrder.indexOf(a) - site.featuredOrder.indexOf(b));
}
site.updated = today;
write("site.json", site);

// ---------- 5. report with code-level suggestions for a human to review ----------
fs.mkdirSync("reports", { recursive: true });
fs.writeFileSync(`reports/${today}.md`, `# Daily report ${today}\n\n- New article: **${draft.title}** (/articles/${slug}/)\n- Analytics source: ${analytics.source}\n- Top pages: ${analytics.topPages.slice(0, 5).map((p) => `${p.path} (${p.views})`).join(", ") || "n/a"}\n\nCode changes are never applied automatically. Review the analytics above and open a PR for any layout or feature change.\n`);
console.log("Published:", draft.title);
