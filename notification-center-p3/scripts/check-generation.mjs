import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {build}=createRequire(require.resolve('vite/package.json'))('esbuild');
await build({entryPoints:['tests/generation.test.ts'],bundle:true,platform:'node',format:'esm',outfile:'work/generation-check.mjs',banner:{js:'globalThis.window={localStorage:{getItem(){return null},setItem(){},removeItem(){}}};'}});
await import('../work/generation-check.mjs');
