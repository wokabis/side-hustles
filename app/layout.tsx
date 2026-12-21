import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource-variable/fredoka";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { getSite } from "@/lib/data";
import { SITE_URL, abs, asset, graph, publisher } from "@/lib/seo";

const site = getSite();
const GC = process.env.NEXT_PUBLIC_GOATCOUNTER; // e.g. "mysite" -> https://mysite.goatcounter.com

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL + "/"),
  title: { default: `${site.name}: 6 Ways to Boost Your Income`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  alternates: { types: { "application/rss+xml": abs("/feed.xml") } },
  icons: { icon: asset("/icon.png"), apple: asset("/icon.png") },
  manifest: asset("/manifest.webmanifest"),
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1d2a4a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <JsonLd data={graph(
          publisher(),
          { "@type": "WebSite", "@id": `${abs("/")}#website`, url: abs("/"), name: site.name, description: site.description, inLanguage: "en", publisher: { "@id": `${abs("/")}#org` } },
        )} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
        <Header name={site.name} />
        <main id="main">{children}</main>
        <Footer />
        {GC && <Script strategy="afterInteractive" src="https://gc.zgo.at/count.js" data-goatcounter={`https://${GC}.goatcounter.com/count`} />}
      </body>
    </html>
  );
}
