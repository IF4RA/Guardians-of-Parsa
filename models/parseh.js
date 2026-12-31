// شهر پارسه: سرهم‌کردن تکه‌ها (پوشه‌ی parseh/). جای بناها در city.js است تا دیدن و برخورد یکی باشند.
import { builder, material } from './parseh/build.js';
import { atlasTexture, floorTexture } from './parseh/art.js';
import { wallSection, stairs } from './parseh/walls.js';
import { gate, doorLeaf, doorPose } from './parseh/gates.js';
import { tomb, pool, audience, palaceP, temple, portal, templePool } from './parseh/monuments.js';
import { trees, lights, channel } from './parseh/garden.js';
import { ambience } from './parseh/ambience.js';
const T = window.THREE;

function floorMesh(uWet) {
  const { outer, FLOOR, PLAN } = window.CITY, half = outer + 4;
  const g = new T.CircleGeometry(half, 96).rotateX(-Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + half) / (half * 2), 1 - (p.getZ(i) + half) / (half * 2));
  const m = new T.Mesh(g, material(floorTexture(half, PLAN), uWet, { vertexColors:false }));
  m.position.y = FLOOR - .1; m.receiveShadow = true;
  return m;
}

export default ({ R }) => {
  const root = new T.Group(), uWet = { value:0 };
  const mat = material(atlasTexture(), uWet);
  const water = [], flames = [], glows = [];
  /* داده‌های آب‌وهوا برای آینده: لبه‌های چکه، جای جمع‌شدن آب و مسیر روان‌شدن */
  const weather = { drips:[], puddles:[], runs:[], setWet:v => { uWet.value = v; } };
  /* هر تکه یک مش جدا تا بیرون از دید رسم نشود؛ ریزه‌کاری‌های کف سایه نمی‌اندازند */
  const chunk = (fn, cast = true) => { const b = builder(); fn(b); root.add(b.mesh(mat, cast)); };

  for (let i = 0; i < 4; i++) {
    chunk(b => wallSection(b, i, weather));
    chunk(b => { gate(b, i, flames, weather); stairs(b, window.CITY.GATES[i], weather); });
  }
  /* هشت لنگه‌ی در، هر کدام مش جدا تا باز و بسته شوند */
  const doors = window.CITY.GATES.map((_, i) => [-1, 1].map(m => {
    const b = builder(); doorLeaf(b);
    const mesh = b.mesh(mat), pose = doorPose(i, m);
    mesh.position.set(...pose.at); mesh.rotation.y = pose.closed; root.add(mesh);
    return { mesh, pose };
  }));
  chunk(b => { tomb(b, weather); pool(b, water); });
  chunk(b => audience(b, weather));
  chunk(b => palaceP(b, weather));
  chunk(b => { temple(b, flames, weather); portal(b, weather); templePool(b, water); });
  chunk(trees);
  chunk(b => { lights(b, flames, glows); channel(b, water, weather); }, false);
  root.add(floorMesh(uWet));

  const { update, setEffects } = ambience(root, { water, flames, glows }, uWet);
  update(0);
  root.scale.set(R / window.CITY.R, 1, R / window.CITY.R);
  root.userData.update = update;
  root.userData.setDoors = open => doors.forEach((leaves, i) => {
    const k = open[i] * open[i] * (3 - 2 * open[i]);             // نرم آغاز و نرم تمام می‌شود
    leaves.forEach(({ mesh, pose }) => mesh.rotation.y = pose.closed + (pose.open - pose.closed) * k);
  });
  root.userData.setQuality = q => setEffects(q.effects);
  root.userData.weather = weather;
  return root;
};
