// دیوار دورتادور با قاب‌های نگاره و کنگره‌ها، و پلکان‌های کنار دروازه‌ها
import { RECT, MOD, MODS, FRIEZE_ORDER } from './art.js';
import { C, pol, sub, merlon, finial } from './parts.js';

const { R, H, FLOOR, inner, outer, GATES, GATE, STAIR, STAIRS } = window.CITY;
const TOWER = GATE.half + GATE.towerW;                       // پهلوی برجک: دیوار درست از همین‌جا آغاز می‌شود
const STAIR_END = (STAIR.from + STAIR.run + STAIR.landing) / R;

const outerFace = (b, r, a0, a1, y0, y1, color, rect, flip) => b.quad(pol(a1, r, y0), pol(a0, r, y0), pol(a0, r, y1), pol(a1, r, y1), color, rect, flip);
const innerFace = (b, r, a0, a1, y0, y1, color, rect, flip) => b.quad(pol(a0, r, y0), pol(a1, r, y0), pol(a1, r, y1), pol(a0, r, y1), color, rect, flip);
const topFace = (b, r0, r1, a0, a1, y, color, rect) => b.quad(pol(a0, r0, y), pol(a1, r0, y), pol(a1, r1, y), pol(a0, r1, y), color, rect);
const downFace = (b, r0, r1, a0, a1, y, color) => b.quad(pol(a0, r1, y), pol(a1, r1, y), pol(a1, r0, y), pol(a0, r0, y), color);
function arc(a0, a1, step, fn) {
  const n = Math.max(1, Math.ceil((a1 - a0) / step));
  for (let i = 0; i < n; i++) fn(a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n, i);
}
/* تقسیم کمان به تکه‌های کاملاً برابر با اندازه‌ی نزدیک به size، تا هیچ نقشی نصفه نماند */
function fit(a0, a1, r, size, fn) {
  const n = Math.max(1, Math.round((a1 - a0) * r / size)), d = (a1 - a0) / n;
  for (let i = 0; i < n; i++) fn(a0 + d * i, a0 + d * (i + 1), i);
}
/* کمان یک ربع دیوار میان دو برجک، در شعاع r (لبه‌ها با پهلوی راستِ برجک هم‌خط‌اند) */
const span = (g, r, v = TOWER) => [g + Math.asin(v / r), g + Math.PI / 2 - Math.asin(v / r)];
/* نوار افقی میان دو برجک؛ دو سرش خط راست است، نه شعاعی */
function deck(b, g, r0, r1, v, y, size, color, rect) {
  const [a0, a1] = span(g, r0, v), [c0, c1] = span(g, r1, v), n = Math.max(1, Math.round((a1 - a0) * (r0 + r1) / 2 / size));
  for (let j = 0; j < n; j++) {
    const t = j / n, u = (j + 1) / n;
    b.quad(pol(a0 + (a1 - a0) * t, r0, y), pol(a0 + (a1 - a0) * u, r0, y), pol(c0 + (c1 - c0) * u, r1, y), pol(c0 + (c1 - c0) * t, r1, y), color, rect && rect(j));
  }
}

/* ---------- نگاره‌ها ---------- */
/* یک تصویر کامل روی کمان m0..m1؛ تکه‌تکه تا خمیدگی دیوار را دنبال کند */
function decal(b, r, out, m0, m1, y0, rect, mirror) {
  const [x, y, w, h] = rect, k = w / (m1 - m0), face = out ? outerFace : innerFace;
  arc(m0, m1, .03, (s0, s1) => {
    const left = (out ? m1 - s1 : s0 - m0) * k, wide = (s1 - s0) * k;      // از دید بیننده
    face(b, r, s0, s1, y0, H, '#ffffff', [x + (mirror ? w - left - wide : left) - 1, y, wide + 2, h], mirror);
  });
}
/* سنگ تراش‌خورده‌ی ساده: فاصله‌ی میان قاب‌ها و پشت پلکان‌ها */
function plain(b, r, out, y0, a0, a1) {
  fit(a0, a1, r, 90, (s0, s1, i) => decal(b, r, out, s0, s1, y0, sub(MOD(MODS.plain), 8 + (i % 3) * 40, 0, Math.min(176, (s1 - s0) * r * 1.85), 288)));
}
/* چند قابِ هم‌اندازه با فاصله‌ی برابر */
function panels(b, r, out, y0, a0, a1, list, mirror, gap = 8) {
  const G = gap / r, w = (a1 - a0 - G * (list.length + 1)) / list.length;
  let a = a0;
  for (const id of list) {
    plain(b, r, out, y0, a, a + G); a += G;
    decal(b, r, out, a, a + w, y0, MOD(id), mirror); a += w;
  }
  plain(b, r, out, y0, a, a1);
}

const landingArcs = gate => STAIRS.filter(s => s.gate === gate).map(s => {
  const d0 = STAIR.from + STAIR.run - 6, d1 = d0 + STAIR.landing + 10;
  return [gate + s.side * (s.side > 0 ? d0 : d1) / R, gate + s.side * (s.side > 0 ? d1 : d0) / R];
});

export function wallSection(b, i, weather) {
  const g = GATES[i], am = g + Math.PI / 4, pick = k => FRIEZE_ORDER[k % FRIEZE_ORDER.length];

  /* رویه‌ی بیرونی: سه قاب در هر سوی نگاره‌ی میانی؛ هیئت‌ها رو به دروازه‌ها می‌روند */
  {
    const [a0, a1] = span(g, outer), c = 162 / outer;
    panels(b, outer, true, 0, a0, am - c, [0, 1, 2].map(j => pick(i * 6 + j)), false);
    panels(b, outer, true, 0, am + c, a1, [3, 4, 5].map(j => pick(i * 6 + j)), true);
    decal(b, outer, true, am - c, am + c, 0, RECT.centre, false);
  }
  /* رویه‌ی درونی: پشت پلکان‌ها سنگ ساده است تا هیچ پیکره‌ای نصفه زیر پله نرود */
  {
    const [a0, a1] = span(g, inner), c = 162 / inner, s0 = g + STAIR_END, s1 = g + Math.PI / 2 - STAIR_END;
    plain(b, inner, false, FLOOR, a0, s0); plain(b, inner, false, FLOOR, s1, a1);
    panels(b, inner, false, FLOOR, s0, am - c, [MODS.cypress], true, 3);
    panels(b, inner, false, FLOOR, am + c, s1, [MODS.cypress], false, 3);
    decal(b, inner, false, am - c, am + c, FLOOR, RECT.centre, false);
  }
  /* ازاره */
  arc(...span(g, outer + 7), .05, (s0, s1) => { outerFace(b, outer + 7, s0, s1, 0, 15, C.shade); topFace(b, outer, outer + 7, s0, s1, 15, C.step); });
  arc(...span(g, inner - 6), .05, (s0, s1) => { innerFace(b, inner - 6, s0, s1, FLOOR, FLOOR + 11, C.shade); topFace(b, inner - 6, inner, s0, s1, FLOOR + 11, C.step); });
  /* گیلویی با گل‌های دوازده‌پر (بیرون) و نیلوفر (درون) */
  const tile = (rect, j) => sub(rect, (j % 6) * 896 / 6, 0, 896 / 6, 64);
  fit(...span(g, outer + 9), outer + 9, 182 / 6, (s0, s1, j) => { outerFace(b, outer + 9, s0, s1, H - 13, H, '#ffffff', tile(RECT.rosettes, j)); downFace(b, outer, outer + 9, s0, s1, H - 13, C.shade); });
  fit(...span(g, inner - 9), inner - 9, 182 / 6, (s0, s1, j) => { innerFace(b, inner - 9, s0, s1, H - 13, H, '#ffffff', tile(RECT.lotus, j)); downFace(b, inner - 9, inner, s0, s1, H - 13, C.shade); });
  fit(...span(g, outer + 4), outer + 4, 17, (s0, s1) => { const a = (s0 + s1) / 2; b.box(C.light, 7, 6, 8, pol(a, outer + 4, H - 16), Math.PI / 2 - a); });
  /* راه بالای دیوار؛ لبه‌اش به لبه‌ی بام برجک می‌رسد و روی آن نمی‌افتد */
  deck(b, g, inner - 9, outer + 9, GATE.half + GATE.towerW + 7, H + .5, 68, '#ffffff', j => sub(RECT.paving, (j % 2) * 128, 0, 128, 256));
  /* جان‌پناه بیرونی و کنگره‌های پلکانی */
  const edge = TOWER + 1;
  arc(...span(g, outer - 7, edge), .05, (s0, s1) => innerFace(b, outer - 7, s0, s1, H, H + 13, C.step));
  arc(...span(g, outer + 9, edge), .05, (s0, s1) => outerFace(b, outer + 9, s0, s1, H, H + 13, C.stone));
  deck(b, g, outer - 7, outer + 9, edge, H + 13, 50, C.light);
  fit(...span(g, outer + 1, edge), outer + 1, 37, (s0, s1) => { const a = (s0 + s1) / 2; merlon(b, pol(a, outer + 1, H + 13), Math.PI / 2 - a); });
  /* لبه‌ی درونی، با بازشدگی سر پلکان‌ها */
  const gaps = [...landingArcs(g), ...landingArcs(GATES[(i + 1) % 4])];
  const open = a => gaps.some(([p, q]) => Math.abs(Math.atan2(Math.sin(a - (p + q) / 2), Math.cos(a - (p + q) / 2))) < (q - p) / 2);
  arc(...span(g, inner - 4, TOWER + 3), 14 / inner, (s0, s1) => {
    if (open((s0 + s1) / 2)) return;
    outerFace(b, inner + 1, s0, s1, H, H + 7, C.stone); innerFace(b, inner - 9, s0, s1, H, H + 7, C.step);
    topFace(b, inner - 9, inner + 1, s0, s1, H + 7, C.light);
  });
  fit(...span(g, inner - 4, TOWER + 3), inner - 4, 30, (s0, s1) => { const a = (s0 + s1) / 2; if (!open(a)) merlon(b, pol(a, inner - 4, H + 7), Math.PI / 2 - a, .5, C.light, 14); });
  /* لبه‌هایی که باران از آن‌ها می‌چکد و جای جمع‌شدن آب */
  fit(...span(g, outer), outer, 90, s0 => weather.drips.push(pol(s0, outer + 9, H - 13), pol(s0, inner - 9, H - 13)));
  weather.puddles.push({ x:Math.cos(am) * R, y:H + 1, z:Math.sin(am) * R, r:20 });
}

/* پلکان به سبک تچر: پهلوی نگاره‌دار، لبه‌ی کنگره‌دار، پاگرد و پیشانیِ قاب‌دار */
export function stairs(b, gate, weather) {
  const rise = (H - FLOOR) / 18, W = STAIR.width, rs = inner - W / 2, rEdge = inner - W, long = STAIR.run + STAIR.landing;
  const [, , PW] = RECT.stair;
  for (const st of STAIRS.filter(s => s.gate === gate)) {
    const at = d => gate + st.side * d / R;
    const wide = (d0, d1) => (d1 - d0) * rs / R + 1.2;
    const piece = (d0, d1, top, tread) => {
      const am = at((d0 + d1) / 2), ry = Math.PI / 2 - am, w = wide(d0, d1);
      b.box(C.step, w, top - FLOOR, W, pol(am, rs, (top + FLOOR) / 2), ry);
      if (tread) {                                                             // کفِ روشن و خطِ سایه‌ی لبه، تا پله خوانا باشد
        b.box(C.light, w - 1.6, 1.6, W - 3, pol(am, rs, top + .1), ry);
        b.box(C.dark, 2.2, 1.6, W - 3, pol(am - st.side * (w / 2 - 1.5) / rs, rs, top + .4), ry);
      }
      const u0 = (d0 - STAIR.from) / long * PW, u1 = (d1 - STAIR.from) / long * PW;
      const frac = (top - FLOOR) / (H - FLOOR), rect = sub(RECT.stair, u0, 288 * (1 - frac), u1 - u0, 288 * frac);
      innerFace(b, rEdge - 1.6, Math.min(at(d0), at(d1)), Math.max(at(d0), at(d1)), FLOOR, top, '#ffffff', rect, st.side < 0);
    };
    for (let i = 0; i < 18; i++) {
      const d0 = STAIR.from + i * STAIR.run / 18, d1 = d0 + STAIR.run / 18, top = FLOOR + (i + 1) * rise, am = at((d0 + d1) / 2);
      piece(d0, d1, top, true);
      b.box(C.light, (d1 - d0) * rEdge / R + 1, 9, 9, pol(am, rEdge + 3, top + 4), Math.PI / 2 - am);
      if (i % 2) merlon(b, pol(am, rEdge + 3, top + 8), Math.PI / 2 - am, .55, C.light, 14);
    }
    const top0 = STAIR.from + STAIR.run, end = top0 + STAIR.landing;
    for (let j = 0; j < 3; j++) {
      const d0 = top0 + j * STAIR.landing / 3, d1 = d0 + STAIR.landing / 3, am = at((d0 + d1) / 2);
      piece(d0, d1, H);
      topFace(b, rEdge, inner - 9, Math.min(at(d0), at(d1)), Math.max(at(d0), at(d1)), H + .3, '#ffffff', sub(RECT.paving, 0, 0, 64, 192));
      b.box(C.light, STAIR.landing / 3, 9, 9, pol(am, rEdge + 3, H + 4), Math.PI / 2 - am);
      merlon(b, pol(am, rEdge + 3, H + 8), Math.PI / 2 - am, .6, C.light, 14);
    }
    /* پیشانی پاگرد: قاب سرو به‌جای دیواره‌ی خالی، با جان‌پناه روی لبه‌اش */
    const d0 = end - STAIR.landing / 3, am = at((d0 + end) / 2), x = -st.side * (wide(d0, end) / 2 + .4), z = st.side * W / 2;
    b.group(pol(am, rs, 0), Math.PI / 2 - am, () => b.quad([x, FLOOR, -z], [x, FLOOR, z], [x, H, z], [x, H, -z], '#ffffff', RECT.stairEnd));
    const lip = at(end - 4);
    b.box(C.light, W, 7, 9, pol(lip, rs, H + 3.5), -lip);
    for (const r of [rEdge + 24, rEdge + 50]) merlon(b, pol(lip, r, H + 7), -lip, .55, C.light, 9);

    const a = at(STAIR.from - 6);                              // ستونک پای پلکان با انار
    b.box(C.light, 14, 30, 14, pol(a, rEdge + 7, FLOOR + 15), Math.PI / 2 - a);
    finial(b, ...pol(a, rEdge + 7, FLOOR + 30), 7);
    weather.drips.push(pol(at(top0 + 30), rEdge - 2, H));
    weather.puddles.push({ x:Math.cos(at(STAIR.from - 20)) * rs, y:FLOOR + .5, z:Math.sin(at(STAIR.from - 20)) * rs, r:22 });
  }
}
