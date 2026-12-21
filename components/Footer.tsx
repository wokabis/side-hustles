import Link from "next/link";
import { getSite } from "@/lib/data";

export default function Footer() {
  const s = getSite();
  return (
    <footer className="bg-ink text-white pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-7">
      <div className="mx-auto max-w-4xl px-4 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-5">
          <p><strong>{s.name}</strong><br />{s.handle}</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/" className="hover:underline">Home</Link>
            <Link href="/#ideas" className="hover:underline">Ideas</Link>
            <Link href="/articles/" className="hover:underline">Guides</Link>
            <Link href="/#start" className="hover:underline">Get started</Link>
            <Link href="/#contact" className="hover:underline">Contact</Link>
            <a href="/feed.xml" className="hover:underline">RSS</a>
          </nav>
        </div>
        <p className="mt-5 text-sm opacity-70">© {new Date().getFullYear()} {s.name}. Earnings vary and are not guaranteed.</p>
      </div>
    </footer>
  );
}
