import { getArticles } from "@/lib/data";

export const dynamic = "force-static"; // written to out/api/articles.json at build time
export const GET = () => Response.json(getArticles());
