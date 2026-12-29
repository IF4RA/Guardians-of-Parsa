import { kit } from './kit.js';
export default () => { const k = kit(), T = window.THREE; k.add(new T.IcosahedronGeometry(6.5, 0), '#cfcac0'); return k.mesh(); };
