// Trigger for the Turbopack codegen bug (see README). Lazily import()-ed by
// app/page.jsx so it lands in its own chunk. All three imports are LOAD-BEARING
// — removing any one makes the bug disappear. The symbols are unused; `export`
// just keeps them from being tree-shaken.

import { builder } from '@builder.io/sdk';
import { CommerceLayer } from '@commercelayer/sdk';
import { authenticate } from '@commercelayer/js-auth';

export const used = [builder, CommerceLayer, authenticate];
