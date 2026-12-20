#!/usr/bin/env node

import { isOlderThan, minimumNodeVersion } from "./runtime/node-version.mjs";

const minimum = minimumNodeVersion();
if (isOlderThan(process.versions.node, minimum)) {
  console.error(`gitpagedocs needs Node.js ${minimum} or newer; this is ${process.version}.`);
  process.exit(1);
}

// The sources are TypeScript: they are loaded as they are, in this same process.
const { register } = await import("tsx/esm/api");
register();
const { main } = await import("./src/main.ts");
process.exitCode = await main(process.argv.slice(2));
