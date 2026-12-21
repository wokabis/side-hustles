# Side Hustle Ideas (Next.js 16 + Tailwind CSS 4)

Static one-page site with per-idea and per-article pages, JSON data, JSON-LD structured data and daily automated content.

## Run
```bash
npm install
npm run dev
# production build (static export into ./out)
NEXT_PUBLIC_SITE_URL=https://you.github.io/repo NEXT_PUBLIC_BASE_PATH=/repo npm run build
npm run seo:check
```

## Structure
- `data/*.json` – all content: `ideas.json`, `articles.json`, `site.json`, `analytics.json`, `research-log.json`
- `app/api/ideas.json`, `app/api/articles.json` – route handlers exported as static JSON (`/api/ideas.json`)
- `app/ideas/[slug]`, `app/articles/[slug]` – `generateStaticParams` pages with metadata + JSON-LD (HowTo, Article, FAQPage, BreadcrumbList, ItemList, WebSite, Organization)
- `app/sitemap.ts`, `app/robots.ts`, `app/feed.xml`, `app/manifest.ts`
- `scripts/validate-seo.mjs` – offline gate (title/description length, one h1, canonical, OG/Twitter, JSON-LD parse, sitemap match)

## Test SEO
After deploy, paste URLs into Google Rich Results Test (https://search.google.com/test/rich-results) and the Schema Markup Validator (https://validator.schema.org/). Submit `sitemap.xml` in Search Console.

## GitHub Pages
1. Push to `main`. Settings > Pages > Source: **GitHub Actions**.
2. `deploy.yml` builds, runs the SEO gate and deploys. Project sites get `/repo` as base path automatically; set repo variable `CUSTOM_DOMAIN` for a custom domain.

## Daily automation (`daily-update.yml`)
1. Optional analytics: create a free GoatCounter site. Set repo **variable** `GOATCOUNTER_SITE` (subdomain) and **secret** `GOATCOUNTER_TOKEN` (API token with statistics read access). The same variable adds the tracking script to the site.
2. `npm run daily` asks the OpenAI-compatible endpoints (Kilo, Pollinations, APISFreeLLM, VLM Gateway, OVH, in that order) for new topics, rejects duplicates (title similarity, slug, 4-word shingle overlap with existing text), writes one article, fetches a Pollinations hero image, reorders featured ideas by analytics, and writes `reports/YYYY-MM-DD.md`.
3. The job only commits if the build and SEO gate pass, then triggers `deploy.yml`.
4. The workflow edits **data and config only**, never source code. Code-level suggestions go in the daily report for human review.

Optional env: `NEXT_PUBLIC_CONTACT_EMAIL` (variable `CONTACT_EMAIL`) enables the contact form's mailto action.


---
## Sonnet 5.5 Q&A

### QUESTION

now convert it annd provide zip to nextjs 16.x latest, TailwindCSS latest, use api folder and JSON files data, and add extremely high SEO standdars testable via Google's or schema.org's markup tools (e.g generateStaticparamsx), then a github actions workflows for deployment to static folder ready for .github.io pages. then another actions for scheduled research and updating the code and and content daily from its frontend analytics and automated research of this sites content (no duplication) use the LLM APIs. OpenAI custom Endpoints
1. KILO
Endpoint(s): https://api.kilo.ai/api/gateway/
Models: openrouter/free, kilo-auto/free

2. POLLINATIONS
Endpoint(s): https://text.pollinations.ai/openai, GET https://image.pollinations.ai/prompt/{prompt} returns a JPEG (`max 768x768` area, `?width=`, `?height=`, `?seed=42`, `?safe=false`, small watermark)
Models: GET https://text.pollinations.ai/models, returns active anonymous model array (`openai-fast` which is in reality gpt-6-luna-classic)

3. APISFREELLM
Endpoint(s): https://api.apisfreellm.com/v1
Free model: 'free-ai'

4. VLM GATEWAY
Endpoint(s): https://gateway.vlm.run/v1/openai/
Models: google/diffusiongemma-26b-a4b-it, qwen/qwen3.5-0.8b

5. OVH CLOUD
Endpoint(s): https://oai.endpoints.kepler.ai.cloud.ovh.net/v1
Models: Qwen3.8-27B\

### ANSWER

The project is in `side-hustle-nextjs.zip`: Next.js 16.5.3, Tailwind CSS 4.3, React 19, with JSON data and the two workflows.

I built it in the sandbox as a static export and confirmed the SEO checks pass, including with a test article added. I could not reach the LLM endpoints or GoatCounter from the sandbox, so the daily job has not run against real services. Run `daily-update.yml` once manually to see which providers respond.

**Site**
- All content is in `data/*.json`. `app/api/ideas.json` and `app/api/articles.json` are exported at build time as `/api/ideas.json` and `/api/articles.json`.
- `generateStaticParams` builds a page for each idea and each article, and the home popups link to the full guide pages. I used a tiny font package so the build needs no network.
- Each page gets canonical, Open Graph and Twitter tags, plus a sitemap, `robots.txt`, an RSS feed and a manifest. Schema.org markup covers WebSite, Organization, ItemList, HowTo, Article, FAQPage and BreadcrumbList.
- `npm run seo:check` fails the build on a bad title or description length, a missing or duplicate canonical, anything other than one h1, invalid JSON-LD, or a sitemap mismatch.
- After deploying, test live URLs in Google's Rich Results Test and validator.schema.org. Google no longer shows rich results for HowTo and FAQ on most sites, though they remain valid schema.org.
- While there are no articles yet, `/articles/_placeholder/` is generated as a noindex 404-style page. Next needs at least one route when exporting. Your first generated article makes it unnecessary.

**Workflows**
- **Deploy:** `deploy.yml` runs on push to `main`, builds, runs the SEO check and deploys to Pages. It sets the base path automatically for a project site, or you can set a `CUSTOM_DOMAIN` repo variable.
- **Daily update:** `daily-update.yml` fetches analytics, researches a topic, writes one article and a Pollinations image, runs the build and SEO gate, commits only if they pass, then triggers the deploy. Daily duplicate checks cover topic similarity, slug and text overlap with existing pages.
- **Provider order:** Kilo, Pollinations, APISFreeLLM, VLM Gateway, then OVH. If one fails, the next is tried. I used the model names you gave. If "Qwen3.8-27B" or any other model name is rejected, change it in `scripts/llm.mjs`.

**Things to know**
- **Analytics:** a static site can't collect its own, so I used GoatCounter (free). Set the repo variable `GOATCOUNTER_SITE` and the secret `GOATCOUNTER_TOKEN`. Without them the job still runs on content research only. The GoatCounter API calls are written from memory, so confirm them against its docs.
- **Code updates:** the daily job changes only data, featured-idea order by views, images and a `reports/` file. I did not let anonymous models rewrite source code and auto-publish it. Code-level suggestions go in the daily report for you to review.
- **Content quality:** free models can produce weak or inaccurate text. The job validates structure and rejects duplicates, but it does not fact-check, so skim the `reports/` entries and new articles.
- **Contact form:** it opens a `mailto:` link if you set `CONTACT_EMAIL` as a repo variable, and otherwise only shows a thank-you message.
- **Images:** the home page uses SVG icons, not photos, and `og.png` and `icon.png` are simple generated placeholders. Replace them before launch.

---