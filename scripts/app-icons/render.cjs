// Renders each icon SVG in this folder to the PNG sizes its app needs.
//   node scripts/app-icons/render.cjs [name ...]
// Output goes next to each tool's HTML (see APPS). SVGs are full-bleed squares
// with the art inside the centre 80 %, so one drawing serves the plain icons,
// the apple-touch icon and the maskable icon.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const M = path.join(__dirname, '..', '..', 'public', 'materials');
const APPS = {
  'say-it': 'sci7-say-trace/icons',
  'plant-lab': 'icons/plant-lab',
  'flower-lab': 'icons/flower-lab',
  'fractions': 'math-9/practice/icons/fractions',
  'lines': 'math-9/practice/icons/lines',
  'pythagoras': 'math-9/practice/icons/pythagoras',
};
// [file name, size]
const SIZES = [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512], ['icon-maskable-512.png', 512]];
(async () => {
  const only = process.argv.slice(2);
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await browser.newPage();
  for (const [name, dir] of Object.entries(APPS)) {
    if (only.length && !only.includes(name)) continue;
    const svg = fs.readFileSync(path.join(__dirname, name + '.svg'), 'utf8');
    const out = path.join(M, dir);
    fs.mkdirSync(out, { recursive: true });
    for (const [file, size] of SIZES) {
      await page.setViewportSize({ width: size, height: size });
      await page.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
      await page.screenshot({ path: path.join(out, file), clip: { x: 0, y: 0, width: size, height: size } });
    }
    console.log('rendered', name, '->', path.relative(M, out));
  }
  await browser.close();
})();
