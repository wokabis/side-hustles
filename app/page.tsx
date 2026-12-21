import Link from "next/link";
import type { Metadata } from "next";
import IdeaGrid from "@/components/IdeaGrid";
import ContactForm from "@/components/ContactForm";
import JsonLd from "@/components/JsonLd";
import { getArticles, getIdeas, getSite } from "@/lib/data";
import { abs, buildMeta, graph } from "@/lib/seo";

const site = getSite();
export const metadata: Metadata = buildMeta({
  title: `${site.name}: 6 Ways to Boost Your Income`,
  description: site.description,
  path: "/",
});

const Wrap = ({ children }: { children: React.ReactNode }) => <div className="mx-auto max-w-4xl px-4 sm:px-8">{children}</div>;

export default function Home() {
  const ideas = getIdeas();
  const latest = getArticles().slice(0, 3);
  return (
    <>
      <JsonLd data={graph(
        { "@type": "WebPage", "@id": `${abs("/")}#webpage`, url: abs("/"), name: `${site.name}: 6 Ways to Boost Your Income`, description: site.description, isPartOf: { "@id": `${abs("/")}#website` }, inLanguage: "en", dateModified: site.updated },
        { "@type": "ItemList", name: "Side hustle ideas", itemListElement: ideas.map((i, n) => ({ "@type": "ListItem", position: n + 1, url: abs(`/ideas/${i.slug}/`), name: i.title })) },
      )} />
      <section id="home" className="py-[clamp(34px,7vw,64px)]">
        <Wrap>
          <h1 className="title-outline text-[clamp(1.8rem,9vw,4rem)]">
            <span className="text-orange-500">Side</span> <span className="text-red-500">Hustle</span> <span className="text-yellow-400">Ideas:</span>
            <span className="mt-1 block"><span className="text-sky-500">Boost</span> <span className="text-emerald-600">Your Income!</span></span>
          </h1>
          <p className="lead">Six simple ways to earn extra money around your schedule. Pick one that fits your skills and start this week.</p>
          <p className="mt-8 text-center"><a className="btn" href="#ideas">See the ideas</a></p>
        </Wrap>
      </section>

      <section id="ideas" className="py-[clamp(34px,7vw,64px)]">
        <Wrap>
          <h2 className="title-outline text-[clamp(1.5rem,7vw,2.6rem)]"><span className="text-sky-500">Pick your</span> <span className="text-orange-500">hustle</span></h2>
          <p className="lead">Tap a sticker for a quick look, or open it for the full guide.</p>
          <IdeaGrid ideas={ideas} />
        </Wrap>
      </section>

      <section id="start" className="py-[clamp(34px,7vw,64px)]">
        <Wrap>
          <h2 className="title-outline text-[clamp(1.5rem,7vw,2.6rem)]"><span className="text-emerald-600">Start earning</span> <span className="text-yellow-400">extra today</span></h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {[["Choose one", "Match an idea to your skills, free hours and equipment."], ["Start small", "Take your first client, order or job before you invest in anything."], ["Keep records", "Track what you earn and spend, and check local rules and taxes."]].map(([t, d], n) => (
              <li key={t} className="panel !p-4">
                <span className="mb-2 grid size-9 place-items-center rounded-full bg-orange-500 font-bold text-white">{n + 1}</span>
                <h3 className="text-lg font-bold">{t}</h3><p>{d}</p>
              </li>
            ))}
          </ol>
        </Wrap>
      </section>

      {latest.length > 0 && (
        <section id="guides" className="py-[clamp(34px,7vw,64px)]">
          <Wrap>
            <h2 className="title-outline text-[clamp(1.5rem,7vw,2.6rem)]"><span className="text-red-500">Latest</span> <span className="text-sky-500">guides</span></h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {latest.map((a) => (
                <li key={a.slug} className="panel !p-4">
                  <h3 className="font-bold"><Link href={`/articles/${a.slug}/`} className="hover:underline">{a.title}</Link></h3>
                  <p className="mt-1 text-sm">{a.description}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-center"><Link className="btn" href="/articles/">All guides</Link></p>
          </Wrap>
        </section>
      )}

      <section id="contact" className="py-[clamp(34px,7vw,64px)]">
        <Wrap>
          <h2 className="title-outline text-[clamp(1.5rem,7vw,2.6rem)]"><span className="text-red-500">Get</span> <span className="text-sky-500">in touch</span></h2>
          <ContactForm />
        </Wrap>
      </section>
    </>
  );
}
