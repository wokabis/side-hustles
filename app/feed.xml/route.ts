import { getArticles, getSite } from "@/lib/data";
import { abs } from "@/lib/seo";

export const dynamic = "force-static";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const s = getSite();
  const items = getArticles().slice(0, 30).map((a) => `<item><title>${esc(a.title)}</title><link>${abs(`/articles/${a.slug}/`)}</link><guid>${abs(`/articles/${a.slug}/`)}</guid><pubDate>${new Date(a.published).toUTCString()}</pubDate><description>${esc(a.description)}</description></item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(s.name)}</title><link>${abs("/")}</link><description>${esc(s.description)}</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
