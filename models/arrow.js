import { kit } from './kit.js';
export default () => {                                   // رو به +Z
  const k = kit();
  k.cyl('#5a3214', 1.1, 1.1, 26, [0, 0, 0], [90, 0, 0], 5);
  k.cone('#e3e6e8', 3, 8, [0, 0, 17], [90, 0, 0], 5);
  k.box('#e8e0d0', 7, .6, 7, [0, 0, -12]);
  return k.mesh();
};
