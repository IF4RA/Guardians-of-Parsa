import { kit } from './kit.js';
import { soldier, spear, roundShield } from './soldier.js';
export default () => {
  const k = kit(), L = { cloak:'#8d6b4a', trim:'#3f5d45' };
  soldier(k, L); spear(k); roundShield(k, L.trim);
  return k.mesh();
};
