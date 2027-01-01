# 0011 — Type-check Astro with TypeScript 7

**Status:** accepted · **Date:** 2027-01-01

## Context

`astro check` does not support TypeScript 7. TypeScript 7.1 supports content mappers, and `@astrojs/ts-content-mapper` lets both `tsc` and `bun check` check `.astro` files.

The global `@emnapi/runtime` override pins 1.11.2. `@astrojs/astro2tsx` 0.1.6 requires 2.0.0-beta.3; with the older runtime its WebAssembly exports are undefined and every Astro file fails to convert.

## Decision

Run `astro sync`, then `tsc` and `bun check` with the Astro content mapper. Use a scoped override so `@astrojs/astro2tsx` 0.1.6 gets the runtime it declares, while preserving the global override for other packages.

## Consequences

- Both type checkers still check Astro frontmatter and template expressions.
- Content mappers execute code from the installed dependencies and require `--runExternalCode`.
- If the content mapper upgrades to a different `@astrojs/astro2tsx` version, revisit the scoped override.

- `astro sync` runs in its own script because Knip mistakes a single script containing both `astro sync` and `bun check` for `astro check`.
