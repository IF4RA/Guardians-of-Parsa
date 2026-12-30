// ابزار ساخت شهر: همه‌ی تکه‌ها با یک اطلس بافت و رنگ رأس در چند مش بزرگ ادغام می‌شوند
const T = window.THREE;
export const SIZE = 2048;
export const WHITE = [1700, 1960, 120, 80];                 // ناحیه‌ی سفید اطلس برای سطح‌های بی‌بافت
const WU = (WHITE[0] + WHITE[2] / 2) / SIZE, WV = 1 - (WHITE[1] + WHITE[3] / 2) / SIZE;

export function builder() {
  const pos = [], nor = [], col = [], uv = [];
  const stack = [new T.Matrix4()];
  const c = new T.Color(), v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3();
  const e = new T.Euler(), q = new T.Quaternion();
  const top = () => stack[stack.length - 1];
  const compose = (at, rot, scale) => new T.Matrix4().compose(new T.Vector3(...at),
    q.setFromEuler(e.set(rot[0], rot[1], rot[2], 'YXZ')), new T.Vector3(...scale)).premultiply(top());

  function push(p, nn, t, color) { pos.push(p.x, p.y, p.z); nor.push(nn.x, nn.y, nn.z); col.push(color.r, color.g, color.b); uv.push(t[0], t[1]); }

  function tri(a, b, d, color, ua = [WU, WV], ub = ua, ud = ua) {
    const m = top(), A = new T.Vector3(...a).applyMatrix4(m), B = new T.Vector3(...b).applyMatrix4(m), D = new T.Vector3(...d).applyMatrix4(m);
    const N = B.clone().sub(A).cross(D.clone().sub(A)).normalize();
    c.set(color); push(A, N, ua, c); push(B, N, ub, c); push(D, N, ud, c);
  }
  // p0 پایین‌چپ، p1 پایین‌راست، p2 بالا‌راست، p3 بالا‌چپ (از روبه‌رو)؛ rect بر حسب پیکسل اطلس
  function quad(p0, p1, p2, p3, color, rect, flip) {
    if (!rect) { tri(p0, p1, p2, color); tri(p0, p2, p3, color); return; }
    const [x, y, w, h] = rect;
    let u0 = (x + 1) / SIZE, u1 = (x + w - 1) / SIZE;
    const v0 = 1 - (y + h - 1) / SIZE, v1 = 1 - (y + 1) / SIZE;
    if (flip) [u0, u1] = [u1, u0];
    tri(p0, p1, p2, color, [u0, v0], [u1, v0], [u1, v1]); tri(p0, p2, p3, color, [u0, v0], [u1, v1], [u0, v1]);
  }
  function geo(g, color, at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
    const ni = g.index ? g.toNonIndexed() : g;
    const m = compose(at, rot, scale), P = ni.attributes.position, N = ni.attributes.normal;
    nm.getNormalMatrix(m); c.set(color);
    const mirrored = m.determinant() < 0;
    for (let i = 0; i < P.count; i += 3) for (const k of mirrored ? [i, i + 2, i + 1] : [i, i + 1, i + 2]) {
      v.fromBufferAttribute(P, k).applyMatrix4(m); n.fromBufferAttribute(N, k).applyMatrix3(nm).normalize();
      push(v, n, [WU, WV], c);
    }
  }
  // جعبه با امکان بافت روی هر وجه: tex = { pz, nz, px, nx, py }
  function box(color, w, h, d, at, ry = 0, tex) {
    group(at, ry, () => {
      const x = w / 2, y = h / 2, z = d / 2, t = tex || {};
      const face = (key, a, b, cc, dd) => quad(a, b, cc, dd, t[key] ? (t.tint || '#ffffff') : color, t[key]);
      face('pz', [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]);
      face('nz', [x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]);
      face('px', [x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]);
      face('nx', [-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]);
      face('py', [-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]);
    });
  }
  function group(at, ry, fn, rx = 0, rz = 0, scale = [1, 1, 1]) {
    stack.push(compose(at, [rx, ry, rz], scale)); fn(); stack.pop();
  }
  const cyl = (color, rt, rb, h, at, seg = 8, rot, open) => geo(new T.CylinderGeometry(rt, rb, h, seg, 1, open), color, at, rot);
  const cone = (color, r, h, at, seg = 8, rot) => geo(new T.ConeGeometry(r, h, seg), color, at, rot);
  const ball = (color, r, at, scale, seg = 8, rot) => geo(new T.SphereGeometry(r, seg, Math.max(4, seg - 2)), color, at, rot, scale);
  const dot = (color, r, at, scale) => geo(new T.OctahedronGeometry(r), color, at, [0, 0, 0], scale);   // گوی خیلی ریز و سبک
  const lathe = (color, pts, at, seg = 10, scale) => geo(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg), color, at, [0, 0, 0], scale);
  const torus = (color, r, tube, at, rot, seg = 16, arc) => geo(new T.TorusGeometry(r, tube, 5, seg, arc), color, at, rot);
  function extrude(color, pts, depth, at, rot, scale) {              // چندضلعی در صفحه‌ی xy با ضخامت depth
    const shape = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])));
    const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    geo(g, color, at, rot, scale);
  }
  function mesh(material, cast = true) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeBoundingSphere();
    const m = new T.Mesh(g, material);
    m.castShadow = cast; m.receiveShadow = true;
    return m;
  }
  return { tri, quad, geo, box, group, cyl, cone, ball, dot, lathe, torus, extrude, mesh };
}

// جنس مشترک؛ uWet برای باران آینده (۰ خشک تا ۱ خیس)
export function material(map, uWet, extra = {}) {
  const m = new T.MeshLambertMaterial({ map, vertexColors: true, ...extra });
  m.onBeforeCompile = s => {
    s.uniforms.uWet = uWet;
    s.fragmentShader = 'uniform float uWet;\n' + s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.58, 0.62, 0.70), uWet);');
  };
  m.customProgramCacheKey = () => 'parseh-wet';
  return m;
}
