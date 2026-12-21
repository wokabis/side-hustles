import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { getArticle, getArticles, getIdea } from "@/lib/data";
import { abs, asset, breadcrumb, buildMeta, faqPage, graph, publisher } from "@/lib/seo";

export const dynamicParams = false;
// generateStaticParams: one static page per article in data/articles.json.
// Next.js requires at least one param with output:"export", so a placeholder is used while empty.
export const generateStaticParams = () => {
  const list = getArticles().map((a) => ({ slug: a.slug }));
  return list.length ? list : [{ slug: "_placeholder" }];
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return { robots: { index: false } };
  return buildMeta({
    title: a.title, description: a.description, path: `/articles/${a.slug}/`, keywords: a.keywords,
    image: a.image, type: "article", published: a.published, modified: a.updated,
  });
}

export default async function ArticlePage({ params }: Props) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const url = abs(`/articles/${a.slug}/`);
  const related = a.relatedIdeas.map(getIdea).filter(Boolean);
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
      <JsonLd data={graph(
        { "@type": "Article", "@id": `${url}#article`, headline: a.title, description: a.description, image: [abs(a.image || "/og.png")],
          datePublished: a.published, dateModified: a.updated, inLanguage: "en", keywords: a.keywords.join(", "),
          author: { "@id": `${abs("/")}#org` }, publisher: publisher(), mainEntityOfPage: { "@type": "WebPage", "@id": url } },
        ...(a.faq.length ? [faqPage(a.faq)] : []),
        breadcrumb([{ name: "Home", path: "/" }, { name: "Guides", path: "/articles/" }, { name: a.title, path: `/articles/${a.slug}/` }]),
      )} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm font-semibold">
        <Link href="/" className="underline">Home</Link> / <Link href="/articles/" className="underline">Guides</Link>
      </nav>
      <div className="panel prose-site">
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{a.title}</h1>
        <p className="mb-4 text-sm opacity-75">Published <time dateTime={a.published}>{a.published}</time> · Updated <time dateTime={a.updated}>{a.updated}</time></p>
        {a.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={asset(a.image)} alt={a.title} width={960} height={540} className="mb-5 h-auto w-full rounded-xl" />}
        <p className="text-lg">{a.intro}</p>
        {a.sections.map((s) => (<section key={s.heading}><h2>{s.heading}</h2>{s.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</section>))}
        {a.faq.length > 0 && <><h2>Frequently asked questions</h2>{a.faq.map((f) => <div key={f.q}><h3 className="font-bold">{f.q}</h3><p>{f.a}</p></div>)}</>}
        {related.length > 0 && <><h2>Related ideas</h2><ul className="list-disc pl-6">{related.map((i) => i && <li key={i.slug}><Link href={`/ideas/${i.slug}/`}>{i.title}</Link></li>)}</ul></>}
      </div>
    </article>
  );
}
