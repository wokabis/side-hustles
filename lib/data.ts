import fs from "node:fs";
import path from "node:path";

export type Faq = { q: string; a: string };
export type Idea = {
  slug: string; title: string; subtitle: string; color: string; icon: string;
  description: string; steps: string[]; fit: string; keywords: string[]; faq: Faq[];
  published: string; updated: string;
};
export type Section = { heading: string; paragraphs: string[] };
export type Article = {
  slug: string; title: string; description: string; keywords: string[];
  intro: string; sections: Section[]; faq: Faq[]; relatedIdeas: string[];
  image?: string; published: string; updated: string;
};
export type Site = {
  name: string; tagline: string; description: string; handle: string;
  locale: string; featuredOrder: string[]; updated: string;
};

const read = <T,>(file: string): T =>
  JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", file), "utf8")) as T;

export const getSite = () => read<Site>("site.json");

export function getIdeas(): Idea[] {
  const ideas = read<Idea[]>("ideas.json");
  const order = getSite().featuredOrder;
  const rank = (s: string) => (order.includes(s) ? order.indexOf(s) : 999);
  return [...ideas].sort((a, b) => rank(a.slug) - rank(b.slug));
}
export const getIdea = (slug: string) => getIdeas().find((i) => i.slug === slug);

export const getArticles = (): Article[] =>
  read<Article[]>("articles.json").sort((a, b) => b.published.localeCompare(a.published));
export const getArticle = (slug: string) => getArticles().find((a) => a.slug === slug);
