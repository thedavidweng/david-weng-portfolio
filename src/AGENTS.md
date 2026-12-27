# Pages, islands and endpoints

Islands import labels from `content/project-section.ts` and `content/project-detail.ts`, never from `content/projects.ts`, which drags every archive collection into the browser bundle.

## Agent-Visible Endpoints

| Endpoint | Format | Purpose | Human Equivalent |
|---|---|---|---|
| `/?mode=agent` | HTML (semantic, **requires JavaScript**) | Agent-optimized homepage view via `AgentModeGate` island | `src/layouts/HomeLayout.astro` (rendered at `/` and `/zh/`) |
| `/agent` | `application/json` | Machine-readable site data (en + zh in `locales`) | Same as above |
| `/llms.txt` | `text/plain` | LLM discovery file (AI equivalent of robots.txt) | Homepage overview |
| `/llms-full.txt` | `text/plain` | Complete site docs in one file | Entire site |
| `/index.md` | `text/markdown` | Markdown version of English homepage | Homepage |
| `/zh/index.md` | `text/markdown` | Markdown version of Chinese homepage | Chinese homepage |
| `/projects/:slug.md` | `text/markdown` | Markdown version of English project page | Project detail |
| `/zh/projects/:slug.md` | `text/markdown` | Markdown version of Chinese project page | Chinese project detail |

**Important:** `/?mode=agent` requires client-side JavaScript. Non-JS agents should use `/agent` (JSON), `/llms.txt`, `/index.md`, or other explicit `.md` URLs. Content negotiation via `Accept: text/markdown` headers has been removed — agents must request `.md` URLs directly.

## File Inventory

### Human-Visible Pages

| File | Description |
|---|---|
| `src/pages/index.astro` | English homepage (`/`) |
| `src/pages/zh/index.astro` | Chinese homepage (`/zh/`) |
| `src/pages/projects/[slug].astro` | English project detail |
| `src/pages/zh/projects/[slug].astro` | Chinese project detail |
| `src/pages/software.astro`, `src/pages/zh/software.astro` | Open source software page (`SoftwareLayout`) |

### React Islands

| File | Description |
|---|---|
| `src/islands/ArchiveMediaWall.tsx` | Archive photo wall (`react-photo-album` rows layout) |
| `src/islands/FilmMediaRail.tsx` | Horizontal film stills / posters rail |
| `src/islands/ProjectMediaLightbox.tsx` | Image preview overlay via `yet-another-react-lightbox` + Zoom plugin (pinch/double-tap zoom, carousel nav) |

### Agent-Visible Routes

| File | Description |
|---|---|
| `src/islands/AgentModeGate.tsx` | `?mode=agent` client gate (requires JS) |
| `src/islands/AgentView.tsx` | Full agent HTML panel (used by `AgentModeGate`) |
| `src/pages/agent.ts` | `/agent` JSON endpoint (`lib/agent-content.ts`, en + zh) |
| `src/pages/llms.txt.ts` | `/llms.txt` — `lib/llms-txt.ts`, auto-generated from `content/*` |
| `src/pages/llms-full.txt.ts` | `/llms-full.txt` — `lib/site-markdown.ts` |
| `src/pages/index.md.ts` | `/index.md` — `lib/site-markdown.ts` |
| `src/pages/zh/index.md.ts` | `/zh/index.md` — `lib/site-markdown.ts` |
| `src/pages/projects/[slug].md.ts` | `/projects/:slug.md` — `lib/project-md.ts` + `lib/project-pages.ts` |
| `src/pages/zh/projects/[slug].md.ts` | `/zh/projects/:slug.md` — same modules, zh locale |

### Schema & Metadata

| File | Description |
|---|---|
| `lib/jsonld.ts` | Schema.org JSON-LD builders |
| `src/layouts/BaseLayout.astro` | Injects Person + WebSite JSON-LD |
| `@astrojs/sitemap` | Sitemap generator (excludes `.md` and `/agent`) |
| `scripts/write-headers.mjs` | Security + agent Link headers in the Cloudflare asset output `_headers` |

## Testing Agent Content

```bash
bun run dev

curl -s "http://localhost:4321/agent" | jq '.locales.en.projects | length'
curl -s "http://localhost:4321/llms.txt" | grep -c "https://davidweng.eu.org/projects/"
curl -s "http://localhost:4321/llms-full.txt" | head -n 20
curl -s "http://localhost:4321/index.md" | head -n 10
```
