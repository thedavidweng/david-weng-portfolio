# Tests

## Testing Layout

Vitest runs two projects (`vitest.config.ts`): `unit` (jsdom) for lib modules and React islands, and `pages` (node) for `tests/pages/`, which render the shipping `.astro` layouts through the Astro Container API via `tests/helpers/render-astro.ts` — there are no hand-maintained page fixtures (see `docs/adr/0004`). Structure belongs in page tests; hydrated behavior belongs in island tests.
