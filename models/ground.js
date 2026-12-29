// زمین: دشت، راه‌ها، کوه‌های کناره و بوته‌ها
import { kit } from './kit.js';
const T = window.THREE;

export default ({ R, MW, MH, PAD, paths }) => {
  const flat = kit(), tall = kit();
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  flat.add(new T.PlaneGeometry(9000, 9000), '#b7a264', [0, -1, 0], [-90, 0, 0]);
  for (let i = 0; i < 900; i++) {
    const rx = 8 + rnd() * 34;
    flat.add(new T.CircleGeometry(1, 9), ['#ae9a5c', '#bfaa6b', '#a3995a'][i % 3],
      [rnd() * 2400 - 1200, -.8 + (i % 3) * .05, rnd() * 3600 - 1800], [-90, 0, rnd() * 180], [rx, rx * .55, 1]);
  }
  for (const [w, color, y] of [[66, '#8f7441', -.4], [54, '#d9c28c', 0]]) for (const p of paths) {
    const far = Math.abs(p[0][1]) > Math.abs(p[0][0]) ? Math.sign(p[0][1]) * PAD : 0;
    const pts = [[p[0][0] * 1.05, p[0][1] * 1.05 + far], ...p];
    pts.forEach(([x, z], i) => {
      flat.disc(color, w / 2, [x, y, z], 16);
      const n = pts[i + 1]; if (!n) return;
      const dx = n[0] - x, dz = n[1] - z;
      flat.add(new T.PlaneGeometry(w, Math.hypot(dx, dz)), color, [x + dx / 2, y, z + dz / 2], [-90, 0, Math.atan2(dx, dz) * 180 / Math.PI]);
    });
  }
  const height = MH + 2 * PAD;
  for (let i = 0; i < 110; i++) {                                    // کوه‌های کناره
    const side = i % 2 ? 1 : -1, x = side * (MW / 2 - 10 - rnd() * 40), z = -height / 2 + i * height / 110;
    const h = 70 + rnd() * 60, r = 55 + rnd() * 25;
    if (Math.abs(Math.abs(z) - 640) < 90) continue;
    tall.cone('#8a6f55', r, h, [x, h / 2 - 1, z], [0, rnd() * 90, 0], 6);
    tall.cone('#e8e0d0', r * .3, h * .3, [x, h * .85, z], [0, 0, 0], 6);
  }
  for (let i = 0; i < 150; i++) {                                    // بوته‌ها
    const x = rnd() * 1150 - 575, z = rnd() * 2900 - 1450; if (Math.hypot(x, z) < R + 60) continue;
    for (let j = -1; j <= 1; j++) tall.cone('#4f6b39', 3.5, 13, [x + j * 5, 5, z], [0, 0, -j * 30], 5);
  }
  const root = new T.Group(); root.add(flat.mesh(false), tall.mesh());
  return root;
};
