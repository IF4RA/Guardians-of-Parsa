// زمین: دشت باز دور قلعه و بوته‌ها
import { kit } from './kit.js';
const T = window.THREE;

export default ({ R, EDGE }) => {
  const flat = kit(), tall = kit();
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const around = (r1, r2) => { const a = rnd() * Math.PI * 2, r = Math.sqrt(r1 * r1 + rnd() * (r2 * r2 - r1 * r1)); return [Math.cos(a) * r, Math.sin(a) * r]; };
  flat.add(new T.CircleGeometry(EDGE + 900, 64), '#b7a264', [0, -1, 0], [-90, 0, 0]);
  for (let i = 0; i < 1100; i++) {
    const rx = 10 + rnd() * 38, [x, z] = around(0, EDGE + 500);
    flat.add(new T.CircleGeometry(1, 9), ['#ae9a5c', '#bfaa6b', '#a3995a'][i % 3], [x, -.8 + (i % 3) * .05, z], [-90, 0, rnd() * 180], [rx, rx * .55, 1]);
  }
  for (let i = 0; i < 260; i++) {                                    // بوته‌ها
    const [x, z] = around(R + 190, EDGE + 200);                // دور از برجک‌ها
    for (let j = -1; j <= 1; j++) tall.cone('#4f6b39', 3.5, 13, [x + j * 5, 5, z], [0, 0, -j * 30], 5);
  }
  const root = new T.Group(); root.add(flat.mesh(false), tall.mesh());
  return root;
};
