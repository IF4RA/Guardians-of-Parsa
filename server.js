// سرور بازی: صفحه‌ی بازی و جدول رتبه‌بندی
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = String(process.env.BOT_TOKEN || '').trim();           // فاصله‌ی اضافه هنگام چسباندن روی گوشی
const ADMIN_ID = String(process.env.ADMIN_ID || '').trim();

/* ---------- فایل‌های بازی: فقط همین‌ها تحویل داده می‌شوند (هنگام شروع در حافظه خوانده می‌شوند) ---------- */
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.glb':'model/gltf-binary', '.gltf':'model/gltf+json', '.bin':'application/octet-stream', '.png':'image/png', '.jpg':'image/jpeg',
  '.webp':'image/webp', '.txt':'text/plain; charset=utf-8' };
const files = new Map();
function addFile(rel) {
  const type = TYPES[path.extname(rel).toLowerCase()];
  if (!type) return;
  const body = fs.readFileSync(path.join(__dirname, rel));
  files.set('/' + rel, { type, body, gz: /png|jpe?g|webp/.test(type) ? null : zlib.gzipSync(body),
    etag: '"' + crypto.createHash('sha1').update(body).digest('hex').slice(0, 16) + '"' });
}
function addDir(dir) {
  for (const e of fs.readdirSync(path.join(__dirname, dir), { withFileTypes: true })) {
    if (e.isDirectory()) addDir(dir + '/' + e.name); else if (e.isFile()) addFile(dir + '/' + e.name);
  }
}
addFile('index.html'); addFile('view.js'); addDir('vendor'); addDir('models');
files.set('/', files.get('/index.html'));

/* ---------- ذخیره: Postgres اگر DATABASE_URL باشد، وگرنه فایل ---------- */
function fileStore() {
  const file = path.join(process.env.DATA_DIR || path.join(__dirname, 'data'), 'scores.json');
  let rows = {};
  try { rows = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {}
  return {
    kind: 'file',
    async get(id) { return rows[id]; },
    async put(r) {
      rows[r.id] = r;
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file + '.tmp', JSON.stringify(rows)); fs.renameSync(file + '.tmp', file);
    },
    async top() { return Object.values(rows).sort((a, b) => b.wave - a.wave || b.kills - a.kills).slice(0, 100); }
  };
}
async function pgStore() {
  const { Pool } = require('pg');
  const db = new Pool({ connectionString: process.env.DATABASE_URL });
  db.on('error', e => console.error('db', e.message));
  await db.query('CREATE TABLE IF NOT EXISTS scores (id TEXT PRIMARY KEY, name TEXT, wave INT, kills INT, seen BIGINT)');
  return {
    kind: 'postgres',
    async get(id) { const r = (await db.query('SELECT * FROM scores WHERE id=$1', [id])).rows[0]; return r && { ...r, seen: Number(r.seen) }; },
    async put(r) {
      await db.query('INSERT INTO scores VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO UPDATE SET name=$2, wave=$3, kills=$4, seen=$5',
        [r.id, r.name, r.wave, r.kills, r.seen]);
    },
    async top() { return (await db.query('SELECT name, wave, kills FROM scores ORDER BY wave DESC, kills DESC LIMIT 100')).rows; }
  };
}
const storeReady = process.env.DATABASE_URL
  ? pgStore().catch(e => { console.error('Postgres unavailable, using file:', e.message); return fileStore(); })
  : Promise.resolve(fileStore());

/* ---------- اعتبارسنجی initData تلگرام ---------- */
function verify(initData) {
  if (!BOT_TOKEN || typeof initData !== 'string') return null;
  const q = new URLSearchParams(initData), hash = q.get('hash') || '';
  q.delete('hash');
  const text = [...q].map(([k, v]) => k + '=' + v).sort().join('\n');
  const key = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const good = crypto.createHmac('sha256', key).update(text).digest('hex');
  if (hash.length !== good.length || !crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(good))) return null;
  if (Date.now() / 1000 - Number(q.get('auth_date')) > 2 * 86400) return null;
  try { const u = JSON.parse(q.get('user')); return u && u.id ? u : null; } catch (e) { return null; }
}

/* ---------- API ---------- */
const json = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
const count = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;

async function api(route, body, res) {
  const user = verify(body.initData);
  if (!user) return json(res, 401, { error: BOT_TOKEN ? 'bad initData' : 'BOT_TOKEN not set' });
  const id = String(user.id), admin = id === ADMIN_ID, store = await storeReady;

  if (route === '/api/score') {
    const { wave, kills } = body;
    if (!count(wave, 500) || !count(kills, 1000000)) return json(res, 400, { error: 'impossible score' });
    const old = await store.get(id), now = Date.now();
    // رد امتیازهای غیرممکن: بیش از ۵ کشته در ثانیه نمی‌شود
    if (old && kills - old.kills > (now - old.seen) / 1000 * 5 + 300) return json(res, 400, { error: 'impossible score' });
    const name = String(body.name || [user.first_name, user.last_name].filter(Boolean).join(' ')).slice(0, 15);
    await store.put({ id, name, wave: Math.max(wave, old ? old.wave : 0), kills: Math.max(kills, old ? old.kills : 0), seen: now });
    return json(res, 200, { ok: true, admin });
  }
  if (route === '/api/board') {
    if (!admin) return json(res, 403, { error: 'forbidden' });
    const rows = (await store.top()).map(r => ({ name: r.name, wave: r.wave, kills: r.kills }));
    return json(res, 200, { rows, store: store.kind });
  }
  json(res, 404, { error: 'not found' });
}

http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (req.method === 'POST' && url.startsWith('/api/')) {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 10000) req.destroy(); });
    req.on('end', () => {
      let body;
      try { body = JSON.parse(data) || {}; } catch (e) { return json(res, 400, { error: 'bad json' }); }
      api(url, body, res).catch(e => { console.error(e.message); json(res, 500, { error: 'server error' }); });
    });
    return;
  }
  if (url === '/api/status') return storeReady.then(s => json(res, 200, { botToken: !!BOT_TOKEN, adminId: !!ADMIN_ID, store: s.kind }));
  const file = files.get(url);
  if (!file || (req.method !== 'GET' && req.method !== 'HEAD')) { res.writeHead(404); return res.end('Not found'); }
  const head = { 'Content-Type': file.type, 'Cache-Control': 'no-cache', ETag: file.etag, Vary: 'Accept-Encoding' };
  if ((req.headers['if-none-match'] || '').replace('W/', '') === file.etag) { res.writeHead(304, head); return res.end(); }
  const zip = file.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  if (zip) head['Content-Encoding'] = 'gzip';
  const out = zip ? file.gz : file.body;
  head['Content-Length'] = out.length;
  res.writeHead(200, head);
  res.end(req.method === 'HEAD' ? undefined : out);
}).listen(PORT, '0.0.0.0', () => console.log('Parseh listening on ' + PORT + (BOT_TOKEN ? '' : ' | BOT_TOKEN not set') + (ADMIN_ID ? '' : ' | ADMIN_ID not set')));
