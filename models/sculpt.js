// ابزار پیکرتراشی قهرمان‌ها: سطح‌های نرم و بافت‌دار، رشته‌ی مو و پرز خز؛ همه روی یک اطلس بافت.
// (سربازها با kit.js ساخته می‌شوند؛ قهرمان‌ها جزئیات بیشتری می‌خواهند.)
const T = window.THREE;
export const v3 = (x, y, z) => new T.Vector3(x, y, z);
export const rng = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
export const clamp01 = v => Math.max(0, Math.min(1, v));
export const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// منحنی نرم از چند نقطه [x, y, z] → تابع t ∈ [0,1]
export function curve(pts) {
  const c = new T.CatmullRomCurve3(pts.map(p => v3(...p)), false, 'centripetal');
  return t => c.getPoint(t);
}
// مقدارِ یک جدول [[کلید, ...مقدارها]] در نقطه‌ی k (درون‌یابی خطی)
export function table(rows) {
  const s = [...rows].sort((a, b) => a[0] - b[0]);
  return k => {
    if (k <= s[0][0]) return s[0].slice(1);
    for (let i = 1; i < s.length; i++) if (k <= s[i][0]) {
      const a = s[i - 1], b = s[i], t = (k - a[0]) / (b[0] - a[0]);
      return a.slice(1).map((x, j) => x + (b[j + 1] - x) * t);
    }
    return s[s.length - 1].slice(1);
  };
}

/* atlas = { rects:{ name:[x,y,w,h] } } بر حسب پیکسلِ اطلس ۱۰۲۴؛ warp: تغییرِ تناسب (مثلاً کشیدنِ پاها) */
export function sculptor(atlas, warp = p => p) {
  const buckets = { matte:{ pos:[], nor:[], uv:[], col:[] }, metal:{ pos:[], nor:[], uv:[], col:[] } };
  const color = new T.Color();

  // افزودن سطح شاخص‌دار: نقطه‌ها، uv در بازه‌ی ۰ تا ۱ (v=0 بالای تصویر)، و فهرست مثلث‌ها
  function mesh(points, uvs, index, { tex = 'white', tint = '#ffffff', metal = false, flat = false } = {}) {
    points = points.map(p => warp(p.clone()));
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(points.flatMap(p => [p.x, p.y, p.z]), 3));
    g.setIndex(index); g.computeVertexNormals();
    const n = g.attributes.normal, normals = points.map((_, i) => v3(n.getX(i), n.getY(i), n.getZ(i)));
    if (!flat) {                                            // درزها نرم شوند
      const at = new Map(), key = p => (p.x * 50 | 0) + ',' + (p.y * 50 | 0) + ',' + (p.z * 50 | 0);
      points.forEach((p, i) => { const k = key(p); (at.get(k) || at.set(k, v3(0, 0, 0)).get(k)).add(normals[i]); });
      points.forEach((p, i) => normals[i].copy(at.get(key(p))).normalize());
    }
    const [x, y, w, h] = atlas.rects[tex], b = buckets[metal ? 'metal' : 'matte'];
    color.set(tint);
    for (const i of index) {
      const p = points[i], m = normals[i], t = uvs[i] || [.5, .5];
      b.pos.push(p.x, p.y, p.z); b.nor.push(m.x, m.y, m.z); b.col.push(color.r, color.g, color.b);
      b.uv.push((x + 1.5 + clamp01(t[0]) * (w - 3)) / 1024, 1 - (y + 1.5 + clamp01(t[1]) * (h - 3)) / 1024);
    }
  }

  /* لوله‌ی نرم در امتداد مسیر، با برش بیضی یا نیمه‌مربعی. u: ۰ پشت، ۰٫۲۵ چپ، ۰٫۵ جلو، ۰٫۷۵ راست */
  function sweep(path, radii, { seg = 14, sq = 2, vs, uv, cap = true, wobble, ...look } = {}) {
    const pts = [], uvs = [], idx = [], n = path.length, frames = [];
    for (let i = 0; i < n; i++) {
      const t = path[Math.min(n - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize();
      const ref = Math.abs(t.z) > .93 ? v3(0, 1, 0) : v3(0, 0, 1);
      const side = t.clone().cross(ref).normalize(), up = side.clone().cross(t).normalize();
      frames.push({ side, up });
      const [a, b = a] = [].concat(radii[i]);
      for (let j = 0; j <= seg; j++) {
        const u = j / seg, th = -Math.PI / 2 + u * Math.PI * 2;
        const c = Math.cos(th), s = Math.sin(th), k = wobble ? wobble(i / (n - 1), u) : 1;
        const cx = Math.sign(c) * Math.abs(c) ** (2 / sq) * a * k, cy = Math.sign(s) * Math.abs(s) ** (2 / sq) * b * k;
        const p = path[i].clone().addScaledVector(side, cx).addScaledVector(up, cy);
        pts.push(p); uvs.push(uv ? uv(p, u, i / (n - 1)) : [u, vs ? vs[i] : i / (n - 1)]);
      }
    }
    const row = seg + 1;
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
      const a = i * row + j, b = a + row;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    if (cap) for (const end of [0, n - 1]) {
      const c = pts.length; pts.push(path[end].clone()); uvs.push(uvs[end * row] || [.5, .5]);
      for (let j = 0; j < seg; j++) { const a = end * row + j; end ? idx.push(c, a + 1, a) : idx.push(c, a, a + 1); }
    }
    mesh(pts, uvs, idx, look);
  }

  /* رویه‌ی دلخواه fn(u, v). رو به جهتی که out(p) می‌دهد؛ two: پشت‌رویه با ظاهر دیگر */
  function patch(fn, nu, nv, { out, uv, two, gap = .25, ...look } = {}) {
    const pts = [], uvs = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv;
      pts.push(fn(u, v)); uvs.push(uv ? uv(u, v) : [u, v]);
    }
    const row = nu + 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * row + i, b = a + row;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    if (out) {                                              // جهت رویه را با یک مثلث میانی تنظیم کن
      const m = ((nv >> 1) * nu + (nu >> 1)) * 6, A = pts[idx[m]], B = pts[idx[m + 1]], C = pts[idx[m + 2]];
      if (B.clone().sub(A).cross(C.clone().sub(A)).dot(out(A)) < 0)
        for (let k = 0; k < idx.length; k += 3) [idx[k + 1], idx[k + 2]] = [idx[k + 2], idx[k + 1]];
    }
    mesh(pts, uvs, idx, look);
    if (two) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pts.flatMap(p => [p.x, p.y, p.z]), 3));
      g.setIndex(idx); g.computeVertexNormals();
      const n = g.attributes.normal;
      const back = pts.map((p, i) => p.clone().addScaledVector(v3(n.getX(i), n.getY(i), n.getZ(i)), -gap));
      const rev = []; for (let k = 0; k < idx.length; k += 3) rev.push(idx[k], idx[k + 2], idx[k + 1]);
      mesh(back, uvs, rev, { ...look, ...two });
    }
  }

  // هندسه‌ی آماده‌ی three با جابه‌جایی، چرخش (درجه) و کشیدگی؛ یا با ماتریس آماده
  function geo(g, { at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], matrix, ...look } = {}) {
    const m = matrix || new T.Matrix4().compose(v3(...at),
      new T.Quaternion().setFromEuler(new T.Euler(...rot.map(d => d * Math.PI / 180))), v3(...scale));
    const P = g.attributes.position, U = g.attributes.uv, pts = [], uvs = [];
    for (let i = 0; i < P.count; i++) {
      pts.push(v3(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m));
      uvs.push(U ? [U.getX(i), 1 - U.getY(i)] : [.5, .5]);
    }
    const idx = g.index ? Array.from(g.index.array) : Array.from({ length:P.count }, (_, i) => i);
    mesh(pts, uvs, idx, look);
  }
  const ball = (at, r, { scale = [1, 1, 1], seg = 12, rot, ...look } = {}) =>
    geo(new T.SphereGeometry(r, seg - 2, Math.max(4, seg * .55 | 0)), { at, rot, scale, ...look });
  const torus = (at, r, tube, { rot, scale, seg = 18, arc, ...look } = {}) =>
    geo(new T.TorusGeometry(r, tube, 5, seg, arc), { at, rot, scale, ...look });

  // پرز خز یا تیغه: هرم سه‌پهلوی ظریف از base تا tip
  function tuft(base, tip, w, { tex = 'white', tint, metal, uv = [.5, .5] } = {}) {
    const d = tip.clone().sub(base).normalize(), a = d.clone().cross(Math.abs(d.y) > .9 ? v3(1, 0, 0) : v3(0, 1, 0)).normalize();
    const b = d.clone().cross(a);
    const ring = [0, 1, 2].map(i => base.clone().addScaledVector(a, Math.cos(i * 2.094) * w).addScaledVector(b, Math.sin(i * 2.094) * w));
    const pts = [...ring, tip];
    mesh(pts, pts.map((_, i) => [uv[0] + (i === 3 ? .02 : i * .02), uv[1] + (i === 3 ? .05 : 0)]), [0, 1, 3, 1, 2, 3, 2, 0, 3], { tex, tint, metal, flat:true });
  }

  // خروجی: گروهی با مبدأ pivot (برای چرخاندن دست و پا)
  function build(materials, at = [0, 0, 0], name = '') {
    const pivot = warp(v3(...at)).toArray();
    const group = new T.Group(); group.name = name; group.position.set(...pivot);
    for (const [key, b] of Object.entries(buckets)) {
      if (!b.pos.length) continue;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(b.nor, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(b.col, 3));
      g.translate(-pivot[0], -pivot[1], -pivot[2]);
      const m = new T.Mesh(g, materials[key]); m.castShadow = true; group.add(m);
    }
    return group;
  }
  return { mesh, sweep, patch, geo, ball, torus, tuft, build };
}
