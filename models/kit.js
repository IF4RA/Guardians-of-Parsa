// ابزار ساخت مدل‌های ساده: همه‌ی تکه‌ها در یک مش با رنگ رأس ادغام می‌شوند (یک draw call)
const T = window.THREE;
export const rad = d => d * Math.PI / 180;

export function kit() {
  const pos = [], nor = [], col = [];
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), c = new T.Color(), one = new T.Vector3(1, 1, 1);
  function add(geo, color, at = [0, 0, 0], rot = [0, 0, 0], scale) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    m.compose(new T.Vector3(...at), q.setFromEuler(e.set(...rot.map(rad))), scale ? new T.Vector3(...scale) : one);
    g.applyMatrix4(m);
    c.set(color);
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i+1], p[i+2]); nor.push(n[i], n[i+1], n[i+2]); col.push(c.r, c.g, c.b); }
  }
  return {
    add,
    box:  (color, w, h, d, at, rot) => add(new T.BoxGeometry(w, h, d), color, at, rot),
    cyl:  (color, rTop, rBottom, h, at, rot, seg = 8) => add(new T.CylinderGeometry(rTop, rBottom, h, seg), color, at, rot),
    cone: (color, r, h, at, rot, seg = 8) => add(new T.ConeGeometry(r, h, seg), color, at, rot),
    ball: (color, r, at, scale, seg = 8) => add(new T.SphereGeometry(r, seg, 6), color, at, [0, 0, 0], scale),
    disc: (color, r, at, seg = 24) => add(new T.CircleGeometry(r, seg), color, at, [-90, 0, 0]),
    ring: (color, r1, r2, at, seg = 72) => add(new T.RingGeometry(r1, r2, seg), color, at, [-90, 0, 0]),
    mesh(shadows = true) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }));
      mesh.castShadow = shadows; mesh.receiveShadow = !shadows;
      return mesh;
    }
  };
}
