import puppeteer from 'puppeteer-core';
const [url, out] = process.argv.slice(2);
const b = await puppeteer.launch({executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars']});
const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36');
await p.setViewport({width: 1600, height: 1000, deviceScaleFactor: 2});
try { await p.goto(url, {waitUntil: 'domcontentloaded', timeout: 45000}); } catch (e) { console.log('goto timeout, shooting anyway'); }
await new Promise((r) => setTimeout(r, 5000));
await p.screenshot({path: out});
console.log('ok', out);
await b.close();
