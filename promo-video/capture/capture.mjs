import {readdirSync, readFileSync, writeFileSync, copyFileSync, mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import {extname, join} from 'node:path';
import {chromium} from 'playwright-core';

const ROOT = join(process.cwd(), '..');
const SKIN = join(ROOT, 'app', '皮肤');
const OUT = join(process.cwd(), 'capture');

function previewOf(folder) {
  const files = readdirSync(join(SKIN, folder));
  const img = files.find((f) => /\.(png|jpg|jpeg|webp|bmp)$/i.test(f));
  return img ? `/app/皮肤/${folder}/${img}` : null;
}
let id = 0;
const mod = (folder, name, category, role, sizeMB) => ({
  id: 'm' + id++, name, category, role, sizeMB,
  sigPath: 'x.sig', hash: 'h' + id, preview: previewOf(folder), copies: [],
});

const inst = [
  mod('刀战学院_男1_服装1白色_人体美白', '刀战学院_男1_服装1白色_人体美白', '服装', '修吾', 7.7),
  mod('刀战学院_男2_服装1牛马_绿化', '刀战学院_男2_服装1牛马_绿化', '服装', '桑游', 9.2),
  mod('刀战学院_女2_服装1白色_人体美白', '刀战学院_女2_服装1白色_人体美白', '服装', '白茉晴', 9.1),
  mod('刀战学院_武器_碧海剑_赤红', '刀战学院_武器_碧海剑_赤红', '武器', '碧海剑', 4),
];
const lib = [
  ...inst,
  mod('月清疏mod赵灵儿套', '月清疏_mod_赵灵儿套', '服装', '月清疏', 7.5),
  mod('月清疏-菱纱瓊華派 校服配色', '月清疏-菱纱瓊華派 校服配色', '服装', '月清疏', 12.4),
  mod('月清疏仙三红色龙葵配色服装MOD', '月清疏仙三红色龙葵配色服装MOD', '服装', '月清疏', 18.2),
  mod('月清疏修吾红色婚服MOD', '月清疏修吾红色婚服MOD', '服装', '月清疏', 22.6),
  mod('月清疏金秋mod', '月清疏金秋mod', '服装', '月清疏', 35.7),
  mod('020 蟾照夜云天 月清疏MOD 淡色水墨', '020 蟾照夜云天 月清疏MOD 淡色水墨', '服装', '月清疏', 16.8),
  mod('刀战学院_女1_服装1白色_人体美白', '刀战学院_女1_服装1白色_人体美白', '服装', '月清疏', 8.8),
  mod('刀战学院_男2_服装1牛马_烟熏妆', '刀战学院_男2_服装1牛马_烟熏妆', '服装', '桑游', 9.4),
  mod('刀战学院_武器_青天剑_赤红', '刀战学院_武器_青天剑_赤红', '武器', '青天剑', 4.2),
];
const dlcLib = Array.from({length: 13}, (_, i) => ({
  id: 'd' + i, name: `DLC_服装_${String(i + 1).padStart(2, '0')}`, category: '服装', role: '月清疏',
  sizeMB: 6 + i * 0.3, sigPath: 'x.sig', hash: 'dh' + i, preview: null, copies: [],
}));
const cfg = {
  games: {
    main: {name: '仙剑奇侠传七（主游戏）', paksDir: 'F:\\SwanFa7 V2.1.0\\仙剑奇侠传七\\Pal7\\Paks', exe: 'F:\\SwanFa7 V2.1.0\\仙剑奇侠传七\\Pal7.exe'},
    dlc: {name: '仙剑奇侠传七 DLC', paksDir: 'F:\\SwanFa7 V2.1.0\\仙剑奇侠传七\\Pal7_DLC\\Paks', exe: ''},
  },
  libraryDir: join(ROOT, 'app', '皮肤'),
  otherEnabled: false,
};
const scan = {
  otherEnabled: false,
  games: {
    main: {dirExists: true, paksDir: cfg.games.main.paksDir, library: lib, installed: inst},
    dlc: {dirExists: true, paksDir: cfg.games.dlc.paksDir, library: dlcLib, installed: dlcLib.slice(0, 2)},
  },
};
writeFileSync(join(OUT, 'stub-data.js'), 'window.__DATA = ' + JSON.stringify({cfg, scan}) + ';');

const html = readFileSync(join(ROOT, 'app', 'renderer', 'index.html'), 'utf8')
  .replace('href="style.css"', 'href="/app/renderer/style.css"')
  .replace('src="vendor/vue.global.prod.js"', 'src="/app/renderer/vendor/vue.global.prod.js"')
  .replace('<script src="app.js"></script>', '<script src="stub-data.js"></script>\n<script src="stub.js"></script>\n<script src="/app/renderer/app.js"></script>');
writeFileSync(join(OUT, 'index.html'), html);

const MIME = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2'};
const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(ROOT, p);
  try {
    const body = readFileSync(file);
    res.writeHead(200, {'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream'});
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(8734, '127.0.0.1', r));

const browser = await chromium.launch({channel: 'msedge', headless: true});
const page = await browser.newPage({viewport: {width: 1280, height: 853}, deviceScaleFactor: 2});
await page.goto('http://127.0.0.1:8734/promo-video/capture/index.html');
await page.waitForSelector('.card .preview img');
await page.waitForTimeout(1200);
mkdirSync(join(OUT, 'shots'), {recursive: true});
await page.screenshot({path: join(OUT, 'shots', 'main.png')});

await page.evaluate(() => {
  const secs = document.querySelectorAll('.section');
  const sc = document.querySelector('.scroll');
  sc.scrollTop = secs[1].offsetTop - 96;
});
await page.waitForTimeout(600);
await page.screenshot({path: join(OUT, 'shots', 'library.png')});

await page.locator('.section .grid .card .preview').first().click();
await page.waitForSelector('.lb-img');
await page.waitForTimeout(700);
await page.screenshot({path: join(OUT, 'shots', 'lightbox.png')});

await browser.close();
server.close();
for (const n of ['main', 'library', 'lightbox']) {
  copyFileSync(join(OUT, 'shots', n + '.png'), join(process.cwd(), 'public', n + '.png'));
}
console.log('2x textures captured and copied to public/');