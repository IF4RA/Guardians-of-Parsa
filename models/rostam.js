// رستم تهم‌تن، طبق برگه‌ی طراحی: رو به +Z، مبدأ زیر پا، +X سمت چپِ خودش.
// دست‌ها و پاها گروه‌های جدا (armL، armR، legL، legR) برای مشت و گام؛ horns و cape در نبرد کمی بزرگ‌تر می‌شوند.
import { sculptor, v3, rng, curve, table, smooth } from './sculpt.js';
import { RECT, texture } from './rostam/art.js';
const T = window.THREE;

const SCALE = .82, SQ = 2.4;                          // SQ: برشِ بالاتنه کمی چهارگوش
// تناسبِ پهلوانی: پاها بلندتر و سینه کشیده‌تر (دست‌ها فقط بالا می‌روند تا مشت‌ها کشیده نشوند)
const tall = p => { const y = p.y; p.y = y <= 41 ? y * 1.32 : y <= 49.5 ? y + 13.1 : y <= 58 ? 62.6 + (y - 49.5) * 1.3 : y + 15.65; return p; };
const lift = p => { p.y += 15.65; return p; };
const lerp = (a, b, t) => a + (b - a) * t;
const pow = (v, p) => Math.sign(v) * Math.abs(v) ** p;
const range = n => Array.from({ length:n }, (_, i) => i / (n - 1));

/* [بلندی، نیم‌پهنا، نیم‌ژرفا، جلوآمدگی] */
const TORSO = table([[38, 10.2, 8, 0], [43, 10.2, 7.6, 0], [47, 9.9, 7.3, .1], [52, 11.7, 8.2, .4], [57, 14.4, 9.4, .9], [61, 15.8, 9.6, .8], [64.5, 15.2, 8.6, .3], [67, 11.6, 6.8, -.1], [69.5, 5.6, 5.2, 0]]);
const HEAD = table([[69.3, 2.2, 2.2, 2.6], [70.6, 4.2, 4.2, 1.6], [72.6, 5.5, 5.6, .7], [75, 6.1, 6.2, .3], [78, 6.2, 6.25, .1], [81, 6.1, 6.15, 0], [83, 5.3, 5.4, -.2], [84.3, 3.4, 3.5, -.4], [85, .2, .2, -.4]]);
const BEARD = table([[78, 6.5, 6.4, 0], [75, 6.5, 6.8, .4], [72.4, 6.9, 7.2, 1], [69, 7.4, 6.8, 2.6], [65, 6.6, 5.6, 5.6], [60.5, 2.6, 2.2, 9.1]]);
const HAIR = table([[84, 5.6, 5.6, -.6], [81, 7.2, 7, -1], [76, 8.8, 7.8, -1.8], [70, 10.8, 8, -3.6], [64, 12.4, 7, -6.8], [58, 10.8, 5.2, -9.2], [53, 7, 3, -10.6]]);
const CAP = table([[80.7, 6.75, 6.9, 0], [82.6, 6.55, 6.75, -.1], [84.6, 5.5, 5.7, -.3], [86.2, 3.6, 3.8, -.5], [87.1, .2, .2, -.5]]);

// نقطه‌ای روی بالاتنه: phi صفر جلو، +۹۰ درجه سمت چپ؛ d فاصله از پوست
function onTorso(phi, y, d = 0) {
  const [rx, rz, z] = TORSO(y);
  return v3(pow(Math.sin(phi), 2 / SQ) * (rx + d), y, z + pow(Math.cos(phi), 2 / SQ) * (rz + d));
}
const radial = p => v3(p.x, 0, p.z * 1.6).normalize();

export default () => {
  const map = texture();
  const materials = {
    matte:new T.MeshLambertMaterial({ map, vertexColors:true }),
    metal:new T.MeshPhongMaterial({ map, vertexColors:true, specular:0x6a5228, shininess:34 })
  };
  const atlas = { rects:RECT }, rnd = rng(11);
  const make = (warp = tall) => sculptor(atlas, warp);
  const body = make(), horns = make(), cape = make();
  const arms = { 1:make(lift), [-1]:make(lift) }, legs = { 1:make(), [-1]:make() };
  const GOLD = { tex:'gold', tint:'#eadcc0', metal:true }, BONE = { tex:'bone' }, HAIRT = { tex:'hair' };
  const DARK = { tex:'white', tint:'#1c0c06' };

  // رشته‌ی نازک‌شونده در امتداد چند نقطه (مو، ریش، استخوان)
  function strand(sc, pts, r0, r1, look = HAIRT, seg = 4, n = 7) {
    if (look.tex === 'hair') { seg = Math.min(seg, 6) - (seg <= 4 ? 1 : 0); n = Math.round(n * .8); }   // موها سه‌پهلو: سبک برای گوشی
    const c = curve(pts.map(p => Array.isArray(p) ? p : [p.x, p.y, p.z]));
    sc.sweep(range(n).map(c), range(n).map(t => lerp(r0, r1, t)), { seg, cap:false, ...look });
  }
  // لبه‌ی طلایی و سیم‌ها
  function wire(sc, pts, r, look = GOLD, seg = 4) { sc.sweep(pts, pts.map(() => r), { seg, cap:true, ...look }); }
  const ringAt = (y, d, a0 = 0, a1 = Math.PI * 2, n = 41) => range(n).map(t => onTorso(lerp(a0, a1, t), y, d));

  /* ---------- بالاتنه و گردن ---------- */
  const ys = [38, 41, 43, 45, 47, 49.5, 52, 54.5, 57, 59, 61, 63, 64.5, 66, 67, 68.3, 69.5];
  body.sweep(ys.map(y => v3(0, y, TORSO(y)[2])), ys.map(y => TORSO(y).slice(0, 2)), { seg:32, sq:SQ, vs:ys.map(y => 1 - (y - 38) / 31.5), tex:'torso' });
  body.sweep([66, 69, 73].map(y => v3(0, y, 0)), [5.2, 4.7, 4.4], { tex:'skin' });
  body.torus([0, 68.2, .4], 5.5, .75, { rot:[90, 0, 0], ...GOLD });

  /* ---------- سر و چهره ---------- */
  const hy = [69.3, 70, 70.6, 71.6, 72.6, 73.8, 75, 76.5, 78, 79.5, 81, 82, 83, 84.3, 85];
  body.sweep(hy.map(y => v3(0, y, HEAD(y)[2])), hy.map(y => HEAD(y).slice(0, 2)), {
    seg:30, tex:'face', uv:(p, u) => [u < .25 ? .995 : u > .75 ? .005 : .5 + p.x / 13, (85 - p.y) / 16]
  });
  body.sweep([v3(0, 79.3, 6), v3(0, 77.6, 6.75), v3(0, 76.2, 7.7), v3(0, 75.3, 6.8)], [[.45, .4], [.75, .7], [1.35, 1.05], [.8, .4]], { seg:10, tex:'skin', tint:'#f4e0d4' });
  for (const s of [-1, 1]) {
    body.ball([s * 1.05, 75.85, 6.75], .72, { tex:'skin', seg:8 });
    strand(body, [[s * .5, 78.75, 6.6], [s * 2.3, 79.55, 6.6], [s * 4.8, 79.7, 5]], .95, .25, HAIRT, 6, 9);   // ابروی پرپشت
    strand(body, [[s * .2, 74.7, 7], [s * 2.2, 74.35, 7.35], [s * 4.3, 72.3, 7], [s * 5.9, 71.7, 6.6], [s * 6.9, 73.1, 6]], 1.25, .12, HAIRT, 8, 16);   // سبیل
    strand(body, [[s * .4, 74.3, 7.2], [s * 2.6, 73.2, 7.6], [s * 4.6, 70.9, 7.4], [s * 5.4, 69, 7.4]], .95, .1, { tex:'hair', tint:'#c9b0a4' }, 6, 10);
  }

  /* ---------- ریش ---------- */
  function beardPoint(u, v, d = 0) {
    const phi = (.5 - u) * 3.5, a = Math.abs(phi);
    const top = 72.35 + 5.3 * smooth(.35, 1.45, a), bot = 61 + 9.8 * (a / 1.75) ** 1.7;
    const y = lerp(top, bot, v), [rx, rz, z] = BEARD(y), h = HEAD(Math.max(70, y)), k = smooth(0, .2, v);
    const bump = k * (.8 * Math.sin(Math.PI * v) + .3 * Math.sin(u * 41) * Math.sin(v * 17)) + d;
    const bx = lerp(h[0] + .2, rx, k) + bump, bz = lerp(h[1] + .25, rz, k) + bump;
    return v3(Math.sin(phi) * bx, y, lerp(h[2], z, k) + Math.cos(phi) * bz);
  }
  body.patch(beardPoint, 24, 11, { out:p => v3(p.x, -1, p.z), tex:'hair', two:{}, gap:.1 });
  for (let i = 0; i < 190; i++) {
    const u = i < 55 ? .3 + rnd() * .4 : .03 + rnd() * .94, v = .04 + rnd() * .76, w = (rnd() - .5) * .09, len = .18 + rnd() * .2;
    strand(body, [0, 1, 2, 3].map(k => beardPoint(u + w * Math.sin(k * 2.1 + i), Math.min(1.04, v + len * k / 3), .35 + .5 * Math.abs(Math.sin(k * 1.9 + i)))),
      .72, .1, { tex:'hair', tint:['#ffffff', '#fff0e4', '#e6cfc2', '#c4aca0'][i % 4] });
  }

  /* ---------- موی بلند موج‌دار ---------- */
  function hairPoint(u, v, d = 0) {
    const phi = lerp(1.42, Math.PI * 2 - 1.42, u), k = (phi - Math.PI) / 1.72;
    const y = lerp(84, 55 + 10 * k * k, v), [rx, rz, z] = HAIR(y);
    const wave = v * (.85 * Math.sin(v * 21 + u * 29) + .45 * Math.sin(u * 57)) + d;
    return v3(Math.sin(phi) * (rx + wave), y, z + Math.cos(phi) * (rz + wave));
  }
  body.patch(hairPoint, 26, 16, { out:p => v3(p.x, 0, p.z - 1), tex:'hair', two:{} });
  for (let i = 0; i < 160; i++) {                                    // حلقه‌های فر
    const u = rnd(), v0 = rnd() * .72, v1 = Math.min(1.12, v0 + .26 + rnd() * .3), ph = rnd() * 7, turns = 1.4 + rnd() * 1.3, w = .012 + rnd() * .03, lift = .5 + rnd() * 1.1;
    strand(body, range(9).map(t => { const a = t * turns * Math.PI * 2 + ph; return hairPoint(u + w * Math.sin(a), lerp(v0, v1, t), lift + .85 * Math.cos(a)); }),
      .78, .12, { tex:'hair', tint:['#ffffff', '#e8d2c4', '#b79c90', '#fff2e8'][i % 4] }, 4, 16);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {           // طره‌های روی شانه
    const j = () => (rnd() - .5) * 2.4;
    strand(body, [[s * 6.4, 80, 1 - i * .5], [s * (9.4 + j()), 74, 1.8 - i * .8 + j()], [s * (10.6 + j()), 69.5, 3 - i * .9 + j()], [s * (12.4 + j()), 65.5, 3.4 - i + j()], [s * (11.6 + j()), 61.5 + j(), 6.4 - i * 1.2 + j()]],
      .8, .12, { tex:'hair', tint:['#ffffff', '#d8c0b2'][i % 2] }, 4, 14);
  }

  /* ---------- کلاه‌خودِ جمجمه‌ی دیو ---------- */
  const cy = [80.7, 81.6, 82.6, 83.6, 84.6, 85.5, 86.2, 86.8, 87.1];
  body.sweep(cy.map(y => v3(0, y, CAP(y)[2])), cy.map(y => CAP(y).slice(0, 2)), { seg:26, cap:false, ...BONE, uv:(p, u, t) => [u, t] });
  body.torus([0, 81.1, 0], 6.75, .55, { rot:[90, 0, 0], scale:[1, 1.02, 1], ...GOLD });
  body.sweep([v3(0, 85.6, 3.9), v3(0, 84, 6.5), v3(0, 82.3, 7.9), v3(0, 81.4, 7.9)], [[4.3, 2.4], [3.9, 2.1], [2.8, 1.4], [2.2, .8]], { seg:14, ...BONE });
  for (const s of [-1, 1]) {
    body.ball([s * 2.45, 84.15, 6.75], 1.55, { scale:[1.15, .85, .65], ...DARK });
    body.torus([s * 2.45, 84.15, 7.15], 1.65, .48, { rot:[-30, s * 18, s * 14], scale:[1.1, .85, 1], ...BONE });
    body.ball([s * 2.25, 84, 7.85], .34, { tex:'white', tint:'#ff5a28', seg:8 });
    strand(body, [[s * .35, 84.8, 7.5], [s * 2.5, 86.2, 7], [s * 5.2, 85.3, 4.9]], 1.05, .35, BONE, 7, 9);      // ابروی استخوانی
    strand(body, [[s * 5, 83.6, 4.6], [s * 5.9, 81.6, 4.4], [s * 6.4, 79.6, 4.6]], .9, .12, BONE, 6, 8);         // گونه‌ی استخوانی
    strand(body, [[s * 3.5, 81.7, 6.9], [s * 3.95, 80.2, 7.5], [s * 3.8, 78.6, 7.4]], .8, .08, { tex:'bone', tint:'#fff6e0' }, 6, 7);                                       // نیش
  }
  body.ball([0, 82.6, 9.05], .8, { scale:[.75, 1.05, .45], ...DARK });
  for (let x = -2.4; x <= 2.41; x += .8) body.tuft(v3(x, 81.5, 8.15 - Math.abs(x) * .42), v3(x * 1.03, 80.35 + Math.abs(x) * .1, 8.35 - Math.abs(x) * .42), .46, { tex:'bone', tint:'#fff8e6' });
  body.ball([0, 83.4, -6.7], 1.9, { scale:[1, 1.25, .35], ...GOLD });
  body.ball([0, 83.4, -7.25], .7, { tex:'white', tint:'#2f9a92', metal:true });
  wire(body, range(21).map(t => { const y = lerp(81.4, 87.1, Math.sin(t * Math.PI)), z = lerp(-1, 1, t) * CAP(Math.min(y, 86.6))[1]; return v3(0, y + .1, z - .5); }).slice(0, 11), .45);

  /* ---------- شاخ‌ها ---------- */
  for (const s of [-1, 1]) {
    const c = curve([[s * 5, 83.8, .4], [s * 9.4, 84.6, .7], [s * 12.4, 88.2, 1], [s * 12.5, 92.8, 1], [s * 9.6, 96.6, .5]]), ts = range(34);
    horns.sweep(ts.map(c), ts.map(t => (2.85 * (1 - t) ** .72 + .14) * (1 + .1 * Math.sin(t * 52) * (1 - t))), { seg:12, vs:ts, tex:'horn' });
    horns.torus([s * 6.5, 84.05, .5], 2.85, .62, { rot:[0, 90, s * 6], ...GOLD });
    horns.torus([s * 8.6, 84.45, .65], 2.5, .3, { rot:[0, 90, s * 14], ...GOLD });
  }

  /* ---------- خز دو سوی صورت تا روی سینه ---------- */
  const furTint = () => ['#f4eee2', '#e4d5ba', '#bda484', '#d8cbb8'][rnd() * 4 | 0];
  const fur = (sc, base, dir, len, w = .55) => sc.tuft(base, base.clone().addScaledVector(dir.clone().normalize(), len), w, { tex:'fur', tint:furTint(), uv:[rnd() * .9, rnd() * .9] });
  for (const s of [-1, 1]) {
    const c = curve([[s * 5.4, 84.2, 2], [s * 7.1, 79.5, 3.4], [s * 7.5, 73.5, 5.2], [s * 8.6, 67.5, 8], [s * 8, 61.5, 10.8], [s * 6.4, 56.5, 10.9]]);
    const half = table([[0, 1.5], [.3, 2.3], [.65, 2.7], [.88, 2], [1, .5]]);
    const frame = v => {
      const p = c(v), t = c(Math.min(1, v + .01)).sub(c(Math.max(0, v - .01))).normalize();
      const o = v3(p.x, 0, p.z + 2).normalize(), w = t.clone().cross(o).normalize();
      if (w.x * s < 0) w.negate();
      return { p, t, o, w };
    };
    const at = (u, v) => { const f = frame(v), k = u * 2 - 1; return f.p.addScaledVector(f.w, k * half(v)[0]).addScaledVector(f.o, (1 - k * k) * 1.1); };
    body.patch(at, 6, 24, { out:p => v3(p.x, 0, p.z + 2), tex:'fur', two:{ tint:'#8a6c50' } });
    for (let v = .02; v <= 1; v += .016) for (const u of [0, 1]) {
      const f = frame(v);
      fur(body, at(u, v), f.w.clone().multiplyScalar((u * 2 - 1) * .8).add(v3(0, -.75, 0)).addScaledVector(f.o, .25), .8 + rnd() * 1.2, .5);
    }
    for (let i = 0; i < 260; i++) {
      const u = rnd(), v = rnd(), f = frame(v);
      fur(body, at(u, v), v3(0, -1, 0).addScaledVector(f.o, .55).addScaledVector(f.w, (u - .5) * .8), .9 + rnd(), .5);
    }
  }

  /* ---------- یقه‌ی خز، بندهای چرمی ---------- */
  const vee = t => [lerp(1.45, -1.45, t), 66.8 - 11.4 * (1 - Math.abs(t * 2 - 1))];
  const veeAt = (t, d) => { const [a, y] = vee(t); return onTorso(a, y, d); };
  body.sweep(range(31).map(t => veeAt(t, .7)), range(31).map(t => 1.25 + .45 * Math.sin(Math.PI * t)), { seg:8, tex:'fur' });
  for (let i = 0; i < 230; i++) {
    const t = rnd(), p = veeAt(t, 1 + rnd() * .9);
    p.y += (rnd() - .5) * 2.4;
    fur(body, p, radial(p).multiplyScalar(.55).add(v3((rnd() - .5) * .8, -.8, 0)), 1.3 + rnd() * 1.7, .55);
  }
  for (const [s, d] of [[1, .55], [-1, .8]]) {                     // دو بندِ ضربدری
    const path = t => [lerp(s * 1.2, -s * .9, t), lerp(65.5, 48.5, t)];
    body.patch((u, v) => {
      const [a, y] = path(v), p = onTorso(a, y, d), t = onTorso(...path(Math.min(1, v + .02)), d).sub(onTorso(...path(Math.max(0, v - .02)), d)).normalize();
      return p.addScaledVector(t.cross(radial(p)).normalize(), (u - .5) * 3.3);
    }, 3, 26, { out:p => radial(p), tex:'tooled', uv:(u, v) => [u * .4, v] });
    for (let t = .04; t < 1; t += .095) body.ball(onTorso(...path(t), d + .2).toArray(), .55, { seg:8, ...GOLD });
  }

  /* ---------- کمربند و سگک سر شیر ---------- */
  const by = [43.2, 46.2, 49.4];
  body.sweep(by.map(y => v3(0, y, TORSO(y)[2])), by.map(y => [TORSO(y)[0] + 1.35, TORSO(y)[1] + 1.35]), { seg:44, sq:SQ, vs:[1, .5, 0], cap:false, tex:'enamel', metal:true });
  wire(body, ringAt(49.5, 1.45), .6); wire(body, ringAt(43.2, 1.5), .65);
  body.sweep([40.2, 43].map(y => v3(0, y, 0)), [[11.4, 8.8], [11.7, 9]], { seg:36, sq:SQ, cap:false, tex:'leather' });

  function lion(sc, center, dir, r) {
    const z = dir.clone().normalize(), x = v3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x);
    const M = new T.Matrix4().makeBasis(x, y, z).setPosition(center);
    const L = (a, b, c) => v3(a * r, b * r, c * r).applyMatrix4(M);
    const orb = (a, b, c, rad, scale = [1, 1, 1], look = GOLD) => sc.geo(new T.SphereGeometry(rad * r, 8, 6),
      { matrix:M.clone().multiply(new T.Matrix4().compose(v3(a * r, b * r, c * r), new T.Quaternion(), v3(...scale))), ...look });
    orb(0, 0, 0, 1, [1, 1, .34], { tex:'gold', tint:'#a07a44', metal:true });
    for (let i = 0; i < 18; i++) {                                  // یال
      const a = i / 18 * Math.PI * 2, b = a + .17;
      sc.tuft(L(Math.cos(a) * .5, Math.sin(a) * .5, .25), L(Math.cos(a) * 1.16, Math.sin(a) * 1.16, .16), r * .2, GOLD);
      sc.tuft(L(Math.cos(b) * .42, Math.sin(b) * .42, .38), L(Math.cos(b) * .86, Math.sin(b) * .86, .42), r * .17, { tex:'gold', tint:'#ffeab8', metal:true });
    }
    orb(0, .04, .36, .56, [1, 1.05, .75]);
    for (const s of [-1, 1]) {
      orb(s * .16, -.17, .74, .22); orb(s * .25, .3, .68, .17, [1.3, .75, 1]); orb(s * .45, .52, .38, .16);
      orb(s * .24, .18, .76, .085, [1.2, .8, 1], DARK);
    }
    orb(0, .06, .72, .15, [.85, 1.6, 1]); orb(0, -.03, .91, .13, [1.3, .8, .8], { tex:'gold', tint:'#8a5a20', metal:true });
    orb(0, -.39, .64, .18, [1.3, .9, .6], DARK);
    for (const s of [-1, 1]) sc.tuft(L(s * .11, -.28, .8), L(s * .11, -.46, .82), r * .05, BONE);
    sc.geo(new T.TorusGeometry(r * .33, r * .085, 6, 20), { matrix:M.clone().multiply(new T.Matrix4().makeTranslation(0, -.7 * r, .72 * r)), ...GOLD });
  }
  lion(body, v3(0, 46.4, TORSO(46)[2] + TORSO(46)[1] + 1.9), v3(0, 0, 1), 4.7);

  /* ---------- شانه‌پوش‌ها و سر شیر روی شانه‌ی چپ ---------- */
  for (const s of [-1, 1]) {
    const C = v3(s * 16.6, 63.2, 0), axis = v3(s * .72, .7, 0).normalize(), a1 = v3(0, 0, 1), a2 = axis.clone().cross(a1).normalize();
    const shell = (th, az, R) => {
      const d = axis.clone().multiplyScalar(Math.cos(th)).addScaledVector(a1, Math.sin(th) * Math.cos(az)).addScaledVector(a2, Math.sin(th) * Math.sin(az));
      return C.clone().add(v3(d.x * R, d.y * R * .92, d.z * R * 1.02));
    };
    for (const [t0, t1, R] of [[0, .62, 7.7], [.5, .98, 7.45], [.86, 1.34, 7.2]]) {
      body.patch((u, v) => shell(lerp(t0, t1, v), u * Math.PI * 2, R), 22, 3, { out:p => p.clone().sub(C), tex:'tooled', uv:(u, v) => [u, v * .5] });
      wire(body, range(23).map(u => shell(t1, u * Math.PI * 2, R + .1)), .42);
      for (let i = 0; i < 12; i++) body.tuft(shell(t1 - .12, i / 12 * Math.PI * 2, R - .1), shell(t1 - .12, i / 12 * Math.PI * 2, R + .65), .48, GOLD);
    }
  }
  lion(body, v3(20.6, 66.6, 3), v3(.72, .42, .55), 4.6);

  /* ---------- دامن چرمی و بند جلو ---------- */
  for (const phi of [.78, 1.45, 2.2]) for (const s of [-1, 1]) {
    const at = (u, v) => {
      const a = s * phi + (u - .5) * .68, y = lerp(43, 31.5 + Math.abs(u - .5) * 5, v), grow = v ** .7;
      return v3(Math.sin(a) * lerp(11.8, 15.8, grow), y, Math.cos(a) * lerp(9.2, 11, grow));
    };
    body.patch(at, 5, 7, { out:p => v3(p.x, 0, p.z), tex:'tooled', two:{ tex:'leather' }, uv:(u, v) => [u * .5, v] });
    wire(body, range(9).map(u => at(u, 1)), .45);
    wire(body, range(8).map(v => at(0, v)), .28); wire(body, range(8).map(v => at(1, v)), .28);
    body.ball(at(.5, .78).multiply(v3(1.02, 1, 1.02)).toArray(), .8, { seg:8, ...GOLD });
  }
  const sashZ = table([[14, 9.4], [28, 10.3], [36, 10.1], [43, 9.6], [45, 8.8]]);
  const sash = (u, v) => {
    const y = lerp(44.6, 19.5 - (1 - Math.abs(u * 2 - 1)) * 4.6, v);
    return v3((u - .5) * lerp(8.8, 8, v), y, sashZ(y)[0] + .3 * Math.sin(u * 8 + v * 7) * v);
  };
  body.patch(sash, 8, 20, { out:() => v3(0, 0, 1), tex:'sash', two:{ tex:'leather' } });
  for (const u of [0, 1]) wire(body, range(16).map(v => sash(u, v)), .36);
  wire(body, range(9).map(u => sash(u, 1)), .42);

  /* ---------- شنل ببر ---------- */
  const top = curve([[-19.5, 69.4, 1.8], [-15.5, 70.8, -5.2], [-6.5, 69.6, -8.8], [0, 67, -10.2], [6, 63.6, -10.6]]);
  const lines = u => curve([
    top(u).toArray(),
    [lerp(-22.5, 13, u), lerp(57, 55, u), -11.8 - 1.2 * Math.sin(Math.PI * u)],
    [lerp(-25.5, 20, u), 33, -14.6 - 1.6 * Math.sin(Math.PI * u)],
    [lerp(-24.5, 23.5, u), 7.5 + 1.8 * Math.sin(u * 23) + 1.1 * Math.sin(u * 51), -15.8 - 2 * Math.sin(Math.PI * u)]
  ]);
  const cols = new Map();
  const capeAt = (u, v, d = 0) => {
    let c = cols.get(u); if (!c) cols.set(u, c = lines(u));
    const p = c(v), k = smooth(.12, .6, v);
    p.z += Math.sin(u * Math.PI * 7 + v * 2.2) * 1.35 * k - d;
    return p;
  };
  cape.patch(capeAt, 24, 26, { out:() => v3(0, 0, -1), tex:'tiger', two:{ tex:'tiger', tint:'#8f7466' }, gap:.4 });
  const edge = (pts, out, n, len) => {
    cape.sweep(pts(range(40)), range(40).map(t => 1.05 + .25 * Math.sin(t * 37)), { seg:7, tex:'fur' });
    for (let i = 0; i < n; i++) {
      const t = rnd(), p = pts([t])[0];
      fur(cape, p, out(t).add(v3((rnd() - .5) * .9, (rnd() - .5) * .7, (rnd() - .65) * .8)), len * (.6 + rnd() * .9), .6);
    }
  };
  edge(ts => ts.map(v => capeAt(0, v)), () => v3(-.8, -.65, 0), 190, 2.6);
  edge(ts => ts.map(v => capeAt(1, v)), () => v3(.8, -.65, 0), 190, 2.6);
  edge(ts => ts.map(u => capeAt(u, 1)), () => v3(0, -1, 0), 200, 3.4);
  edge(ts => ts.map(u => capeAt(u, .012)), () => v3(0, -.6, -.9), 130, 2.6);
  for (let i = 0; i < 700; i++) {                                  // پرزِ رویه، هم‌رنگِ همان نقطه‌ی پوست
    const u = .03 + rnd() * .94, v = .03 + rnd() * .94, p = capeAt(u, v, .1);
    cape.tuft(p, p.clone().add(v3((rnd() - .5) * 1.2, -1.6 - rnd() * 1.2, -.75)), .42, { tex:'tiger', uv:[u, v] });
  }

  /* ---------- دست‌ها ---------- */
  for (const s of [-1, 1]) {
    const a = arms[s], P = list => list.map(([x, y, z]) => v3(s * x, y, z));
    a.ball([s * 17.2, 62, 0], 5.9, { scale:[1, 1.05, 1.08], tex:'skin', seg:16 });
    a.sweep(P([[16.8, 63.5, 0], [19.1, 59.5, 0], [21.3, 55.4, .1], [22.7, 51.4, .3], [23.1, 49, .5]]), [5.4, 4.7, [6.2, 6.7], 4.3, 3.9], { seg:16, tex:'muscle' });
    a.sweep(P([[17.4, 62.4, 0], [19.6, 58.6, 0]]), [6.25, 5.9], { seg:18, cap:false, tex:'tooled' });
    a.torus([s * 19.65, 58.5, 0], 5.7, .55, { rot:[90, s * -30, 0], ...GOLD });
    a.sweep(P([[23.1, 49.6, .4], [24.1, 46.4, 1.7], [25.1, 42.4, 3], [25.6, 38.4, 3.9]]), [4, 5.3, 3.9, 2.85], { seg:16, tex:'muscle' });
    a.sweep(P([[23.85, 47.4, 1.4], [24.8, 43.6, 2.7], [25.5, 39.2, 3.75]]), [5.6, 4.85, 3.55], { seg:18, cap:false, tex:'tooled' });
    a.torus([s * 23.9, 47.2, 1.45], 5.5, .55, { rot:[72, s * -13, 0], ...GOLD });
    a.torus([s * 25.45, 39.6, 3.65], 3.65, .55, { rot:[72, s * -10, 0], ...GOLD });
    a.ball([s * 29.5, 43.8, 2.7], 1.7, { scale:[.35, 1.35, 1], ...GOLD });
    a.ball([s * 30, 43.8, 2.7], .65, { tex:'white', tint:'#2f9a92', metal:true, seg:8 });
    a.sweep(P([[25.6, 39.2, 3.9], [25.85, 36.8, 4.4], [26, 33.6, 4.8]]), [[2.5, 2.7], [3.05, 3.7], [2.3, 3.1]], { seg:14, sq:3.4, tex:'skin' });
    for (let k = 0; k < 4; k++) strand(a, [[s * 28.4, 37.6 - k * 1.3, 5.2], [s * 27.3, 37.6 - k * 1.3, 7.9], [s * 24.5, 37.4 - k * 1.3, 7.7]], .78, .6, { tex:'skin', tint:k % 2 ? '#f2ddd0' : '#ffffff' }, 6, 7);
    strand(a, [[s * 23.9, 39, 4.6], [s * 23.3, 36.6, 7.2], [s * 24.9, 35, 8.4]], 1.15, .75, { tex:'skin' }, 7, 7);
  }

  /* ---------- پاها: شلوار گلدوزی و چکمه ---------- */
  for (const s of [-1, 1]) {
    const l = legs[s];
    const c = curve([[s * 5.2, 43, 0], [s * 6.1, 37.5, 0], [s * 7.1, 30, .2], [s * 7.5, 24.5, .3], [s * 7.4, 19.6, .3]]);
    const R = table([[0, 5.6, 7], [.24, 7.3, 7.9], [.55, 8.2, 8.5], [.8, 8.1, 8.2], [1, 4.6, 4.8]]), ts = range(18);
    l.sweep(ts.map(c), ts.map(R), { seg:28, tex:'navy', wobble:(t, u) => 1 + .06 * Math.sin(u * Math.PI * 2 * 8 + t * 9) * Math.sin(Math.PI * t), cap:false, uv:(p, u, t) => [u, t] });
    const P = list => list.map(([x, y, z]) => v3(s * x, y, z));
    l.sweep(P([[7.4, 21.4, .1], [7.5, 16, .1], [7.6, 9.5, 0], [7.7, 3.6, -.2]]), [5.15, 4.75, 3.85, 4.1], { seg:18, tex:'leather' });
    l.sweep(P([[7.4, 22.2, .15], [7.45, 19, .15]]), [5.5, 5.35], { seg:20, cap:false, tex:'tooled' });
    l.torus([s * 7.4, 22.2, .15], 5.45, .5, { rot:[90, 0, 0], ...GOLD });
    l.torus([s * 7.45, 19, .15], 5.3, .4, { rot:[90, 0, 0], ...GOLD });
    l.ball([s * 7.5, 18.6, 5.35], 2.5, { scale:[1, 1.3, .35], ...GOLD });
    l.ball([s * 7.5, 18.6, 6.2], .8, { tex:'white', tint:'#2f9a92', metal:true, seg:8 });
    for (const [y, r] of [[13.6, 4.65], [9, 4.05], [5.4, 4.2]]) {
      l.torus([s * 7.6, y, 0], r, .48, { rot:[90, 0, 0], tex:'leather', tint:'#a8846c' });
      l.ball([s * 7.6, y, r + .2], .75, { scale:[1.2, 1, .6], seg:8, ...GOLD });
    }
    for (const k of [-1, 1]) strand(l, [[s * 7.5 - 3.6, 13.4 - k * 3.2, 2.6], [s * 7.55, 11.3, 4.7], [s * 7.5 + 3.6, 13.4 + k * 3.2 - 4.4, 2.6]], .42, .42, { tex:'leather', tint:'#d8b498' }, 5, 9);
    l.sweep(P([[7.7, 3.3, -4.4], [7.8, 3.5, -1], [7.9, 2.9, 3], [8, 2.4, 6.8], [8, 2.1, 9.2]]), [[2.9, 2.6], [4.3, 3.4], [4.2, 2.8], [3.5, 2.1], [1.5, 1.1]], { seg:16, sq:2.8, tex:'leather' });
    l.geo(new T.BoxGeometry(7.4, 1.1, 12.4), { at:[s * 7.9, .55, 1.9], tex:'leather', tint:'#6a5248' });
    wire(l, range(13).map(t => { const a = lerp(-Math.PI / 2, Math.PI / 2, t); return v3(s * 7.95 + Math.sin(a) * 4.1, 2.3, 3.6 + Math.cos(a) * 4.6); }), .28);
  }

  const inner = new T.Group(); inner.scale.setScalar(SCALE);
  inner.add(
    body.build(materials, [0, 0, 0], 'body'), horns.build(materials, [0, 84, 0], 'horns'), cape.build(materials, [0, 67, -8], 'cape'),
    arms[1].build(materials, [16.6, 63, 0], 'armL'), arms[-1].build(materials, [-16.6, 63, 0], 'armR'),
    legs[1].build(materials, [5.5, 41, 0], 'legL'), legs[-1].build(materials, [-5.5, 41, 0], 'legR')
  );
  const root = new T.Group(); root.add(inner);
  root.userData.rig = true;
  root.userData.battle = { horns:1.16, cape:1.08 };         // در نبرد کمی بزرگ‌تر تا از بالا شناخته شود
  return root;
};
