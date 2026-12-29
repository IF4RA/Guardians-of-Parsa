import { kit } from './kit.js';
import { soldier } from './soldier.js';
export default () => {
  const k = kit(), T = window.THREE;
  soldier(k, { cloak:'#6f7a58', trim:'#8a4b32' });
  k.add(new T.TorusGeometry(19, 1.6, 5, 14, Math.PI * .8), '#5a3214', [15, 34, -1], [0, -90, -72]);   // کمان
  k.box('#eeeeee', .8, 36, .8, [15, 34, 5]);
  k.cyl('#5a3214', 4.5, 3.5, 24, [-6, 40, -13], [0, 0, 24]);                                          // تیردان
  [-13, -10, -7].forEach(x => k.box('#e8e0d0', 1.5, 7, 1.5, [x, 55, -13], [0, 0, 24]));
  return k.mesh();
};
