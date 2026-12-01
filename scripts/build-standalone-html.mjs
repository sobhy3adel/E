import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { build } from 'esbuild';

const rootDir = process.cwd();
const distAssetsDir = path.join(rootDir, 'dist', 'assets');
const screenshotsDir = path.join(rootDir, 'public', 'screenshots');

// 1. Run Vite build so Tailwind CSS v4 is freshly compiled
execSync('npx vite build', { stdio: 'inherit', cwd: rootDir });

const cssFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.css'));
if (cssFiles.length === 0) {
  throw new Error('No compiled CSS bundle found in dist/assets');
}
const compiledCss = cssFiles
  .map((f) => fs.readFileSync(path.join(distAssetsDir, f), 'utf8'))
  .join('\n')
  .replace(/<\/style/gi, '<\\/style');

// 2. Bundle React + Three.js + Motion app as self-contained IIFE script
const esbuildResult = await build({
  entryPoints: [path.join(rootDir, 'src', 'main.tsx')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: true,
  write: false,
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  loader: {
    '.ts': 'ts',
    '.tsx': 'tsx',
  },
  plugins: [
    {
      name: 'skip-css-imports',
      setup(pluginBuild) {
        pluginBuild.onResolve({ filter: /\.css$/ }, (args) => ({
          path: args.path,
          namespace: 'skip-css',
        }));
        pluginBuild.onLoad({ filter: /.*/, namespace: 'skip-css' }, () => ({
          contents: '',
          loader: 'js',
        }));
      },
    },
  ],
});

let compiledJs = esbuildResult.outputFiles[0].text;

// 3. Inline all real screenshots and PPT logo as base64 Data URLs for 100% offline execution
const assetMap = {
  '/screenshots/exam-generator.png': path.join(screenshotsDir, 'exam-generator.png'),
  '/screenshots/ppt-lab.png': path.join(screenshotsDir, 'ppt-lab.png'),
  '/screenshots/ppt-beak.png': path.join(screenshotsDir, 'ppt-beak.png'),
  '/ppt-logo.png': path.join(rootDir, 'public', 'ppt-logo.png'),
};

for (const [assetPath, filePath] of Object.entries(assetMap)) {
  const b64 = fs.readFileSync(filePath).toString('base64');
  const dataUri = `data:image/png;base64,${b64}`;
  compiledJs = compiledJs.split(assetPath).join(dataUri);
}

compiledJs = compiledJs.replace(/<\/script/gi, '<\\/script');

// 4. Assemble single standalone offline HTML file
const standaloneHtml = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PPT — عرض برامج المدرسين التفاعلي</title>
    <meta
      name="description"
      content="معرض تفاعلي ثلاثي الأبعاد لبرامج شركة PPT للمدرسين: PPT Exam Generator، PPT LAB، و PPT BeAK."
    />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700;800&family=Cairo:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&family=Outfit:wght@400;500;600;700;800&display=swap"
      rel="stylesheet"
    />
    <style>${compiledCss}</style>
  </head>
  <body class="bg-[#06080f] text-[#f8fafc] antialiased selection:bg-sky-500/30 selection:text-white overflow-hidden">
    <div id="root"></div>
    <script>window.__PPT_STANDALONE__=true;${compiledJs}</script>
  </body>
</html>
`;

const publicOut = path.join(rootDir, 'public', 'PPT-Showcase.html');
const rootOut = path.join(rootDir, 'PPT-Showcase.html');

fs.writeFileSync(publicOut, standaloneHtml, 'utf8');
fs.writeFileSync(rootOut, standaloneHtml, 'utf8');

const sizeMb = (Buffer.byteLength(standaloneHtml, 'utf8') / (1024 * 1024)).toFixed(2);
console.log(`Built standalone single HTML (${sizeMb} MB):`);
console.log(` - ${publicOut}`);
console.log(` - ${rootOut}`);
