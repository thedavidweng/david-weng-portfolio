# Content rules

## Content Architecture

### Single-Source Content (modify once, synced everywhere)

| Source File | Consumed By |
|---|---|
| `content/site.ts` | `src/layouts/HomeLayout.astro`, `src/islands/AgentView.tsx`, `src/pages/agent.ts`, `lib/site-markdown.ts`, `lib/llms-txt.ts`, `lib/jsonld.ts`. Includes `siteIdentity.location`, `siteIdentity.knowsAbout`, and `blogUrl` — edit here, every generator follows. |
| `content/projects.ts` | `src/pages/projects/*.astro`, `src/islands/AgentView.tsx`, `src/pages/agent.ts`, `lib/llms-txt.ts`, `lib/site-markdown.ts`, `src/layouts/HomeLayout.astro` (carousel via `buildCarouselProjects`) |
| `content/project-section.ts`, `content/project-detail.ts` | UI labels for the homepage carousel and project pages. Islands import labels from these, never from `content/projects.ts`, which drags every archive collection into the browser bundle. |
| `content/film-data.ts` | Film project detail pages, archive layouts |
| `content/archives/*.ts` | Archive project pages, agent project listings |
| `lib/site-config.ts` | `SITE_URL`, `SITEMAP_URL`, `AGENT_ENDPOINTS` — single source for URL constants and the machine-readable endpoint table (also imported by `astro.config.mjs`) |
| `lib/agent-content.ts` | Hub turning `content/*` into agent-facing data and markdown fragments (`buildAgentData`, `buildAgentEndpointPayload`, `formatServices/Projects/About/Endpoints`) |
| `lib/responsive-srcset.ts` | `RESPONSIVE_WIDTHS`, `MIN_ORIGINAL_WIDTH` — imported by both the runtime srcset builders and `scripts/generate-responsive-images.mjs` (no manual sync) |
| `lib/url.ts` | `getHostname` — defensive hostname extraction used by ProjectLayout, ArchiveMediaWall |
| `src/icons.ts` | Shared SVG icons: `ICONS` map rendered by `src/components/Icon.astro` (header, palette, contact, software page), plus path constants for ArchiveMediaWall, ProjectExternalLinkButton, ProjectMediaLightbox |
| `content/software.ts` | `/software/` page (`src/layouts/SoftwareLayout.astro`), agent endpoints (`formatSoftware`, `buildAgentData().software`), `lib/llms-txt.ts`, palette index |
| `lib/search-index.ts` | Server-built ⌘K palette index embedded as JSON by `src/components/CommandPalette.astro`; the browser only loads `lib/palette-search.ts` |
| `src/scripts/*.ts` | Plain client scripts: `theme` (light/dark + circular view transition), `palette`, `ui` (copy buttons, frame-card spotlight), `github-live` (homepage status pill and software page), `stems` (software page). See `docs/adr/0008`; visual language in `DESIGN.md` and `docs/adr/0009`. |

There is no dual-maintenance content: `lib/jsonld.ts` derives `knowsAbout` and `sameAs` from `content/site.ts`, and all generators (`lib/llms-txt.ts`, `lib/site-markdown.ts`, `src/islands/AgentView.tsx`) derive services, location, blog URL, and the endpoint list from `content/site.ts` + `lib/site-config.ts`.

### Archive Collections

`content/archives/*.ts` map media files stored under `public/projects/<storage-path>` by filename; semantic metadata (titles, captions, order) lives in the collection, never in filenames. Each group's storage path comes from `archiveStoragePathMap` in `content/archives/_shared.ts` — never hardcode storage paths in comments or docs.

## Modification Checklist

### When adding, removing, or renaming a project

- [ ] Update `content/projects.ts` (canonical source — the homepage carousel, agent endpoints, and markdown generators all derive from it)
- [ ] Verify `lib/llms-txt.ts` auto-renders the new project
- [ ] Verify `lib/site-markdown.ts` auto-renders the new project (`/index.md` + `/llms-full.txt`)
- [ ] Verify `src/pages/agent.ts` auto-includes the new project
- [ ] Verify `src/islands/AgentView.tsx` auto-includes the new project
- [ ] If the project has a film detail page, check `content/film-data.ts`
- [ ] If the project has an archive, check `content/archives/*.ts`

### When modifying services (What I Do)

- [ ] Update `content/site.ts` → `servicesContent.items` (canonical source)
- [ ] Verify agent endpoints auto-render new services
- [ ] If the service represents a **new domain** not in the existing 7 topics, update `content/site.ts` → `siteIdentity.knowsAbout`

### When modifying identity (name, roles, location, contact)

- [ ] Update `content/site.ts` → `siteIdentity`, `contactContent`, `heroContent` (canonical source)
- [ ] Verify `lib/jsonld.ts` → `buildPersonSchema` and `buildOrganizationSchema` still accurate
