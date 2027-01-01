'use strict';
/* نمای سه‌بعدی: بارگیری مدل‌ها، دوربین، رسم و لمس. منطق بازی در index.html است. */

const FOV = 30, MAX_TILT = Math.PI / 4, CHAR = 1.6;       // CHAR: بزرگ‌نمایی شخصیت‌ها روی نقشه
const INK = '#2a1a12';
const cv = document.getElementById('game'), fxCv = document.getElementById('fx'), ctx = fxCv.getContext('2d');
let W = 0, H = 0, DPR = 1, zoom = 1, zf = 1;
const cam = { x:0, y:30, yaw:0, tilt:0 };
let renderer, scene, camera, sun, models = {}, parts = {};
const actors = new Map();
let rings, flashMat, ghostMat, lastT = 0, indicators = [];

/* ---------- کیفیت ---------- */
// dpr: سقف وضوح رسم، shadows: سایه‌ها، effects: گلبرگ، فواره، کبوتر، هاله‌ی نور و ابرهای پرپشت
const QUALITY = {
  low:    { dpr:1.25, shadows:false, effects:false },
  medium: { dpr:2,    shadows:true,  effects:true }
};
let quality = QUALITY.medium;
function setQuality(name) {                                // پیش و پس از ساخت صحنه قابل صدا زدن است
  quality = QUALITY[name] || QUALITY.medium;
  if (!renderer) return;
  applyQuality(); resize();
  if (home) home.w = 0;                                    // صفحه‌ی ورودی هم با وضوح تازه
}
function applyQuality() {
  sun.castShadow = quality.shadows;                        // سایه‌زن‌ها خودشان دوباره ساخته می‌شوند
  if (!quality.shadows && sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  for (const part of Object.values(parts)) if (part.obj.userData.setQuality) part.obj.userData.setQuality(quality);
}

/* ---------- مدل‌ها ---------- */
const MUST = ['ground', 'parseh'];                          // بدون این‌ها بازی معنا ندارد
/* اینترنت ضعیف: هر فایل تا سه بار امتحان می‌شود و هیچ درخواستی بی‌پایان نمی‌ماند */
async function retry(fn, tries = 3, limit = 25000) {
  for (let i = 0; ; i++) {
    let timer;
    try {
      return await Promise.race([fn(i), new Promise((_, no) => timer = setTimeout(() => no(new Error('timeout')), limit))]);
    } catch (e) {
      if (i >= tries - 1) throw e;
      await new Promise(ok => setTimeout(ok, 700 << i));
    } finally { clearTimeout(timer); }
  }
}
async function loadModel(id, def) {
  let obj, clips = [];
  try {
    const url = new URL('models/' + def.file, document.baseURI).href;
    if (def.file.endsWith('.js')) {
      const make = (await retry(i => import(i ? url + '?retry=' + i : url))).default;   // آدرس تازه، چون مرورگر خطای import را نگه می‌دارد
      obj = make({ R:CFG.R, EDGE:CFG.EDGE, gates:CFG.GATES });
    } else {
      const gltf = await retry(() => new THREE.GLTFLoader().loadAsync(url));
      const inner = gltf.scene; clips = gltf.animations;
      inner.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
      inner.rotation.y = (def.rotateY || 0) * Math.PI / 180;
      obj = new THREE.Group(); obj.add(inner);
      if (def.scale) inner.scale.setScalar(def.scale);
      if (def.height) {                                    // هم‌اندازه و روی زمین
        const b = new THREE.Box3().setFromObject(inner), k = def.height / Math.max(1e-6, b.max.y - b.min.y);
        inner.scale.multiplyScalar(k); inner.position.y = -b.min.y * k;
      }
    }
  } catch (e) {                                            // جایگزین ساده
    if (MUST.includes(id)) throw e;
    console.warn('model', id, e.message);
    const h = def.height || 1;
    obj = new THREE.Mesh(new THREE.BoxGeometry(h * .4, h, h * .4).translate(0, h / 2, 0), new THREE.MeshLambertMaterial({ color:0x884422 }));
  }
  models[id] = { obj, clips };
}
async function loadModels() {
  const list = await retry(() => fetch('models/manifest.json', { cache:'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(new Error('manifest ' + r.status))));
  await Promise.all(Object.entries(list).map(([id, def]) => loadModel(id, def)));
}
function instance(id) {
  const m = models[id] || models.stone;
  const obj = m.clips.length ? THREE.cloneSkinned(m.obj) : m.obj.clone();
  let mixer = null;
  if (m.clips.length) { mixer = new THREE.AnimationMixer(obj); mixer.clipAction(m.clips[0]).play(); }
  return { obj, mixer, look:null };
}

/* ---------- صحنه ---------- */
function makeRenderer() {                                   // اگر گوشی تنظیمِ کامل را نپذیرفت، ساده‌تر امتحان می‌شود
  let error;
  for (const options of [{ antialias:true, powerPreference:'high-performance' }, { antialias:false }, { antialias:false, precision:'mediump', stencil:false }]) {
    try { return new THREE.WebGLRenderer({ canvas:cv, ...options }); } catch (e) { error = e; }
  }
  throw error;
}
function makeRing(r1, r2, color) {                         // حلقه‌ی زیر پا یا نشان هدف
  const m = new THREE.Mesh(new THREE.RingGeometry(r1, r2, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color, transparent:true, depthWrite:false }));
  m.visible = false; scene.add(m); return m;
}
function initView() {
  renderer = makeRenderer();
  cv.addEventListener('webglcontextlost', e => e.preventDefault());   // تا بعد از برگشتن به بازی دوباره رسم شود
  renderer.shadowMap.enabled = true;
  scene = new THREE.Scene(); scene.background = new THREE.Color('#dfe6ea');
  camera = new THREE.PerspectiveCamera(FOV, 1, 10, 30000); camera.rotation.order = 'YXZ';
  scene.add(new THREE.HemisphereLight(0xfff4dc, 0x6b5a3a, 1.9));
  sun = new THREE.DirectionalLight(0xfff0d0, 1.7);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 1.5;
  scene.add(sun, sun.target);
  flashMat = new THREE.MeshBasicMaterial({ color:0xffffff });
  ghostMat = new THREE.MeshBasicMaterial({ color:0x8090b0, transparent:true, opacity:.4, depthWrite:false });
  rings = { me:makeRing(26, 31, 0x4fd1c5), move:makeRing(14, 18, 0xf3c557), focus:makeRing(28, 34, 0xff3b30) };
  applyQuality(); resize();
}
function addScenery() {
  for (const id of ['ground', 'parseh', 'clouds']) {
    const m = models[id]; if (!m) continue;
    parts[id] = { obj:m.obj, mixer:null };
    if (m.clips.length) { parts[id].mixer = new THREE.AnimationMixer(m.obj); parts[id].mixer.clipAction(m.clips[0]).play(); }
    scene.add(m.obj);
  }
  applyQuality();
}
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, quality.dpr); W = innerWidth; H = innerHeight;
  renderer.setPixelRatio(DPR); renderer.setSize(W, H, false);
  fxCv.width = W * DPR; fxCv.height = H * DPR;
  camera.aspect = W / H; camera.updateProjectionMatrix(); setZoom(zf);
}

/* ---------- دوربین ---------- */
function setZoom(f) {
  zf = Math.max(0.4, Math.min(3.6, f));                   // کمترین: کل شهر؛ بیشترین: دیدن نگاره‌ها
  zoom = 0.7 * Math.min(W, H * 0.65) / CFG.VIEW * zf;     // در کمترین زوم کل شهر ۷۰٪ عرض صفحه
  updateCamera();
}
function updateCamera() {
  const far = Math.hypot(cam.x, cam.y), lim = CFG.EDGE - 100;
  if (far > lim) { cam.x *= lim / far; cam.y *= lim / far; }
  const d = H / zoom / (2 * Math.tan(FOV * Math.PI / 360)), s = Math.sin(cam.tilt);
  camera.position.set(cam.x + d * s * Math.sin(cam.yaw), d * Math.cos(cam.tilt), cam.y + d * s * Math.cos(cam.yaw));
  camera.rotation.set(cam.tilt - Math.PI / 2, cam.yaw, 0);
  camera.near = d * 0.15; camera.far = d * 5; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // محدوده‌ی سایه متناسب با دید
  const span = Math.min(2600, Math.max(W, H) / zoom * 0.65), sc = sun.shadow.camera;
  sun.target.position.set(cam.x, 0, cam.y); sun.position.set(cam.x - 1500, 2500, cam.y + 900);
  sc.left = sc.bottom = -span; sc.right = sc.top = span; sc.near = 100; sc.far = 6500; sc.updateProjectionMatrix();
}
function resetView() { cam.x = 0; cam.y = 640; cam.yaw = 0; cam.tilt = 0; setZoom(1); }
function lookAt(x, y) { cam.x = x; cam.y = y; updateCamera(); }

const v3 = () => new THREE.Vector3();
let tmp;
function toScreen(x, y, h = 0) {
  tmp = tmp || v3(); tmp.set(x, h, y).project(camera);
  return [(tmp.x + 1) * W / 2, (1 - tmp.y) * H / 2];
}
const ray = { caster:null };
function toGround(X, Y, h = 0) {                            // نقطه‌ی برخورد پرتو دید با سطح افقیِ h
  const c = ray.caster || (ray.caster = new THREE.Raycaster());
  c.setFromCamera({ x:X / W * 2 - 1, y:1 - Y / H * 2 }, camera);
  const o = c.ray.origin, d = c.ray.direction, k = (h - o.y) / d.y;
  return { x:o.x + d.x * k, y:o.z + d.z * k };
}

/* ---------- رسم ---------- */
const groundY = u => CITY.height(u);                        // زمین، کف شهر، پله یا بالای دیوار
function actor(key, id) {
  let a = actors.get(key);
  if (!a || a.id !== id) {
    if (a) scene.remove(a.obj, ...(a.extra || []));
    a = instance(id); a.id = id; scene.add(a.obj); actors.set(key, a);
    const big = a.obj.userData.battle;                      // مثلاً شاخ و شنل کمی بزرگ‌تر تا از بالا شناخته شود
    if (big) for (const name in big) { const part = a.obj.getObjectByName(name); if (part) part.scale.setScalar(big[name]); }
    if (a.obj.userData.rig) a.rig = Object.fromEntries(['armL', 'armR', 'legL', 'legR'].map(n => [n, a.obj.getObjectByName(n)]));
  }
  a.seen = true; return a;
}
function setLook(a, mat) {                                  // برق ضربه یا حالت ازپاافتاده
  if (a.look === mat) return; a.look = mat;
  a.obj.traverse(o => { if (!o.isMesh) return; o.userData.base = o.userData.base || o.material; o.material = mat || o.userData.base; });
}
function place(key, id, u, dt, mat) {
  const a = actor(key, id);
  const moving = u.walk !== a.walk; a.walk = u.walk;
  if (u.swing > 0) u.swing -= dt;
  a.obj.position.set(u.x, groundY(u) + (moving ? Math.abs(Math.sin(u.walk || 0)) * 4 : 0), u.y);
  const hit = u.swing > 0 ? Math.sin(Math.min(1, u.swing / (a.rig ? .25 : .2)) * Math.PI) : 0;
  a.obj.rotation.set(hit * (a.rig ? .14 : .35), u.ang || 0, 0, 'YXZ');
  a.obj.scale.setScalar(CHAR);
  if (a.rig) {                                              // گام و مشتِ نوبتی
    const step = moving && u.hp > 0 ? Math.sin((u.walk || 0) * .6) * .5 : 0;
    a.rig.legL.rotation.x = step; a.rig.legR.rotation.x = -step;
    a.rig.armL.rotation.x = -step * .6 - (u.hand ? hit * 1.6 : 0); a.rig.armR.rotation.x = step * .6 - (u.hand ? 0 : hit * 1.6);
  }
  setLook(a, mat);
  if (a.mixer) a.mixer.update(dt);
  return a;
}
function setRing(r, on, u) { r.visible = on; if (on) r.position.set(u.x, groundY(u) + 2, u.y); }

function hpBar(x, y, up, ratio, color) {
  let [X, Y] = toScreen(x, y, up * 1.25); const w = Math.max(16, 34 * zoom * CHAR);
  Y -= 22 * zoom * CHAR * Math.cos(cam.tilt);              // در دید از بالا، نوار روی سر نیفتد
  ctx.fillStyle = '#000a'; ctx.fillRect(X - w / 2, Y - 8, w, 4); ctx.fillStyle = color; ctx.fillRect(X - w / 2, Y - 8, w * Math.max(0, ratio), 4);
}
function render(t) {
  const dt = Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
  const p = G.player, step = running ? dt : 0;
  for (const a of actors.values()) a.seen = false;
  for (const e of G.enemies) place(e, e.type, e, step, e.hit > 0 ? flashMat : null);
  place('player', 'player', p, step, p.hp > 0 ? null : ghostMat);
  for (const h of G.heroes) {
    const a = place(h, h.id, h, step, h.hp > 0 ? null : ghostMat);
    if (!a.extra) { a.extra = [makeRing(30, 35, 0xe3a634), makeRing(28, 34, 0xff3b30)]; }
    setRing(a.extra[0], h.hp > 0, h); setRing(a.extra[1], h.hp > 0 && !!h.focus && h.focus.hp > 0, h.focus);
  }
  for (const s of G.shots) {
    const a = actor(s, s.kind), total = Math.hypot(s.target.x - s.x0, s.target.y - s.y0) || 1;
    const k = Math.min(1, Math.hypot(s.x - s.x0, s.y - s.y0) / total);
    const over = (Math.hypot(s.x0, s.y0) < CFG.R) !== (Math.hypot(s.target.x, s.target.y) < CFG.R) && s.h0 < CITY.H;   // از روی دیوار رد شود
    a.obj.position.set(s.x, s.h0 + 60 + (s.h1 - s.h0 - 10) * k + Math.sin(k * Math.PI) * (over ? 170 : s.h0 >= CITY.H ? 50 : 90), s.y);
    a.obj.rotation.set(-Math.cos(k * Math.PI) * .5, Math.atan2(s.target.x - s.x, s.target.y - s.y), 0, 'YXZ');
    a.obj.scale.setScalar(CHAR);
  }
  for (const [key, a] of actors) if (!a.seen) { scene.remove(a.obj, ...(a.extra || [])); actors.delete(key); }

  setRing(rings.me, p.hp > 0, p);
  rings.me.material.color.set(G.farr.active > 0 ? 0xffd54f : 0x4fd1c5);
  rings.me.scale.setScalar(G.farr.active > 0 ? 1.2 + Math.sin(t * 8) * .08 : 1);
  setRing(rings.move, !!p.move && p.hp > 0, p.move);
  setRing(rings.focus, !!p.focus && p.focus.hp > 0, p.focus);
  if (parts.parseh && parts.parseh.obj.userData.setDoors) parts.parseh.obj.userData.setDoors(CITY.doors);
  for (const part of Object.values(parts)) {
    if (part.obj.userData.update) part.obj.userData.update(t);
    if (part.mixer) part.mixer.update(dt);
  }
  renderer.render(scene, camera);

  /* لایه‌ی دوبعدی: نوار جان، جلوه‌ها و نشانگرها */
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  for (const e of G.enemies) if (e.hp < e.max) hpBar(e.x, e.y, e.def.barHeight || 100, e.hp / e.max, '#e74c3c');
  if (p.hp > 0) hpBar(p.x, p.y, 90 + CITY.height(p) * .8, p.hp / p.max, '#4fd1c5');
  for (const h of G.heroes) if (h.hp > 0) hpBar(h.x, h.y, 122 + CITY.height(h) * .8, h.hp / h.max, '#f3b23a');
  for (const f of G.fx) {
    const k = f.t / f.life; ctx.globalAlpha = 1 - k;
    if (f.kind === 'text') {
      const [X, Y] = toScreen(f.x, f.y, 90 + 50 * k);
      ctx.font = 'bold 14px Tahoma'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe27a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.strokeText(f.text, X, Y); ctx.fillText(f.text, X, Y);
    } else if (f.kind === 'dust') {
      const [X, Y] = toScreen(f.x, f.y, 10);
      ctx.beginPath(); ctx.ellipse(X, Y, (12 + 30 * k) * zoom, (9 + 18 * k) * zoom, 0, 0, 7); ctx.fillStyle = '#e8d9b0'; ctx.fill();
    } else if (f.kind === 'punch') {                       // برقِ مشت
      const [X, Y] = toScreen(f.x, f.y, (f.h || 0) + 60), s = Math.max(.45, zoom * 1.4);
      ctx.strokeStyle = '#fff1b8'; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7 + .3; ctx.moveTo(X + Math.cos(a) * (6 + 16 * k) * s, Y + Math.sin(a) * (6 + 16 * k) * s); ctx.lineTo(X + Math.cos(a) * (14 + 26 * k) * s, Y + Math.sin(a) * (14 + 26 * k) * s); }
      ctx.stroke();
    } else if (f.kind === 'slash') {
      const [X, Y] = toScreen(f.x, f.y, 40);
      ctx.beginPath(); ctx.arc(X, Y, 28 * zoom, -1 + k * 2, 1 + k * 2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    } else {
      const [X, Y] = toScreen(f.x, f.y, (f.h || 0) + 20 + 60 * k);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const r = (i % 2 ? 4 : 11) * Math.max(.5, zoom * 1.5), a = i * Math.PI / 4; ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); }
      ctx.fillStyle = f.color; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  drawIndicators();
}
function drawIndicators() {              // هشدار حمله‌ی خارج از دید
  indicators = [];
  const top = 150, bot = H - 90;
  const sector = e => Math.round(Math.atan2(e.y, e.x) / (Math.PI / 4) + 8) % 8;
  [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => {
    const off = G.enemies.filter(e => {
      if (sector(e) !== i) return false;
      const [X, Y] = toScreen(e.x, e.y, 30); return X < 0 || X > W || Y < top - 20 || Y > bot + 20;
    });
    if (!off.length) return;
    const e = off.reduce((a, b) => Math.hypot(a.x, a.y) < Math.hypot(b.x, b.y) ? a : b);
    const [ex, ey] = toScreen(e.x, e.y, 30);
    const X = Math.max(26, Math.min(W - 26, ex)), Y = Math.max(top, Math.min(bot, ey));
    ctx.beginPath(); ctx.moveTo(X, Y - 20); ctx.lineTo(X + 20, Y); ctx.lineTo(X, Y + 20); ctx.lineTo(X - 20, Y); ctx.closePath();
    ctx.fillStyle = '#b3261e'; ctx.fill(); ctx.strokeStyle = '#f3c557'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Tahoma'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(fa(off.length), X, Y); ctx.textBaseline = 'alphabetic';
    indicators.push({ X, Y, x:e.x, y:e.y });
  });
}

/* ---------- شخصیت سه‌بعدی در صفحه‌ی ورودی ---------- */
let home = null, homeAng = 0, homeBroken = false;
{
  const c = document.getElementById('heroCv'); let px = null;
  c.addEventListener('pointerdown', e => { px = e.clientX; try { c.setPointerCapture(e.pointerId); } catch (err) {} });
  c.addEventListener('pointermove', e => { if (px === null) return; homeAng += (e.clientX - px) * 0.012; px = e.clientX; });
  const end = () => { px = null; }; c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
}
function renderHome(t, id = 'player') {                     // پیش‌نمایش است؛ خرابی‌اش نباید جلوی بازی را بگیرد
  if (homeBroken) return;
  try { drawStage(t, id); } catch (e) { homeBroken = true; console.warn('hero preview', e.message); }
}
function stageView(id) {                                    // سکو، نور و پیکره؛ برای نگهبان و هر قهرمان
  const s = new THREE.Scene(), hero = instance(id), temple = id !== 'player';
  s.add(new THREE.HemisphereLight(0xfff4dc, 0x4a4060, 2.2));
  const l = new THREE.DirectionalLight(0xfff0d0, 1.6); l.position.set(-2, 3, 2); s.add(l);
  if (temple) { const fire = new THREE.DirectionalLight(0xff8a30, 2.2); fire.position.set(1.5, 1, -2); s.add(fire); }   // بازتاب آتشدان
  const disc = (r1, hh, y, color) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r1, hh, 48), new THREE.MeshLambertMaterial({ color })); m.position.y = y; s.add(m); };
  const box = new THREE.Box3().setFromObject(hero.obj), tall = box.max.y;
  if (temple) { disc(29, 4, -2, '#9c7f55'); disc(30.4, 1.2, -1, '#b8862f'); disc(34, 5, -6.5, '#5c432c'); disc(24, .5, 0, '#4d1f2a'); disc(21.5, .7, 0, '#8d7048'); }
  else { disc(46, 6, -6, '#8d6f45'); disc(46, 3, -1.5, '#e3cd9b'); disc(20, 1, 0, '#1d5f8a'); disc(7, 1.4, 0, '#c0392b'); }
  s.add(hero.obj);
  return { s, hero, temple, tall, cam:new THREE.PerspectiveCamera(30, 1, 1, 2000) };
}
// دوربین را طوری می‌گذارد که از نوک کلاه‌خود تا لبه‌ی سکو در قاب بماند (برای هر اندازه‌ی صفحه)
function fitStage(cam, tall) {
  const pts = [[0, tall + 2, 0], [0, -9, 34], [-34, -4, 0], [34, -4, 0]].map(p => new THREE.Vector3(...p)), q = new THREE.Vector3();
  let d = 300, y = tall * .45;
  for (let i = 0; i < 6; i++) {
    cam.position.set(0, y + d * .2, d); cam.lookAt(0, y, 0); cam.updateMatrixWorld();
    let lo = 1, hi = -1, wide = 0;
    for (const p of pts) { q.copy(p).project(cam); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); wide = Math.max(wide, Math.abs(q.x)); }
    y += (lo + hi) / 2 * d * Math.tan(cam.fov * Math.PI / 360);
    d *= Math.max((hi - lo) / 1.9, wide / .95);
  }
}
function drawStage(t, id) {
  const c = document.getElementById('heroCv'), w = c.clientWidth, h = c.clientHeight;
  if (!models[id] || !w || !h) return;
  if (!home) home = { r:new THREE.WebGLRenderer({ canvas:c, antialias:true, alpha:true }), views:new Map(), w:0, h:0, id:'', t };
  let v = home.views.get(id);
  if (!v) home.views.set(id, v = stageView(id));
  if (home.w !== w || home.h !== h || home.id !== id) {
    home.w = w; home.h = h; home.id = id; home.r.setPixelRatio(DPR); home.r.setSize(w, h, false);
    v.cam.aspect = w / h; v.cam.updateProjectionMatrix();
    if (v.temple) fitStage(v.cam, v.tall);                 // تمام‌قد با سکو
    else {
      const d = Math.max(210, 190 * h / w);
      v.cam.position.set(0, 30 + d * .42, d); v.cam.lookAt(0, 30, 0);
    }
  }
  if (v.hero.mixer) v.hero.mixer.update(Math.max(0, Math.min(.05, t - home.t)));
  home.t = t; v.hero.obj.rotation.y = homeAng;
  home.r.render(v.s, v.cam);
}

/* ---------- لمس: یک انگشت = حرکت/فرمان، دو انگشت = زوم، چرخش، کجی ---------- */
function initTouch(onTap) {
  const pts = new Map(); let start = null, moved = false, multi = false, two = null;
  const pair = () => {
    const [a, b] = [...pts.values()];
    return { a:{ ...a }, b:{ ...b }, cx:(a.x + b.x) / 2, cy:(a.y + b.y) / 2, d:Math.hypot(b.x - a.x, b.y - a.y), ang:Math.atan2(b.y - a.y, b.x - a.x) };
  };
  // تشخیص حرکت: هر دو انگشت هم‌جهت = کشیدن (کجی یا چرخش)، وگرنه زوم و پیچاندن
  function classify(from, now) {
    const ax = now.a.x - from.a.x, ay = now.a.y - from.a.y, bx = now.b.x - from.b.x, by = now.b.y - from.b.y;
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    if (Math.max(la, lb) < 14) return null;
    if (Math.min(la, lb) < 7) return Math.max(la, lb) > 30 ? 'pinch' : null;
    if ((ax * bx + ay * by) / (la * lb) > 0.6) return Math.abs(ay + by) > Math.abs(ax + bx) ? 'tilt' : 'yaw';
    return 'pinch';
  }
  cv.addEventListener('pointerdown', e => {
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    pts.set(e.pointerId, { x:e.clientX, y:e.clientY });
    if (pts.size === 1) { moved = false; multi = false; start = { x:e.clientX, y:e.clientY, t:e.timeStamp }; }
    else if (pts.size === 2) { multi = true; two = { from:pair(), mode:null }; }
  });
  cv.addEventListener('pointermove', e => {
    const q = pts.get(e.pointerId); if (!q) return;
    const px = q.x, py = q.y; q.x = e.clientX; q.y = e.clientY;
    if (pts.size >= 2) {
      const now = pair();
      if (!two.mode) {
        two.mode = classify(two.from, now);
        if (two.mode) two.last = two.from;
        else return;
      }
      const l = two.last; two.last = now;
      if (two.mode === 'tilt') cam.tilt = Math.max(0, Math.min(MAX_TILT, cam.tilt + (now.cy - l.cy) * MAX_TILT / 180));
      else if (two.mode === 'yaw') cam.yaw -= (now.cx - l.cx) * 0.009;
      else {
        let da = now.ang - l.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
        cam.yaw += da;
        if (l.d > 0 && now.d > 0) return setZoom(zf * now.d / l.d);
      }
      return updateCamera();
    }
    if (multi) return;                        // انگشت باقی‌مانده دوربین را نکشد
    if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10) return;
    moved = true;
    const a = toGround(px, py), b = toGround(q.x, q.y);
    cam.x += a.x - b.x; cam.y += a.y - b.y; updateCamera();
  });
  function release(e) {
    if (!pts.delete(e.pointerId)) return;
    if (pts.size === 2) two = { from:pair(), mode:null };
    if (pts.size) return;
    if (e.type === 'pointerup' && !moved && !multi && e.timeStamp - start.t < 500) onTap(e.clientX, e.clientY);
  }
  cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
}
