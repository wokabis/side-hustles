import Link from "next/link";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { getArticles } from "@/lib/data";
import { abs, breadcrumb, buildMeta, graph } from "@/lib/seo";

export const metadata: Metadata = buildMeta({
  title: "Side Hustle Guides and Tips",
  description: "Practical guides on starting, growing and managing a side hustle, updated daily with new research.",
  path: "/articles/",
});

export default function Articles() {
  const articles = getArticles();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
      <JsonLd data={graph(
        { "@type": "CollectionPage", "@id": abs("/articles/"), url: abs("/articles/"), name: "Side Hustle Guides and Tips", inLanguage: "en" },
        { "@type": "ItemList", itemListElement: articles.map((a, n) => ({ "@type": "ListItem", position: n + 1, url: abs(`/articles/${a.slug}/`), name: a.title })) },
        breadcrumb([{ name: "Home", path: "/" }, { name: "Guides", path: "/articles/" }]),
      )} />
      <h1 className="title-outline text-[clamp(1.8rem,8vw,3rem)]">Guides</h1>
      {articles.length === 0 ? <p className="lead">New guides are on the way. Check back tomorrow.</p> : (
        <ul className="mt-8 space-y-4">
          {articles.map((a) => (
            <li key={a.slug} className="panel !p-4">
              <h2 className="text-xl font-bold"><Link href={`/articles/${a.slug}/`} className="hover:underline">{a.title}</Link></h2>
              <p className="text-sm opacity-75"><time dateTime={a.published}>{a.published}</time></p>
              <p>{a.description}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
