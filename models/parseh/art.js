// نگاره‌ها و بافت‌های شهر، همه با کد روی canvas کشیده می‌شوند (بدون تصویر خارجی)
const T = window.THREE;

/* جای هر تصویر در اطلس ۲۰۴۸×۲۰۴۸: [x, y, پهنا, بلندی] */
export const RECT = {
  friezes:[0, 0, 2048, 576],                                 // قاب‌های نگاره (با MOD)
  centre:[0, 864, 600, 288], script:[600, 864, 424, 288], stair:[1024, 864, 626, 288],
  stairEnd:[1888, 1152, 160, 288],
  faceS:[0, 1152, 384, 400], faceE:[384, 1152, 384, 400], faceW:[768, 1152, 384, 400], faceN:[1152, 1152, 384, 400],
  door:[1536, 1152, 192, 400], banner:[1728, 1152, 160, 400],
  crestS:[0, 1552, 512, 184], crestE:[512, 1552, 512, 184], crestW:[1024, 1552, 512, 184], crestN:[1536, 1552, 512, 184],
  ashlar:[0, 1744, 640, 256], paving:[640, 1744, 256, 256], roof:[896, 1744, 256, 256],
  rosettes:[1152, 1744, 896, 64], lotus:[1152, 1808, 896, 64], boteh:[1152, 1872, 896, 64]
};
/* دیوارنگاره‌ها قاب‌قاب‌اند: هر قاب یک تصویر کامل است و هیچ‌وقت بریده نمی‌شود */
export const MODS = { bull:0, soldiers:1, beasts:2, ram:3, royal:4, horse:5, guards:6, camel:7, lions:8, court:9, plain:10, cypress:11 };
export const FRIEZE_ORDER = [MODS.bull, MODS.soldiers, MODS.beasts, MODS.ram, MODS.royal, MODS.horse, MODS.guards, MODS.camel, MODS.lions, MODS.court];
const MW = 272, PITCH = 292;
export const MOD = i => [(i % 7) * PITCH + 10, Math.floor(i / 7) * 288, i === MODS.cypress ? 132 : MW, 288];

const C = { stone:'#d6bf8c', stoneHi:'#f3e4b9', stoneLo:'#b1955f', fig:'#ead9a9', line:'rgba(92,62,28,.85)',
  lapis:'#2e5a8c', night:'#1c2f55', ochre:'#c4872b', red:'#a3493a', teal:'#3f877d', gold:'#dcaa3e', brown:'#6d4a27',
  cream:'#efe0b4', green:'#4f7044' };

let seed = 5;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const P = d => new Path2D(d);
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------- ابزار حجاری ---------- */
function carve(g, path, fill, d = 4) {
  g.save(); g.translate(d, d); g.fillStyle = 'rgba(72,46,16,.55)'; g.fill(path); g.restore();
  g.save(); g.translate(-d * .55, -d * .55); g.fillStyle = 'rgba(255,247,215,.95)'; g.fill(path); g.restore();
  g.fillStyle = fill; g.fill(path);
  g.lineWidth = 1.6; g.strokeStyle = C.line; g.stroke(path);
}
const line = (g, d, color = C.line, w = 1.6) => { g.strokeStyle = color; g.lineWidth = w; g.stroke(P(d)); };
const circle = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
function at(g, x, y, s, fn, mirror) { g.save(); g.translate(x, y); g.scale(mirror ? -s : s, s); fn(); g.restore(); }

function stone(g, x, y, w, h, base = C.stone, joints = 190) {
  g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let i = 0; i < w * h / 90; i++) {
    g.fillStyle = rnd() < .5 ? 'rgba(255,244,210,.16)' : 'rgba(110,80,40,.12)';
    g.fillRect(x + rnd() * w, y + rnd() * h, 1 + rnd() * 3, 1 + rnd() * 2);
  }
  if (joints) for (let jx = x + joints * (.4 + rnd() * .5); jx < x + w; jx += joints * (.7 + rnd() * .6)) {
    g.fillStyle = 'rgba(110,82,45,.28)'; g.fillRect(jx, y, 1.5, h);
    g.fillStyle = 'rgba(255,245,215,.35)'; g.fillRect(jx + 1.5, y, 1, h);
  }
}
function groove(g, x, y, w) {                                  // خط برجسته‌ی افقی
  g.fillStyle = 'rgba(255,247,215,.8)'; g.fillRect(x, y, w, 2);
  g.fillStyle = 'rgba(95,66,30,.6)'; g.fillRect(x, y + 2, w, 2);
}

/* ---------- نقش‌مایه‌ها ---------- */
function rosette(g, x, y, r, petal = C.fig, core = C.gold) {
  carve(g, circle(x, y, r), C.stoneLo, r * .12);
  for (let i = 0; i < 12; i++) {
    const p = new Path2D(), a = i * Math.PI / 6;
    p.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .38, r * .15, a, 0, Math.PI * 2);
    g.fillStyle = petal; g.fill(p); g.lineWidth = Math.max(.6, r * .05); g.strokeStyle = C.line; g.stroke(p);
  }
  g.fillStyle = core; g.fill(circle(x, y, r * .24));
}
function lotus(g, x, y, s, color) {
  at(g, x, y, s, () => {
    carve(g, P('M0 20 Q-20 6 -18 -14 Q-9 -6 -7 2 Q-8 -16 0 -24 Q8 -16 7 2 Q9 -6 18 -14 Q20 6 0 20 Z'), color, 2);
    g.fillStyle = C.gold; g.fillRect(-9, 18, 18, 4);
  });
}
function pomegranate(g, x, y, r) {
  carve(g, circle(x, y, r), '#a8352b', r * .15);
  carve(g, P(`M${x - r * .4} ${y - r * .8} L${x - r * .55} ${y - r * 1.45} L${x - r * .15} ${y - r * 1.1} L${x} ${y - r * 1.55} L${x + r * .15} ${y - r * 1.1} L${x + r * .55} ${y - r * 1.45} L${x + r * .4} ${y - r * .8} Z`), C.ochre, r * .1);
  g.fillStyle = '#e89a7a'; for (const [dx, dy] of [[-.3, .1], [.05, .35], [.35, .05], [-.05, -.15]]) g.fill(circle(x + r * dx, y + r * dy, r * .11));
}
function boteh(g, x, y, s, a = C.lapis, b = C.gold, mirror) {
  const shape = P('M0 46 C-40 46 -40 -4 -5 -16 C14 -23 22 -38 8 -48 C40 -38 44 -6 34 14 C26 36 18 46 0 46 Z');
  at(g, x, y, s, () => {
    carve(g, shape, a, 3);
    g.save(); g.scale(.68, .68); g.translate(0, 8); g.fillStyle = b; g.fill(shape); g.scale(.62, .62); g.translate(0, 10); g.fillStyle = C.red; g.fill(shape); g.restore();
    g.fillStyle = C.cream; for (let i = 0; i < 9; i++) { const t = i / 9 * Math.PI * 2; g.fill(circle(Math.cos(t) * 26, 14 + Math.sin(t) * 26, 2.2)); }
  }, mirror);
}
function cypress(g, x, y, s) {                                 // مبدأ: پای درخت
  at(g, x, y, s, () => {
    carve(g, P('M0 -180 Q14 -154 22 -112 Q30 -64 24 -40 Q17 -18 4 -17 L4 0 L-4 0 L-4 -17 Q-17 -18 -24 -40 Q-30 -64 -22 -112 Q-14 -154 0 -180 Z'), '#8b9a62', 4);
    for (let yy = -160; yy < -24; yy += 13) {
      const w = yy < -120 ? (yy + 182) * .28 : 19;
      line(g, `M${-w} ${yy + 9} Q${-w / 2} ${yy + 4} 0 ${yy - 4} Q${w / 2} ${yy + 4} ${w} ${yy + 9}`, 'rgba(52,66,30,.75)', 2.2);
    }
    line(g, 'M0 -170 L0 -20', 'rgba(52,66,30,.6)', 2);
  });
}

/* ---------- آدم‌ها (نیم‌رخ رو به راست؛ مبدأ: زیر پا، قد ۲۲۰) ---------- */
function head(g, hat, beard, skin) {
  carve(g, P('M47 54 L62 54 L63 70 L45 70 Z'), skin, 2);
  carve(g, P('M44 30 Q33 38 34 54 Q36 68 52 64 L52 40 Z'), C.brown, 3);
  for (let i = 0; i < 9; i++) line(g, `M${37 + (i % 3) * 4} ${48 + (i / 3 | 0) * 5} q2 -3 4 0`, C.cream, 1);
  carve(g, P('M44 30 Q44 22 56 22 Q66 22 68 32 L75 45 L68 47 L69 51 L66 53 L66 57 L48 58 Z'), skin, 3);
  if (beard) {
    carve(g, P('M52 49 Q62 54 70 50 L71 74 Q63 82 54 75 L49 56 Z'), C.brown, 3);
    for (let i = 0; i < 12; i++) line(g, `M${54 + (i % 4) * 4} ${58 + (i / 4 | 0) * 6} q2 3 3 0`, C.cream, 1);
  }
  g.fillStyle = C.cream; g.fill(P('M56 38 Q61 33 67 38 Q61 41 56 38 Z')); line(g, 'M56 38 Q61 33 67 38 Q61 41 56 38 Z', C.line, 1.2);
  g.fillStyle = '#3a2410'; g.fill(circle(63, 37.6, 1.6)); line(g, 'M55 34 Q62 29 69 33', C.line, 1.8);
  if (hat === 'fluted') {
    carve(g, P('M43 27 L40 3 L71 3 L68 27 Z'), C.gold, 3);
    for (let x = 46; x < 70; x += 5) line(g, `M${x} 5 L${x} 25`, C.line, 1.2);
  } else if (hat === 'cap') {
    carve(g, P('M42 33 Q36 8 57 8 Q73 10 71 28 L60 28 L52 40 L48 52 L42 46 Z'), C.ochre, 3);
    line(g, 'M45 28 Q56 20 70 24', C.cream, 1.6);
  } else if (hat === 'point') {
    carve(g, P('M42 34 Q45 4 78 0 Q66 10 70 28 L56 30 L50 46 Z'), C.teal, 3);
  } else {
    carve(g, P('M43 25 L69 25 L69 32 L43 32 Z'), C.gold, 2);
    for (let x = 46; x < 68; x += 6) line(g, `M${x} 25 q3 -6 6 0`, C.brown, 2);
  }
}
function held(g, what) {
  if (what === 'spear') {
    carve(g, P('M91 2 L96 2 L96 208 L91 208 Z'), C.stoneLo, 2);
    carve(g, P('M93.5 -18 L101 -2 L93.5 6 L86 -2 Z'), C.gold, 2);
    pomegranate(g, 93.5, 213, 6);
  } else if (what === 'vessel') {
    carve(g, P('M82 82 L114 82 Q112 98 98 100 Q84 98 82 82 Z'), C.gold, 3);
    for (let x = 88; x < 112; x += 6) line(g, `M${x} 84 Q${x + 1} 94 ${x + 4} 97`);
    carve(g, P('M80 77 L116 77 L116 82 L80 82 Z'), C.gold, 2);
  } else if (what === 'jar') {
    carve(g, P('M90 58 L104 58 L102 68 Q116 78 110 96 L104 104 L92 104 L84 96 Q78 78 92 68 Z'), C.ochre, 3);
    line(g, 'M92 68 Q76 66 86 84 M102 68 Q118 66 108 84', C.line, 2.5); line(g, 'M84 82 L111 82 M86 90 L109 90', C.cream, 1.6);
  } else if (what === 'cloth') {
    carve(g, P('M78 84 L110 78 L114 94 L82 102 Z'), C.red, 3); line(g, 'M80 90 L112 84 M81 96 L113 89', C.cream, 1.4);
  } else if (what === 'tusk') {
    carve(g, P('M34 78 Q80 52 128 18 Q112 52 52 90 Q40 92 34 78 Z'), C.cream, 3);
  } else if (what === 'barsom') {
    for (let i = 0; i < 6; i++) line(g, `M${86 + i * 3} 104 L${82 + i * 6} 40`, C.brown, 2.4);
    carve(g, P('M84 84 L104 84 L104 92 L84 92 Z'), C.gold, 2);
  } else if (what === 'staff') {
    carve(g, P('M92 40 L96 40 L96 216 L92 216 Z'), C.brown, 2); carve(g, circle(94, 36, 6), C.gold, 2);
  } else if (what === 'bowl') {
    carve(g, P('M84 88 Q96 108 112 88 Z'), C.teal, 3); carve(g, circle(92, 85, 6), C.red, 2); carve(g, circle(102, 84, 6), C.ochre, 2);
  }
}
function persian(g, o) {
  const { robe = C.fig, hat = 'fluted', hold, beard = true, bow, dots } = o;
  if (bow) {
    line(g, 'M30 58 Q-2 110 28 170', C.brown, 5); line(g, 'M30 58 L28 170', C.line, 1);
    carve(g, P('M20 78 L37 74 L36 134 L22 132 Z'), C.red, 3); line(g, 'M24 74 L20 56 M30 73 L30 54 M35 73 L40 58', C.brown, 2.5);
  }
  carve(g, P('M34 206 L52 206 L57 219 L32 219 Q28 210 34 206 Z'), C.stoneLo);
  carve(g, P('M58 206 L73 206 L88 214 L86 219 L58 219 Z'), C.stoneLo);
  carve(g, P('M36 68 Q52 60 66 68 L68 96 Q66 106 62 112 L68 150 Q72 180 77 208 Q52 214 25 208 Q30 170 36 140 L36 112 Q30 100 32 86 Z'), robe);
  line(g, 'M55 114 Q61 160 71 205 M50 116 Q53 160 57 209 M44 116 Q40 160 40 209 M38 126 Q31 172 31 204');
  line(g, 'M51 116 L57 130 L49 138 L59 152 L52 160 L61 176 L55 186 L64 204');
  line(g, 'M27 199 Q52 206 74 199', C.gold, 3.5);
  if (dots) for (let y = 124; y < 196; y += 16) for (let x = 36 + (y % 32) / 4; x < 66; x += 13) { g.fillStyle = C.gold; g.fill(circle(x, y, 2.4)); }
  carve(g, P('M35 108 L64 108 L64 115 L35 115 Z'), C.gold, 2);
  head(g, hat, beard, C.fig);
  carve(g, P('M42 72 Q58 68 66 84 L72 96 L90 89 L94 100 L74 110 Q66 113 60 106 Q52 128 36 134 Q32 100 42 72 Z'), robe);
  line(g, 'M43 84 Q52 104 40 127 M49 82 Q60 100 52 117');
  held(g, hold);
  carve(g, circle(93, 95, 5.5), C.fig, 2);
}
function median(g, o) {
  const { robe = C.ochre, coat, hat = 'cap', hold, beard = true } = o;
  if (coat) carve(g, P('M36 72 Q20 100 15 174 L34 176 L46 100 Z'), coat, 3);
  carve(g, P('M38 146 L53 146 L46 207 L35 207 Z'), C.stoneLo);
  carve(g, P('M52 146 L67 146 L78 204 L66 209 Z'), C.stoneLo);
  carve(g, P('M32 206 L48 206 L52 219 L30 219 Z'), C.brown);
  carve(g, P('M65 205 L78 202 L90 213 L88 219 L68 219 Z'), C.brown);
  carve(g, P('M38 68 Q52 60 66 68 L68 110 L73 156 Q52 164 31 156 L36 110 Z'), robe);
  line(g, 'M52 70 L53 158', C.cream, 2); line(g, 'M32 150 Q52 158 72 150', C.gold, 3.5);
  carve(g, P('M35 108 L67 108 L67 115 L35 115 Z'), C.gold, 2);
  head(g, hat, beard, C.fig);
  carve(g, P('M42 74 Q56 70 64 84 L72 96 L90 90 L93 100 L72 110 Q58 108 50 94 Q42 96 40 84 Z'), robe);
  held(g, hold);
  carve(g, circle(93, 95, 5.5), C.fig, 2);
}
const man = (g, x, y, s, kind, o, mirror) => at(g, x, y, s, () => { g.translate(-52, -219); (kind === 'm' ? median : persian)(g, o); }, mirror);

/* ---------- جانوران (رو به راست؛ مبدأ: زیر پا، حدود ۱۶۰×۱۲۰) ---------- */
const BEAST = {
  bull: g => {
    carve(g, P('M24 50 Q8 66 12 96 L7 108 L18 108 L18 94 Q16 72 28 60 Z'), C.stoneLo);
    carve(g, P('M22 52 Q30 34 66 40 Q92 26 110 40 L124 30 Q136 22 148 32 L162 56 Q160 68 148 64 L134 58 Q128 76 116 82 L121 112 L113 119 L106 117 L106 92 L98 80 Q78 86 62 82 L58 100 L63 117 L50 119 L48 96 L40 82 L34 98 L35 117 L23 117 L24 90 Q14 74 22 52 Z'), C.fig);
    carve(g, P('M136 30 Q146 6 166 12 Q151 15 147 34 Z'), C.gold, 3);
    carve(g, P('M130 32 L116 22 L134 24 Z'), C.fig, 2);
    for (let i = 0; i < 14; i++) line(g, `M${96 + (i % 5) * 7 - (i / 5 | 0) * 3} ${44 + (i / 5 | 0) * 10} q3 5 7 0`);
    line(g, 'M34 58 Q58 58 52 82 M40 52 Q70 50 66 80 M112 82 Q100 70 108 56');
    g.fillStyle = '#3a2410'; g.fill(circle(146, 44, 2.6));
  },
  horse: g => {
    carve(g, P('M28 54 Q4 62 8 96 L15 114 Q14 86 22 76 Q26 66 36 62 Z'), C.brown);
    carve(g, P('M26 56 Q36 40 70 46 Q92 46 100 34 L112 12 L121 8 L124 16 L130 10 L133 22 L154 44 Q157 55 148 56 L133 48 Q128 62 118 72 Q112 84 104 86 L111 104 L120 114 L107 119 L96 96 L88 84 Q72 88 58 82 L48 98 L53 117 L41 119 L38 96 L42 80 L32 78 L25 96 L21 118 L11 115 L14 90 L22 74 Q18 64 26 56 Z'), C.fig);
    for (let i = 0; i < 7; i++) line(g, `M${114 - i * 5} ${14 + i * 5} q-9 2 -10 11`, C.brown, 3);
    line(g, 'M34 60 Q56 62 50 80 M118 40 L146 52 M126 24 Q122 40 134 46', C.line, 1.8);
    carve(g, P('M54 45 L90 45 L86 70 L58 70 Z'), C.red, 3); line(g, 'M56 64 L88 64', C.gold, 3);
    g.fillStyle = '#3a2410'; g.fill(circle(134, 30, 2.4));
  },
  ram: g => {
    carve(g, P('M34 66 Q40 48 70 52 Q92 46 106 52 L116 40 Q126 34 136 44 L150 64 L140 70 L124 62 Q120 82 110 86 L113 118 L103 118 L99 90 L62 90 L58 118 L48 118 L48 88 Q30 82 34 66 Z'), C.cream);
    for (let y = 58; y < 86; y += 9) for (let x = 44 + (y % 18) / 2; x < 108; x += 11) line(g, `M${x} ${y} q3 5 7 0`);
    line(g, 'M122 46 Q102 34 108 56 Q114 70 126 58 Q132 48 120 50', C.brown, 6);
    g.fillStyle = '#3a2410'; g.fill(circle(134, 50, 2.4));
  },
  camel: g => {
    carve(g, P('M20 62 Q28 46 44 52 Q50 22 66 46 Q78 20 92 50 Q106 60 112 50 L122 20 L136 14 L156 26 L154 35 L138 33 L129 50 Q126 74 108 80 L113 118 L103 118 L96 84 L70 84 L63 118 L53 118 L56 82 L36 76 L30 118 L20 118 L22 84 Q13 74 20 62 Z'), C.ochre);
    line(g, 'M114 58 Q122 74 112 80 M46 54 L50 46 M74 40 L80 34 M20 64 L10 100', C.brown, 3);
    g.fillStyle = '#3a2410'; g.fill(circle(140, 22, 2.4));
  }
};
const beast = (g, kind, x, y, s, mirror) => at(g, x, y, s, () => { g.translate(-85, -119); BEAST[kind](g); }, mirror);

/* شیرِ درنده و گاو (۲۴۰×۱۸۰؛ مبدأ: پایین‌وسط) */
function lionBull(g, x, y, s, mirror) {
  at(g, x, y, s, () => {
    g.translate(-120, -176);
    carve(g, P('M58 128 Q62 102 94 98 Q126 90 152 70 Q170 52 192 58 Q210 66 208 88 L228 100 L236 130 L224 134 L214 108 L196 100 L206 122 L192 142 L182 136 L190 118 L176 102 Q150 130 118 136 L128 174 L112 174 L104 140 L86 142 L76 176 L60 172 L68 138 Q52 142 58 128 Z'), C.fig, 5);
    carve(g, P('M192 62 Q184 34 162 36 L140 44 L133 60 L148 63 L160 55 L170 72 Z'), C.fig, 4);
    carve(g, P('M170 38 Q174 10 202 16 Q182 20 184 42 Z'), C.gold, 3);
    carve(g, P('M166 36 L150 24 L170 26 Z'), C.fig, 2);
    for (let i = 0; i < 12; i++) line(g, `M${168 + (i % 4) * 9} ${68 + (i / 4 | 0) * 11} q4 6 9 0`);
    g.fillStyle = '#3a2410'; g.fill(circle(150, 48, 3));
    line(g, 'M20 132 Q-6 116 4 84 Q10 66 26 72 Q32 80 24 86', C.ochre, 8);
    carve(g, P('M8 174 L20 130 Q12 104 32 88 Q42 62 66 58 Q88 52 98 70 L112 86 Q114 100 102 106 L86 106 L80 96 Q74 110 60 114 L74 134 L102 140 L98 154 L62 148 L44 130 L36 148 L48 172 L33 175 L22 156 L20 175 Z'), C.ochre, 5);
    carve(g, circle(68, 76, 25), '#a86c22', 4);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; line(g, `M${68 + Math.cos(a) * 12} ${76 + Math.sin(a) * 12} L${68 + Math.cos(a + .25) * 27} ${76 + Math.sin(a + .25) * 27}`, C.brown, 2.4); }
    carve(g, P('M72 66 Q96 66 104 86 L116 92 L108 102 L96 96 L92 106 L76 98 Z'), C.ochre, 3);
    g.fillStyle = '#3a2410'; g.fill(circle(90, 79, 3.2)); line(g, 'M98 92 L102 100 M105 94 L108 100', C.cream, 3);
    line(g, 'M100 140 l12 -4 M101 147 l13 1 M99 154 l10 6 M46 172 l12 4 M84 106 l12 6', C.brown, 3);
  }, mirror);
}
/* ابوالهول نشسته (۱۵۰×۱۶۰؛ مبدأ: پایین‌وسط) */
function sphinx(g, x, y, s, mirror) {
  at(g, x, y, s, () => {
    g.translate(-75, -156);
    line(g, 'M22 146 Q-4 130 4 104 Q10 88 24 96', C.fig, 8);
    carve(g, P('M18 148 Q6 112 34 100 Q52 90 82 96 L88 70 L110 68 L112 108 L116 146 L134 148 L134 157 L102 157 L98 118 L86 126 L90 148 L106 150 L106 157 L74 157 L70 128 L50 124 Q46 140 58 148 L72 150 L72 157 L30 157 Q20 154 18 148 Z'), C.fig, 5);
    carve(g, P('M46 104 Q36 70 4 42 Q28 34 50 44 Q78 56 90 84 L84 102 Z'), C.teal, 4);
    for (let i = 0; i < 6; i++) line(g, `M${14 + i * 12} ${46 + i * 6} Q${40 + i * 9} ${54 + i * 8} ${50 + i * 6} ${96}`, C.cream, 2);
    carve(g, P('M92 42 Q110 34 119 49 L124 60 L117 63 L117 69 L108 73 L92 70 Z'), C.fig, 3);
    carve(g, P('M102 66 L120 66 L115 92 L101 86 Z'), C.brown, 3);
    carve(g, P('M90 46 L89 16 L119 16 L117 44 Z'), C.gold, 3);
    for (let xx = 94; xx < 117; xx += 6) line(g, `M${xx} 18 L${xx} 40`);
    carve(g, P('M86 48 Q76 70 90 76 L100 60 Z'), C.brown, 2);
    g.fillStyle = '#3a2410'; g.fill(circle(108, 52, 2.6));
  }, mirror);
}
/* فروهر (مرکز؛ حدود ۳۶۰×۱۷۰) */
function faravahar(g, x, y, s) {
  at(g, x, y, s, () => {
    for (const m of [1, -1]) {
      g.save(); g.scale(m, 1);
      carve(g, P('M-26 -18 L-180 -24 Q-184 -6 -172 6 Q-176 18 -162 28 L-26 18 Z'), C.teal, 4);
      carve(g, P('M-28 -18 L-178 -23 L-174 -8 L-28 -4 Z'), C.lapis, 2);
      carve(g, P('M-28 7 L-167 14 L-160 26 L-28 17 Z'), C.gold, 2);
      for (let xx = -164; xx < -30; xx += 14) line(g, `M${xx} -20 q-6 9 0 14 M${xx + 5} -4 q-6 7 0 12 M${xx + 2} 10 q-5 7 1 13`, C.cream, 2);
      line(g, 'M-20 24 Q-44 42 -70 40 Q-90 40 -86 60 Q-80 72 -68 62', C.gold, 6);
      g.restore();
    }
    carve(g, P('M-22 24 L-46 80 Q0 92 46 80 L22 24 Z'), C.lapis, 4);
    for (let i = -3; i <= 3; i++) line(g, `M${i * 5} 28 L${i * 12} 82`, C.cream, 2);
    line(g, 'M-34 56 Q0 66 34 56 M-40 70 Q0 80 40 70', C.gold, 3);
    g.lineWidth = 13; g.strokeStyle = C.brown; g.beginPath(); g.arc(0, 4, 30, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 8; g.strokeStyle = C.gold; g.beginPath(); g.arc(0, 4, 30, 0, Math.PI * 2); g.stroke();
    carve(g, P('M-14 4 Q-18 -36 0 -40 Q16 -36 14 4 Z'), C.red, 3);
    line(g, 'M-8 -30 L-8 0 M0 -34 L0 2 M8 -30 L8 0', C.cream, 1.6);
    carve(g, P('M-10 -58 Q0 -68 11 -58 L17 -48 L11 -46 L11 -40 L-9 -40 Z'), C.fig, 3);
    carve(g, P('M-3 -46 L12 -45 L10 -28 L0 -30 Z'), C.brown, 2);
    carve(g, P('M-12 -58 L-13 -76 L13 -76 L12 -58 Z'), C.gold, 3);
    carve(g, P('M8 -26 L30 -40 L34 -34 L14 -16 Z'), C.fig, 2);
    g.lineWidth = 5; g.strokeStyle = C.gold; g.beginPath(); g.arc(36, -42, 9, 0, Math.PI * 2); g.stroke();
  });
}
/* مرد بالدار دروازه‌ی R (رو به راست؛ مبدأ: زیر پا، حدود ۱۹۰×۳۵۰) */
function genie(g, x, y, s) {
  at(g, x, y, s, () => {
    g.translate(-96, -360);
    const wing = (d, fill, ribs) => { g.save(); g.translate(96, 0); g.scale(1.5, 1); g.translate(-96, 0); carve(g, P(d), fill, 5); ribs.forEach(r => line(g, r, C.cream, 2.6)); g.restore(); };
    wing('M88 132 Q42 116 6 34 Q34 40 64 66 Q92 92 104 118 Z', C.teal, ['M14 42 Q60 100 92 124', 'M32 48 Q66 90 96 120', 'M22 62 Q56 108 88 130', 'M50 58 Q80 88 100 118']);
    wing('M104 130 Q142 102 186 40 Q180 92 154 120 Q134 140 108 144 Z', C.lapis, ['M180 52 Q150 112 112 138', 'M166 64 Q140 108 110 130', 'M174 80 Q146 126 112 142']);
    wing('M86 146 Q42 168 16 300 Q46 286 70 236 Q92 196 98 164 Z', C.lapis, ['M24 286 Q56 190 90 154', 'M38 278 Q70 204 94 166', 'M52 256 Q76 212 92 184']);
    wing('M108 152 Q148 176 176 300 Q146 286 126 236 Q108 200 102 172 Z', C.teal, ['M168 286 Q138 192 108 160', 'M154 278 Q128 204 104 172', 'M140 256 Q120 212 104 190']);
    carve(g, P('M70 345 L92 345 L100 360 L68 360 Z'), C.brown, 4); carve(g, P('M96 344 L114 344 L134 355 L132 360 L98 360 Z'), C.brown, 4);
    carve(g, P('M72 126 Q96 114 118 126 L124 190 L118 346 L74 350 L66 220 Z'), C.fig, 5);
    line(g, 'M84 132 L86 344 M100 130 L104 344', C.line, 1.8);
    for (let yy = 170; yy < 344; yy += 8) line(g, `M118 ${yy} l9 5`, C.ochre, 3.5);
    for (let xx = 76; xx < 118; xx += 7) line(g, `M${xx} 346 l0 9`, C.ochre, 3.5);
    for (let yy = 160; yy < 330; yy += 26) { g.fillStyle = C.gold; g.fill(circle(94, yy, 3.4)); }
    line(g, 'M74 190 Q96 198 120 190', C.gold, 6);
    carve(g, P('M86 110 L104 110 L106 130 L84 130 Z'), C.fig, 3);
    carve(g, P('M76 76 Q64 90 68 108 Q76 122 92 114 L92 86 Z'), C.brown, 4);
    carve(g, P('M76 72 Q80 60 98 60 Q112 62 114 76 L122 90 L114 93 L114 101 L106 108 L84 104 Z'), C.fig, 4);
    carve(g, P('M92 94 Q106 100 116 96 L116 124 Q106 134 94 124 L86 104 Z'), C.brown, 4);
    g.fillStyle = '#3a2410'; g.fill(circle(106, 79, 2.8)); line(g, 'M98 72 Q106 68 115 74');
    carve(g, P('M46 56 Q70 42 96 52 Q122 42 148 54 Q134 62 118 58 L96 62 L74 58 Q60 66 46 56 Z'), C.brown, 4);
    for (const [cx, h] of [[74, 34], [96, 46], [118, 34]]) {
      carve(g, P(`M${cx - 9} 56 Q${cx - 12} ${56 - h} ${cx} ${52 - h} Q${cx + 12} ${56 - h} ${cx + 9} 56 Z`), C.gold, 3);
      line(g, `M${cx} 54 L${cx} ${58 - h}`, C.red, 3);
      carve(g, circle(cx, 46 - h, 6), C.red, 2);
    }
    for (const cx of [56, 136]) { line(g, `M${cx} 56 Q${cx - 6} 34 ${cx + 2} 30 Q${cx + 10} 34 ${cx + 2} 42`, C.ochre, 5); }
    carve(g, P('M110 140 L138 128 L146 104 L156 108 L150 138 L118 160 Z'), C.fig, 4);
    carve(g, P('M144 108 L143 86 L148 86 L150 98 L153 82 L158 83 L156 100 L162 90 L166 93 L156 112 Z'), C.fig, 3);
  });
}
function fireAltar(g, x, y, s) {                               // مبدأ: پایه
  at(g, x, y, s, () => {
    carve(g, P('M-34 0 L34 0 L34 -10 L26 -10 L26 -20 L14 -20 L12 -86 L24 -86 L24 -96 L36 -96 L36 -110 L-36 -110 L-36 -96 L-24 -96 L-24 -86 L-12 -86 L-14 -20 L-26 -20 L-26 -10 L-34 -10 Z'), C.fig, 5);
    carve(g, P('M-30 -110 Q-38 -140 -14 -150 Q-18 -132 -6 -130 Q-14 -160 4 -188 Q4 -160 18 -150 Q20 -164 30 -170 Q22 -146 34 -134 Q38 -118 28 -110 Z'), '#d9571f', 3);
    g.fillStyle = '#f8b53a'; g.fill(P('M-16 -110 Q-20 -132 -4 -138 Q-6 -124 2 -122 Q0 -148 10 -158 Q10 -140 18 -132 Q24 -120 16 -110 Z'));
    line(g, 'M-12 -50 L12 -50 M-13 -60 L13 -60', C.line, 2);
  });
}
/* نوشته‌ی میخیِ تزیینی */
function script(g, x, y, w, h, size = 16) {
  g.fillStyle = 'rgba(96,66,30,.85)';
  for (let row = y + 4; row + size < y + h; row += size + 7) {
    groove(g, x, row + size + 1, w);
    for (let cx = x + 4; cx < x + w - size; cx += size * .95) {
      if (rnd() < .1) continue;
      g.fillStyle = 'rgba(92,60,24,.9)';
      const n = 2 + (rnd() * 3 | 0);
      for (let i = 0; i < n; i++) {
        const k = rnd(), px = cx + rnd() * size * .4, py = row + (i / n) * size;
        const u = size * .18;
        g.beginPath();
        if (k < .45) { g.moveTo(px, py); g.lineTo(px + u * 1.7, py + u); g.lineTo(px, py + u * 2); g.fill(); g.fillRect(px + u, py + u * .75, u * 2.2, u * .5); }
        else if (k < .8) { g.moveTo(px, py); g.lineTo(px + u * 2, py); g.lineTo(px + u, py + u * 1.7); g.fill(); g.fillRect(px + u * .75, py + u, u * .5, u * 2); }
        else { g.moveTo(px + u * 2, py); g.lineTo(px, py + u * 1.5); g.lineTo(px + u * 2, py + u * 3); g.lineTo(px + u, py + u * 1.5); g.fill(); }
      }
    }
  }
}
function frieze(g, x, y, w, h, kind) {
  g.fillStyle = kind === 'boteh' ? C.lapis : C.stone; g.fillRect(x, y, w, h);
  if (kind !== 'boteh') stone(g, x, y, w, h, C.stone, 0);
  const n = Math.round(w / (h * 1.05)), step = w / n;
  for (let i = 0; i < n; i++) {
    const cx = x + step * (i + .5), cy = y + h / 2;
    if (kind === 'rosettes') rosette(g, cx, cy, h * .36);
    else if (kind === 'lotus') { if (i % 2) lotus(g, cx, cy + h * .02, h / 62, C.fig); else lotus(g, cx, cy + h * .1, h / 80, C.teal); }
    else if (i % 2) pomegranate(g, cx, cy + h * .08, h * .24);
    else boteh(g, cx, cy, h / 118, C.cream, C.teal, i % 4 === 2);
  }
  groove(g, x, y + 1, w); groove(g, x, y + h - 5, w);
}

/* ---------- تابلوهای دیوار ---------- */
const UP = 130, LOW = 252;                                     // خط زمین دو ردیف
function frame(g, x, y, w, seats) {                           // خط‌های افقی در همه‌ی قاب‌ها هم‌ترازند
  for (const yy of [22, UP, 156, LOW + 2]) groove(g, x, y + yy, w);
  for (const cx of [x + 4, x + w - 9]) {
    g.fillStyle = 'rgba(95,66,30,.6)'; g.fillRect(cx, y + 24, 3, LOW - 22);
    g.fillStyle = 'rgba(255,247,215,.85)'; g.fillRect(cx + 3, y + 24, 2, LOW - 22);
  }
  for (const dx of seats) rosette(g, x + w / 2 + dx, y + 144, 9.5);
}
const ROBES = [C.red, C.lapis, C.teal, C.ochre, C.fig], GIFTS = ['vessel', 'jar', 'cloth', 'bowl', 'tusk'];
const SEATS = [-120, -90, -60, -30, 0, 30, 60, 90, 120], SPOTS = [36, 86, 136, 186, 236];
function delegation(g, x, y, v, animal) {                      // هیئتِ هدیه‌آور: راهنما، پیشکش‌ها و یک جانور
  const U = y + UP - 2, L = y + LOW, s = .44, robe = ROBES[v % 5], hat = ['band', 'cap', 'point', 'band', 'point'][v % 5];
  cypress(g, x + 26, U, .55);
  man(g, x + 66, U, s, v % 2 ? 'm' : 'p', { hold:'staff', robe:v % 2 ? C.ochre : C.fig });
  [112, 162, 214].forEach((dx, i) => man(g, x + dx, U, s, (v + i) % 2 ? 'm' : 'p', { robe, hat, hold:GIFTS[(v + i) % 5], beard:(v + i) % 4 !== 3 }));
  man(g, x + 40, L, s, v % 2 ? 'p' : 'm', { hold:'staff', robe:v % 2 ? C.fig : C.ochre });
  beast(g, animal, x + 122, L, .66);
  man(g, x + 202, L, s, 'm', { robe, hat, coat:ROBES[(v + 2) % 5] });
  cypress(g, x + 248, L, .5);
}
const spearman = (g, x, y, kind, k) => kind === 'm' ? man(g, x, y, .44, 'm', { hold:'spear', robe:[C.ochre, C.red, C.teal][k % 3], coat:C.lapis })
  : man(g, x, y, .44, 'p', { hold:'spear', bow:true, dots:true, hat:k % 2 ? 'fluted' : 'band', robe:k % 2 ? C.fig : C.cream });
const MODULE = [
  (g, x, y) => delegation(g, x, y, 0, 'bull'),
  (g, x, y) => {                                               // سربازان جاویدان و خدمتکاران
    SPOTS.forEach((dx, k) => spearman(g, x + dx, y + UP - 2, k % 2 ? 'm' : 'p', k));
    SPOTS.forEach((dx, k) => man(g, x + dx, y + LOW, .43, k % 2 ? 'm' : 'p', { hold:GIFTS[k % 4], robe:ROBES[(k + 2) % 5], hat:k % 2 ? 'cap' : 'band', beard:k % 3 !== 0 }));
  },
  (g, x, y) => {                                               // ابوالهول‌ها، و شیر و گاو
    sphinx(g, x + 68, y + UP - 2, .6); sphinx(g, x + 204, y + UP - 2, .6, true); cypress(g, x + 136, y + UP - 2, .52);
    lionBull(g, x + 136, y + LOW, .5); for (const dx of [28, 56, 216, 244]) cypress(g, x + dx, y + LOW, .5);
  },
  (g, x, y) => delegation(g, x, y, 1, 'ram'),
  (g, x, y) => {                                               // فروهر، مغ‌ها و آتشدان
    faravahar(g, x + 136, y + 80, .6);
    for (const dx of [26, 246]) cypress(g, x + dx, y + LOW, .5);
    for (const [dx, flip] of [[76, false], [196, true]]) man(g, x + dx, y + LOW, .43, 'p', { hold:'barsom', hat:'cap', robe:C.cream }, flip);
    fireAltar(g, x + 136, y + LOW, .46);
  },
  (g, x, y) => delegation(g, x, y, 2, 'horse'),
  (g, x, y) => {                                               // دو ردیف نیزه‌دار
    SPOTS.forEach((dx, k) => { spearman(g, x + dx, y + UP - 2, 'p', k); spearman(g, x + dx, y + LOW, 'm', k + 1); });
  },
  (g, x, y) => delegation(g, x, y, 3, 'camel'),
  (g, x, y) => {                                               // شیر و گاو میان سروها
    lionBull(g, x + 136, y + UP - 2, .5, true); for (const dx of [28, 56, 216, 244]) cypress(g, x + dx, y + UP - 2, .5);
    sphinx(g, x + 68, y + LOW, .56); sphinx(g, x + 204, y + LOW, .56, true); cypress(g, x + 136, y + LOW, .5);
  },
  (g, x, y) => {                                               // بزرگان پارسی و مادی
    SPOTS.forEach((dx, k) => man(g, x + dx, y + UP - 2, .44, k % 2 ? 'm' : 'p', { hold:'staff', robe:k % 2 ? C.red : C.fig }));
    cypress(g, x + 26, y + LOW, .5); cypress(g, x + 246, y + LOW, .5);
    [78, 136, 194].forEach((dx, k) => man(g, x + dx, y + LOW, .43, k % 2 ? 'p' : 'm', { hold:GIFTS[(k + 3) % 5], robe:ROBES[k + 1], hat:'cap' }));
  }
];
function friezes(g) {
  const [fx, fy, fw] = RECT.friezes;
  stone(g, fx, fy, fw, 576, C.stone, 0);
  const clipped = (r, fn) => { g.save(); g.beginPath(); g.rect(...r); g.clip(); fn(); g.restore(); };
  MODULE.forEach((draw, i) => {
    const r = MOD(i), [x, y, w] = r;
    clipped(r, () => { stone(g, x, y, w, 288, C.stone, 0); frame(g, x, y, w, SEATS); draw(g, x, y); });
  });
  let [x, y, w] = MOD(MODS.plain);                             // سنگ ساده با همان خط‌های افقی
  clipped(MOD(MODS.plain), () => { stone(g, x, y, w, 288, C.stone, 120); for (const yy of [22, UP, 156, LOW + 2]) groove(g, x, y + yy, w); });
  [x, y, w] = MOD(MODS.cypress);                               // قاب باریک: دو سرو
  clipped(MOD(MODS.cypress), () => {
    stone(g, x, y, w, 288, C.stone, 0); frame(g, x, y, w, [-30, 0, 30]);
    cypress(g, x + w / 2, y + UP - 2, .55); cypress(g, x + w / 2, y + LOW, .5);
  });
}
function centre(g) {
  const [x, y, w, h] = RECT.centre;
  stone(g, x, y, w, h, C.stone, 0);
  g.fillStyle = C.night; g.fillRect(x + 92, y + 28, w - 184, 108);
  faravahar(g, x + w / 2, y + 82, .76);
  sphinx(g, x + 120, y + 256, .86); sphinx(g, x + w - 120, y + 256, .86, true);
  g.fillStyle = C.stoneHi; g.fillRect(x + 212, y + 146, w - 424, 108);
  script(g, x + 214, y + 146, w - 428, 108, 13);
  for (const cx of [x + 24, x + w - 24]) cypress(g, cx, y + 256, 1.05);
  for (const cx of [x + 62, x + w - 62]) for (let yy = y + 44; yy < y + 140; yy += 28) rosette(g, cx, yy, 11);
  groove(g, x, y + 22, w); groove(g, x, y + 138, w); groove(g, x, y + 258, w);
}
function scriptPanel(g) {
  const [x, y, w, h] = RECT.script;
  stone(g, x, y, w, h, C.stoneHi, 0);
  g.lineWidth = 6; g.strokeStyle = C.stoneLo; g.strokeRect(x + 6, y + 26, w - 12, h - 56);
  script(g, x + 14, y + 34, w - 28, h - 70, 17);
}
function stairPanel(g) {                                       // پهلوی پلکان: شیب از چپ (پایین) به راست (بالا)
  const [x, y, w, h] = RECT.stair, top = w * 250 / 324, base = y + h - 14;
  stone(g, x, y, w, h, C.stone, 150);
  const edge = px => y + h - Math.min(1, px / top) * h;
  for (let px = 70; px < w - 10; px += 29) rosette(g, x + px, edge(px) + 18, 9);
  line(g, `M${x} ${y + h + 32} L${x + top} ${y + 32} L${x + w} ${y + 32}`, C.stoneLo, 5);
  for (let px = 120; px < 270; px += 40) { const hh = base - edge(px) - 38; if (hh > 30) cypress(g, x + px, base, Math.min(.95, hh / 184)); }
  lionBull(g, x + 368, base, .66);
  cypress(g, x + 474, base, .95);
  for (const px of [530, 578]) man(g, x + px, base, .9, 'p', { hold:'spear', dots:true });
  groove(g, x, base, w);
}
function stairEnd(g) {                                         // پیشانی پاگرد
  const [x, y, w, h] = RECT.stairEnd;
  stone(g, x, y, w, h, C.stone, 0);
  frieze(g, x, y + 8, w, 30, 'rosettes');
  frieze(g, x, y + h - 40, w, 30, 'lotus');
  g.lineWidth = 6; g.strokeStyle = C.stoneHi; g.strokeRect(x + 12, y + 46, w - 24, h - 94);
  g.lineWidth = 3; g.strokeStyle = C.brown; g.strokeRect(x + 17, y + 51, w - 34, h - 104);
  cypress(g, x + w / 2, y + h - 56, .98);
}
/* ---------- نمای برجک‌ها ---------- */
function faceBase(g, r) {
  const [x, y, w, h] = r;
  stone(g, x, y, w, h, C.stone, 0);
  for (let yy = y + 70; yy < y + h; yy += 78) groove(g, x, yy, w);
  frieze(g, x, y + 26, w, 34, 'rosettes');
  frieze(g, x, y + h - 56, w, 34, 'lotus');
  g.lineWidth = 8; g.strokeStyle = C.stoneHi; g.strokeRect(x + 12, y + 66, w - 24, h - 128);
  g.lineWidth = 3; g.strokeStyle = C.brown; g.strokeRect(x + 18, y + 72, w - 36, h - 140);
}
function faces(g) {
  let [x, y, w, h] = RECT.faceS; faceBase(g, RECT.faceS);
  man(g, x + 112, y + h - 60, 1.16, 'p', { hold:'spear', bow:true, dots:true, robe:C.fig });
  man(g, x + w - 112, y + h - 60, 1.16, 'p', { hold:'spear', bow:true, dots:true, robe:C.cream }, true);
  [x, y, w, h] = RECT.faceE; faceBase(g, RECT.faceE);
  g.fillStyle = C.stoneHi; g.fillRect(x + 30, y + 76, w - 60, 46); script(g, x + 32, y + 76, w - 64, 48, 13);
  genie(g, x + w / 2, y + h - 58, .76);
  [x, y, w, h] = RECT.faceW; faceBase(g, RECT.faceW);
  lionBull(g, x + w / 2, y + h - 84, 1.34);
  for (const cx of [x + 48, x + w - 48]) cypress(g, cx, y + h - 66, .9);
  [x, y, w, h] = RECT.faceN; faceBase(g, RECT.faceN);
  fireAltar(g, x + w / 2, y + h - 64, 1.15);
  man(g, x + 82, y + h - 62, 1.08, 'p', { hold:'barsom', hat:'cap', robe:C.cream });
  man(g, x + w - 82, y + h - 62, 1.08, 'p', { hold:'barsom', hat:'cap', robe:C.cream }, true);
  g.fillStyle = C.stoneHi; g.fillRect(x + 30, y + 76, w - 60, 34); script(g, x + 32, y + 76, w - 64, 34, 13);
}
function door(g) {                                             // لنگه‌ی آهنی با نشان دروازه‌ی ملل
  const [x, y, w, h] = RECT.door;
  const grad = g.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#55535a'); grad.addColorStop(.5, '#34333a'); grad.addColorStop(1, '#222127');
  g.fillStyle = grad; g.fillRect(x, y, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(130,70,30,.16)'; g.fillRect(x + rnd() * w, y + rnd() * h, 2 + rnd() * 4, 2 + rnd() * 3); }
  for (let cx = x + 32; cx < x + w; cx += 32) { g.fillStyle = '#17161a'; g.fillRect(cx, y, 2, h); g.fillStyle = '#6a676e'; g.fillRect(cx + 2, y, 1, h); }
  const stud = (cx, cy, r) => { g.fillStyle = '#1a1512'; g.fill(circle(cx + 1.5, cy + 2, r)); g.fillStyle = '#b08a48'; g.fill(circle(cx, cy, r)); g.fillStyle = '#f0d491'; g.fill(circle(cx - r * .3, cy - r * .3, r * .35)); };
  for (const by of [10, 92, 268, 352]) {
    g.fillStyle = '#8a6a36'; g.fillRect(x, y + by, w, 30); g.fillStyle = '#d9b566'; g.fillRect(x, y + by, w, 3); g.fillStyle = '#4c3818'; g.fillRect(x, y + by + 27, w, 3);
    for (let cx = x + 14; cx < x + w; cx += 27) stud(cx, y + by + 15, 6.5);
  }
  g.lineWidth = 7; g.strokeStyle = '#a9823f'; g.stroke(circle(x + w / 2, y + 195, 66)); g.fillStyle = '#2a2a33'; g.fill(circle(x + w / 2, y + 195, 62));
  sphinx(g, x + w / 2 + 4, y + 240, .72);
  for (let a = 0; a < 16; a++) stud(x + w / 2 + Math.cos(a * Math.PI / 8) * 76, y + 195 + Math.sin(a * Math.PI / 8) * 68, 4.5);
  for (const cx of [48, 96, 144]) { rosette(g, x + cx, y + 66, 15, '#c7a056', '#7a2f22'); rosette(g, x + cx, y + 326, 15, '#c7a056', '#7a2f22'); }
  g.lineWidth = 10; g.strokeStyle = '#6f5329'; g.strokeRect(x + 5, y + 5, w - 10, h - 10);
}
function banner(g) {
  const [x, y, w, h] = RECT.banner;
  g.fillStyle = '#8e2a26'; g.fillRect(x, y, w, h);
  g.lineWidth = 10; g.strokeStyle = C.gold; g.strokeRect(x + 7, y + 7, w - 14, h - 54);
  g.lineWidth = 4; g.strokeStyle = C.cream; g.strokeRect(x + 18, y + 18, w - 36, h - 76);
  rosette(g, x + w / 2, y + 68, 34, C.cream, C.red);
  boteh(g, x + w / 2, y + 190, 1.55, C.lapis, C.gold);
  pomegranate(g, x + w / 2, y + 306, 22);
  for (let cx = x + 6; cx < x + w - 6; cx += 14) { g.fillStyle = [C.gold, C.teal, C.cream][(cx / 14 | 0) % 3]; g.fillRect(cx, y + h - 38, 9, 36); }
}
function crests(g) {
  const base = (r, color) => {
    const [x, y, w, h] = r;
    g.fillStyle = color; g.fillRect(x, y, w, h);
    g.lineWidth = 9; g.strokeStyle = C.stoneHi; g.strokeRect(x + 5, y + 5, w - 10, h - 10);
    g.lineWidth = 3; g.strokeStyle = C.gold; g.strokeRect(x + 13, y + 13, w - 26, h - 26);
    return r;
  };
  let [x, y, w, h] = base(RECT.crestS, C.lapis);
  faravahar(g, x + w / 2, y + 84, .7);
  sphinx(g, x + 70, y + h - 18, .84); sphinx(g, x + w - 70, y + h - 18, .84, true);
  [x, y, w, h] = base(RECT.crestE, '#2f7a78');
  genie(g, x + w / 2, y + h - 12, .44);
  for (const m of [-1, 1]) { for (let i = 0; i < 3; i++) rosette(g, x + w / 2 + m * (74 + i * 48), y + 60, 19); for (let i = 0; i < 4; i++) lotus(g, x + w / 2 + m * (64 + i * 44), y + 128, 1.2, C.fig); }
  [x, y, w, h] = base(RECT.crestW, '#8a3329');
  lionBull(g, x + w / 2, y + h - 14, .9);
  for (const m of [-1, 1]) { cypress(g, x + w / 2 + m * 150, y + h - 18, .82); cypress(g, x + w / 2 + m * 196, y + h - 18, .7); rosette(g, x + w / 2 + m * 224, y + 46, 17); }
  [x, y, w, h] = base(RECT.crestN, C.night);
  faravahar(g, x + w / 2, y + 88, .86);
  fireAltar(g, x + 52, y + h - 18, .72); fireAltar(g, x + w - 52, y + h - 18, .72);
}
function ashlar(g, r) {
  const [x, y, w, h] = r, rows = 4, rh = h / rows;
  for (let j = 0; j < rows; j++) {
    for (let cx = x - (j % 2) * 70; cx < x + w;) {
      const bw = 110 + rnd() * 80, l = Math.max(x, cx), rr = Math.min(x + w, cx + bw), tone = rnd();
      stone(g, l, y + j * rh, rr - l, rh, tone < .33 ? '#e6d5a8' : tone < .66 ? '#dccb9b' : '#e9dab0', 0);
      g.fillStyle = 'rgba(255,250,228,.8)'; g.fillRect(l, y + j * rh, rr - l, 3); g.fillRect(l, y + j * rh, 3, rh);
      g.fillStyle = 'rgba(105,76,38,.55)'; g.fillRect(l, y + (j + 1) * rh - 3, rr - l, 3); g.fillRect(rr - 3, y + j * rh, 3, rh);
      cx += bw;
    }
  }
}
function paving(g) {
  const [x, y, w, h] = RECT.paving;
  stone(g, x, y, w, h, '#cdb47f', 0);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const px = x + i * 64, py = y + j * 64;
    g.fillStyle = (i + j) % 2 ? 'rgba(255,240,200,.14)' : 'rgba(120,88,44,.07)'; g.fillRect(px, py, 64, 64);
    g.strokeStyle = 'rgba(105,76,38,.4)'; g.lineWidth = 2; g.strokeRect(px + 1, py + 1, 62, 62);
  }
}
function roof(g) {
  const [x, y, w, h] = RECT.roof;
  stone(g, x, y, w, h, '#d9c28d', 0);
  g.fillStyle = C.lapis; g.fillRect(x + 14, y + 14, w - 28, h - 28);
  g.fillStyle = C.cream; g.fillRect(x + 30, y + 30, w - 60, h - 60);
  g.fillStyle = '#9b4a34'; g.fillRect(x + 40, y + 40, w - 80, h - 80);
  for (let i = 50; i < w - 50; i += 22) { g.fillStyle = '#7b3726'; g.fillRect(x + i, y + 40, 8, h - 80); g.fillStyle = 'rgba(255,220,160,.35)'; g.fillRect(x + i + 8, y + 40, 2, h - 80); }
  for (let i = 26; i < w - 10; i += 34) for (const [px, py] of [[i, 22], [i, h - 22], [22, i], [w - 22, i]]) { g.fillStyle = C.gold; g.fill(circle(x + px, y + py, 5)); }
  const star = new Path2D();
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 30 : 58; star.lineTo(x + w / 2 + Math.cos(a) * r, y + h / 2 + Math.sin(a) * r); }
  star.closePath(); carve(g, star, C.gold, 3);
  rosette(g, x + w / 2, y + h / 2, 27, C.cream, C.red);
}

export function atlasTexture() {
  seed = 5;
  const c = canvas(2048, 2048), g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = '#d6bf8c'; g.fillRect(0, 0, 2048, 2048);
  const clip = (r, fn) => { g.save(); g.beginPath(); g.rect(...r); g.clip(); fn(); g.restore(); };
  friezes(g);
  clip(RECT.centre, () => centre(g)); clip(RECT.script, () => scriptPanel(g)); clip(RECT.stair, () => stairPanel(g));
  clip(RECT.stairEnd, () => stairEnd(g));
  faces(g); clip(RECT.door, () => door(g)); clip(RECT.banner, () => banner(g));
  crests(g);
  clip(RECT.ashlar, () => ashlar(g, RECT.ashlar)); clip(RECT.paving, () => paving(g)); clip(RECT.roof, () => roof(g));
  for (const k of ['rosettes', 'lotus', 'boteh']) clip(RECT[k], () => frieze(g, ...RECT[k], k));
  g.fillStyle = '#fff'; g.fillRect(1700, 1960, 120, 80);
  return texture(c);
}
function texture(c, repeat) {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}

/* ---------- کف شهر: خیابان‌ها، چهارباغ، ترنج‌ها و حاشیه‌ی بته‌جقه ---------- */
export function floorTexture(half, plan) {
  seed = 23;
  const N = 2048, c = canvas(N, N), g = c.getContext('2d'), s = N / (half * 2);
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.setTransform(s, 0, 0, s, N / 2, N / 2);
  g.fillStyle = '#cbae74'; g.fillRect(-half, -half, half * 2, half * 2);
  for (let y = -half; y < half; y += 44) for (let x = -half + ((y / 44 | 0) % 2) * 22; x < half; x += 44) {
    const k = rnd();
    g.fillStyle = k < .33 ? '#d2b67d' : k < .66 ? '#c6a86d' : '#cdb178'; g.fillRect(x + 1, y + 1, 42, 42);
    g.fillStyle = 'rgba(255,240,200,.25)'; g.fillRect(x + 1, y + 1, 42, 2);
  }
  const ringBand = (r0, r1, color) => { g.fillStyle = color; g.beginPath(); g.arc(0, 0, r1, 0, Math.PI * 2); g.arc(0, 0, r0, 0, Math.PI * 2, true); g.fill(); };
  const stroke = (r, color, w) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); };
  const around = (r, n, fn) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + Math.PI / 2); fn(i); g.restore(); } };

  const { r0, r1 } = plan.ring, wall = window.CITY.inner;
  ringBand(r0, r1, '#e6d3a2'); stroke(r0, C.lapis, 9); stroke(r1, C.lapis, 9); stroke(r0 + 12, C.gold, 3); stroke(r1 - 12, C.gold, 3);
  around((r0 + r1) / 2, 88, i => { if (i % 2) rosette(g, 0, 0, 17, C.cream, C.red); else boteh(g, 0, 0, .38, C.teal, C.gold, i % 4 === 0); });

  for (let k = 0; k < 4; k++) {                                // خیابان‌های چهارگانه
    g.save(); g.rotate(k * Math.PI / 2);
    g.fillStyle = '#ecdcb0'; g.fillRect(200, -74, wall - 200, 148);
    for (let x = 210; x < wall - 45; x += 37) for (let y = -52; y < 52; y += 35) { g.fillStyle = rnd() < .5 ? 'rgba(255,250,225,.45)' : 'rgba(160,126,72,.13)'; g.fillRect(x, y, 35, 33); }
    for (const y of [-74, 56]) { g.fillStyle = C.lapis; g.fillRect(200, y, wall - 200, 18); g.fillStyle = C.gold; g.fillRect(200, y, wall - 200, 3); g.fillRect(200, y + 15, wall - 200, 3); for (let x = 224; x < wall - 20; x += 34) boteh(g, x, y + 9, .14, C.cream, C.teal, y < 0); }
    for (let x = 240; x < wall - 80; x += 92) {
      const d = P(`M${x - 26} 0 L${x} -26 L${x + 26} 0 L${x} 26 Z`); g.fillStyle = '#b5563c'; g.fill(d); g.strokeStyle = C.gold; g.lineWidth = 3; g.stroke(d);
      rosette(g, x, 0, 12, C.cream, C.lapis);
    }
    g.restore();
  }
  /* باغ‌های انار در چهار گوشه و دو سوی آتشکده */
  const bed = (x, y, r) => {
    g.save(); g.translate(x, y);
    const star = k => { const p = new Path2D(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = r * k * (i % 2 ? .82 : 1); p.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } p.closePath(); return p; };
    g.fillStyle = C.stoneHi; g.fill(star(1.1)); g.fillStyle = C.lapis; g.fill(star(1.03)); g.fillStyle = '#6f8b45'; g.fill(star(.95));
    for (let i = 0; i < r * r / 70; i++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * r * .84;
      g.fillStyle = ['#7c9a4e', '#5f7a3b', '#8aa75a', '#7c9a4e', '#c4362f', '#f1e5bb', '#e3a52f'][(rnd() * 7) | 0];
      g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 2 + rnd() * 3.5, 0, 7); g.fill();
    }
    g.strokeStyle = '#e6d3a2'; g.lineWidth = r * .1; g.beginPath(); g.moveTo(-r * .9, 0); g.lineTo(r * .9, 0); g.moveTo(0, -r * .9); g.lineTo(0, r * .9); g.stroke();
    rosette(g, 0, 0, r * .17, C.cream, C.teal);
    g.restore();
  };
  const { at, r, small } = plan.bed;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    bed(sx * at, sy * at, r);
    bed(sx * small.x, sy * small.y, small.r); bed(sx * small.y, sy * small.x, small.r);
  }
  /* باغ پشت آرامگاه */
  for (const m of [-1, 1]) {
    g.fillStyle = '#e6d3a2'; g.fillRect(m * 34 - (m < 0 ? 150 : 0), -418, 150, 246);
    g.fillStyle = '#688440'; g.fillRect(m * 42 - (m < 0 ? 134 : 0), -410, 134, 230);
    for (let i = 0; i < 260; i++) { g.fillStyle = ['#7c9a4e', '#587234', '#c4362f', '#f1e5bb', '#8aa75a', '#d9739a'][(rnd() * 6) | 0]; g.beginPath(); g.arc(m * (48 + rnd() * 120), -405 + rnd() * 220, 2 + rnd() * 3, 0, 7); g.fill(); }
  }
  /* حیاط آتشکده */
  g.fillStyle = '#efe4c4'; g.beginPath(); g.roundRect(-214, -752, 428, 324, 24); g.fill();
  for (let y = -740; y < -440; y += 38) for (let x = -202; x < 200; x += 38) { g.strokeStyle = 'rgba(150,120,70,.35)'; g.lineWidth = 2; g.strokeRect(x, y, 38, 38); }
  g.strokeStyle = C.red; g.lineWidth = 8; g.strokeRect(-204, -742, 408, 304);
  g.strokeStyle = C.lapis; g.lineWidth = 26; g.strokeRect(-182, -720, 364, 260);
  g.strokeStyle = C.gold; g.lineWidth = 3; g.strokeRect(-196, -734, 392, 288); g.strokeRect(-168, -706, 336, 232);
  for (let x = -164; x <= 164; x += 41) for (const y of [-720, -460]) boteh(g, x, y, .2, C.cream, C.teal, x > 0);
  for (let y = -679; y <= -500; y += 41) for (const x of [-182, 182]) pomegranate(g, x, y + 2, 9);
  for (const x of [-150, 150]) for (const y of [-688, -492]) rosette(g, x, y, 16, C.cream, C.red);
  for (let ring = 0; ring < 3; ring++) { g.strokeStyle = [C.lapis, C.gold, C.teal][ring]; g.lineWidth = [9, 4, 7][ring]; g.beginPath(); g.arc(0, -500, 76 - ring * 12, 0, 7); g.stroke(); }
  /* ترنج میانی گرد آرامگاه */
  ringBand(226, 292, '#e9d8a8'); stroke(226, C.lapis, 8); stroke(292, C.lapis, 8); stroke(302, C.gold, 4);
  around(259, 36, i => { if (i % 2) pomegranate(g, 0, 4, 14); else boteh(g, 0, 0, .46, C.red, C.gold, i % 4 === 0); });
  g.fillStyle = '#e3cd97'; g.beginPath(); g.arc(0, 0, 224, 0, 7); g.fill();
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 24; i++) {
    const a = (i + ring * .5) / 24 * Math.PI * 2, p = new Path2D(), r = ring ? 152 : 180;
    p.ellipse(Math.cos(a) * r, Math.sin(a) * r, 40, 14, a, 0, 7);
    g.fillStyle = ring ? C.teal : C.lapis; g.fill(p); g.strokeStyle = C.gold; g.lineWidth = 3; g.stroke(p);
  }
  /* آستانه‌ی دروازه‌ها */
  for (let k = 0; k < 4; k++) {
    g.save(); g.rotate(k * Math.PI / 2);
    const wall = window.CITY.inner;
    g.fillStyle = C.lapis; g.beginPath(); g.arc(wall, 0, 92, Math.PI / 2, Math.PI * 1.5); g.fill();
    g.fillStyle = '#e9d8a8'; g.beginPath(); g.arc(wall, 0, 74, Math.PI / 2, Math.PI * 1.5); g.fill();
    rosette(g, wall - 32, 0, 30, C.cream, C.red);
    g.fillStyle = '#d8c08a'; g.fillRect(wall - 4, -66, half - wall + 4, 132);
    g.restore();
  }
  return texture(c);
}

export function waterTexture() {
  const c = canvas(256, 256), g = c.getContext('2d');
  g.fillStyle = '#2f8a98'; g.fillRect(0, 0, 256, 256);
  g.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const x = rnd() * 256, y = rnd() * 256, w = 8 + rnd() * 26;
    g.strokeStyle = rnd() < .6 ? 'rgba(190,240,232,.45)' : 'rgba(16,70,100,.35)'; g.lineWidth = 1.5 + rnd() * 2;
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + w / 2, y + oy - 5, x + ox + w, y + oy); g.stroke(); }
  }
  return texture(c, true);
}
export function glowTexture() {
  const c = canvas(64, 64), g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(.35, 'rgba(255,255,255,.45)'); f.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = f; g.fillRect(0, 0, 64, 64);
  return texture(c);
}
