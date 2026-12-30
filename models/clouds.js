// دریای ابر بیرون از دشت: صفحه بی‌پایان به نظر می‌رسد
const T = window.THREE;

function puffTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  [[128,128,88],[76,142,56],[182,140,60],[106,90,52],[160,96,48],[134,176,50]].forEach(([x, y, r]) => {
    const f = g.createRadialGradient(x, y, r * .2, x, y, r);
    f.addColorStop(0, 'rgba(255,255,255,.95)'); f.addColorStop(.65, 'rgba(255,255,255,.7)'); f.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2);
  });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

export default ({ EDGE }) => {
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const puffs = [];
  const band = (from, to, size, gap, step) => {
    for (let r = from; r < to; r += step) {
      const n = Math.ceil(2 * Math.PI * r / gap), shift = rnd() * 6;
      for (let i = 0; i < n; i++) {
        const a = shift + i / n * Math.PI * 2, rr = r + (rnd() - .5) * step * .6;
        puffs.push([Math.cos(a) * rr, 70 + rnd() * 150, Math.sin(a) * rr, size * (.8 + rnd() * .5), rnd() * 7]);
      }
    }
  };
  band(EDGE + 130, EDGE + 1100, 520, 250, 200);
  band(EDGE + 1100, 7500, 1000, 560, 480);
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map:puffTexture(), transparent:true, depthWrite:false }), puffs.length);
  const o = new T.Object3D(), color = new T.Color();
  puffs.sort((a, b) => a[1] - b[1]).forEach(([x, y, z, s, turn], i) => {
    o.position.set(x, y, z); o.rotation.y = turn; o.scale.set(s, 1, s * .8); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, color.set(['#ffffff', '#f1f4f7', '#e4eaf0'][i % 3]));
  });
  mesh.frustumCulled = false;
  const bed = new T.Mesh(new T.RingGeometry(EDGE + 330, 14000, 72).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color:'#dfe6ea' }));
  bed.position.y = 30;
  const root = new T.Group(); root.add(bed, mesh);
  root.userData.update = t => { mesh.rotation.y = t * .006; };       // حرکت آرام ابرها
  root.userData.setQuality = q => { mesh.count = q.effects ? puffs.length : puffs.length >> 1; };   // اقتصادی: ابر کم‌پشت‌تر
  return root;
};
