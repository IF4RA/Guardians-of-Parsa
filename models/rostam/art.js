// بافت‌های رستم، همه با کد روی canvas (بدون تصویر خارجی)
const T = window.THREE;
import { rng } from '../sculpt.js';

/* جای هر بافت در اطلس ۱۰۲۴×۱۰۲۴: [x, y, پهنا, بلندی] */
export const RECT = {
  tiger:[0, 0, 512, 512], torso:[512, 0, 512, 384], navy:[512, 384, 256, 256], face:[768, 384, 256, 256],
  sash:[0, 512, 128, 384], leather:[128, 512, 256, 256], fur:[384, 512, 128, 256], hair:[128, 768, 128, 256],
  bone:[256, 768, 128, 128], horn:[384, 768, 128, 256], enamel:[512, 640, 512, 96], tooled:[512, 736, 256, 256],
  gold:[768, 736, 128, 128], skin:[896, 736, 128, 128], muscle:[768, 864, 128, 128], white:[896, 896, 96, 96]
};

const GOLD = '#bd9147', GOLD_HI = '#e9c983', GOLD_LO = '#6e4a1c', TEAL = '#2a7a76', LAPIS = '#27457e';

export function texture() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d'), rnd = rng(77);
  const region = (name, draw) => {
    const [x, y, w, h] = RECT[name];
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); draw(w, h); g.restore();
  };
  const fill = (color, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); };
  const grad = (w, h, stops, horizontal) => {
    const l = g.createLinearGradient(0, 0, horizontal ? w : 0, horizontal ? 0 : h);
    stops.forEach(([at, col]) => l.addColorStop(at, col)); g.fillStyle = l; g.fillRect(0, 0, w, h);
  };
  const speckle = (w, h, n, colors, len = 2, wid = 2) => {
    for (let i = 0; i < n; i++) { g.fillStyle = colors[rnd() * colors.length | 0]; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * wid, 1 + rnd() * len); }
  };
  const strokes = (w, h, n, colors, len, lean = 0, width = 1) => {
    g.lineWidth = width; g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h, l = len * (.5 + rnd());
      g.strokeStyle = colors[rnd() * colors.length | 0]; g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + lean * l * .5 + (rnd() - .5) * 3, y + l * .6, x + lean * l + (rnd() - .5) * 4, y + l); g.stroke();
    }
  };
  const path = (d, fillStyle, strokeStyle, w = 1) => {
    const p = new Path2D(d);
    if (fillStyle) { g.fillStyle = fillStyle; g.fill(p); }
    if (strokeStyle) { g.strokeStyle = strokeStyle; g.lineWidth = w; g.stroke(p); }
  };
  const dot = (x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

  /* نقش‌مایه‌ها */
  const boteh = (x, y, s, mirror, color = GOLD, inner = null) => {
    g.save(); g.translate(x, y); g.scale(mirror ? -s : s, s);
    path('M0 20 C-18 20 -18 -2 -3 -7 C6 -10 10 -17 4 -22 C18 -18 20 -3 15 6 C11 15 8 20 0 20 Z', null, color, 2.4);
    path('M0 14 C-9 14 -9 2 0 -1 C5 -3 9 -6 9 -10 C13 0 8 14 0 14 Z', inner || color);
    dot(0, 8, 2.4, inner ? GOLD_HI : '#1c2747');
    for (let i = 0; i < 9; i++) { const a = .5 + i * .56; dot(-1 + Math.cos(a) * 21, 3 + Math.sin(a) * 20, 1.6, color); }
    g.restore();
  };
  const rosette = (x, y, r, petal = GOLD, core = TEAL) => {
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillStyle = petal; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .42, r * .22, a, 0, 7); g.fill(); }
    dot(x, y, r * .36, GOLD_HI); dot(x, y, r * .22, core);
  };
  const scroll = (x, y, w, color, lw = 2) => {                 // اسلیمی پیوسته در پهنای w
    g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round';
    for (let i = 0; i < w; i += 28) {
      g.beginPath(); g.moveTo(x + i, y); g.bezierCurveTo(x + i + 6, y - 13, x + i + 22, y - 11, x + i + 18, y - 2); g.bezierCurveTo(x + i + 14, y + 4, x + i + 9, y - 2, x + i + 13, y - 5); g.stroke();
      g.beginPath(); g.moveTo(x + i + 14, y); g.bezierCurveTo(x + i + 20, y + 12, x + i + 34, y + 11, x + i + 28, y); g.stroke();
      dot(x + i + 5, y + 6, 1.8, color);
    }
  };
  const border = (x, y, w, h) => {                             // حاشیه‌ی طلایی با مهره
    g.fillStyle = GOLD_LO; g.fillRect(x, y, w, h); g.fillStyle = GOLD; g.fillRect(x, y + h * .18, w, h * .64);
    g.fillStyle = GOLD_HI; g.fillRect(x, y + h * .18, w, h * .14);
    for (let i = h / 2; i < w; i += h * 1.25) dot(x + i, y + h / 2, h * .2, GOLD_LO);
  };

  /* خط‌های ببر: نوار موج‌دار با سرِ تیز */
  const stripe = (x, y, len, width, ang, color) => {
    const n = 9, top = [], bot = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, wob = Math.sin(t * 7 + x) * width * .45 + (rnd() - .5) * 4;
      const half = width * (1 - t) ** .7 * (.7 + rnd() * .55) / 2 + .6;
      const px = x + Math.cos(ang) * len * t, py = y + Math.sin(ang) * len * t + wob;
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      top.push([px + nx * half, py + ny * half]); bot.unshift([px - nx * half, py - ny * half]);
    }
    g.fillStyle = color; g.beginPath(); [...top, ...bot].forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill();
  };
  const tigerSkin = (x0, y0, w, h, scale = 1) => {
    const l = g.createLinearGradient(x0, 0, x0 + w, 0);
    l.addColorStop(0, '#e8b56a'); l.addColorStop(.18, '#d9822a'); l.addColorStop(.5, '#b9621a'); l.addColorStop(.82, '#d9822a'); l.addColorStop(1, '#e8b56a');
    g.fillStyle = l; g.fillRect(x0, y0, w, h);
    for (let y = y0 + 14 * scale; y < y0 + h; y += 34 * scale) {
      for (const [sx, dir] of [[x0 - 6, 1], [x0 + w + 6, -1]]) {
        const yy = y + rnd() * 16 * scale, len = w * (.3 + rnd() * .2), a = .28 + rnd() * .2;
        stripe(sx, yy, len, (13 + rnd() * 9) * scale, dir > 0 ? a : Math.PI - a, '#1d0f08');
        if (rnd() < .55) stripe(sx + dir * len * .3, yy + 15 * scale, len * .45, 6 * scale, dir > 0 ? a + .12 : Math.PI - a - .12, '#2a160b');
      }
      if (rnd() < .6) stripe(x0 + w / 2 + (rnd() - .5) * 20, y + 20 * scale, 36 * scale * rnd() + 18, 8 * scale, rnd() < .5 ? 1.2 : 1.9, '#2a160b');
    }
    g.save(); g.translate(x0, y0); strokes(w, h, w * h / 22, ['rgba(255,214,140,.34)', 'rgba(120,58,14,.3)', 'rgba(255,240,205,.2)', 'rgba(30,12,4,.22)'], 9 * scale); g.restore();
  };

  region('white', (w, h) => fill('#ffffff', w, h));
  region('tiger', (w, h) => tigerSkin(0, 0, w, h));

  /* بالاتنه: u دورِ بدن (۰٫۵ جلو)، پایینِ تصویر کمر و بالایش گردن */
  region('torso', (w, h) => {
    fill('#4a291b', w, h);
    for (let row = 0, y = -6; y < h; y += 17, row++) for (let x = (row % 2) * 9 - 9; x < w; x += 18) {   // زره پولکی
      path(`M${x - 9} ${y} L${x + 9} ${y} L${x + 9} ${y + 9} Q${x} ${y + 24} ${x - 9} ${y + 9} Z`, ['#5b3422', '#6a3f28', '#4e2b1c'][rnd() * 3 | 0], '#22100a', 1.6);
      path(`M${x - 6} ${y + 3} Q${x} ${y + 14} ${x + 6} ${y + 3}`, null, 'rgba(232,184,106,.55)', 1.3);
      dot(x, y + 3, 1.5, '#c99a4a');
    }
    /* سینه‌پوش ببر بیان */
    g.save();
    const v = new Path2D(`M${w * .325} ${h * .22} L${w * .5} ${h * .46} L${w * .675} ${h * .22} L${w * .71} ${h * .78} L${w * .29} ${h * .78} Z`);
    g.clip(v); tigerSkin(w * .28, h * .18, w * .44, h * .64, .72); g.restore();
    g.strokeStyle = GOLD_LO; g.lineWidth = 7; g.stroke(v); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke(v);
    border(0, h * .80, w, 13);
    g.fillStyle = '#2d170f'; g.fillRect(0, h * .84, w, h * .16); scroll(0, h * .92, w, GOLD, 2.2);
    speckle(w, h, 1500, ['rgba(255,220,170,.12)', 'rgba(0,0,0,.18)']);
  });

  /* شلوار: سرمه‌ای با گلدوزی زرین؛ بالای تصویر ران، پایینش مچ */
  region('navy', (w, h) => {
    grad(w, h, [[0, '#131a33'], [.45, '#202d57'], [1, '#141c3a']]);
    for (let x = 6; x < w; x += 23 + rnd() * 14) { g.fillStyle = 'rgba(6,9,22,.38)'; g.fillRect(x, 0, 4 + rnd() * 4, h); g.fillStyle = 'rgba(120,145,215,.16)'; g.fillRect(x + 9, 0, 4, h); }
    speckle(w, h, 2200, ['rgba(150,170,230,.13)', 'rgba(0,0,0,.2)']);
    for (let i = 0; i < 5; i++) rosette(26 + i * 52, 46 + (i % 2) * 40, 7, '#b98f3e', '#1c2747');
    for (let i = 0; i < 4; i++) boteh(32 + i * 64, h * .68, 1.12, i % 2, '#a98743');
    scroll(0, h * .84, w, GOLD, 2.6); border(0, h * .905, w, 12); scroll(0, h * .49, w, 'rgba(217,170,74,.7)', 1.6);
  });

  /* بند جلو: ارغوانی با حاشیه و بته‌جقه */
  region('sash', (w, h) => {
    grad(w, h, [[0, '#3c1c3c'], [.5, '#5d2a50'], [1, '#3c1c3c']], true);
    speckle(w, h, 900, ['rgba(255,200,230,.1)', 'rgba(0,0,0,.2)']);
    for (const x of [0, w - 15]) { g.fillStyle = GOLD; g.fillRect(x, 0, 15, h); g.fillStyle = '#6b2430'; g.fillRect(x + 3, 0, 9, h); for (let y = 8; y < h; y += 17) rosette(x + 7.5, y, 5); }
    boteh(w / 2, 52, 1.7, false, GOLD, TEAL); rosette(w / 2, 108, 13); boteh(w / 2, 164, 1.7, true, GOLD, TEAL);
    rosette(w / 2, 220, 13); boteh(w / 2, 276, 1.7, false, GOLD, TEAL); rosette(w / 2, 330, 16);
    border(0, h - 14, w, 14);
  });

  /* چرم */
  region('leather', (w, h) => {
    fill('#4a2b1b', w, h);
    speckle(w, h, 6000, ['rgba(255,200,150,.09)', 'rgba(0,0,0,.2)', 'rgba(150,80,40,.18)'], 3, 3);
    for (let y = 20; y < h; y += 64) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 3); g.setLineDash([6, 6]); path(`M0 ${y + 9} L${w} ${y + 9}`, null, '#b98d55', 1.6); g.setLineDash([]); }
  });
  region('tooled', (w, h) => {                                  // چرم منقوش با زر
    fill('#3d2115', w, h); speckle(w, h, 3000, ['rgba(255,190,130,.1)', 'rgba(0,0,0,.2)']);
    for (let y = 30; y < h; y += 56) { scroll(0, y, w, '#9a7238', 2.2); border(0, y + 20, w, 5); }
    for (let x = 30; x < w; x += 64) for (let y = 30; y < h; y += 112) rosette(x, y, 7, '#a88040', '#1f5f5c');
  });

  /* کمربند: زر و میناکاری */
  region('enamel', (w, h) => {
    grad(w, h, [[0, GOLD_LO], [.3, GOLD_HI], [.6, GOLD], [1, GOLD_LO]]);
    g.fillStyle = '#35190e'; g.fillRect(0, 17, w, h - 34);
    for (let x = 32; x < w; x += 64) {
      dot(x, h / 2, 24, GOLD); dot(x, h / 2, 19, LAPIS); rosette(x, h / 2, 17, '#2f8a84', '#9a2a22');
      boteh(x + 32, h / 2 + 1, .78, (x / 64 | 0) % 2, GOLD_HI, TEAL);
    }
    border(0, 4, w, 10); border(0, h - 14, w, 10);
  });

  region('gold', (w, h) => {
    grad(w, h, [[0, '#e6c787'], [.35, '#bb9148'], [.7, '#8f6a2a'], [1, '#c29a52']]);
    for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 32) { dot(x, y, 9, 'rgba(120,80,20,.35)'); dot(x - 1, y - 1, 6, 'rgba(255,236,180,.6)'); }
    speckle(w, h, 500, ['rgba(90,55,10,.3)', 'rgba(255,245,210,.35)']);
  });

  /* خز شیری‌رنگ */
  region('fur', (w, h) => {
    fill('#cdb38c', w, h);
    strokes(w, h, 1600, ['#efe0c2', '#a98a63', '#dcc7a2', '#f7ecd4', '#8d6f4e'], 15, 0, 1.4);
  });
  /* مو */
  region('hair', (w, h) => {
    fill('#21130d', w, h);
    for (let i = 0; i < 170; i++) {
      const x = rnd() * w, a = 2 + rnd() * 5, f = .045 + rnd() * .03, p = rnd() * 7;
      g.strokeStyle = ['#3a231a', '#4e3124', '#150b07', '#2c1a12', '#64422e'][rnd() * 5 | 0]; g.lineWidth = .8 + rnd() * 1.6; g.beginPath();
      for (let y = -10; y <= h + 10; y += 8) g.lineTo(x + Math.sin(y * f + p) * a, y);
      g.stroke();
    }
  });
  region('bone', (w, h) => {
    grad(w, h, [[0, '#eadcba'], [1, '#c3ab80']]);
    speckle(w, h, 900, ['rgba(110,80,45,.28)', 'rgba(255,250,230,.35)']);
    for (let i = 0; i < 12; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += (rnd() - .5) * 18, y += rnd() * 12); g.strokeStyle = 'rgba(95,66,36,.55)'; g.lineWidth = 1.2; g.stroke(); }
  });
  region('horn', (w, h) => {                                     // بالای تصویر ریشه‌ی شاخ
    grad(w, h, [[0, '#6b4630'], [.5, '#47291a'], [1, '#1d0e08']]);
    for (let y = 6; y < h; y += 13 + y * .035) { g.fillStyle = 'rgba(12,5,2,.65)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(214,160,110,.3)'; g.fillRect(0, y + 3, w, 3); }
    strokes(w, h, 260, ['rgba(0,0,0,.3)', 'rgba(230,180,130,.2)'], 16);
  });

  region('skin', (w, h) => {
    fill('#b4744c', w, h);
    speckle(w, h, 1400, ['rgba(255,205,160,.14)', 'rgba(110,50,25,.14)']);
  });

  /* پوستِ بازو با خطِ عضله: u دورِ دست (۰٫۵ جلو)، v از شانه تا آرنج */
  region('muscle', (w, h) => {
    fill('#b4744c', w, h);
    speckle(w, h, 700, ['rgba(255,205,160,.14)', 'rgba(110,50,25,.14)']);
    const soft = (d, width, a) => { for (let k = 4; k > 0; k--) path(d, null, `rgba(92,38,16,${a / 3})`, width * k / 3); };
    for (const x of [w * .22, w * .78]) soft(`M${x} ${h * .2} Q${x + 5} ${h * .55} ${x} ${h * .98}`, 9, .55);
    soft(`M${w * .3} ${h * .2} Q${w * .5} ${h * .46} ${w * .7} ${h * .2}`, 8, .6);        // مرزِ دلتویید و بازو
    soft(`M${w * .34} ${h * .86} Q${w * .5} ${h * .94} ${w * .66} ${h * .86}`, 6, .5);
    for (const x of [w * .5]) { g.fillStyle = 'rgba(255,212,170,.22)'; g.beginPath(); g.ellipse(x, h * .62, w * .11, h * .17, 0, 0, 7); g.fill(); }
  });

  /* چهره: x مدل از ‎-۶٫۵ تا ۶٫۵، y از ۶۹ (پایین) تا ۸۵ (بالا) */
  region('face', (w, h) => {
    const X = x => (x / 13 + .5) * w, Y = y => (85 - y) / 16 * h;
    fill('#b4744c', w, h);
    speckle(w, h, 2600, ['rgba(255,205,160,.13)', 'rgba(110,50,25,.13)']);
    const soft = (x, y, rx, ry, color) => {
      g.save(); g.translate(X(x), Y(y)); g.scale(rx / 13 * w, ry / 16 * h);
      const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, color); r.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
    };
    for (const s of [-1, 1]) {
      soft(s * 5.6, 76, 2.6, 9, 'rgba(92,40,20,.6)');            // سایه‌ی کنار صورت
      soft(s * 2.5, 78.2, 2.2, 1.5, 'rgba(84,34,18,.75)');        // گودی چشم
      soft(s * 3.6, 76.2, 1.8, 1.3, 'rgba(226,150,105,.55)');     // گونه
      const eye = new Path2D(`M${X(s * 1.15)} ${Y(77.95)} Q${X(s * 2.45)} ${Y(78.72)} ${X(s * 3.85)} ${Y(78.35)} Q${X(s * 2.55)} ${Y(77.45)} ${X(s * 1.15)} ${Y(77.95)} Z`);
      g.fillStyle = '#d9c7b0'; g.fill(eye);
      g.save(); g.clip(eye); dot(X(s * 2.4), Y(78.15), 7.6, '#3a1f0e'); dot(X(s * 2.4), Y(78.15), 3.8, '#0d0502'); dot(X(s * 2.4) - 2.5, Y(78.2) - 3, 2, '#fff'); g.restore();
      g.lineCap = 'round';
      path(`M${X(s * .95)} ${Y(77.95)} Q${X(s * 2.45)} ${Y(78.86)} ${X(s * 4.2)} ${Y(78.45)}`, null, '#1c0d07', 7);
      path(`M${X(s * 1.3)} ${Y(77.55)} Q${X(s * 2.6)} ${Y(77.05)} ${X(s * 3.8)} ${Y(77.9)}`, null, 'rgba(60,24,12,.8)', 2);
      path(`M${X(s * 1.4)} ${Y(76.85)} Q${X(s * 2.6)} ${Y(76.35)} ${X(s * 3.9)} ${Y(77.2)}`, null, 'rgba(92,44,22,.55)', 1.8);   // چین زیر چشم
      for (const d of [0, .35]) path(`M${X(s * 4.15)} ${Y(78.3 - d)} L${X(s * 4.9)} ${Y(78.45 - d * 1.9)}`, null, 'rgba(92,44,22,.55)', 1.5);
      path(`M${X(s * 1.35)} ${Y(75.7)} Q${X(s * 2.9)} ${Y(74.7)} ${X(s * 3.2)} ${Y(73)}`, null, 'rgba(84,36,18,.7)', 3);      // خط کنار بینی
    }
    soft(0, 77.4, .9, 3, 'rgba(236,170,122,.6)');                 // تیغه‌ی بینی
    soft(0, 74.6, 2.2, 1, 'rgba(84,34,18,.7)');
    for (const [y, a] of [[81.55, .5], [82.3, .4]]) path(`M${X(-3)} ${Y(y - .15)} Q${X(0)} ${Y(y + .25)} ${X(3)} ${Y(y - .15)}`, null, `rgba(92,44,22,${a})`, 2);
    for (const s of [-1, 1]) path(`M${X(s * .55)} ${Y(79.2)} L${X(s * .75)} ${Y(80.4)}`, null, 'rgba(80,36,18,.7)', 2.4);    // گره ابرو
    path(`M${X(-1.6)} ${Y(73.1)} Q${X(0)} ${Y(73.5)} ${X(1.6)} ${Y(73.1)} Q${X(0)} ${Y(72.4)} ${X(-1.6)} ${Y(73.1)} Z`, '#8e4a38');
    soft(0, 70.8, 6.5, 3.6, 'rgba(28,14,8,.95)');                 // ته‌ریشِ زیرِ ریش
  });

  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
