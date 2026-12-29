import { kit } from './kit.js';
import { soldier, spear } from './soldier.js';
export default () => {
  const k = kit(), L = { cloak:'#55585e', trim:'#9b7b2f' };
  soldier(k, L); spear(k);
  [-1, 1].forEach(d => k.ball('#8d9094', 7, [d * 12, 45, 0]));
  k.box(L.trim, 19, 36, 4, [-13, 29, 12], [0, -14, 0]);
  k.cyl('#e8d9a8', 6, 6, 2, [-13.5, 32, 14.5], [90, -14, 0], 12);
  k.ball('#2a1a12', 2, [-13.8, 32, 16]);
  const m = k.mesh(); m.geometry.scale(1.18, 1.18, 1.18);
  return m;
};
