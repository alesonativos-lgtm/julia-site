// Captura de tela com o Edge (sem interface). Cada execução usa um perfil e uma porta próprios,
// então várias podem rodar ao mesmo tempo.
//
//   node v2/tools/shot.js <url> <saida.jpg|png> [largura=1440] [altura=900]
//        [--full] [--sel=<css>] [--offset=90] [--wait=ms] [--load=ms]
//        [--hover=<css>] [--click=<css>] [--reduced] [--eval=<js>]
//
// --full     página inteira (rola antes, para disparar animações e imagens preguiçosas)
// --sel      rola até o elemento antes de capturar a janela
// --reduced  emula prefers-reduced-motion: reduce
// --eval     avalia um JS depois da captura e imprime o resultado (para checar estados)
const args = process.argv.slice(2);
const pos = args.filter((a) => !a.startsWith('--'));
const opt = Object.fromEntries(
  args.filter((a) => a.startsWith('--')).map((a) => {
    const i = a.indexOf('=');
    return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)];
  })
);
const [url, out, W = '1440', H = '900'] = pos;
const {spawn} = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'edgeshot-'));
const p = spawn(
  edge,
  ['--headless=new', '--hide-scrollbars', '--remote-debugging-port=0', '--user-data-dir=' + prof, `--window-size=${W},${H}`, 'about:blank'],
  {stdio: 'ignore'}
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const done = (code) => {
  try {
    p.kill();
  } catch (e) {}
  process.exit(code);
};

(async () => {
  let port;
  for (let i = 0; i < 80 && !port; i++) {
    try {
      port = fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim();
    } catch (e) {
      await sleep(150);
    }
  }
  let list;
  for (let i = 0; i < 40; i++) {
    try {
      list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      break;
    } catch (e) {
      await sleep(200);
    }
  }
  const page = list.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pend = {};
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend[m.id]) {
      pend[m.id](m);
      delete pend[m.id];
    }
  };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++id;
      pend[i] = r;
      ws.send(JSON.stringify({id: i, method, params}));
    });
  const ev = async (e) => {
    const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true});
    return r.result && r.result.result ? r.result.result.value : undefined;
  };

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {width: +W, height: +H, deviceScaleFactor: 1, mobile: +W < 600});
  if (opt.reduced) await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]});
  await send('Page.navigate', {url});
  await sleep(+(opt.load || 3500));
  await ev('document.documentElement.style.scrollBehavior="auto"');

  if (opt.full) {
    const h = await ev('document.documentElement.scrollHeight');
    for (let y = 0; y < h; y += Math.round(+H * 0.6)) {
      await ev(`window.scrollTo(0,${y})`);
      await sleep(350);
    }
    await ev('window.scrollTo(0,0)');
    await sleep(600);
  }
  if (opt.sel) {
    await ev(
      `(()=>{const e=document.querySelector(${JSON.stringify(opt.sel)});if(e)window.scrollTo(0,e.getBoundingClientRect().top+scrollY-${+(opt.offset || 90)})})()`
    );
  }
  if (opt.click) {
    await sleep(500);
    await ev(`document.querySelector(${JSON.stringify(opt.click)}).click()`);
  }
  if (opt.hover) {
    const b = await ev(`(()=>{const r=document.querySelector(${JSON.stringify(opt.hover)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
    await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: b[0], y: b[1]});
  }
  await sleep(+(opt.wait || 1800));

  const fmt = /\.png$/i.test(out) ? 'png' : 'jpeg';
  let params = {format: fmt, quality: 82};
  if (opt.full) {
    // Página inteira: estica a janela até a altura do documento (o captureBeyondViewport do Edge repete o topo).
    const docH = Math.min(await ev('document.documentElement.scrollHeight'), 16000);
    await send('Emulation.setDeviceMetricsOverride', {width: +W, height: docH, deviceScaleFactor: 1, mobile: +W < 600});
    await ev('window.scrollTo(0,0)');
    await sleep(900);
  }
  const r = await send('Page.captureScreenshot', params);
  fs.writeFileSync(out, Buffer.from(r.result.data, 'base64'));
  const info = await ev('JSON.stringify({w:innerWidth,docH:document.documentElement.scrollHeight,overflowX:document.documentElement.scrollWidth>innerWidth})');
  console.log(out, info);
  if (opt.eval) console.log('eval:', JSON.stringify(await ev(opt.eval)));
  ws.close();
  done(0);
})().catch((e) => {
  console.error(e);
  done(1);
});
