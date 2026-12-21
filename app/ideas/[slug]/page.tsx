import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import { getArticles, getIdea, getIdeas } from "@/lib/data";
import { abs, breadcrumb, buildMeta, faqPage, graph, publisher } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => getIdeas().map((i) => ({ slug: i.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const idea = getIdea((await params).slug);
  if (!idea) return {};
  return buildMeta({
    title: `${idea.title}: How to Start`,
    description: `${idea.description} Step-by-step guide, FAQs and tips for beginners.`.slice(0, 158),
    path: `/ideas/${idea.slug}/`, keywords: idea.keywords, type: "article",
    published: idea.published, modified: idea.updated,
  });
}

export default async function IdeaPage({ params }: Props) {
  const idea = getIdea((await params).slug);
  if (!idea) notFound();
  const url = abs(`/ideas/${idea.slug}/`);
  const related = getArticles().filter((a) => a.relatedIdeas.includes(idea.slug)).slice(0, 4);
  const others = getIdeas().filter((i) => i.slug !== idea.slug).slice(0, 3);
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
      <JsonLd data={graph(
        { "@type": "HowTo", "@id": `${url}#howto`, name: `How to start ${idea.title.toLowerCase()} as a side hustle`, description: idea.description,
          step: idea.steps.map((s, n) => ({ "@type": "HowToStep", position: n + 1, name: s.replace(/\.$/, ""), text: s, url: `${url}#step-${n + 1}` })) },
        { "@type": "WebPage", "@id": url, url, name: `${idea.title}: How to Start`, description: idea.description, datePublished: idea.published, dateModified: idea.updated, inLanguage: "en", publisher: publisher() , isPartOf: { "@id": `${abs("/")}#website` } },
        faqPage(idea.faq),
        breadcrumb([{ name: "Home", path: "/" }, { name: "Ideas", path: "/#ideas" }, { name: idea.title, path: `/ideas/${idea.slug}/` }]),
      )} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm font-semibold">
        <Link href="/" className="underline">Home</Link> / <Link href="/#ideas" className="underline">Ideas</Link> / {idea.title}
      </nav>
      <div className="panel prose-site">
        <header className="flex items-center gap-4">
          <span className="grid size-20 shrink-0 place-items-center rounded-full border-4 border-white shadow-lg" style={{ background: idea.color }}><Icon name={idea.icon} className="w-12" /></span>
          <div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{idea.title}: How to Start</h1>
            <p className="text-sm opacity-75">{idea.subtitle} · Updated <time dateTime={idea.updated}>{idea.updated}</time></p>
          </div>
        </header>
        <p className="mt-5 text-lg">{idea.description}</p>
        <h2>How to start</h2>
        <ol className="list-decimal space-y-2 pl-6">{idea.steps.map((s, n) => <li key={s} id={`step-${n + 1}`}>{s}</li>)}</ol>
        <h2>Good fit if</h2>
        <p>You {idea.fit}</p>
        <h2>Frequently asked questions</h2>
        {idea.faq.map((f) => (<div key={f.q}><h3 className="font-bold">{f.q}</h3><p>{f.a}</p></div>))}
        {related.length > 0 && (<><h2>Related guides</h2><ul className="list-disc pl-6">{related.map((a) => <li key={a.slug}><Link href={`/articles/${a.slug}/`}>{a.title}</Link></li>)}</ul></>)}
        <h2>More ideas</h2>
        <ul className="list-disc pl-6">{others.map((i) => <li key={i.slug}><Link href={`/ideas/${i.slug}/`}>{i.title}</Link></li>)}</ul>
      </div>
    </article>
  );
}
