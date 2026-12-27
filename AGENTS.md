# Agent Guidelines — David Weng Portfolio

Static Astro + React site for human visitors and AI agents. Both views draw from the same content sources: edit `content/*` once and every generator follows; never maintain a second copy.

- Run `mise run gate` before every push (`hk.pkl` enforces this on `pre-push`).
- Standards baseline: `thedavidweng/home` (`docs/standards.md`).
- Issues: GitHub Issues via `gh`; triage labels needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix.

## Read before changing

| Area | Read |
| --- | --- |
| Projects, services, identity, archives | [content/AGENTS.md](content/AGENTS.md) |
| Pages, islands, agent endpoints, and their `lib/` generators | [src/AGENTS.md](src/AGENTS.md) |
| Tests | [tests/AGENTS.md](tests/AGENTS.md) |
| Toolchain versions, scripts, previews, Cloudflare | [docs/deployment.md](docs/deployment.md) |
| Visual language | [DESIGN.md](DESIGN.md) |

## Coding Conventions

1. **No comments unless a constraint cannot be expressed in code** (the bar: a browser-quirk note that stops someone "fixing" it back into a bug). Machine-read directives (JSDoc types, `/// <reference>`, `@ts-expect-error` with reason) are not comments. Enforced by `tests/comment-policy.test.ts` and `bun lint` (rules in `bunfig.toml`).
2. **Rationale goes to `docs/adr/NNNN-slug.md`** (sequential, see ADR 0001), not inline.
3. **Minimize line count without hurting readability.** Delete code rather than document it; inline single-use abstractions; no code golf.

## One-way doors

- The site is assets-only Workers Static Assets: never add Wrangler, a `wrangler.jsonc`, or a Worker entrypoint, and keep `assets.htmlHandling` at `"auto-trailing-slash"` (`"none"` breaks every clean URL).
- Node floats on the latest LTS through `mise.toml`: no `.nvmrc`, `.node-version`, fnm, nvm, or fixed Node version.
