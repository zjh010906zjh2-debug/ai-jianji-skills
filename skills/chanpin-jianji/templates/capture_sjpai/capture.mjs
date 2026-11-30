// 商家拍 sjpai.cn 真實頁面採集：逐屏 2x 截圖（等滾動觸發的動畫跑完）+ 主要區塊元素截圖 + layout.json
import puppeteer from 'puppeteer-core';
import fs from 'fs';

const OUT = '../remotion/public/textures';
fs.mkdirSync(OUT, {recursive: true});
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--hide-scrollbars'],
});
const page = await browser.newPage();
await page.setViewport({width: 1920, height: 1080, deviceScaleFactor: 2});
await page.goto('https://sjpai.cn/', {waitUntil: 'networkidle2', timeout: 90000});
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 2500));

const H = await page.evaluate(() => document.documentElement.scrollHeight);
const layout = {pageH: H, screens: [], sections: []};
let i = 0;
for (let y = 0; y < H; y += 900) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await new Promise((r) => setTimeout(r, 1800));
  const f = `screen-${String(i).padStart(2, '0')}.png`;
  await page.screenshot({path: `${OUT}/${f}`});
  layout.screens.push({file: f, y});
  i++;
}
// 主要區塊（section）逐個截圖
const secs = await page.$$('section');
let k = 0;
for (const s of secs) {
  const box = await s.boundingBox();
  if (!box || box.height < 200) continue;
  await s.scrollIntoView();
  await new Promise((r) => setTimeout(r, 1800));
  const f = `section-${String(k).padStart(2, '0')}.png`;
  await s.screenshot({path: `${OUT}/${f}`});
  layout.sections.push({file: f, ...box});
  k++;
}
fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify(layout, null, 1));
console.log('pageH', H, 'screens', i, 'sections', k);
await browser.close();
