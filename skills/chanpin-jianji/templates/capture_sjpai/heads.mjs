// 抓各家媒體的頭條標題（只截 h1 標題區塊，不截配圖）；標題含被報道女性名字的跳過
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const OUT = process.argv[2];
const LIST = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const BLOCK = /powell|kimberly|alice|megaspeed/i;
const b = await puppeteer.launch({executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars']});
const res = [];
for (const [name, url] of LIST) {
  const p = await b.newPage();
  await p.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36');
  await p.setViewport({width: 1400, height: 1000, deviceScaleFactor: 2});
  try { await p.goto(url, {waitUntil: 'domcontentloaded', timeout: 40000}); } catch (e) {}
  await new Promise((r) => setTimeout(r, 4000));
  try {
    const h = await p.$('h1');
    const text = h ? (await p.evaluate((e) => e.innerText, h)).trim() : '';
    if (!h || text.length < 20) { console.log('skip(no h1)', name); await p.close(); continue; }
    if (BLOCK.test(text)) { console.log('skip(name)', name, text); await p.close(); continue; }
    await p.evaluate((e) => e.scrollIntoView({block: 'center'}), h);
    await new Promise((r) => setTimeout(r, 600));
    const box = await h.boundingBox();
    const f = `${OUT}/head_${name}.png`;
    await p.screenshot({path: f, clip: {x: Math.max(0, box.x - 24), y: Math.max(0, box.y - 20), width: Math.min(1400, box.width + 48), height: box.height + 40}});
    res.push({name, text, file: `head_${name}.png`});
    console.log('ok', name, text.slice(0, 80));
  } catch (e) { console.log('fail', name, e.message); }
  await p.close();
}
fs.writeFileSync(`${OUT}/heads.json`, JSON.stringify(res, null, 1));
await b.close();
