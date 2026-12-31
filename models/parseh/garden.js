// باغ ایرانی: سرو و انار، جوی پلکانی به سبک باغ شازده، گل‌ها، آتشدان‌ها و چراغ‌ها
import { C, cypress, pomegranateTree, brazier, lamp, finial } from './parts.js';

const { FLOOR:F, PLAN } = window.CITY;

export function trees(b) {
  PLAN.cypress.forEach(([x, z], i) => cypress(b, x, F, z, 118 + (i * 37) % 34));
  PLAN.pomegranate.forEach(([x, z], i) => pomegranateTree(b, x, F, z, i * 1.7));
}
export function lights(b, flames, glows) {
  for (const [x, z] of PLAN.brazier) flames.push({ p:brazier(b, x, F, z), s:1 });
  for (const [x, z] of PLAN.lamp) glows.push({ p:lamp(b, x, F, z), s:46 });
}
export function channel(b, water, weather) {
  const { from, to, w } = PLAN.channel, n = 4, len = (from - to) / n;
  for (const s of [-1, 1]) {
    b.box(C.light, 8, 13, from - to, [s * (w / 2 + 1), F + 6.5, (from + to) / 2]);
    b.box(C.lapis, 3, 1.5, from - to, [s * (w / 2 + 1), F + 13.5, (from + to) / 2]);
  }
  for (let i = 0; i < n; i++) {                                 // آبشارهای پله‌ای؛ شمال بلندتر
    const z = to + (i + .5) * len, y = F + 11 - i * 2.6;
    water.push({ x:0, y, z, w:w - 6, d:len - 1 });
    b.box(C.white, w - 4, y - F + 1.5, 5, [0, F + (y - F + 1.5) / 2, z + len / 2 - 2]);
    b.box('#eaf8f6', w - 10, 1, 3.5, [0, y - 1, z + len / 2 + 2]);
    weather.runs.push([[0, y, z - len / 2], [0, y, z + len / 2]]);
  }
  for (const z of [from + 2, to - 2]) b.box(C.light, w + 14, 14, 9, [0, F + 7, z]);
  for (const s of [-1, 1]) finial(b, s * (w / 2 + 1), F + 13, from, 6);
  /* بوته‌های گل کنار جوی و گرد باغچه‌ها */
  let seed = 41; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const bloom = (x, z) => {
    const col = [C.pome, '#f4ead0', '#e8a92c', '#d9678f', '#8a5bb0'][rnd() * 5 | 0];
    b.dot(C.leaf, 4, [x, F + 2.5, z], [1, .8, 1]);
    b.dot(col, 3 + rnd(), [x, F + 7, z]);
  };
  for (const s of [-1, 1]) for (let z = to + 6; z < from; z += 9) bloom(s * (w / 2 + 11 + rnd() * 8), z + rnd() * 4);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 46; i++) {
    const a = i / 46 * Math.PI * 2, r = PLAN.bed.r - 18 + rnd() * 12;
    bloom(sx * PLAN.bed.at + Math.cos(a) * r, sz * PLAN.bed.at + Math.sin(a) * r);
  }
}
