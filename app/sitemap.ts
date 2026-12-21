import type { MetadataRoute } from "next";
import { getArticles, getIdeas, getSite } from "@/lib/data";
import { abs } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSite();
  return [
    { url: abs("/"), lastModified: site.updated, changeFrequency: "daily", priority: 1 },
    { url: abs("/articles/"), lastModified: site.updated, changeFrequency: "daily", priority: 0.8 },
    ...getIdeas().map((i) => ({ url: abs(`/ideas/${i.slug}/`), lastModified: i.updated, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...getArticles().map((a) => ({ url: abs(`/articles/${a.slug}/`), lastModified: a.updated, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
