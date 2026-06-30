# Turbopack emits invalid JS (`Identifier 'x' has already been declared`)

`next build` (Turbopack, the Next 16 default) exits 0 but emits a chunk with a **duplicate
top-level identifier** — syntactically invalid JS. In the browser the `import()` of that
chunk throws `SyntaxError: Identifier 'x' has already been declared`. webpack is fine.
Deterministic — every build.

Minimal: a three-file app + three public deps, no private code. The malformed chunk is
`app/trigger.js`.

## Reproduce

```bash
npm install
npm run build && npm run check-chunks              # Turbopack -> exit 1, "INVALID: …"
npx next build --webpack && npm run check-chunks   # webpack   -> exit 0
```

## Why it happens

`app/trigger.js` does nothing but import one symbol from each of three packages and
reference them so they aren't tree-shaken:

```js
import { builder } from '@builder.io/sdk';
import { CommerceLayer } from '@commercelayer/sdk';
import { authenticate } from '@commercelayer/js-auth';
export const used = [builder, CommerceLayer, authenticate];
```

Turbopack scope-hoists the three packages into one merged module and its renamer emits two
top-level `x` in that shared scope:

```js
"use strict";let x; …
… var x=class extends d{…super("Token expired")…}   // js-auth's TokenError
```

`let x` + `var x` in one scope = `SyntaxError`. The source is valid (`node --check
app/trigger.js` passes) — the merge + rename introduces the duplicate. Removing **any one**
of the three imports makes the bug disappear.

## Environment

- next **16.2.9** (latest stable) and **16.3.0-canary.71** — not fixed upstream. node v22+.
- Toolchain-independent (react 18/19, TS 5/6; the repo itself is plain JS): only Turbopack
  vs `--webpack` changes the outcome.
- Non-fix: `transpilePackages` over all three deps. Workaround: build `--webpack`, keep
  `next dev` on Turbopack.

## Related

From a real app that broke on a Next 15 → 16 migration. vercel/next.js #83352 (closed) —
same `Identifier 'x' has already been declared` codegen, triggered by a different package.
