// قطعه‌های مشترک: رنگ‌ها، کنگره‌ی پلکانی، ستون با سرستون دوگاو، تندیس‌ها، فروهر و گیاهان
import { RECT } from './art.js';

export const C = {
  stone:'#d6bf8c', light:'#eadbab', white:'#f1e9d2', step:'#cdb47f', shade:'#ab9160', dark:'#6f5a39',
  lapis:'#2e5a8c', night:'#1c2f55', turq:'#2f8f88', ochre:'#c4872b', red:'#a3493a', gold:'#e0ae3c', bronze:'#8f6c34',
  black:'#3b3531', iron:'#35343b', brick:'#d3a971', wood:'#6a3d24', water:'#2f8a98',
  cypress:'#2c5c3d', cypress2:'#3f7a4c', leaf:'#4d7a35', leaf2:'#6c963f', pome:'#b72b25', trunk:'#6b4a2c'
};
export const TAU = Math.PI * 2;
export const pol = (a, r, h) => [Math.cos(a) * r, h, Math.sin(a) * r];
export const sub = (rect, x, y, w, h) => [rect[0] + x, rect[1] + y, w, h];

/* کنگره‌ی پله‌ای پارسه؛ مبدأ وسطِ پایین، پهنا در محور x */
const MERLON = [[-13,0],[13,0],[13,8],[8.5,8],[8.5,16],[4,16],[4,24],[-4,24],[-4,16],[-8.5,16],[-8.5,8],[-13,8]];
export const merlon = (b, at, ry, s = 1, color = C.light, depth = 10) => b.extrude(color, MERLON, depth, at, [0, ry, 0], [s, s, s]);

export function finial(b, x, y, z, r = 7) {                    // انار طلایی‌سرخ
  b.cyl(C.gold, r * .5, r * .8, r * .7, [x, y + r * .35, z], 8);
  b.ball(C.pome, r, [x, y + r * 1.5, z], [1, .95, 1], 10);
  b.cyl(C.ochre, r * .55, r * .22, r * .65, [x, y + r * 2.6, z], 6, undefined, true);
}
export function rosette3d(b, at, r, ry = 0, petal = C.white, core = C.gold, back = C.lapis) {
  b.group(at, ry, () => {
    b.cyl(back, r, r, 3, [0, 0, 0], 16, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; b.geo(new window.THREE.OctahedronGeometry(r * .25), petal, [Math.cos(a) * r * .62, Math.sin(a) * r * .62, 2], [0, 0, a], [1.5, .8, .6]); }
    b.ball(core, r * .27, [0, 0, 2.5], [1, 1, .7], 6);
  });
}
/* فروهر سه‌بعدی؛ پهنا حدود 130، رو به +z */
export function faravahar3d(b, at, s = 1, ry = 0) {
  b.group(at, ry, () => {
    for (const m of [1, -1]) {
      const wing = (color, pts, z) => b.extrude(color, pts.map(p => [p[0] * m, p[1]]), 4, [0, 0, z], [0, 0, 0]);
      wing(C.turq, [[10,9],[64,13],[66,4],[61,-3],[57,-10],[10,-8]], 0);
      wing(C.gold, [[10,9],[63,13],[63,8],[10,4]], 2);
      wing(C.lapis, [[10,0],[58,-1],[55,-6],[10,-5]], 2);
      wing(C.gold, [[6,-10],[24,-20],[34,-18],[30,-23],[22,-25]], 1);
    }
    b.extrude(C.lapis, [[-8,-8],[8,-8],[17,-30],[-17,-30]], 4, [0, 0, 1]);
    for (const x of [-8, 0, 8]) b.box(C.white, 1.6, 20, 1, [x, -20, 4]);
    b.torus(C.gold, 12, 3, [0, 0, 3], [0, 0, 0], 16);
    b.extrude(C.red, [[-6,0],[6,0],[4,18],[-4,18]], 4, [0, 2, 4]);
    b.ball(C.light, 5, [0, 25, 5], [1, 1, .8], 8);
    b.box(C.wood, 6, 7, 3, [2, 20, 8]);
    b.cyl(C.gold, 5, 5, 7, [0, 32, 5], 8);
    b.torus(C.gold, 4, 1.2, [15, 19, 5], [0, 0, 0], 8);
  }, 0, 0, [s, s, s]);
}

/* ستون پارسه: پایه‌ی زنگوله‌ای، ساقه‌ی شیاردار، گلبرگ، پیچک و سرستون دوگاو. ارتفاع کل h */
let flutes = null;
function shaft(b, color, y0, y1, r, at) {
  const T = window.THREE;
  if (!flutes) {
    const g = new T.CylinderGeometry(.88, 1, 1, 18, 1, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if ((i % 19) % 2) { p.setX(i, p.getX(i) * .84); p.setZ(i, p.getZ(i) * .84); }
    flutes = g.toNonIndexed(); flutes.computeVertexNormals();
  }
  b.geo(flutes, color, [at[0], (y0 + y1) / 2, at[1]], [0, 0, 0], [r, y1 - y0, r]);
}
export function column(b, x, y, z, h, o = {}) {
  const { stem = C.light, base = C.shade, ry = 0, cap = C.step, r = 9 } = o, k = r / 9;
  b.group([x, y, z], ry, () => {
    b.box(base, 29 * k, 6, 29 * k, [0, 3, 0]);
    b.lathe(base, [[14 * k, 0], [15 * k, 3], [13 * k, 8], [9.5 * k, 13], [r, 14]], [0, 6, 0], 9);
    b.cyl(cap, r + 2, r + 2.4, 3.4, [0, 21, 0], 9, undefined, true);
    shaft(b, stem, 21, h - 46, r, [0, 0]);
    b.lathe(cap, [[8 * k, 0], [12.5 * k, 6], [11 * k, 10], [7 * k, 12]], [0, h - 46, 0], 8);
    b.box(stem, 11 * k, 18, 11 * k, [0, h - 25, 0]);
    for (const s of [-1, 1]) for (const yy of [h - 31, h - 19]) b.cyl(cap, 4.8, 4.8, 12.5 * k, [s * 6.5 * k, yy, 0], 7, [Math.PI / 2, 0, 0]);
    b.box(cap, 32 * k, 9, 12 * k, [0, h - 11.5, 0]);
    for (const s of [-1, 1]) {                                 // دو گاو پشت‌به‌پشت
      b.box(C.shade, 11 * k, 15, 12 * k, [s * 18 * k, h - 11, 0]);
      b.box(cap, 9 * k, 5, 5 * k, [s * 22 * k, h - 18, 0]);
      b.box(cap, 12 * k, 9, 9 * k, [s * 26 * k, h - 3, 0]);
      for (const m of [-1, 1]) b.cone(C.gold, 1.8, 9, [s * 23 * k, h + 6, m * 4 * k], 5, [m * .45, 0, 0]);
    }
    b.box(C.wood, 14 * k, 6, 16 * k, [0, h - 4, 0]);
  });
}

/* لاماسو (بالدار، سرِ انسان) یا گاو غول‌پیکر؛ تنه موازی نما، سر به بیرون. u فاصله از محور دروازه */
export function colossus(b, m, z, y, winged) {
  const stone = winged ? C.light : C.white, dk = C.shade, x = u => m * u;
  for (const [u, dz] of [[94, 9], [110, -7], [172, 9], [188, -7]]) {
    b.cyl(stone, 9.5, 6.5, 30, [x(u), y + 38, z + dz], 8);
    b.cyl(stone, 6, 7, 18, [x(u), y + 15, z + dz], 8);
    b.cyl(C.dark, 7, 9, 7, [x(u), y + 3.5, z + dz], 8);
    b.torus(C.gold, 6.5, 1.5, [x(u), y + 9, z + dz], [Math.PI / 2, 0, 0], 8);
  }
  b.ball(stone, 1, [x(144), y + 62, z], [50, 23, 17], 11);
  b.ball(stone, 1, [x(183), y + 63, z], [24, 25, 17], 9);
  b.ball(stone, 1, [x(106), y + 68, z + 2], [23, 31, 19], 10);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) b.dot(dk, 3.6, [x(93 + i * 8 + (j % 2) * 4), y + 52 + j * 8, z + 19.5], [1, 1, .6]);
  for (let i = 0; i < 6; i++) { b.box(C.gold, 4, 36, 1.5, [x(130 + i * 9), y + 62, z + 16.4]); }
  b.box(C.red, 58, 7, 2, [x(153), y + 76, z + 16.6]);
  b.cyl(stone, 3.5, 6, 40, [x(207), y + 52, z], 6, [0, 0, m * .5]);
  b.ball(dk, 7, [x(217), y + 33, z], [1, 1.6, 1], 8);
  if (winged) {
    const pts = p => p.map(q => [x(q[0]), q[1]]);
    b.extrude(C.turq, pts([[104,70],[118,100],[148,124],[182,138],[214,140],[200,126],[210,122],[192,110],[202,104],[180,94],[190,90],[150,72],[118,62]]), 4, [0, y, z + 17]);
    b.extrude(C.lapis, pts([[108,72],[124,98],[152,116],[190,128],[174,112],[186,108],[168,98],[176,92],[146,76],[120,66]]), 4, [0, y, z + 19.5]);
    b.extrude(C.gold, pts([[108,72],[122,90],[146,100],[162,98],[150,88],[158,84],[136,74],[118,66]]), 4, [0, y, z + 22]);
  }
  const hu = x(winged ? 98 : 94), hz = z + 12, hy = y + (winged ? 112 : 100);
  b.cyl(stone, 10, 16, 34, [x(103), y + 92, z + 6], 10, [.35, 0, m * -.12]);
  b.torus(C.gold, 13, 2.8, [x(101), y + 92, z + 9], [1.2, 0, 0], 14);
  if (winged) {
    b.ball(stone, 14, [hu, hy, hz], [1, 1.14, .95], 12);
    b.cone(stone, 3.6, 10, [hu, hy - 2, hz + 15], 6, [1.75, 0, 0]);
    for (const s of [-1, 1]) {
      b.ball(C.black, 2.4, [hu + s * 5.6, hy + 2.5, hz + 12.6], [1.3, .8, .6], 6);
      b.box(C.dark, 8, 1.8, 2, [hu + s * 5.8, hy + 6.5, hz + 13]);
      b.ball(dk, 6, [hu + s * 14, hy - 6, hz - 2], [1, 1.5, 1], 8);
      b.ball(stone, 3.4, [hu + s * 15.4, hy + 4, hz + 1], [.6, 1.3, .8], 6);
    }
    b.box(C.dark, 9, 2, 2, [hu, hy - 9, hz + 13]);
    for (let j = 0; j < 7; j++) b.box(j % 2 ? C.dark : C.wood, 21 - j * .8, 5, 9 - j * .4, [hu, hy - 13 - j * 4.8, hz + 9]);
    b.cyl(C.white, 13.5, 14.5, 24, [hu, hy + 25, hz - 1], 14);
    for (const yy of [15, 25]) b.torus(C.gold, 14.3, 1.6, [hu, hy + yy, hz - 1], [Math.PI / 2, 0, 0], 16);
    for (let i = 0; i < 5; i++) rosette3d(b, [hu + (i - 2) * 5.6, hy + 20, hz + 13 - Math.abs(i - 2) * 1.6], 2.8, (i - 2) * .38);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; b.box(i % 2 ? C.gold : C.lapis, 5, 9, 3, [hu + Math.cos(a) * 12, hy + 41, hz - 1 + Math.sin(a) * 12]); }
    for (const s of [-1, 1]) b.torus(C.ochre, 11, 2, [hu + s * 4, hy + 22, hz + 6], [0, 0, s > 0 ? -.4 : 2.2], 10, 1.6);
  } else {
    b.ball(stone, 1, [hu, hy, hz + 4], [13, 16, 15], 12);
    b.ball(C.step, 1, [hu, hy - 11, hz + 15], [9.5, 8.5, 10], 10);
    for (const s of [-1, 1]) {
      b.ball(C.black, 1.8, [hu + s * 3.6, hy - 12, hz + 24.6], [1, 1, .6], 6);
      b.ball(C.black, 2.5, [hu + s * 9, hy + 3, hz + 16], [1, .8, .6], 6);
      b.cone(C.gold, 4.2, 16, [hu + s * 15, hy + 13, hz + 2], 7, [0, 0, -s * 1.25]);
      b.cone(C.gold, 3, 14, [hu + s * 23, hy + 22, hz + 2], 7, [0, 0, -s * .2]);
      b.cone(stone, 4.5, 14, [hu + s * 17, hy + 4, hz - 3], 6, [0, 0, -s * 1.9]);
    }
    for (let i = 0; i < 9; i++) b.dot(dk, 3.4, [hu + ((i % 3) - 1) * 5, hy + 9 + (i / 3 | 0) * 4, hz + 12 - (i / 3 | 0) * 2]);
  }
}

/* سرو */
export function cypress(b, x, y, z, h = 128) {
  const k = h / 128;
  b.cyl(C.trunk, 3 * k, 4.5 * k, 16 * k, [x, y + 8 * k, z], 6);
  b.lathe(C.cypress, [[6, 0], [16, 12], [19.5, 32], [17.5, 56], [13, 82], [7.5, 102], [0, 118]].map(p => [p[0] * k, p[1] * k]), [x, y + 10 * k, z], 9);
  for (let i = 0; i < 11; i++) {
    const t = i / 11, a = i * 2.4, rr = (17 - t * 12) * k;
    b.cone(C.cypress2, (7.5 - t * 3) * k, 22 * k, [x + Math.cos(a) * rr, y + (30 + t * 74) * k, z + Math.sin(a) * rr], 5);
  }
  b.cone(C.cypress2, 6 * k, 24 * k, [x, y + 130 * k, z], 7);
}
/* درخت انار */
export function pomegranateTree(b, x, y, z, turn) {
  b.cyl(C.trunk, 3.5, 5, 30, [x, y + 15, z], 6);
  for (const s of [-1, 1]) b.cyl(C.trunk, 2, 3, 24, [x + s * 7, y + 36, z], 5, [0, 0, -s * .6]);
  const crown = [[0, 62, 0, 25], [-17, 52, 6, 18], [17, 53, -5, 18], [3, 52, 16, 17], [-4, 54, -16, 17]];
  crown.forEach(([dx, dy, dz, r], i) => b.geo(new window.THREE.IcosahedronGeometry(r * 1.04), i % 2 ? C.leaf2 : C.leaf, [x + dx, y + dy, z + dz], [i, turn, 0], [1, .85, 1]));
  for (let i = 0; i < 12; i++) {
    const a = turn + i * 2.4, rr = 22 + (i % 3) * 4, yy = y + 42 + (i * 13) % 36, px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
    b.dot(C.pome, 5.4, [px, yy, pz]);
    b.dot(C.ochre, 2.4, [px, yy + 6, pz]);
  }
}
/* آتشدان کوچک؛ جای شعله را برمی‌گرداند */
export function brazier(b, x, y, z) {
  b.box(C.shade, 30, 6, 30, [x, y + 3, z]); b.box(C.step, 22, 6, 22, [x, y + 9, z]);
  b.lathe(C.light, [[9, 0], [6, 6], [5, 20], [8, 24]], [x, y + 12, z], 10);
  b.lathe(C.bronze, [[5, 0], [15, 7], [17, 12], [14, 12]], [x, y + 36, z], 12);
  b.torus(C.gold, 16, 1.8, [x, y + 48, z], [Math.PI / 2, 0, 0], 14);
  return [x, y + 47, z];
}
export function lamp(b, x, y, z) {
  b.box(C.step, 14, 6, 14, [x, y + 3, z]);
  b.cyl(C.light, 3, 4.5, 36, [x, y + 24, z], 8);
  b.lathe(C.bronze, [[3, 0], [9, 5], [8, 7]], [x, y + 42, z], 10);
  b.ball('#ffd27a', 4, [x, y + 52, z], [1, 1.3, 1], 6);
  return [x, y + 53, z];
}
/* درگاه با قاب سه‌پله و گیلویی شیاردار (رو به +z)؛ مبدأ پای در */
export function doorway(b, at, ry, w = 40, h = 70) {
  b.group(at, ry, () => {
    b.box(C.wood, w, h, 3, [0, h / 2, 0]);
    b.box('#3a2114', 2, h, 4, [0, h / 2, 0]);
    for (const s of [-1, 1]) for (let y = 12; y < h - 6; y += 16) b.ball(C.gold, 1.8, [s * w * .25, y, 2.4], null || [1, 1, 1], 5);
    for (let i = 0; i < 3; i++) {
      const out = w / 2 + 3 + i * 4.5, top = h + 3 + i * 4.5;
      for (const s of [-1, 1]) b.box(i % 2 ? C.step : C.white, 4.5, top, 5 + i * 2, [s * out, top / 2, 0]);
      b.box(i % 2 ? C.step : C.white, out * 2 + 4.5, 4.5, 5 + i * 2, [0, top - 1, 0]);
    }
    const top = h + 16, wide = w + 30;
    b.box(C.white, wide, 4, 15, [0, top + 2, 0]);
    for (let x = -wide / 2 + 3; x < wide / 2; x += 7) b.box(C.step, 3.5, 9, 12, [x, top + 8, 1], 0);
    b.box(C.white, wide + 10, 4, 18, [0, top + 14, 1]);
  });
}
/* دیوار بلند را تکه‌تکه با بافت سنگ‌چین می‌پوشاند: از p0 تا p1 (چپ به راست از روبه‌رو) */
export function ashlarFace(b, p0, p1, h, row = 0, color = '#ffffff') {
  const [x0, y0, z0] = p0, [x1, , z1] = p1, len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(len / 150));
  const px = 2.4, hh = Math.min(256, h * px), top = Math.min(256 - hh, (row % 4) * 64);
  for (let i = 0; i < n; i++) {
    const a = i / n, c = (i + 1) / n, w = Math.min(640, len / n * px), off = ((i + row) * 137) % Math.max(1, 640 - w);
    const at = (t, y) => [x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t];
    b.quad(at(a, y0), at(c, y0), at(c, y0 + h), at(a, y0 + h), color, sub(RECT.ashlar, off, top, w, hh));
  }
}
/* بلوک سنگی: چهار وجه با سنگ‌چین و سقف ساده؛ مبدأ وسطِ پایین */
export function block(b, x, y, z, w, h, d, o = {}) {
  const { row = 0, tint = '#ffffff', top = C.light } = o, a = x - w / 2, c = x + w / 2, f = z + d / 2, n = z - d / 2;
  ashlarFace(b, [a, y, f], [c, y, f], h, row, tint);
  ashlarFace(b, [c, y, n], [a, y, n], h, row + 1, tint);
  ashlarFace(b, [c, y, f], [c, y, n], h, row + 2, tint);
  ashlarFace(b, [a, y, n], [a, y, f], h, row + 3, tint);
  b.quad([a, y + h, f], [c, y + h, f], [c, y + h, n], [a, y + h, n], top);
}
