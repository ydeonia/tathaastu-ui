// Makes dist/styles.css and showcase/index.html: one file with everything inside, so it opens anywhere, also from disk.
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const root = new URL('..', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const css = read('web/src/tokens.css') + '\n' + read('web/src/ui.css');
writeFileSync(new URL('dist/styles.css', root), css);

const out = await build({
  stdin: { contents: read('showcase/showcase.tsx'), loader: 'tsx', resolveDir: new URL('showcase', root).pathname.replace(/^\/([A-Za-z]:)/, '$1').replace(/%20/g, ' ') },
  bundle: true, minify: true, write: false, format: 'iife', jsx: 'automatic', target: 'es2020', define: { 'process.env.NODE_ENV': '"production"' },
});
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
writeFileSync(new URL('showcase/index.html', root), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tathaastu UI</title>
<meta name="description" content="Glass cards and springy buttons for React, plain CSS and Flutter. Press everything, change the colour, try dark mode.">
<style>
${css}
${read('showcase/showcase.css')}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`);
console.log('Wrote dist/styles.css and showcase/index.html');
