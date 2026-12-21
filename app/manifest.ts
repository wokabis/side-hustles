import type { MetadataRoute } from "next";
import { getSite } from "@/lib/data";
import { asset } from "@/lib/seo";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const s = getSite();
  return {
    name: s.name, short_name: "Side Hustles", description: s.description,
    start_url: asset("/"), display: "standalone", background_color: "#c8905a", theme_color: "#1d2a4a",
    icons: [{ src: asset("/icon.png"), sizes: "512x512", type: "image/png" }],
  };
}
