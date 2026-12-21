import type { Metadata } from "next";
import { getSite, type Faq } from "./data";

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
/** Full public base URL including any base path, no trailing slash. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const abs = (p: string) => `${SITE_URL}${p.startsWith("/") ? p : `/${p}`}`;
export const asset = (p: string) => `${BASE_PATH}${p}`;
const DEFAULT_IMAGE = "/og.png";

type MetaInput = {
  title: string; description: string; path: string; image?: string;
  type?: "website" | "article"; published?: string; modified?: string; keywords?: string[];
};

export function buildMeta(m: MetaInput): Metadata {
  const site = getSite();
  const url = abs(m.path);
  const image = abs(m.image || DEFAULT_IMAGE);
  return {
    title: m.title,
    description: m.description,
    keywords: m.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: m.title, description: m.description, url, siteName: site.name,
      locale: site.locale, type: m.type || "website",
      images: [{ url: image, width: 1200, height: 630, alt: m.title }],
      ...(m.type === "article" ? { publishedTime: m.published, modifiedTime: m.modified } : {}),
    },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: [image] },
  };
}

const publisher = () => ({
  "@type": "Organization", "@id": `${abs("/")}#org`, name: getSite().name, url: abs("/"),
  logo: { "@type": "ImageObject", url: abs("/icon.png"), width: 512, height: 512 },
});

export const breadcrumb = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
});

export const faqPage = (faq: Faq[]) => ({
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
export { publisher };
