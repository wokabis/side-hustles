"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import Icon from "./Icon";

type Item = { slug: string; title: string; subtitle: string; color: string; icon: string; description: string; steps: string[]; fit: string };

export default function IdeaGrid({ ideas }: { ideas: Item[] }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const last = useRef<HTMLElement | null>(null);
  const [cur, setCur] = useState<Item | null>(null);

  const open = (e: React.MouseEvent<HTMLAnchorElement>, it: Item) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // keep normal link behaviour
    e.preventDefault();
    last.current = e.currentTarget;
    setCur(it);
    dlg.current?.showModal();
  };
  const close = () => { dlg.current?.close(); last.current?.focus(); };

  return (
    <>
      <ul className="mx-auto mt-8 grid max-w-[280px] grid-cols-1 gap-4 min-[521px]:max-w-none min-[521px]:grid-cols-3 sm:gap-7">
        {ideas.map((it) => (
          <li key={it.slug}>
            <Link href={`/ideas/${it.slug}/`} onClick={(e) => open(e, it)} style={{ background: it.color }}
              className="sticker flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-full border-[clamp(5px,1.4vw,9px)] border-white p-[12%_10%_10%] text-center text-ink shadow-[0_8px_14px_#0004] transition hover:-rotate-3 hover:scale-105 focus-visible:-rotate-3 focus-visible:scale-105 motion-reduce:transition-none">
              <Icon name={it.icon} className="h-auto w-[46%]" />
              <b className="text-[clamp(.62rem,2.7vw,1.05rem)] leading-tight uppercase">{it.title}</b>
              <small className="text-[clamp(.55rem,2.3vw,.85rem)] leading-tight">({it.subtitle})</small>
            </Link>
          </li>
        ))}
      </ul>

      <dialog ref={dlg} aria-labelledby="idea-dt" onClick={(e) => e.target === dlg.current && close()}
        className="m-auto max-h-[calc(100%-24px)] w-[min(460px,calc(100%-24px))] overflow-auto rounded-[20px] border-4 border-ink bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/80">
        {cur && (
          <div>
            <div className="relative px-4 pb-3.5 pt-5 text-center" style={{ background: cur.color }}>
              <button type="button" onClick={close} aria-label="Close"
                className="absolute right-2.5 top-2.5 size-9 rounded-full border-2 border-ink bg-white text-xl leading-none">×</button>
              <Icon name={cur.icon} className="mx-auto h-auto w-[72px]" />
              <h3 id="idea-dt" className="mt-1.5 text-[1.35rem] font-bold leading-tight uppercase">{cur.title}</h3>
            </div>
            <div className="px-5 pb-6 pt-4">
              <p className="mb-3">{cur.description}</p>
              <h4 className="mb-1.5 mt-3.5 font-bold uppercase">How to start</h4>
              <ol className="list-decimal space-y-1 pl-5">{cur.steps.map((s) => <li key={s}>{s}</li>)}</ol>
              <h4 className="mb-1.5 mt-3.5 font-bold uppercase">Good fit if</h4>
              <p>You {cur.fit}</p>
              <Link href={`/ideas/${cur.slug}/`} className="btn mt-5 block w-full text-center">Read the full guide</Link>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
