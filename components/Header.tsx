"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/#ideas", label: "Ideas" },
  { href: "/articles/", label: "Guides" },
  { href: "/#start", label: "Get started" },
  { href: "/#contact", label: "Contact" },
];

export default function Header({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, []);
  return (
    <header className="sticky top-0 z-30 bg-ink text-white shadow-lg pt-[env(safe-area-inset-top)]">
      <div className="relative mx-auto flex h-[60px] max-w-4xl items-center gap-3 px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold whitespace-nowrap">
          <span aria-hidden className="grid size-7 place-items-center rounded-full bg-yellow-300 text-ink">$</span>
          {name}
        </Link>
        <nav aria-label="Main" className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-t border-white/20 bg-ink px-4 pb-3 sm:static sm:ml-auto sm:flex sm:flex-row sm:gap-6 sm:border-0 sm:bg-transparent sm:p-0`}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
              className="border-b border-white/15 py-3.5 font-medium sm:border-0 sm:py-2 sm:hover:underline sm:decoration-yellow-300 sm:underline-offset-8">
              {n.label}
            </Link>
          ))}
        </nav>
        <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}
          className="ml-auto grid size-[42px] place-items-center rounded-xl border-2 border-white/40 sm:hidden">
          <span className="block h-0.5 w-[18px] bg-white shadow-[0_6px_0_#fff,0_-6px_0_#fff]" />
        </button>
      </div>
    </header>
  );
}
