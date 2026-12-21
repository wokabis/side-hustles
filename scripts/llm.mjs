// Anonymous OpenAI-compatible providers, tried in order until one returns usable output.
// Optional keys can be supplied via env (e.g. KILO_API_KEY) but none are required.
const PROVIDERS = [
  { name: "kilo", url: "https://api.kilo.ai/api/gateway/chat/completions", models: ["kilo-auto/free", "openrouter/free"], key: process.env.KILO_API_KEY },
  { name: "pollinations", url: "https://text.pollinations.ai/openai", models: ["openai-fast"] },
  { name: "apisfreellm", url: "https://api.apisfreellm.com/v1/chat/completions", models: ["free-ai"], key: process.env.APISFREELLM_API_KEY },
  { name: "vlm", url: "https://gateway.vlm.run/v1/openai/chat/completions", models: ["qwen/qwen3.5-0.8b", "google/diffusiongemma-26b-a4b-it"], key: process.env.VLM_API_KEY },
  { name: "ovh", url: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions", models: ["Qwen3.8-27B"], key: process.env.OVH_API_KEY },
];

async function call(p, model, messages, timeoutMs) {
  const res = await fetch(p.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(p.key ? { Authorization: `Bearer ${p.key}` } : {}) },
    body: JSON.stringify({ model, messages, temperature: 0.7 }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  if (!text || typeof text !== "string") throw new Error("empty response");
  return text;
}

/** Pull the first JSON object/array out of a model reply (handles ```json fences and chatter). */
export function extractJson(text) {
  const t = text.replace(/```(?:json)?/gi, "").trim();
  const start = t.search(/[\[{]/);
  if (start < 0) throw new Error("no JSON found");
  const open = t[start], close = open === "{" ? "}" : "]";
  const end = t.lastIndexOf(close);
  return JSON.parse(t.slice(start, end + 1));
}

/** Ask for JSON. `validate(obj)` must return true or throw; failures fall through to the next provider/model. */
export async function askJson(system, user, validate = () => true) {
  const messages = [{ role: "system", content: system }, { role: "user", content: user }];
  const errors = [];
  for (const p of PROVIDERS) {
    for (const model of p.models) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const obj = extractJson(await call(p, model, messages, 90_000));
          if (validate(obj) === false) throw new Error("validation failed");
          console.log(`LLM ok: ${p.name}/${model}`);
          return obj;
        } catch (e) {
          errors.push(`${p.name}/${model}: ${e.message}`);
        }
      }
    }
  }
  throw new Error("All providers failed:\n" + errors.join("\n"));
}
