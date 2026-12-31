// چهار دروازه: دو برجک با ستون‌های دوگاو، پل باریک، درهای آهنیِ بازشو و نمای ویژه‌ی هر سو
// شرق: مرد بالدار دروازه‌ی R پاسارگاد — جنوب: لاماسو — غرب: گاوهای دروازه‌ی ملل — شمال: فروهر و آتشدان
import { RECT, MOD, MODS } from './art.js';
import { C, sub, merlon, finial, rosette3d, faravahar3d, column, colossus, cypress } from './parts.js';

const { R, H, GATES, GATE, inner, outer } = window.CITY;
const KIND = ['E', 'S', 'W', 'N'];
const TINT = { E:C.turq, S:C.lapis, W:C.red, N:C.night };
const D = GATE.towerD / 2, TOP = H - 16;

function tower(b, m, kind, weather) {
  const cx = m * 140, face = RECT['face' + kind], side = MOD(m > 0 ? MODS.beasts : MODS.royal);   // هر وجه یک نگاره‌ی کامل
  b.box(C.stone, 150, H, GATE.towerD, [cx, H / 2, 0], 0, { pz:face, nz:MOD(MODS.guards), px:side, nx:side, py:RECT.paving });
  b.box(C.shade, 156, 16, GATE.towerD + 8, [cx, 8, 0]);
  /* قاب دهانه و گیلویی شیاردار */
  for (const s of [-1, 1]) b.box(C.light, 9, TOP, 9, [cx + s * 72, TOP / 2, D + 1]);
  b.box(C.shade, 156, 7, GATE.towerD + 8, [cx, H - 17, 0], 0, { pz:RECT.lotus, nz:RECT.lotus });
  for (let x = -72; x <= 72; x += 9) for (const z of [-1, 1]) b.box(C.light, 5, 13, 7, [cx + x, H - 7, z * (D + 4)]);
  for (let z = -D + 6; z < D; z += 9) b.box(C.light, 7, 13, 5, [m * (GATE.half - 1), H - 7, z]);
  b.box(C.white, 164, 4, GATE.towerD + 18, [cx, H - 1.5, 0], 0, { py:RECT.paving });
  b.box(TINT[kind], 118, 1.4, 118, [cx, H + 1, -4]);          // فرش سنگیِ هر دروازه روی برجک
  b.box(C.gold, 108, 1.4, 108, [cx, H + 1.4, -4]);
  b.quad([cx - 50, H + 2.4, 46], [cx + 50, H + 2.4, 46], [cx + 50, H + 2.4, -54], [cx - 50, H + 2.4, -54], '#ffffff', RECT.roof);
  /* کنگره‌ها */
  b.box(C.stone, 160, 12, 10, [cx, H + 6, D + 2]);
  for (let x = -60; x <= 60; x += 30) merlon(b, [cx + x, H + 12, D + 2], 0, .95);
  b.box(C.stone, 160, 8, 8, [cx, H + 4, -D - 2]);
  for (let x = -64; x <= 64; x += 21) merlon(b, [cx + x, H + 8, -D - 2], 0, .55, C.light, 12);
  /* دیوارک پهلوی برجک: جان‌پناه دیوار را تا نمای برجک می‌رساند، بی‌آنکه راه را ببندد */
  const out = outer - R - 7, inn = R - inner - 1;
  b.box(C.stone, 9, 13, D - out, [m * 218, H + 6.5, (out + D) / 2]);
  merlon(b, [m * 218, H + 13, (out + D) / 2], Math.PI / 2, .7, C.light, 8);
  b.box(C.stone, 9, 7, D - inn, [m * 218, H + 3.5, -(inn + D) / 2]);
  merlon(b, [m * 218, H + 7, -(inn + D) / 2], Math.PI / 2, .5, C.light, 8);
  /* ستون‌های بلند دروازه‌ی ملل در جلو، پایه‌های همای در پشت */
  for (const u of [86, 194]) {
    column(b, m * u, H, D - 22, 122, { stem:kind === 'N' ? C.white : C.light, base:kind === 'E' ? C.black : C.shade });
    if (u > 100) continue;                                  // کنار دیوار چیزی سر راه نباشد
    b.box(C.light, 20, 30, 20, [m * u, H + 15, -D + 18]);
    b.box(TINT[kind], 22, 6, 22, [m * u, H + 33, -D + 18]);
    b.ball(C.light, 8, [m * u, H + 43, -D + 18], [.9, 1.15, .9], 8);
    b.cone(C.gold, 3.5, 10, [m * u, H + 45, -D + 9], 6, [-1.7, 0, 0]);
    for (const s of [-1, 1]) b.cone(C.gold, 2.6, 11, [m * u + s * 6, H + 54, -D + 20], 5, [0, 0, -s * .4]);
  }
  /* درفش */
  const fx = m * 140, z = D - 12;
  b.cyl(C.wood, 2.2, 2.6, 128, [fx, H + 64, z], 6);
  b.box(C.gold, 42, 3, 3, [fx, H + 118, z + 1]);
  const flag = RECT.banner, w = 19;
  b.quad([fx - w, H + 30, z + 3], [fx + w, H + 30, z + 3], [fx + w, H + 117, z + 3], [fx - w, H + 117, z + 3], '#ffffff', flag);
  b.quad([fx + w, H + 30, z + 2], [fx - w, H + 30, z + 2], [fx - w, H + 117, z + 2], [fx + w, H + 117, z + 2], '#ffffff', flag);
  finial(b, fx, H + 126, z, 5.5);
}

const LEAF = { w:GATE.half - .4, h:134 };
function hinge(b, m) {                                         // پاشنه‌ی ثابت در
  for (const y of [28, 78, 128]) b.cyl(C.bronze, 5, 5, 10, [m * GATE.half, y, -D], 8);
  b.ball(C.gold, 4, [m * GATE.half, LEAF.h + 12, -D], [1, 1, 1], 6);
}
/* لنگه‌ی آهنی، جدا از دروازه تا بچرخد؛ مبدأ روی پاشنه و پهنا در سوی x */
export function doorLeaf(b) {
  b.box(C.iron, LEAF.w, LEAF.h, 7, [LEAF.w / 2, LEAF.h / 2 + 8, 0], 0, { pz:RECT.door, nz:RECT.door });
}
/* جای پاشنه و زاویه‌ی بسته و باز (رو به درون شهر) برای لنگه‌ی m از دروازه‌ی i */
export function doorPose(i, m) {
  const g = GATES[i], ry = Math.PI / 2 - g, x = m * GATE.half, z = -D;
  const at = [Math.cos(g) * R + x * Math.cos(ry) + z * Math.sin(ry), 0, Math.sin(g) * R - x * Math.sin(ry) + z * Math.cos(ry)];
  return { at, closed:ry + (m > 0 ? Math.PI : 0), open:ry + Math.atan2(.908, m * .42) };
}

function statues(b, m, kind, flames, at) {
  const z = D + 20, u = x => m * x;
  b.box(C.shade, 146, 20, 42, [u(143), 10, D + 21], 0, { pz:kind === 'N' || kind === 'E' ? RECT.rosettes : sub(RECT.lotus, 0, 0, 600, 64) });
  b.box(C.light, 150, 4, 45, [u(143), 22, D + 21]);
  if (kind === 'S' || kind === 'W') colossus(b, m, z, 24, kind === 'S');
  else if (kind === 'E') {                                     // سنگ‌نگاره‌ی مرد بالدار میان دو ستون پاسارگادی
    const slab = sub(RECT.faceE, 58, 0, 268, 400);
    b.box(C.light, 94, 140, 12, [u(143), 94, D + 6], 0, { pz:slab });
    for (const s of [-1, 1]) b.box(C.white, 7, 144, 17, [u(143) + s * 50, 96, D + 8]);
    b.box(C.white, 112, 7, 22, [u(143), 171, D + 9]);
    for (let x = -52; x <= 52; x += 8) b.box(C.step, 4, 11, 17, [u(143) + x, 180, D + 9]);
    b.box(C.white, 122, 5, 26, [u(143), 187, D + 11]);
    for (const x of [83, 203]) column(b, u(x), 24, z + 2, 150, { stem:C.white, base:C.black, cap:C.black, r:8 });
  } else {                                                     // آتشدان پله‌ای و دو سرو
    b.group([u(143), 24, z], 0, () => {
      b.box(C.white, 52, 9, 34, [0, 4.5, 0]); b.box(C.light, 40, 9, 26, [0, 13.5, 0]);
      b.box(C.white, 24, 46, 18, [0, 41, 0]);
      for (const x of [-6, 0, 6]) b.box(C.step, 2.5, 40, 1, [x, 41, 9.5]);
      b.box(C.light, 40, 9, 26, [0, 68.5, 0]); b.box(C.white, 54, 9, 36, [0, 77.5, 0]);
      for (let x = -22; x <= 22; x += 11) merlon(b, [x, 82, 14], 0, .34, C.light, 14);
    });
    flames.push({ p:at(u(143), 106, z), s:1.5 });
    for (const x of [90, 197]) cypress(b, u(x), 24, z, 108);
  }
}

function bridge(b, kind, weather) {
  b.box(C.light, 132, 16, 96, [0, H - 8, -2], 0, { pz:sub(RECT.lotus, 0, 0, 420, 64), nz:sub(RECT.rosettes, 0, 0, 420, 64), py:RECT.paving });
  for (const m of [-1, 1]) for (const z of [-34, 30]) {        // سرطاق‌ها
    b.box(C.step, 16, 9, 14, [m * 57, TOP - 4.5, z]);
    b.box(C.shade, 9, 9, 12, [m * 60.5, TOP - 13, z]);
  }
  b.box(C.stone, 130, 9, 6, [0, H + 4.5, -48]);
  for (let x = -54; x <= 54; x += 18) merlon(b, [x, H + 9, -48], 0, .45, C.light, 12);
  /* کتیبه‌ی سردر، رو به بیرون و درون */
  const crest = RECT['crest' + kind];
  b.box(C.light, 136, 50, 11, [0, H + 25, 47], 0, { pz:crest, nz:crest });
  b.box(C.white, 142, 5, 16, [0, H + 52.5, 47]);
  for (let x = -66; x <= 66; x += 8) b.box(C.step, 4, 9, 14, [x, H + 59, 47]);
  b.box(C.white, 152, 4, 20, [0, H + 65.5, 47]);
  const y = H + 68;
  if (kind === 'S') { rosette3d(b, [0, y + 16, 47], 15, 0, C.white, C.gold, C.lapis); for (const m of [-1, 1]) finial(b, m * 62, y, 47, 7); }
  else if (kind === 'N') faravahar3d(b, [0, y + 34, 47], 1.15);
  else if (kind === 'E') { rosette3d(b, [0, y + 18, 47], 18, 0, C.white, C.red, C.turq); for (const m of [-1, 1]) { rosette3d(b, [m * 42, y + 10, 47], 9, 0, C.white, C.gold, C.turq); finial(b, m * 66, y, 47, 6); } }
  else { for (const m of [-1, 1]) { b.box(C.light, 22, 16, 14, [m * 44, y + 8, 47]); b.box(C.light, 12, 18, 14, [m * 56, y + 17, 47]); for (const s of [-1, 1]) b.cone(C.gold, 2.6, 15, [m * 56 + s * 7, y + 31, 47], 6, [0, 0, -s * .5]); } rosette3d(b, [0, y + 15, 47], 15, 0, C.white, C.gold, C.red); }
  for (let x = -56; x <= 56; x += 16) weather.drips.push({ local:[x, H - 16, 47] }, { local:[x, H + 63, 57] });
  weather.puddles.push({ local:[0, H + .5, -6], r:26 });
}

export function gate(b, i, flames, weather) {
  const g = GATES[i], kind = KIND[i], ry = Math.PI / 2 - g, origin = [Math.cos(g) * R, 0, Math.sin(g) * R];
  const at = (x, y, z) => [origin[0] + x * Math.cos(ry) + z * Math.sin(ry), y, origin[2] - x * Math.sin(ry) + z * Math.cos(ry)];
  const local = { drips:[], puddles:[] };
  b.group(origin, ry, () => {
    for (const m of [-1, 1]) {
      tower(b, m, kind, local);
      hinge(b, m);
      statues(b, m, kind, flames, at);
    }
    bridge(b, kind, local);
  });
  local.drips.forEach(d => weather.drips.push(at(...d.local)));
  local.puddles.forEach(p => { const [x, y, z] = at(...p.local); weather.puddles.push({ x, y, z, r:p.r }); });
}
