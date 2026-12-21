import { getIdeas } from "@/lib/data";

export const dynamic = "force-static"; // written to out/api/ideas.json at build time
export const GET = () => Response.json(getIdeas());
