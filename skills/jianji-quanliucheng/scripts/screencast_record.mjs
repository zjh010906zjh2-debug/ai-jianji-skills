// CDP screencast：浏览器每画一帧就推一帧，记录时间戳，之后按真实时长拼成视频
import {spawn} from 'node:child_process';
import fs from 'node:fs';
const [,, URL, OUT, PRESSES, GAP] = process.argv;
const ch = spawn(process.env.CHROME, ['--remote-debugging-port=9334', '--window-size=1920,1080', '--hide-scrollbars', '--enable-gpu', '--use-angle=metal', '--user-data-dir=${TMPDIR:-/tmp}/pptrec/prof2', 'about:blank'], {stdio: 'ignore'});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(1500);
const list = await (await fetch('http://127.0.0.1:9334/json')).json();
const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const meta = []; let n = 0;
const cmd = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({id: i, method, params})); });
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result); pend.delete(d.id); }
  if (d.method === 'Page.screencastFrame') {
    const f = `f${String(n++).padStart(5, '0')}.jpg`;
    fs.writeFileSync(`${OUT}/${f}`, Buffer.from(d.params.data, 'base64'));
    meta.push([f, d.params.metadata.timestamp]);
    ws.send(JSON.stringify({id: ++id, method: 'Page.screencastFrameAck', params: {sessionId: d.params.sessionId}}));
  }
};
await cmd('Emulation.setDeviceMetricsOverride', {width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false});
await cmd('Page.enable');
await cmd('Page.navigate', {url: URL});
await sleep(6000);
await cmd('Page.startScreencast', {format: 'jpeg', quality: 88, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1});
await sleep(1500);
for (let s = 0; s < +PRESSES; s++) {
  for (const type of ['keyDown', 'keyUp']) await cmd('Input.dispatchKeyEvent', {type, key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39});
  await sleep(+GAP * 1000);
}
await cmd('Page.stopScreencast');
fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(meta));
console.log('frames', n, 'secs', (meta.at(-1)[1] - meta[0][1]).toFixed(1)); ws.close(); ch.kill();
