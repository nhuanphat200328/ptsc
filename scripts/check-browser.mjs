import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const profile = await mkdtemp(join(tmpdir(), 'ptsc-browser-'));
const origin = 'http://127.0.0.1:4197';
const server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT: '4197' }, stdio: 'ignore' });
const browser = spawn(process.env.CHROME_PATH, ['--headless=new', '--disable-gpu', '--no-first-run',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket;
try {
  let port;
  for (let retry = 0; retry < 50 && !port; retry++) {
    await delay(100);
    try { port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]; } catch {}
  }
  if (!port) throw new Error('DevTools port unavailable');
  const [target] = await fetch('http://127.0.0.1:' + port + '/json/list').then((response) => response.json());
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const errors = [];
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
    const handler = pending.get(message.id);
    if (handler) {
      pending.delete(message.id);
      if (message.error) handler.reject(new Error(message.error.message));
      else handler.resolve(message.result);
    }
  };
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const current = ++id;
    pending.set(current, { resolve, reject });
    socket.send(JSON.stringify({ id: current, method, params }));
  });
  await command('Page.enable');
  await command('Runtime.enable');
  await command('Log.enable');
  for (const width of [1920, 1440, 1280, 768, 390, 360]) {
    await command('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    for (const path of ['/vi/', '/en/', '/vi/dich-vu/', '/en/du-an/du-an-nha-may-loc-dau-dos-bocas-posco-ec/', '/vi/tim-kiem/']) {
      await command('Page.navigate', { url: origin + path });
      let result;
      for (let retry = 0; retry < 50; retry++) {
        await delay(60);
        result = await command('Runtime.evaluate', {
          expression: '({ path: location.pathname, ready: document.readyState, width: document.documentElement.scrollWidth, heading: !!document.querySelector("h1"), imageErrors: [...document.images].filter(img => img.complete && !img.naturalWidth).length })',
          returnByValue: true,
        });
        if (result.result?.value?.path === path && result.result.value.ready === 'complete') break;
      }
      const view = result.result?.value;
      if (!view || view.path !== path || view.width > width || !view.heading || view.imageErrors) throw new Error(JSON.stringify({ width, path, view }));
    }
    console.log(width, 'OK');
  }
  if (errors.length) throw new Error(errors.join('\n'));
} finally {
  socket?.close();
  browser.kill();
  server.kill();
  await delay(400);
  await rm(profile, { recursive: true, force: true, maxRetries: 4 }).catch(() => {});
}
