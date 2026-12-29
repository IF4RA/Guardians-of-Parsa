import { kit } from './kit.js';
import { soldier, spear } from './soldier.js';
export default () => {
  const k = kit(), horse = '#6b4a2f', mane = '#2a1a12';
  [-9, 9].forEach(x => [-18, 17].forEach(z => k.cyl(horse, 3.2, 2.4, 22, [x, 11, z], [0, 0, 0], 6)));
  k.ball(horse, 15, [0, 29, 0], [.95, .85, 1.9]);
  k.box(horse, 10, 28, 12, [0, 44, 26], [32, 0, 0]);
  k.box(horse, 10, 10, 21, [0, 56, 39], [22, 0, 0]);
  [-3, 3].forEach(x => k.cone(horse, 2.2, 7, [x, 66, 33]));
  k.box(mane, 3, 28, 6, [0, 49, 19], [32, 0, 0]);
  k.cyl(mane, 2, 4.5, 24, [0, 26, -31], [35, 0, 0], 6);
  k.box('#cbb37a', 26, 4, 22, [0, 41, -2]);
  soldier(k, { cloak:'#7a3f34', trim:'#cbb37a' }, 20); spear(k, 16);
  [-1, 1].forEach(d => k.box('#4a3222', 6, 20, 8, [d * 14, 38, 2]));
  return k.mesh();
};
