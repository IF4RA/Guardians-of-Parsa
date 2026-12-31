// درون شهر: آرامگاه کوروش و حوض، کاخ بارعام، کاخ P، آتشکده‌ی بهرام و سردر آن
import { RECT, MOD, MODS } from './art.js';
import { C, sub, merlon, finial, rosette3d, faravahar3d, column, doorway, block, cypress } from './parts.js';

const { FLOOR, PLAN } = window.CITY;
const F = FLOOR;

export function tomb(b, weather) {
  const { x, y:z } = PLAN.tomb;
  const tiers = [[320, 300, 34], [288, 270, 34], [256, 240, 34], [224, 208, 22], [198, 182, 22], [172, 156, 22]];
  let y = F;
  tiers.forEach(([w, d, h], i) => {
    block(b, x, y, z, w, h - 4, d, { row:i, tint:i % 2 ? '#fff3da' : '#ffffff', top:C.step });
    for (const s of [-1, 1]) { b.box(C.white, w + 5, 4, 7, [x, y + h - 2, z + s * (d / 2 - 1)]); b.box(C.white, 7, 4, d - 9, [x + s * (w / 2 - 1), y + h - 2, z]); }
    b.box(C.step, w - 9, 2, d - 9, [x, y + h - 3, z]);
    weather.drips.push([x - w / 3, y + h - 4, z + d / 2 + 3], [x + w / 3, y + h - 4, z + d / 2 + 3]);
    y += h;
  });
  weather.puddles.push({ x:x - 100, y:F + 34.5, z:z + 140, r:20 }, { x:x + 100, y:F + 68.5, z:z + 124, r:18 });
  /* اتاقک */
  b.box(C.white, 122, 8, 160, [x, y + 4, z]);
  block(b, x, y + 8, z, 110, 66, 148, { row:2, tint:'#fff8e6' });
  b.box(C.white, 118, 5, 156, [x, y + 76, z]);
  b.box(C.step, 124, 5, 162, [x, y + 81, z]);
  const fz = z + 74;
  b.box('#2a1d10', 30, 46, 2, [x, y + 31, fz + .5]);
  for (let i = 0; i < 3; i++) {
    const out = 17 + i * 5, top = 46 + i * 5;
    for (const s of [-1, 1]) b.box(i % 2 ? C.step : C.white, 5, top, 7 - i * 1.6, [x + s * out, y + 8 + top / 2, fz + 1]);
    b.box(i % 2 ? C.step : C.white, out * 2 + 5, 5, 7 - i * 1.6, [x, y + 8 + top, fz + 1]);
  }
  /* بام شیروانی و گل دوازده‌پر پیشانی */
  const ry = y + 83.5;
  b.extrude(C.light, [[-62, 0], [62, 0], [0, 42]], 164, [x, ry, z]);
  const slope = Math.atan2(42, 62);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {      // تخته‌سنگ‌های بام، یکی در میان تیره
    const t = (i + .5) / 4;
    b.box(i % 2 ? C.step : C.stone, 18.6, 2.4, 167, [x + s * 62 * (1 - t), ry + 42 * t + 1.6, z], 0);
  }
  b.box(C.shade, 8, 6, 172, [x, ry + 43, z]);
  for (const s of [-1, 1]) {
    rosette3d(b, [x, ry + 15, z + s * 83], 12.5, s > 0 ? 0 : Math.PI, C.white, C.gold, C.ochre);
    for (const m of [-1, 1]) b.box(C.white, 75, 4, 5, [x + m * 31, ry + 21, z + s * 83], 0);
    finial(b, x, ry + 46, z + s * 84, 5);
  }
  /* کتیبه و آتش‌دان‌های کوچک روی سکو */
  b.quad([x - 42, F + 4, z + 150.8], [x + 42, F + 4, z + 150.8], [x + 42, F + 29, z + 150.8], [x - 42, F + 29, z + 150.8], '#ffffff', sub(RECT.script, 14, 34, 396, 118));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) finial(b, x + sx * 148, F + 34, z + sz * 138, 8);
}

function lotusFlower(b, x, y, z, s = 1) {
  b.cyl(C.leaf, 11 * s, 11 * s, 1, [x + 8 * s, y, z + 5 * s], 9);
  for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; b.cone('#f2c6d0', 3 * s, 11 * s, [x + Math.cos(a) * 4 * s, y + 4 * s, z + Math.sin(a) * 4 * s], 5, [Math.sin(a) * .8, 0, -Math.cos(a) * .8]); }
  b.ball(C.gold, 2.6 * s, [x, y + 4 * s, z], null || [1, 1, 1], 6);
}
/* حوض؛ سطح آب را برای مش آب برمی‌گرداند */
export function pool(b, water) {
  const { x, y:z, w, d } = PLAN.pool;
  for (const s of [-1, 1]) {
    b.box(C.light, w, 12, 17, [x, F + 6, z + s * (d / 2 - 8.5)]);
    b.box(C.light, 17, 12, d - 34, [x + s * (w / 2 - 8.5), F + 6, z]);
    b.box(C.lapis, w - 30, 2, 5, [x, F + 12.5, z + s * (d / 2 - 8.5)]);
    b.box(C.lapis, 5, 2, d - 44, [x + s * (w / 2 - 8.5), F + 12.5, z]);
  }
  water.push({ x, y:F + 7, z, w:w - 34, d:d - 34 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.box(C.white, 20, 22, 20, [x + sx * (w / 2 - 10), F + 11, z + sz * (d / 2 - 10)]);
    finial(b, x + sx * (w / 2 - 10), F + 22, z + sz * (d / 2 - 10), 8);
  }
  for (const [dx, dz, s] of [[-60, -30, 1.1], [52, -44, .9], [-34, 40, .85], [66, 30, 1.15], [-72, 16, .7]]) lotusFlower(b, x + dx, F + 8, z + dz, s);
  b.lathe(C.light, [[12, 0], [5, 6], [4, 16], [13, 20], [11, 21]], [x, F + 6, z], 12);
}

/* بامِ نقش‌دار با کنگره */
function roof(b, x, y, z, w, d, weather) {
  b.box(C.light, w, 7, d, [x, y + 3.5, z]);
  const nx = Math.max(1, Math.round(w / 110)), nz = Math.max(1, Math.round(d / 110));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = x - w / 2 + 7 + i * (w - 14) / nx, c = a + (w - 14) / nx, n = z - d / 2 + 7 + j * (d - 14) / nz, f = n + (d - 14) / nz;
    b.quad([a, y + 7.4, f], [c, y + 7.4, f], [c, y + 7.4, n], [a, y + 7.4, n], '#ffffff', RECT.roof);
  }
  for (let px = -w / 2 + 12; px <= w / 2 - 10; px += 24) for (const s of [-1, 1]) merlon(b, [x + px, y + 7, z + s * (d / 2 - 5)], 0, .6, C.white, 14);
  for (let pz = -d / 2 + 30; pz <= d / 2 - 28; pz += 24) for (const s of [-1, 1]) merlon(b, [x + s * (w / 2 - 5), y + 7, z + pz], Math.PI / 2, .6, C.white, 14);
  for (let px = -w / 2; px <= w / 2; px += 40) weather.drips.push([x + px, y, z + d / 2], [x + px, y, z - d / 2]);
  weather.puddles.push({ x:x + w / 4, y:y + 8, z:z + d / 4, r:20 });
}
function beam(b, x0, z0, x1, z1, y) {
  const len = Math.hypot(x1 - x0, z1 - z0) + 40, ry = x0 === x1 ? Math.PI / 2 : 0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  b.box(C.wood, len, 8, 13, [cx, y + 4, cz], ry);
  b.box(C.white, len + 4, 7, 17, [cx, y + 11.5, cz], ry, { pz:sub(RECT.boteh, 0, 0, Math.min(896, len * 7), 64), nz:sub(RECT.boteh, 0, 0, Math.min(896, len * 7), 64) });
  for (const s of [-8.5, 8.5]) b.box(C.gold, len + 6, 2.4, 2.4, ry ? [cx + s, y + 16, cz] : [cx, y + 16, cz + s], ry);
  b.box(C.red, len + 2, 2, 14, [cx, y + 15.8, cz], ry);
}
/* هر دیوارِ تالار: قاب‌های کامل و وسط‌چین، با سنگ ساده در دو سو؛ lists: جنوب، شمال، شرق، غرب */
function hallWalls(b, x, z, w, d, h, lists) {
  const p = (dx, dz, y) => [x + dx * w / 2, y, z + dz * d / 2], y0 = F + 12, y1 = y0 + h;
  const face = (a, c, len, list) => {
    const from = p(...a, y0), to = p(...c, y0), n = list.length, wide = Math.min(h * 272 / 288, len / n), pad = (len - wide * n) / 2;
    const at = (s, y) => [from[0] + (to[0] - from[0]) * s / len, y, from[2] + (to[2] - from[2]) * s / len];
    const part = (s0, s1, rect) => b.quad(at(s0, y0), at(s1, y0), at(s1, y1), at(s0, y1), '#ffffff', rect);
    if (pad > .5) { const stone = sub(MOD(MODS.plain), 20, 0, pad * 288 / h, 288); part(0, pad, stone); part(len - pad, len, stone); }
    list.forEach((id, i) => part(pad + i * wide, pad + (i + 1) * wide, MOD(id)));
  };
  face([-1, 1], [1, 1], w, lists[0]); face([1, -1], [-1, -1], w, lists[1]); face([1, 1], [1, -1], d, lists[2]); face([-1, -1], [-1, 1], d, lists[3]);
  b.box(C.shade, w + 8, 9, d + 8, [x, y0 + 4.5, z]);
  b.box(C.white, w + 8, 7, d + 8, [x, y1 - 3.5, z]);
}
function platform(b, x, z, w, d, trim, front) {
  block(b, x, F, z, w - 20, 9, d - 12, { top:C.light });
  b.box(trim, w - 18, 3, d - 10, [x, F + 10.5, z]);
  b.quad([x - w / 2 + 14, F + 12.3, z + d / 2 - 10], [x + w / 2 - 14, F + 12.3, z + d / 2 - 10], [x + w / 2 - 14, F + 12.3, z - d / 2 + 10], [x - w / 2 + 14, F + 12.3, z - d / 2 + 10], C.light);
  for (let i = 0; i < 2; i++) b.box(C.white, 10, 8 - i * 4, 110, [x + front * (w / 2 - 5 + i * 8 - 6), F + (8 - i * 4) / 2, z]);
}

/* کاخ بارعام پاسارگاد: ستون‌های بلند سفید بر پایه‌ی سیاه، تالار میانی و چهار ایوان؛ رو به غرب */
export function audience(b, weather) {
  const { x, y:z, w, d } = PLAN.audience, cx = x + 12, col = { stem:C.white, base:C.black, cap:C.black, r:8.5 };
  platform(b, x, z, w, d, C.black, -1);
  hallWalls(b, cx, z, 150, 236, 128, [[MODS.bull], [MODS.ram], [MODS.beasts, MODS.horse], [MODS.soldiers, MODS.guards]]);
  doorway(b, [cx - 76, F + 12, z], -Math.PI / 2, 44, 74);
  doorway(b, [cx, F + 12, z + 119], 0, 34, 66);
  doorway(b, [cx, F + 12, z - 119], Math.PI, 34, 66);
  for (const s of [-1, 1]) b.quad([cx - 76.5, F + 26, z + s * 80 - 34], [cx - 76.5, F + 26, z + s * 80 + 34], [cx - 76.5, F + 116, z + s * 80 + 34], [cx - 76.5, F + 116, z + s * 80 - 34], '#ffffff', sub(RECT.faceE, 40, 0, 304, 400));
  const y = F + 140;
  roof(b, cx, y, z, 176, 262, weather);
  /* تالار بلندِ میانی با پنجره‌ها */
  block(b, cx, y + 7, z, 98, 40, 170, { tint:'#fff4dc' });
  for (let k = -60; k <= 60; k += 30) for (const s of [-1, 1]) b.box('#2a1d10', 2, 18, 12, [cx + s * 49.5, y + 28, z + k]);
  for (const k of [-24, 24]) for (const s of [-1, 1]) b.box('#2a1d10', 12, 18, 2, [cx + k, y + 28, z + s * 85.5]);
  roof(b, cx, y + 47, z, 116, 188, weather);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) finial(b, cx + sx * 52, y + 68, z + sz * 88, 9);
  faravahar3d(b, [cx - 60, y + 90, z], 1.2, -Math.PI / 2);
  /* ایوان‌ها */
  for (const k of [-170, -102, -34, 34, 102, 170]) {
    for (const dx of [-130, -98]) column(b, x + dx, F + 12, z + k, 132, col);
    column(b, x + 128, F + 12, z + k, 132, col);
  }
  for (const s of [-1, 1]) for (const dx of [-48, 16, 76]) column(b, x + dx, F + 12, z + s * 170, 132, col);
  for (const dx of [-130, -98, 128]) beam(b, x + dx, z - 170, x + dx, z + 170, F + 144);
  for (const s of [-1, 1]) beam(b, x - 48, z + s * 170, x + 76, z + s * 170, F + 144);
}

/* کاخ P (کاخ اختصاصی): ایوان دراز با دو ردیف ستون رو به باغ، تخت سنگی و سایبان شاهی؛ رو به شرق */
export function palaceP(b, weather) {
  const { x, y:z, w, d } = PLAN.palace, cx = x - 22, col = { stem:'#eadfc4', base:C.red, cap:C.lapis, r:7.5 };
  platform(b, x, z, w, d, C.red, 1);
  hallWalls(b, cx, z, 134, 262, 98, [[MODS.soldiers], [MODS.guards], [MODS.camel, MODS.court, MODS.bull], [MODS.horse, MODS.lions, MODS.ram]]);
  for (const k of [-72, 72]) doorway(b, [cx + 68, F + 12, z + k], Math.PI / 2, 30, 56);
  doorway(b, [cx, F + 12, z + 132], 0, 30, 56);
  doorway(b, [cx, F + 12, z - 132], Math.PI, 30, 56);
  for (const s of [-1, 1]) b.quad([cx + 67.6, F + 22, z + s * 24 + 20], [cx + 67.6, F + 22, z + s * 24 - 20], [cx + 67.6, F + 80, z + s * 24 - 20], [cx + 67.6, F + 80, z + s * 24 + 20], '#ffffff', sub(RECT.faceS, s > 0 ? 40 : 190, 70, 150, 270));
  const y = F + 110;
  roof(b, cx, y, z, 156, 286, weather);
  block(b, cx, y + 7, z, 78, 24, 150, { tint:'#ffe9c8' });
  roof(b, cx, y + 31, z, 96, 170, weather);
  for (const sz of [-1, 1]) finial(b, cx, y + 40, z + sz * 80, 10);
  for (let k = -176; k <= 176; k += 44) {
    if (Math.abs(k) > 20) column(b, x + 92, F + 12, z + k, 102, col);
    column(b, x + 128, F + 12, z + k, 102, col);
  }
  for (const k of [-176, -88, 0, 88, 176]) column(b, x - 130, F + 12, z + k, 102, col);
  for (const s of [-1, 1]) for (const dx of [-70, -10, 45]) column(b, x + dx, F + 12, z + s * 176, 102, col);
  for (const dx of [-130, 92, 128]) beam(b, x + dx, z - 176, x + dx, z + 176, F + 114);
  for (const s of [-1, 1]) beam(b, x - 130, z + s * 176, x + 92, z + s * 176, F + 114);
  /* تخت سنگی و چتر */
  const tx = x + 92;
  b.box(C.shade, 34, 8, 46, [tx, F + 16, z]); b.box(C.white, 26, 14, 34, [tx, F + 27, z]);
  b.box(C.white, 6, 36, 34, [tx - 13, F + 52, z]); b.box(C.gold, 7, 4, 36, [tx - 13, F + 71, z]);
  b.box(C.red, 24, 4, 30, [tx + 1, F + 36, z]);
  for (const s of [-1, 1]) b.box(C.white, 26, 16, 5, [tx, F + 42, z + s * 18]);
  b.cyl(C.wood, 1.8, 1.8, 66, [tx - 20, F + 66, z - 24], 6);
  b.cone(C.lapis, 30, 18, [tx - 8, F + 106, z - 12], 12);
  b.torus(C.gold, 29, 2, [tx - 8, F + 97, z - 12], [Math.PI / 2, 0, 0], 16);
  finial(b, tx - 8, F + 113, z - 12, 5);
}

/* آتشکده‌ی ورهرام: ایوان ستون‌دار، فروهر بزرگ، طاق‌نماها و آتش همیشه‌سوز؛ رو به جنوب */
export function temple(b, flames, weather) {
  const { x, y:z } = PLAN.temple, tint = '#f3cf9a';
  block(b, x, F, z - 12, 284, 14, 140, { tint:'#fff0d8' });
  for (let i = 0; i < 3; i++) b.box(C.white, 150 - i * 6, 14 - i * 4.6, 9, [x, F + (14 - i * 4.6) / 2, z + 61 + i * 9]);
  const base = F + 14, bz = z - 30;
  block(b, x, base, bz, 224, 112, 92, { tint, top:C.brick });
  for (const s of [-1, 1]) block(b, x + s * 126, base, bz, 30, 86, 100, { tint, row:1, top:C.brick });
  for (const [px, pw] of [[0, 228], [-126, 34], [126, 34]]) {
    const h = px ? 86 : 112, dd = px ? 104 : 96;
    b.box(C.white, pw, 7, dd, [x + px, base + h + 2, bz]);
    for (let k = -pw / 2 + 9; k < pw / 2 - 5; k += 18) merlon(b, [x + px + k, base + h + 5, bz + dd / 2 - 5], 0, .55, C.white, 12);
    for (let k = -pw / 2 + 9; k < pw / 2 - 5; k += 18) merlon(b, [x + px + k, base + h + 5, bz - dd / 2 + 5], 0, .55, C.white, 12);
  }
  /* فرشِ بام‌ها، تا از بالا هم خالی نباشد */
  const carpet = (cx, y, cz, w, d, n) => { for (let i = 0; i < n; i++) {
    const a = cx - w / 2 + i * w / n, c = a + w / n;
    b.quad([a, y, cz + d / 2], [c, y, cz + d / 2], [c, y, cz - d / 2], [a, y, cz - d / 2], '#ffffff', RECT.roof);
  } };
  carpet(x, base + 118, bz, 200, 66, 3);
  for (const s of [-1, 1]) carpet(x + s * 126, base + 92, bz - 24, 22, 44, 1);
  carpet(x, base + 128.4, z + 20, 228, 40, 4);
  /* ایوان آتش */
  const front = bz + 46;
  const arch = (cx, y, w, h, color, depth, zz) => {
    const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h - w / 2]];
    for (let i = 1; i < 10; i++) { const a = i / 10 * Math.PI; pts.push([Math.cos(a) * w / 2, h - w / 2 + Math.sin(a) * w / 2 * 1.15]); }
    pts.push([-w / 2, h - w / 2]);
    b.extrude(color, pts, depth, [cx, y, zz]);
  };
  arch(x, base, 62, 100, C.white, 3, front);
  arch(x, base, 50, 92, '#3a2012', 3, front + 1.4);
  b.box(C.white, 30, 8, 14, [x, base + 4, front + 8]); b.box(C.light, 16, 24, 10, [x, base + 20, front + 8]);
  b.box(C.bronze, 32, 9, 16, [x, base + 36, front + 8]);
  flames.push({ p:[x, base + 40, front + 9], s:1.6 });
  for (const s of [-1, 1]) for (const k of [54, 90]) {          // پنجره‌های طاقی
    arch(x + s * k, base + 20, 26, 58, C.white, 3, front);
    arch(x + s * k, base + 23, 19, 50, C.night, 3, front + 1.4);
    for (let yy = 32; yy < 66; yy += 11) b.box(C.turq, 19, 2, 2, [x + s * k, base + yy, front + 3.6]);
    b.box(C.turq, 2, 46, 2, [x + s * k, base + 46, front + 3.6]);
  }
  /* ایوان ستون‌دار */
  const pz = z + 40;
  for (const k of [-108, -72, -38, 38, 72, 108]) column(b, x + k, base, pz, 104, { stem:C.white, base:C.shade, cap:C.step, r:7 });
  b.box(C.white, 244, 8, 52, [x, base + 108, pz - 20]);
  b.box(C.white, 248, 16, 56, [x, base + 120, pz - 20], 0, { pz:sub(RECT.boteh, 0, 0, 896, 64), px:sub(RECT.boteh, 0, 0, 200, 64), nx:sub(RECT.boteh, 0, 0, 200, 64) });
  for (let k = -116; k <= 116; k += 19) merlon(b, [x + k, base + 128, pz + 5], 0, .55, C.white, 12);
  /* پیشانی لاجوردی و فروهر */
  b.box(C.night, 150, 58, 10, [x, base + 157, pz - 14]);
  for (const s of [-1, 1]) b.box(C.white, 12, 68, 14, [x + s * 81, base + 162, pz - 14]);
  b.box(C.white, 180, 9, 18, [x, base + 191, pz - 14]);
  for (let k = -80; k <= 80; k += 16) merlon(b, [x + k, base + 195, pz - 14], 0, .5, C.white, 14);
  faravahar3d(b, [x, base + 158, pz - 6], 1.1);
  for (const s of [-1, 1]) {                                    // آتش‌دان‌های بام
    b.lathe(C.white, [[10, 0], [5, 8], [6, 16], [14, 24], [12, 25]], [x + s * 126, base + 91, bz], 10);
    flames.push({ p:[x + s * 126, base + 116, bz], s:.9 });
  }
  weather.puddles.push({ x, y:base + .5, z:pz + 8, r:28 });
  for (let k = -120; k <= 120; k += 30) weather.drips.push([x + k, base + 112, pz + 8]);
}

export function portal(b, weather) {                            // سردر آتشکده
  const { y:z, gap, w, d } = PLAN.portal;
  for (const s of [-1, 1]) {
    const x = s * (gap + w / 2);
    b.box(C.shade, w + 6, 14, d + 6, [x, F + 7, z]);
    b.box(C.light, w, 146, d, [x, F + 73, z], 0, { pz:sub(RECT.faceN, s < 0 ? 40 : 244, 70, 100, 320), nz:sub(RECT.faceS, s < 0 ? 40 : 244, 70, 100, 320) });
    b.box(C.white, w + 8, 6, d + 8, [x, F + 149, z]);
    finial(b, x, F + 176, z, 9);
  }
  const len = (gap + w) * 2;
  b.box(C.white, len + 8, 18, d - 2, [0, F + 161, z], 0, { pz:sub(RECT.lotus, 0, 0, 896, 64), nz:sub(RECT.rosettes, 0, 0, 896, 64) });
  for (let x = -len / 2 + 4; x <= len / 2; x += 9) b.box(C.step, 5, 10, d + 4, [x, F + 175, z]);
  b.box(C.white, len + 24, 5, d + 12, [0, F + 182, z]);
  b.box(C.night, len + 8, 1.6, d - 6, [0, F + 185, z]);
  for (let x = -len / 2 + 14; x <= len / 2 - 10; x += 28) b.group([x, F + 186.5, z], 0, () => rosette3d(b, [0, 0, 0], 9), -Math.PI / 2);
  faravahar3d(b, [0, F + 201, z], .72);                 // کوچک، تا آتشِ پشتش دیده شود
  for (let x = -len / 2; x <= len / 2; x += 28) weather.drips.push([x, F + 152, z + d / 2]);
}

export function templePool(b, water) {
  const { x, y:z, r } = PLAN.templePool;
  b.torus(C.light, r - 4, 6, [x, F + 5, z], [Math.PI / 2, 0, 0], 28);
  b.torus(C.lapis, r - 4, 2, [x, F + 11, z], [Math.PI / 2, 0, 0], 28);
  water.push({ x, y:F + 7, z, r:r - 7 });
  lotusFlower(b, x - 9, F + 8, z + 5, .8); lotusFlower(b, x + 13, F + 8, z - 9, .6);
}
