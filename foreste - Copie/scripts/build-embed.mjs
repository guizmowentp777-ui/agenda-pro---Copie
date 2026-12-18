import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist-embed', 'assets');
const outputHtmlPath = path.resolve(projectRoot, '..', 'Mon_Systeme_De_Vie', 'forest_game.html');

const jsPath = path.join(distDir, 'forest.js');
const cssFiles = fs.readdirSync(distDir).filter((f) => f.endsWith('.css'));
if (!fs.existsSync(jsPath)) {
  throw new Error(`Missing built JS bundle at ${jsPath}`);
}
if (cssFiles.length === 0) {
  throw new Error(`Missing built CSS bundle in ${distDir}`);
}

const cssContent = cssFiles
  .map((f) => fs.readFileSync(path.join(distDir, f), 'utf8'))
  .join('\n')
  .replace(/<\/style/gi, '<\\/style');

const jsContent = fs
  .readFileSync(jsPath, 'utf8')
  .replace(/<\/script/gi, '<\\/script');

const standaloneHtml = `<!doctype html>
<html lang="fr" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <title>My Reality · Forest — Concentration Isométrique 100×100</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <style>
${cssContent}
    </style>
  </head>
  <body class="bg-[#09111B] text-[#F4F1EA] antialiased selection:bg-[#C5A059]/30 selection:text-[#F4F1EA] overflow-hidden">
    <div id="root"></div>
    <script>
${jsContent}
    </script>
  </body>
</html>
`;

fs.writeFileSync(outputHtmlPath, standaloneHtml, 'utf8');
console.log(
  `✓ Built standalone offline Forest game (${(Buffer.byteLength(standaloneHtml, 'utf8') / 1024).toFixed(1)} KB) -> ${outputHtmlPath}`
);
