// دیوار دورتادور با نگاره‌ها، کنگره‌ها و نیم‌ستون‌ها، و پلکان‌های کنار دروازه‌ها
import { RECT } from './art.js';
import { C, pol, sub, merlon, finial } from './parts.js';

const { R, H, FLOOR, inner, outer, GATES, STAIR, STAIRS } = window.CITY;
const PX = 288 / H;                                          // پیکسل بافت به ازای هر واحد

const outerFace = (b, r, a0, a1, y0, y1, color, rect, flip) => b.quad(pol(a1, r, y0), pol(a0, r, y0), pol(a0, r, y1), pol(a1, r, y1), color, rect, flip);
const innerFace = (b, r, a0, a1, y0, y1, color, rect, flip) => b.quad(pol(a0, r, y0), pol(a1, r, y0), pol(a1, r, y1), pol(a0, r, y1), color, rect, flip);
const topFace = (b, r0, r1, a0, a1, y, color, rect) => b.quad(pol(a0, r0, y), pol(a1, r0, y), pol(a1, r1, y), pol(a0, r1, y), color, rect);
const downFace = (b, r0, r1, a0, a1, y, color) => b.quad(pol(a0, r1, y), pol(a1, r1, y), pol(a1, r0, y), pol(a0, r0, y), color);
function arc(a0, a1, step, fn) {
  const n = Math.max(1, Math.ceil((a1 - a0) / step));
  for (let i = 0; i < n; i++) fn(a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n, i);
}
const landingArcs = gate => STAIRS.filter(s => s.gate === gate).map(s => {
  const d0 = STAIR.from + STAIR.run - 6, d1 = d0 + STAIR.landing + 10;
  return [gate + s.side * (s.side > 0 ? d0 : d1) / R, gate + s.side * (s.side > 0 ? d1 : d0) / R];
});

function pilaster(b, a, side, weather) {
  const r = side > 0 ? outer : inner, y0 = side > 0 ? 0 : FLOOR;
  b.group(pol(a, r, 0), Math.PI / 2 - a, () => {
    b.group([0, 0, 0], side > 0 ? 0 : Math.PI, () => {
      b.box(C.shade, 36, 20, 24, [0, y0 + 10, 6]);
      b.box(C.light, 26, H - y0 - 36, 14, [0, (H - y0) / 2 + y0 - 2, 5]);
      for (const x of [-8, 0, 8]) b.box(C.step, 3.4, H - y0 - 54, 2, [x, (H - y0) / 2 + y0 - 2, 12.6]);
      b.cyl(C.turq, 17, 11, 9, [0, H - 27, 6], 8);
      b.box(C.white, 36, 7, 24, [0, H - 19, 8]);
    });
  });
  if (side > 0) {
    b.box(C.light, 30, 28, 18, pol(a, outer + 1, H + 27), Math.PI / 2 - a);      // پایه‌ی انارِ سرِ نیم‌ستون
    b.box(C.white, 34, 4, 22, pol(a, outer + 1, H + 43), Math.PI / 2 - a);
    finial(b, ...pol(a, outer + 1, H + 45), 8);
    weather.runs.push([pol(a, outer + 14, H - 14), pol(a, outer + 13, 22)]);
    weather.puddles.push({ x:Math.cos(a) * (R + 20), y:H + 1, z:Math.sin(a) * (R + 20), r:20 });
  }
}

export function wallSection(b, i, weather) {
  const g = GATES[i], span = Math.PI / 2, edge = Math.asin(200 / outer), a0 = g + edge, a1 = g + span - edge, am = g + span / 2;
  const tileA = RECT['panel' + (i % 3)], tileB = RECT['panel' + ((i + 1) % 3)], cen = RECT.centre;

  /* دو رویه‌ی نگاره‌دار: هیئت‌ها از میانه به سوی دروازه‌ها می‌روند */
  for (const [r, out, y0] of [[outer, true, 0], [inner, false, FLOOR]]) {
    const c = 162 / r, face = out ? outerFace : innerFace, h = y0 ? sub(cen, 0, 0, 600, 288) : cen;
    const piece = (from, to, fn) => arc(from, to, .045, (s0, s1) => face(b, r, s0, s1, y0, H, '#ffffff', ...fn(s0, s1)));
    piece(a0, am - c, (s0, s1) => [sub(tileA, (am - c - s1) * r * PX, 0, (s1 - s0) * r * PX, 288), !out]);
    piece(am + c, a1, (s0, s1) => [sub(tileB, (s0 - am - c) * r * PX + (out ? 0 : 1000), 0, (s1 - s0) * r * PX, 288), out]);
    piece(am - c, am + c, (s0, s1) => [sub(h, (out ? am + c - s1 : s0 - am + c) / (2 * c) * 600, 0, (s1 - s0) / (2 * c) * 600, 288), false]);
  }
  /* ازاره */
  arc(a0, a1, .05, (s0, s1) => {
    outerFace(b, outer + 7, s0, s1, 0, 15, C.shade); topFace(b, outer, outer + 7, s0, s1, 15, C.step);
    innerFace(b, inner - 6, s0, s1, FLOOR, FLOOR + 11, C.shade); topFace(b, inner - 6, inner, s0, s1, FLOOR + 11, C.step);
  });
  /* گیلویی با گل‌های دوازده‌پر (بیرون) و نیلوفر (درون) */
  arc(a0, a1, 182 / 6 / outer, (s0, s1, j) => {
    const full = 182 / 6 / outer, w = 896 / 6 * Math.min(1, (s1 - s0) / full);
    outerFace(b, outer + 9, s0, s1, H - 13, H, '#ffffff', sub(RECT.rosettes, (j % 6) * 896 / 6, 0, w, 64));
    downFace(b, outer, outer + 9, s0, s1, H - 13, C.shade);
    innerFace(b, inner - 9, s0, s1, H - 13, H, '#ffffff', sub(RECT.lotus, (j % 6) * 896 / 6, 0, w, 64));
    downFace(b, inner - 9, inner, s0, s1, H - 13, C.shade);
  });
  arc(a0, a1, 17 / outer, s0 => b.box(C.light, 7, 6, 8, pol(s0, outer + 4, H - 16), Math.PI / 2 - s0));
  /* راه بالای دیوار */
  arc(a0, a1, 68 / R, (s0, s1, j) => topFace(b, inner - 9, outer + 9, s0, s1, H + .5, '#ffffff', sub(RECT.paving, (j % 2) * 128, 0, 128, 256)));
  /* جان‌پناه بیرونی و کنگره‌های پلکانی */
  arc(a0, a1, .05, (s0, s1) => {
    innerFace(b, outer - 7, s0, s1, H, H + 13, C.step); outerFace(b, outer + 9, s0, s1, H, H + 13, C.stone);
    topFace(b, outer - 7, outer + 9, s0, s1, H + 13, C.light);
  });
  arc(a0 + 12 / outer, a1 - 12 / outer, 37 / outer, s0 => merlon(b, pol(s0, outer + 1, H + 13), Math.PI / 2 - s0));
  /* لبه‌ی درونی، با بازشدگی سر پلکان‌ها */
  const gaps = [...landingArcs(g), ...landingArcs(GATES[(i + 1) % 4])];
  const open = a => gaps.some(([p, q]) => Math.abs(Math.atan2(Math.sin(a - (p + q) / 2), Math.cos(a - (p + q) / 2))) < (q - p) / 2);
  arc(a0, a1, 14 / inner, (s0, s1) => {
    if (open((s0 + s1) / 2)) return;
    outerFace(b, inner + 1, s0, s1, H, H + 7, C.stone); innerFace(b, inner - 9, s0, s1, H, H + 7, C.step);
    topFace(b, inner - 9, inner + 1, s0, s1, H + 7, C.light);
  });
  arc(a0 + 8 / inner, a1, 30 / inner, s0 => { if (!open(s0)) merlon(b, pol(s0, inner - 4, H + 7), Math.PI / 2 - s0, .5, C.light, 14); });
  /* نیم‌ستون‌ها */
  const c = 162 / outer, half = (am - c - a0) / 2;
  for (const a of [am - c, am + c, am - c - half, am + c + half]) pilaster(b, a, 1, weather);
  for (const a of [am - 162 / inner, am + 162 / inner]) pilaster(b, a, -1, weather);
  /* لبه‌هایی که باران از آن‌ها می‌چکد */
  arc(a0, a1, 90 / outer, s0 => weather.drips.push(pol(s0, outer + 9, H - 13), pol(s0, inner - 9, H - 13)));
}

/* پلکان به سبک تچر: پهلوی نگاره‌دار، لبه‌ی کنگره‌دار و پاگرد */
export function stairs(b, gate, weather) {
  const rise = (H - FLOOR) / 18, W = STAIR.width, rs = inner - W / 2, rEdge = inner - W;
  for (const st of STAIRS.filter(s => s.gate === gate)) {
    const at = d => gate + st.side * d / R;
    const piece = (d0, d1, top, tread) => {
      const am = at((d0 + d1) / 2), ry = Math.PI / 2 - am, w = (d1 - d0) * rs / R + 1.2;
      b.box(C.step, w, top - FLOOR, W, pol(am, rs, (top + FLOOR) / 2), ry);
      if (tread) {                                                             // کفِ روشن و خطِ سایه‌ی لبه، تا پله خوانا باشد
        b.box(C.light, w - 1.6, 1.6, W - 3, pol(am, rs, top + .1), ry);
        b.box(C.dark, 2.2, 1.6, W - 3, pol(am - st.side * (w / 2 - 1.5) / rs, rs, top + .4), ry);
      }
      const u0 = (d0 - STAIR.from) / (STAIR.run + STAIR.landing) * 1024, u1 = (d1 - STAIR.from) / (STAIR.run + STAIR.landing) * 1024;
      const frac = (top - FLOOR) / (H - FLOOR), rect = sub(RECT.stair, u0, 288 * (1 - frac), u1 - u0, 288 * frac);
      innerFace(b, rEdge - 1.6, Math.min(at(d0), at(d1)), Math.max(at(d0), at(d1)), FLOOR, top, '#ffffff', rect, st.side < 0);
    };
    for (let i = 0; i < 18; i++) {
      const d0 = STAIR.from + i * STAIR.run / 18, d1 = d0 + STAIR.run / 18, top = FLOOR + (i + 1) * rise, am = at((d0 + d1) / 2);
      piece(d0, d1, top, true);
      b.box(C.light, (d1 - d0) * rEdge / R + 1, 9, 9, pol(am, rEdge + 3, top + 4), Math.PI / 2 - am);
      if (i % 2) merlon(b, pol(am, rEdge + 3, top + 8), Math.PI / 2 - am, .55, C.light, 14);
    }
    const top0 = STAIR.from + STAIR.run;
    for (let j = 0; j < 3; j++) {
      const d0 = top0 + j * STAIR.landing / 3, d1 = d0 + STAIR.landing / 3, am = at((d0 + d1) / 2);
      piece(d0, d1, H);
      b.box(C.light, STAIR.landing / 3, 9, 9, pol(am, rEdge + 3, H + 4), Math.PI / 2 - am);
      merlon(b, pol(am, rEdge + 3, H + 8), Math.PI / 2 - am, .6, C.light, 14);
    }
    const a = at(STAIR.from - 6);                              // ستونک پای پلکان با انار
    b.box(C.light, 14, 30, 14, pol(a, rEdge + 7, FLOOR + 15), Math.PI / 2 - a);
    finial(b, ...pol(a, rEdge + 7, FLOOR + 30), 7);
    weather.drips.push(pol(at(top0 + 30), rEdge - 2, H));
    weather.puddles.push({ x:Math.cos(at(STAIR.from - 20)) * rs, y:FLOOR + .5, z:Math.sin(at(STAIR.from - 20)) * rs, r:22 });
  }
}
