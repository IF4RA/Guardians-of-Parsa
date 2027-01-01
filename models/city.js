'use strict';
/* شهر پارسه از دید منطق بازی: اندازه‌ها، جای بناها، پله‌ها، راه روی دیوار و مسیریابی.
   مدل سه‌بعدی (models/parseh*.js) هم از همین اعداد استفاده می‌کند تا دیدن و برخورد یکی باشند.
   مختصات: x به شرق، y به جنوب (در سه‌بعدی همان z). */
const CITY = (() => {
  const R = 1028, T = 84, H = 156, FLOOR = 7, BODY = 22, RANGE = 1630;    // شعاع، پهنا و بلندی دیوار
  const inner = R - T / 2, outer = R + T / 2;
  const GATES = [0, Math.PI / 2, Math.PI, Math.PI * 1.5];                 // شرق، جنوب، غرب، شمال
  const GATE = { half:65, towerW:150, towerD:156, front:40 };              // نیم‌دهانه، پهنا و ژرفای هر برجک، پیش‌آمدگی تندیس‌ها
  const STAIR = { width:72, from:250, run:250, landing:74 };               // فاصله‌ها روی کمان دیوار از محور دروازه
  const WALK = { min:inner + 16, max:outer - 20 };                         // نوار قابل راه‌رفتن بالای دیوار
  const DOOR = R - GATE.towerD / 2;                                        // فاصله‌ی سطح درها از میانه‌ی شهر، روی محور دروازه

  /* ---------- نقشه‌ی درون شهر (هر چیزی اینجا باشد، نمی‌شود از میانش گذشت) ---------- */
  const PLAN = {
    tomb:     { x:0, y:0, w:320, d:300 },            // آرامگاه کوروش (دلِ شهر)
    pool:     { x:0, y:300, w:230, d:170 },          // حوض روبه‌روی آرامگاه
    audience: { x:545, y:0, w:300, d:400 },          // کاخ بارعام (شرق)، روی محور خیابان
    palace:   { x:-545, y:0, w:300, d:400 },         // کاخ P (غرب)، قرینه‌ی بارعام
    temple:   { x:0, y:-660, w:290, d:170 },         // آتشکده
    templePool: { x:0, y:-500, r:34 },
    portal:   { y:-420, gap:100, w:40, d:34 },        // سردر آتشکده
    channel:  { from:-170, to:-398, w:46 },          // جوی باغ (کم‌عمق، از رویش می‌شود گذشت)
    ring:     { r0:838, r1:906 },                    // نوار نقش‌دار دورتادور شهر؛ باغچه‌ها درون آن می‌مانند
    bed:      { at:448, r:168, small:{ x:320, y:640, r:66 } },   // باغچه‌ها: قرینه نسبت به هر دو محور و قطرها
    cypress: [], pomegranate: [], brazier: [], lamp: []
  };
  const both = (list, x, ys) => ys.forEach(y => list.push([x, y], [-x, y]));
  const quad = fn => { for (const sx of [-1, 1]) for (const sy of [-1, 1]) fn(sx, sy); };
  both(PLAN.cypress, 66, [-240, -295, -350]);
  both(PLAN.cypress, 152, [-236, -288, -340, -392]);
  both(PLAN.cypress, 225, [-560, -625, -690]);
  both(PLAN.cypress, 134, [500, 610, 720]);
  for (const x of [785, 875]) quad((sx, sy) => PLAN.cypress.push([sx * x, sy * 108]));
  quad((sx, sy) => {
    for (const [x, y] of [[410, 655], [268, 520]]) PLAN.cypress.push([sx * x, sy * y], [sx * y, sy * x]);
    const at = PLAN.bed.at;
    for (const [dx, dy] of [[0, 0], [70, -40], [-40, 70], [62, 62], [-62, -62], [-110, -10], [-10, -110]]) PLAN.pomegranate.push([sx * (at + dx), sy * (at + dy)]);
    PLAN.brazier.push([sx * 186, sy * 170]);
    for (const x of [740, 830, 920]) PLAN.lamp.push([sx * x, sy * 72]);
  });
  both(PLAN.pomegranate, 109, [-268, -322, -376]);
  for (const g of GATES) for (const s of [-1, 1]) PLAN.brazier.push([Math.cos(g) * 788 - Math.sin(g) * 108 * s, Math.sin(g) * 788 + Math.cos(g) * 108 * s]);
  both(PLAN.lamp, 86, [470, 562, 654, 746]);

  const solidBoxes = [PLAN.tomb, PLAN.pool, PLAN.audience, PLAN.palace, PLAN.temple,
    ...[-1, 1].map(s => ({ x:s * (PLAN.portal.gap + PLAN.portal.w / 2), y:PLAN.portal.y, w:PLAN.portal.w, d:PLAN.portal.d }))];
  const solidCircles = [[PLAN.templePool.x, PLAN.templePool.y, PLAN.templePool.r],
    ...PLAN.cypress.map(p => [...p, 15]), ...PLAN.pomegranate.map(p => [...p, 15]), ...PLAN.brazier.map(p => [...p, 18]), ...PLAN.lamp.map(p => [...p, 8])];

  /* ---------- ریاضی ---------- */
  const polar = (a, r) => ({ x:Math.cos(a) * r, y:Math.sin(a) * r });
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const gateFrame = (x, y, g) => { const c = Math.cos(g), s = Math.sin(g); return { p:x * c + y * s, v:y * c - x * s }; };

  /* ---------- پله‌ها: دو تا کنار هر دروازه، چسبیده به رویه‌ی درونی دیوار ---------- */
  const STAIRS = [];
  GATES.forEach(gate => [-1, 1].forEach(side => {
    const at = d => gate + side * d / R, rs = inner - STAIR.width / 2, top = STAIR.from + STAIR.run;
    const pts = [[at(STAIR.from - 40), rs, FLOOR], [at(STAIR.from), rs, FLOOR], [at(top), rs, H],
      [at(top + STAIR.landing / 2), rs, H], [at(top + STAIR.landing / 2), R - 8, H]];
    const seg = [];
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = dist(polar(pts[i - 1][0], pts[i - 1][1]), polar(pts[i][0], pts[i][1]));
      seg.push({ from:len, l, a:pts[i - 1], b:pts[i] }); len += l;
    }
    STAIRS.push({ gate, side, seg, len, start:{ ...polar(pts[0][0], rs), lvl:'g' }, end:polar(pts[4][0], pts[4][1]) });
  }));
  const along = (st, x, y) => st.side * wrap(Math.atan2(y, x) - st.gate) * R;   // فاصله روی کمان از محور دروازه
  function stairAt(x, y) {                                // پلکانی که این نقطه روی آن (یا پای آن) است
    const r = Math.hypot(x, y);
    if (r > inner + 4 || r < inner - STAIR.width - 10) return null;
    return STAIRS.find(st => { const d = along(st, x, y); return d > STAIR.from - 40 && d < STAIR.from + STAIR.run + STAIR.landing; }) || null;
  }
  const stairHeight = (st, x, y) => FLOOR + (H - FLOOR) * clamp((along(st, x, y) - STAIR.from) / STAIR.run, 0, 1);
  const stairGoal = (st, up) => up                        // مقصد روی همان پلکان: سرِ آن یا پای آن
    ? { ...polar(Math.atan2(st.end.y, st.end.x), clamp(Math.hypot(st.end.x, st.end.y), WALK.min, WALK.max)), lvl:'w', stair:STAIRS.indexOf(st) }
    : { x:st.start.x, y:st.start.y, lvl:'g', stair:STAIRS.indexOf(st) };

  /* ---------- درهای دروازه: بسته‌اند و فقط برای کسی که قصد گذشتن دارد باز می‌شوند ---------- */
  const doors = [0, 0, 0, 0];                             // 0 بسته تا 1 باز
  const DOOR_TIME = .45;
  function doorOnWay(a, b) {                              // کدام دروازه؟ اگر راه a تا b از سطح در بگذرد
    for (let i = 0; i < GATES.length; i++) {
      const s = gateFrame(a.x, a.y, GATES[i]), e = gateFrame(b.x, b.y, GATES[i]);
      if (s.p <= 0 || (s.p < DOOR) === (e.p < DOOR)) continue;
      const v = s.v + (e.v - s.v) * (DOOR - s.p) / (e.p - s.p);
      if (Math.abs(v) < GATE.half) return i;
    }
    return -1;
  }
  function doorAhead(u, pts, reach) {                     // دروازه‌ای که در reach واحدِ بعدیِ راه است
    let at = u;
    for (const q of pts) {
      const d = dist(at, q), k = Math.min(1, reach / (d || 1));
      const i = doorOnWay(at, { x:at.x + (q.x - at.x) * k, y:at.y + (q.y - at.y) * k });
      if (i >= 0) return i;
      if ((reach -= d) <= 0) break;
      at = q;
    }
    return -1;
  }
  function updateDoors(units, dt) {
    for (let i = 0; i < GATES.length; i++) {
      const want = units.some(u => {
        if (u.going === i) return true;                   // دارد به سوی همین در می‌رود
        if (u.lvl !== 'g' || !doors[i]) return false;     // ایستاده در گذرگاه: در رویش بسته نشود
        const { p, v } = gateFrame(u.x, u.y, GATES[i]);
        return p > DOOR - 85 && p < R + GATE.towerD / 2 && Math.abs(v) < GATE.half + 45;
      });
      doors[i] = clamp(doors[i] + (want ? dt : -dt) / DOOR_TIME, 0, 1);
    }
    for (const u of units) u.going = -1;
  }

  /* ---------- کجا می‌شود روی زمین ایستاد ---------- */
  function walkable(x, y, body = BODY) {
    const r = Math.hypot(x, y);
    if (r > RANGE - 60) return false;
    if (r > inner - STAIR.width - body && r < outer + 120) {
      for (const g of GATES) {
        const { p, v } = gateFrame(x, y, g);
        if (p <= 0) continue;
        const q = p - R, av = Math.abs(v), half = GATE.towerD / 2;
        if (q > -half - 16 && q < half + GATE.front + 14) {
          if (av < GATE.half - 18) return true;                           // دهانه‌ی دروازه
          if (av < GATE.half + GATE.towerW + 16) return false;            // برجک و تندیس
        }
        if (q > -half - 68 && q <= -half && av > GATE.half - 14 && av < GATE.half + 40) return false;   // لنگه‌ی باز در
      }
      if (r > inner - body && r < outer + body) return false;             // خودِ دیوار
      if (r < inner && STAIRS.some(st => { const d = along(st, x, y); return d > STAIR.from - 4 && d < STAIR.from + STAIR.run + STAIR.landing + 14; })) return false;
    }
    if (r > R) return true;
    for (const b of solidBoxes) if (Math.abs(x - b.x) < b.w / 2 + body && Math.abs(y - b.y) < b.d / 2 + body) return false;
    for (const [cx, cy, cr] of solidCircles) if ((x - cx) ** 2 + (y - cy) ** 2 < (cr + body * .7) ** 2) return false;
    return true;
  }
  function snap(x, y) {                                   // نزدیک‌ترین نقطه‌ی قابل ایستادن
    if (walkable(x, y)) return { x, y, lvl:'g' };
    for (let r = 12; r <= 420; r += 12) for (let i = 0; i < 32; i++) {
      const a = i / 32 * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (walkable(px, py)) return { x:px, y:py, lvl:'g' };
    }
    return { x, y, lvl:'g' };
  }

  /* ---------- مسیریابی (A* روی شبکه) ---------- */
  const CELL = 20, N = Math.ceil(RANGE * 2 / CELL);
  let grid = null;
  const cellOf = v => clamp(Math.floor((v + RANGE) / CELL), 0, N - 1);
  const centre = i => i * CELL - RANGE + CELL / 2;
  function buildGrid() {                                 // فقط بزرگ‌ترین ناحیه‌ی به‌هم‌پیوسته قابل رفتن است
    const free = new Uint8Array(N * N), seen = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) free[j * N + i] = walkable(centre(i), centre(j)) ? 1 : 0;
    let best = [];
    for (let s = 0; s < N * N; s++) {
      if (!free[s] || seen[s]) continue;
      const list = [s]; seen[s] = 1;
      for (let k = 0; k < list.length; k++) {
        const c = list[k], i = c % N;
        for (const n of [i > 0 ? c - 1 : -1, i < N - 1 ? c + 1 : -1, c - N, c + N])
          if (n >= 0 && n < N * N && free[n] && !seen[n]) { seen[n] = 1; list.push(n); }
      }
      if (list.length > best.length) best = list;
    }
    grid = new Uint8Array(N * N);
    for (const c of best) grid[c] = 1;
  }
  const open = (x, y) => grid[cellOf(y) * N + cellOf(x)] === 1;
  function clear(a, b) {
    const d = dist(a, b), n = Math.ceil(d / 8);
    for (let i = 1; i <= n; i++) {
      if (d * i / n < 24) continue;
      if (!open(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
    }
    return true;
  }
  function freeCell(p) {
    const ci = cellOf(p.x), cj = cellOf(p.y);
    for (let k = 0; k < 24; k++) {
      let best = -1, bd = Infinity;
      for (let j = Math.max(0, cj - k); j <= Math.min(N - 1, cj + k); j++) for (let i = Math.max(0, ci - k); i <= Math.min(N - 1, ci + k); i++) {
        if (!grid[j * N + i]) continue;
        const d = (centre(i) - p.x) ** 2 + (centre(j) - p.y) ** 2;
        if (d < bd) { bd = d; best = j * N + i; }
      }
      if (best >= 0) return best;
    }
    return cj * N + ci;
  }
  function findPath(from, to) {
    if (!grid) buildGrid();
    const ok = walkable(to.x, to.y);
    if (ok && open(to.x, to.y) && clear(from, to)) return [{ x:to.x, y:to.y }];
    const s = freeCell(from), t = freeCell(to), cost = new Float32Array(N * N).fill(Infinity), came = new Int32Array(N * N).fill(-1);
    const heap = [];
    const push = (f, c) => { let i = heap.push([f, c]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } }
      return top;
    };
    const h = c => { const dx = Math.abs(c % N - t % N), dy = Math.abs((c / N | 0) - (t / N | 0)); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
    cost[s] = 0; push(h(s), s);
    while (heap.length) {
      const [f, c] = pop();
      if (c === t) break;
      if (f - h(c) > cost[c] + .01) continue;
      const ci = c % N, cj = c / N | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const i = ci + di, j = cj + dj;
        if ((!di && !dj) || i < 0 || j < 0 || i >= N || j >= N || !grid[j * N + i]) continue;
        if (di && dj && (!grid[cj * N + i] || !grid[j * N + ci])) continue;
        const n = j * N + i, g = cost[c] + (di && dj ? 1.414 : 1);
        if (g < cost[n]) { cost[n] = g; came[n] = c; push(g + h(n), n); }
      }
    }
    const raw = [];
    if (s !== t && came[t] >= 0) for (let c = t; c >= 0 && c !== s; c = came[c]) raw.push({ x:centre(c % N), y:centre(c / N | 0) });
    raw.reverse();
    const last = raw.length ? raw[raw.length - 1] : from;
    if (ok && dist(last, to) < 36) raw.push({ x:to.x, y:to.y });
    const out = [];                                       // کوتاه‌کردن مسیر پله‌پله
    let anchor = from;
    for (let k = 0; k < raw.length; k++) {
      let far = k;
      for (let m = raw.length - 1; m > k; m--) if (clear(anchor, raw[m])) { far = m; break; }
      out.push(raw[far]); anchor = raw[far]; k = far;
    }
    return out;
  }

  /* ---------- حرکت یگان‌ها: lvl = 'g' زمین، 's' پله، 'w' بالای دیوار ---------- */
  const face = (u, dx, dy) => { if (dx * dx + dy * dy > 1e-6) u.ang = Math.atan2(dx, dy); };
  function ground(u, goal, step) {
    if (!u.route || !u.route.pts.length || Math.hypot(u.route.x - goal.x, u.route.y - goal.y) > 30)
      u.route = { x:goal.x, y:goal.y, pts:findPath(u, snap(goal.x, goal.y)) };
    const pts = u.route.pts;
    u.going = doorAhead(u, pts, 190);                     // در این دروازه باید باز شود
    const near = doorAhead(u, pts, 34);
    if (near >= 0 && doors[near] < .85) return false;     // پشت در می‌ماند تا باز شود
    while (pts.length && step > 0) {
      const p = pts[0], dx = p.x - u.x, dy = p.y - u.y, d = Math.hypot(dx, dy);
      face(u, dx, dy);
      if (d <= step) { u.x = p.x; u.y = p.y; step -= d; pts.shift(); }
      else { u.x += dx / d * step; u.y += dy / d * step; step = 0; }
    }
    if (pts.length) return false;
    u.route = null; return true;
  }
  function ring(u, tx, ty, step) {                       // کوتاه‌ترین راه روی دیوار
    const r = Math.hypot(u.x, u.y), a = Math.atan2(u.y, u.x), da = wrap(Math.atan2(ty, tx) - a);
    let dr = clamp(Math.hypot(tx, ty), WALK.min, WALK.max) - r, side = da * R;
    const landing = r < WALK.min - 1 && Math.abs(side) > 14;           // از سکوی سر پله اول بیا روی راه
    if (landing) { dr = R - 8 - r; side = 0; }
    const l = Math.hypot(dr, side);
    if (l < .5) return !landing;
    const k = Math.min(1, step / l), na = a + side * k / R, p = polar(na, r + dr * k);
    face(u, p.x - u.x, p.y - u.y); u.x = p.x; u.y = p.y;
    return k >= 1 && !landing;
  }
  function onStairs(u) {
    const st = STAIRS[u.stair], s = st.seg.find(q => u.d <= q.from + q.l) || st.seg[st.seg.length - 1];
    const k = clamp((u.d - s.from) / s.l, 0, 1), p = polar(s.a[0] + wrap(s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k);
    u.sh = s.a[2] + (s.b[2] - s.a[2]) * k;
    return p;
  }
  function outsideLength(a, b) {                          // بیرون دیوار: اگر راه مستقیم به شهر می‌خورد، دور بزن
    const dx = b.x - a.x, dy = b.y - a.y, k = clamp(-(a.x * dx + a.y * dy) / (dx * dx + dy * dy || 1), 0, 1);
    if (Math.hypot(a.x + k * dx, a.y + k * dy) >= outer) return dist(a, b);
    const w = outer + 90;
    return Math.abs(wrap(Math.atan2(b.y, b.x) - Math.atan2(a.y, a.x))) * w + Math.abs(Math.hypot(a.x, a.y) - w) + Math.abs(Math.hypot(b.x, b.y) - w);
  }
  function walkLength(a, b) {                             // تخمین طول راه روی زمین
    const ia = Math.hypot(a.x, a.y) < R, ib = Math.hypot(b.x, b.y) < R;
    if (ia && ib) return dist(a, b);
    if (!ia && !ib) return outsideLength(a, b);
    return Math.min(...GATES.map(g => { const p = polar(g, R); return ia ? dist(a, p) + outsideLength(polar(g, outer + 30), b) : outsideLength(a, polar(g, outer + 30)) + dist(p, b); }));
  }
  const ringLength = (a, b) => Math.abs(wrap(Math.atan2(b.y, b.x) - Math.atan2(a.y, a.x))) * R;
  function pickStair(u, goal, fromWall) {
    if (goal.stair !== undefined) return goal.stair;      // بازیکن خودِ پلکان را لمس کرده
    const key = goal.lvl + Math.round(goal.x / 60) + ',' + Math.round(goal.y / 60);
    if (u.via && u.via.key === key) return u.via.i;
    let best = 0, cost = Infinity;
    STAIRS.forEach((st, i) => {
      const c = fromWall ? ringLength(u, st.end) + st.len + walkLength(st.start, goal) : walkLength(u, st.start) + st.len + ringLength(st.end, goal);
      if (c < cost) { cost = c; best = i; }
    });
    u.via = { key, i:best }; return best;
  }
  function move(u, goal, speed, dt) {                     // true یعنی رسید
    const step = speed * dt;
    u.walk = (u.walk || 0) + dt * speed * .14;
    if (u.lvl === 's') {
      const st = STAIRS[u.stair], up = goal.lvl === 'w';
      u.d = clamp(u.d + (up ? step : -step), 0, st.len);
      const p = onStairs(u); face(u, p.x - u.x, p.y - u.y); u.x = p.x; u.y = p.y;
      if (up && u.d >= st.len) u.lvl = 'w';
      else if (!up && u.d <= 0) { u.lvl = 'g'; u.route = null; }
      return false;
    }
    if (u.lvl === 'w') {
      if (goal.lvl === 'w') { u.via = null; return ring(u, goal.x, goal.y, step); }
      const i = pickStair(u, goal, true), st = STAIRS[i];
      if (ring(u, st.end.x, st.end.y, step)) { u.lvl = 's'; u.stair = i; u.d = st.len; u.sh = H; }
      return false;
    }
    if (goal.lvl === 'g') { u.via = null; return ground(u, goal, step); }
    const i = pickStair(u, goal, false), st = STAIRS[i];
    if (ground(u, st.start, step) && dist(u, st.start) < 24) { u.lvl = 's'; u.stair = i; u.d = 0; u.sh = FLOOR; }
    return false;
  }

  const height = u => u.lvl === 'w' ? H : u.lvl === 's' ? u.sh : Math.hypot(u.x, u.y) < outer ? FLOOR : 0;
  const walkGoal = (x, y) => ({ ...polar(Math.atan2(y, x), clamp(Math.hypot(x, y), WALK.min, WALK.max)), lvl:'w' });
  function onTop(x, y) {                                  // آیا این نقطه روی دیوار، پل دروازه یا برجک است؟
    for (const g of GATES) {
      const { p, v } = gateFrame(x, y, g), av = Math.abs(v);
      if (p <= 0 || av > GATE.half + GATE.towerW) continue;
      return Math.abs(p - R) < (av < GATE.half ? 48 : GATE.towerD / 2);
    }
    const r = Math.hypot(x, y);
    return r >= inner - 4 && r <= outer + 4;
  }
  function attackRadius(a) {                              // دشمن کجا می‌ایستد تا به دیوار بکوبد
    for (const g of GATES) {
      const d = wrap(a - g), v = Math.abs(Math.sin(d)) * R;
      if (Math.cos(d) <= 0 || v >= GATE.half + GATE.towerW + 30) continue;
      return R + GATE.towerD / 2 + (v > GATE.half ? GATE.front + 28 : 14);   // جلوی تندیس‌ها، یا دمِ گذرگاه
    }
    return outer + 30;
  }

  return { R, T, H, FLOOR, RANGE, inner, outer, GATES, GATE, STAIR, STAIRS, PLAN, WALK, DOOR, doors,
    walkable, snap, findPath, walkLength, move, height, walkGoal, onTop, stairAt, stairHeight, stairGoal, updateDoors, attackRadius };
})();
if (typeof window !== 'undefined') window.CITY = CITY;
if (typeof module !== 'undefined') module.exports = CITY;
