// جان‌بخشی: آب روان، شعله‌ها، هاله‌ی نور، گلبرگ‌های سرگردان، فواره و کبوترها
import { waterTexture, glowTexture } from './art.js';
import { material } from './build.js';
const T = window.THREE;
const { FLOOR:F, PLAN } = window.CITY;

export function ambience(root, { water, flames, glows }, uWet) {
  /* آب */
  const tex = waterTexture(), wm = material(tex, uWet, { vertexColors:false, transparent:true, opacity:.92 });
  const pos = [], uv = [], nor = [];
  const vert = (x, y, z) => { pos.push(x, y, z); uv.push(x / 120, z / 120); nor.push(0, 1, 0); };
  for (const s of water) {
    if (s.r) for (let i = 0; i < 20; i++) {
      const a = i / 20 * Math.PI * 2, c = (i + 1) / 20 * Math.PI * 2;
      vert(s.x, s.y, s.z); vert(s.x + Math.cos(c) * s.r, s.y, s.z + Math.sin(c) * s.r); vert(s.x + Math.cos(a) * s.r, s.y, s.z + Math.sin(a) * s.r);
    } else {
      const a = s.x - s.w / 2, c = s.x + s.w / 2, n = s.z - s.d / 2, f = s.z + s.d / 2;
      vert(a, s.y, f); vert(c, s.y, f); vert(c, s.y, n); vert(a, s.y, f); vert(c, s.y, n); vert(a, s.y, n);
    }
  }
  const wg = new T.BufferGeometry();
  wg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  wg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  wg.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  const waterMesh = new T.Mesh(wg, wm); waterMesh.receiveShadow = true; root.add(waterMesh);

  /* شعله‌ها */
  const flameLayer = (color, r, h, opacity, order) => {
    const g = new T.ConeGeometry(r, h, 7, 1, true); g.translate(0, h / 2, 0);
    const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color, transparent:true, opacity, depthWrite:false }), flames.length);
    m.renderOrder = order; m.frustumCulled = false; root.add(m); return m;
  };
  const layers = [flameLayer('#d94a17', 12, 34, .85, 1), flameLayer('#ff9d1e', 8, 26, .9, 2), flameLayer('#ffe68a', 4, 17, 1, 3)];
  const o = new T.Object3D();

  /* هاله‌ی نور */
  const halo = [...glows, ...flames.map(f => ({ p:[f.p[0], f.p[1] + 14 * f.s, f.p[2]], s:74 * f.s }))];
  const points = (list, mat) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(list.flatMap(q => q.p), 3));
    const p = new T.Points(g, mat); p.frustumCulled = false; root.add(p); return p;
  };
  const glowMat = new T.PointsMaterial({ map:glowTexture(), color:'#ffb347', size:80, transparent:true, opacity:.42, depthWrite:false, blending:T.AdditiveBlending });
  const haloPts = points(halo, glowMat);

  /* گلبرگ انار و شکوفه */
  let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const petals = Array.from({ length:170 }, () => { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 860; return { x:Math.cos(a) * r, z:Math.sin(a) * r, y:rnd() * 300, v:9 + rnd() * 14, f:rnd() * 9 }; });
  const petalMesh = new T.InstancedMesh(new T.CircleGeometry(3.6, 5), new T.MeshBasicMaterial({ side:T.DoubleSide }), petals.length);
  petals.forEach((_, i) => petalMesh.setColorAt(i, new T.Color(['#e0475a', '#f3a7b4', '#fff1e0', '#f2c14e'][i % 4])));
  petalMesh.frustumCulled = false; root.add(petalMesh);

  /* فواره‌ها */
  const jets = [{ x:PLAN.pool.x, y:F + 27, z:PLAN.pool.y, h:46, r:34 }];
  for (let z = PLAN.channel.from - 30; z > PLAN.channel.to; z -= 55) jets.push({ x:0, y:F + 10, z, h:28, r:14 });
  const drops = [];
  jets.forEach(j => { const n = j.h > 30 ? 60 : 22; for (let i = 0; i < n; i++) drops.push({ j, a:i * 2.39996, t:i / n }); });
  const dropGeo = new T.BufferGeometry(); dropGeo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(drops.length * 3), 3));
  const dropPts = new T.Points(dropGeo, new T.PointsMaterial({ map:glowTexture(), color:'#eafcff', size:9, transparent:true, depthWrite:false }));
  dropPts.frustumCulled = false; root.add(dropPts);

  /* کبوترها گرد آرامگاه */
  const bg = new T.BufferGeometry();
  const dove = [[7, 1, 0], [3, 1, 2.6], [3, 1, -2.6], [3, 1, 2.6], [-5, 0, 2], [3, 1, -2.6], [3, 1, -2.6], [-5, 0, 2], [-5, 0, -2],   // سر و تن
    [-5, 0, 1.5], [-12, 0, 5], [-12, 0, -5], [-5, 0, 1.5], [-12, 0, -5], [-5, 0, -1.5]];                                            // دمِ بادبزنی
  for (const s of [1, -1]) {                                                              // بال‌های پهن و گرد
    const a = [3, 0, 2 * s], c = [3, 3, 10 * s], d = [-2, 5, 15 * s], e = [-6, 3, 11 * s], f = [-4, 0, 2 * s];
    dove.push(a, c, e, a, e, f, c, d, e);
  }
  bg.setAttribute('position', new T.Float32BufferAttribute(dove.flat(), 3));
  const birds = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ color:'#fbf8ef', side:T.DoubleSide }), 9);
  birds.frustumCulled = false; root.add(birds);

  /* در کیفیت اقتصادی، آب و آتش می‌مانند و ریزه‌جلوه‌ها خاموش می‌شوند */
  let extras = true;
  const soft = [haloPts, petalMesh, dropPts, birds];
  const setEffects = on => { extras = on; soft.forEach(m => m.visible = on); };

  const update = t => {
    tex.offset.set((t * .016) % 1, (t * .07) % 1);
    flames.forEach((f, i) => layers.forEach((m, k) => {
      const s = f.s * (1 + Math.sin(t * (9 + k * 2) + i * 1.7 + k) * .13);
      o.position.set(...f.p); o.rotation.set(Math.sin(t * 5 + i + k) * .07, 0, Math.sin(t * 7 + i * 2 + k) * .09);
      o.scale.set(f.s, s * (1 + Math.sin(t * 13 + i) * .08), f.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }));
    layers.forEach(m => m.instanceMatrix.needsUpdate = true);
    if (!extras) return;
    glowMat.opacity = .38 + Math.sin(t * 7.3) * .05;
    petals.forEach((p, i) => {
      const y = F + 6 + ((p.y - t * p.v) % 300 + 300) % 300;
      o.position.set(p.x + Math.sin(t * .7 + p.f) * 26 + Math.sin(t * .11) * 40, y, p.z + Math.cos(t * .5 + p.f) * 20);
      o.rotation.set(t * 1.3 + p.f, t * .9 + p.f, p.f); o.scale.set(1, .65, 1); o.updateMatrix(); petalMesh.setMatrixAt(i, o.matrix);
    });
    petalMesh.instanceMatrix.needsUpdate = true;
    const dp = dropGeo.attributes.position;
    drops.forEach((d, i) => {
      const k = (t * .8 + d.t) % 1;
      dp.setXYZ(i, d.j.x + Math.cos(d.a) * d.j.r * k, d.j.y + d.j.h * 4 * k * (1 - k) - k * 14, d.j.z + Math.sin(d.a) * d.j.r * k);
    });
    dp.needsUpdate = true;
    for (let i = 0; i < 9; i++) {
      const a = t * (.16 + (i % 3) * .025) + i * .75 + (i % 3) * 2, r = 250 + (i % 4) * 75;
      o.position.set(Math.cos(a) * r, 390 + (i % 5) * 26 + Math.sin(t + i) * 12, Math.sin(a) * r);
      o.rotation.set(0, -a - Math.PI / 2, 0); o.scale.set(.75, Math.sin(t * 7 + i * 1.3) * .75, .75); o.updateMatrix(); birds.setMatrixAt(i, o.matrix);
    }
    birds.instanceMatrix.needsUpdate = true;
  };
  return { update, setEffects };
}
