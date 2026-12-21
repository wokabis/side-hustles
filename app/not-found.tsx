import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="title-outline text-5xl">404</h1>
      <p className="lead">That page is not on the board.</p>
      <p className="mt-8"><Link className="btn" href="/">Back home</Link></p>
    </div>
  );
}
