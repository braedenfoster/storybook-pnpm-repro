# Storybook pnpm Preset Resolution Bug Reproduction

This repository demonstrates a bug in Storybook where preset resolution fails in pnpm monorepos.

## The Bug

Storybook's `core-server/load.ts` uses `dirname(builderName)` on a package name string instead of resolving the package path first:

```javascript
builderName && corePresets.push(join(dirname(builderName), "preset.js"))
```

When `builderName = "@storybook/builder-vite"`:
- `dirname("@storybook/builder-vite")` returns `"@storybook"` (string manipulation)
- Results in path: `"@storybook/preset.js"`
- pnpm's strict resolution cannot find this path

## Reproduction Steps

1. Install dependencies:
```bash
pnpm install
```

2. Install Playwright browsers:
```bash
pnpm exec playwright install chromium
```

3. Run the Storybook tests:
```bash
pnpm test:storybook
```

## Expected Result

Tests should run successfully.

## Actual Result

You will see the error:

```
▲  Failed to load preset: "@storybook/preset.js"

■  Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@storybook/preset.js'
```

This error occurs during Storybook configuration loading, before any tests can run.

## The Fix

Change `code/core/src/core-server/load.ts`:

```diff
- builderName && corePresets.push(join(dirname(builderName), "preset.js"))
+ builderName && corePresets.push(join(resolvePackageDir(builderName), "preset.js"))
```

This uses Storybook's existing `resolvePackageDir()` utility (already used in the same file for resolving the "storybook" package).

## Why This Affects pnpm

- npm/yarn use flat `node_modules` with looser resolution
- pnpm uses strict nested `.pnpm` structure  
- `dirname()` on a package name creates invalid paths
- Setting `shamefully-hoist=false` ensures strict pnpm behavior to reliably reproduce the bug

**Note:** The bug is in Storybook's code, not in pnpm. Using `shamefully-hoist=false` simply reveals the incorrect module resolution that Storybook is doing.

## Environment

- Node: v24.11.0
- pnpm: 10.22.0
- Storybook: 10.2.4
- Framework: Vue 3 + Vite
- Builder: @storybook/builder-vite (explicitly specified)
- Addon: @storybook/addon-vitest
