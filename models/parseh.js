// شهر پارسه: سکو، دروازه‌ها، برج‌ها، آپادانا، ستون‌ها، آتشدان و سروها
import { kit, rad } from './kit.js';
const T = window.THREE;

export default ({ R, paths }) => {
  const floor = kit(), k = kit(), gold = '#f3c557', blue = '#1d5f8a', red = '#c0392b', stone = '#e9dcb8';
  const rosette = (kk, x, y, z, r) => { kk.disc(blue, r, [x, y, z], 12); kk.disc(red, r * .35, [x, y + .15, z], 8); };

  /* کف شهر (فقط سایه می‌گیرد) */
  floor.cyl('#8d6f45', R + 14, R + 20, 3, [0, .6, 0], [0, 0, 0], 72);
  floor.disc('#e3cd9b', R + 10, [0, 2.3, 0], 72);
  floor.disc('#d3bd8c', R - 18, [0, 2.45, 0], 72);
  for (let a = 0; a < 72; a++) rosette(floor, Math.cos(a * Math.PI / 36) * (R - 4), 2.6, Math.sin(a * Math.PI / 36) * (R - 4), 9);
  for (let x = -R; x < R; x += 56) for (let z = -R; z < R; z += 56) if (Math.hypot(x, z) < R - 60) floor.disc('#c2a86f', 10, [x, 2.6, z], 8);
  floor.box('#e8d8ac', 76, .2, R + 40, [0, 2.75, (R - 20) / 2 - 20]);
  floor.box('#e8d8ac', 2 * R - 20, .2, 76, [0, 2.8, 0]);
  floor.disc(blue, 70, [0, 3.1, 40], 40);
  floor.ring(gold, 58, 66, [0, 3.25, 40], 40);
  for (let i = 0; i < 12; i++) floor.add(new T.CircleGeometry(12, 10), gold, [Math.cos(i * Math.PI / 6) * 30, 3.3, 40 + Math.sin(i * Math.PI / 6) * 30], [-90, 0, -i * 30], [1.8, .6, 1]);
  floor.disc(red, 16, [0, 3.4, 40]);
  floor.box('#eadcb4', 444, 3, 222, [0, 3, -129]);                 // سکوی آپادانا
  for (const p of paths) {                                         // دروازه‌ها
    const e = p[p.length - 1], s = R / Math.hypot(e[0], e[1]);
    floor.disc('#2a7f8c', 34, [e[0] * s, 3.5, e[1] * s]); floor.ring(gold, 20, 26, [e[0] * s, 3.7, e[1] * s], 24);
    floor.disc('#8c2f1b', 9, [e[0] * s, 3.8, e[1] * s], 12);
  }
  for (let i = 0; i < 5; i++) floor.box(i % 2 ? '#d9c293' : '#efe3c2', 88 + i * 8, 1, 8, [0, 5 - i * .25, -18 + i * 8]);

  /* برج‌ها */
  for (let a = 15; a < 360; a += 30) {
    const x = Math.cos(rad(a)) * R, z = Math.sin(rad(a)) * R;
    k.box('#c9ae7c', 44, 58, 44, [x, 31, z]);
    k.box(blue, 46, 11, 46, [x, 46, z]);
    k.box('#ddc596', 52, 9, 52, [x, 62, z]);
    for (const dx of [-21, 0, 21]) for (const dz of [-21, 0, 21]) if (dx || dz) k.box('#ddc596', 10, 9, 10, [x + dx, 71, z + dz]);
    k.cyl(gold, 7, 7, 1.5, [x, 67.5, z], [0, 0, 0], 12);
  }

  /* آپادانا */
  const hz = -190;
  k.box('#d9c293', 210, 82, 80, [0, 45, hz]);
  k.box(blue, 226, 16, 96, [0, 94, hz]);
  k.box('#c9ae7c', 214, 4, 84, [0, 104, hz]);
  for (let x = -104; x <= 104; x += 16) for (const dz of [-44, 44]) k.box(stone, 8, 8, 6, [x, 106, hz + dz]);
  k.box('#5a2418', 40, 58, 3, [0, 33, hz + 41]);
  k.box(gold, 2, 56, 1, [0, 33, hz + 43]);
  for (const x of [-84, -52, 52, 84]) { k.cyl('#efe3c2', 6, 7, 80, [x, 44, hz + 48]); k.box('#b9a27a', 22, 7, 14, [x, 86, hz + 48]); }
  k.add(new T.TorusGeometry(13, 3, 6, 20), gold, [0, 107.5, hz], [-90, 0, 0]);       // فروهر روی بام
  for (const d of [-1, 1]) [-8, 0, 8].forEach((o, i) => k.box(gold, 56 - i * 8, 3, 5, [d * (42 - i * 4), 107.5, hz + o]));
  k.ball(gold, 6, [0, 108, hz - 14]);

  /* ستون‌ها با سرستون گاو دوسر */
  for (const x of [-190, -135, 135, 190]) for (const z of [-200, -130, -60]) {
    k.cyl('#cdb98d', 11, 16, 14, [x, 11, z]);
    k.cyl(stone, 6, 8, 92, [x, 64, z]);
    k.box('#cdb98d', 18, 8, 18, [x, 114, z]);
    for (const d of [-1, 1]) {
      k.box('#b9a27a', 20, 11, 11, [x + d * 11, 123, z]);
      k.box('#b9a27a', 9, 13, 10, [x + d * 21, 129, z]);
      for (const s of [-1, 1]) k.cone(gold, 2, 10, [x + d * 21, 139, z + s * 5], [s * 30, 0, 0], 5);
    }
    k.box('#7a4a2a', 26, 6, 14, [x, 132, z]);
  }

  /* آتشدان */
  k.box('#bfae8a', 60, 10, 60, [185, 7, 110]); k.box('#d3c39e', 44, 8, 44, [185, 16, 110]);
  k.cyl('#e9dcb8', 10, 14, 24, [185, 32, 110]); k.cyl('#c98a3a', 22, 13, 11, [185, 49, 110], [0, 0, 0], 12);

  /* سرو */
  const trees = [[-75,125],[75,125],[-75,265],[75,265],[-250,90],[-280,30],[270,-60],[-200,230],[220,230]];
  for (const [x, z] of trees) {
    k.cyl('#5a3a22', 3, 4, 14, [x, 8, z]);
    k.ball('#1f5b46', 19, [x, 42, z], [1, 1.75, 1], 10);
    k.cone('#2b7355', 14, 52, [x, 82, z]);
  }

  const root = new T.Group();
  root.add(floor.mesh(false), k.mesh());
  root.children[1].receiveShadow = true;

  /* شعله‌ی آتشدان */
  const flames = [['#d9481c', 15, 38], ['#ff9f1c', 10, 30], ['#ffe27a', 5, 20]].map(([c, r, h], i) => {
    const g = new T.ConeGeometry(r, h, 7); g.translate(0, h / 2, 0);
    const f = new T.Mesh(g, new T.MeshBasicMaterial({ color:c, transparent:i < 2, opacity:i ? .85 : .7, depthWrite:false }));
    f.position.set(185, 52, 110); f.renderOrder = i + 1; root.add(f); return f;
  });
  root.userData.update = t => flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 9 + i * 2) * .18; f.rotation.z = Math.sin(t * 7 + i) * .08; });
  return root;
};
