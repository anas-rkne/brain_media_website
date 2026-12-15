/**
 * Compiles `app/styles/picture-rail.source.css` into the committed stylesheet
 * the site imports. The component ships Tailwind class strings, but this app
 * has no Tailwind pipeline of its own — this scoped compile is the whole
 * bridge, and it deliberately leaves preflight out so no other section moves.
 */
import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(root, 'app', 'styles', 'picture-rail.source.css');
const outputPath = path.join(root, 'app', 'styles', 'picture-rail.css');

const source = await readFile(sourcePath, 'utf8');
const result = await postcss([tailwind()]).process(source, {
  from: sourcePath,
  to: outputPath,
});

if (result.css.length < 5_000 || !result.css.includes('.bg-background')) {
  throw new Error('[picture-rail] compile produced no utilities — check the @source path');
}

await writeFile(outputPath, result.css, 'utf8');
console.log(`[picture-rail] ${(result.css.length / 1024).toFixed(1)} kB → app/styles/picture-rail.css`);
