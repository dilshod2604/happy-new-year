/* Горка подарков, летящий подарок и сани с оленями. Всё собрано из простых форм на Three.js.
   Единица сцены на плоскости z = 0 равна одному пикселю экрана. */
/* Объёмная ёлка: ветки, снег, шары, огоньки и звезда. Высота около 5.3 единицы. */
window.Fir3D = function () {
  const T = window.THREE, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), root = new T.Group(), d = new T.Object3D(); d.rotation.order = 'YZX';
  const std = (color, roughness, extra) => new T.MeshStandardMaterial({ color, roughness, ...extra });
  const put = (o, i, x, y, z, sx, sy = sx, sz = sx, ry = 0, rz = 0) => { d.position.set(x, y, z); d.rotation.set(0, ry, rz); d.scale.set(sx, sy, sz); d.updateMatrix(); o.setMatrixAt(i, d.matrix); };
  // одна лапа: главный побег и боковые, у ствола темнее, к кончику светлее
  const P = [], N = [], C = [], shoot = (x, len, rad, turn) => {
    const g = new T.ConeGeometry(rad, len, 6, 1, true).toNonIndexed(); g.translate(0, len / 2, 0); g.rotateZ(-Math.PI / 2); g.rotateY(turn); g.translate(x, 0, 0);
    const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); const l = .3 + .8 * Math.min(1, p.getX(i) * .75 + Math.abs(p.getZ(i)) * .7); C.push(l, l, l); }
  };
  shoot(0, 1, .13, 0); for (const [x, l] of [[.12, .5], [.32, .46], [.52, .36], [.7, .24]]) for (const q of [-1, 1]) shoot(x, l, .085, q * .85);
  const paw = new T.BufferGeometry(); paw.setAttribute('position', new T.Float32BufferAttribute(P, 3)); paw.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); paw.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  const list = [], reach = t => 1.72 * (1 - t) ** .92 + .14, ROWS = 18;
  for (let i = 0; i < ROWS; i++) { const t = i / (ROWS - 1), n = Math.round(14 * (1 - t) + 8), y = 1.12 + t * 3.55, off = rnd(0, TAU); for (let k = 0; k < n; k++) list.push({ a: off + k / n * TAU + rnd(-.1, .1), y: y + rnd(-.06, .06), len: reach(t) * rnd(.88, 1.08), tilt: -.36 + t * .5 + rnd(-.06, .06), t }); }
  const paws = new T.InstancedMesh(paw, std('#ffffff', .85, { vertexColors: true, side: T.DoubleSide }), list.length), col = new T.Color();
  list.forEach((b, i) => { put(paws, i, 0, b.y, 0, b.len, Math.max(1.1, b.len * .85), Math.max(.8, b.len * .72), -b.a, b.tilt); paws.setColorAt(i, col.setHSL(.4 + rnd(-.025, .015), .85, rnd(.15, .235))); });
  const tip = (b, q) => [Math.cos(b.a) * b.len * q * Math.cos(b.tilt), b.y + Math.sin(b.tilt) * b.len * q, Math.sin(b.a) * b.len * q * Math.cos(b.tilt)];
  const white = list.filter((b, i) => i % 5 < 2), snow = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), std('#f3f7ff', 1), white.length);
  white.forEach((b, i) => { const [x, y, z] = tip(b, rnd(.62, .8)); put(snow, i, x, y + .07, z, .1 + b.len * .15, .05, .07 + b.len * .05, -b.a, b.tilt); });
  root.add(paws, snow);
  const add = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); root.add(o); return o; };
  add(new T.ConeGeometry(.62, 3.7, 14), std('#0c4a36', 1), 0, 2.85, 0); add(new T.CylinderGeometry(.17, .24, 1, 14), std('#70432b', .9), 0, .45, 0);
  add(new T.SphereGeometry(1, 28, 16), std('#dbe6ff', 1), 0, -.04, 0).scale.set(1.75, .15, 1.1);
  // шары висят под кончиками лап, по кругу и сверху вниз
  const paint = ['#e0234f', '#ff8a1c', '#2f7fe8', '#ffc13b'].map(c => std(c, .16, { metalness: .15, emissive: c, emissiveIntensity: .16 })), cap = std('#ffd36b', .3, { metalness: .3 }), sphere = new T.SphereGeometry(1, 24, 18);
  let last = 0; list.filter(b => b.t > .04 && b.t < .92).forEach((b, i) => { if (i % 6 !== 2) return; const [x, y, z] = tip(b, .97), R = .125 + .06 * (1 - b.t); add(sphere, paint[last++ % 4], x, y - R - .03, z).scale.setScalar(R); add(new T.CylinderGeometry(.035, .035, .05, 10), cap, x, y - .02, z); });
  // огоньки по спирали
  const L = 90, lamps = new T.InstancedMesh(new T.SphereGeometry(.043, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff' }), L), tone = ['#ffe9a8', '#ff8fa8', '#9fdcff', '#ffd05e'].map(c => new T.Color(c));
  for (let i = 0; i < L; i++) { const t = i / L, a = t * TAU * 6.5, q = reach(t) * .9; put(lamps, i, Math.cos(a) * q, .9 + t * 3.75, Math.sin(a) * q, 1); lamps.setColorAt(i, tone[i % 4]); }
  root.add(lamps);
  const st = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? .17 : .4; st[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } st.closePath();
  const sg = new T.ExtrudeGeometry(st, { depth: .06, bevelSize: .035, bevelThickness: .07, bevelSegments: 2 }); sg.translate(0, 0, -.03);
  const star = add(sg, std('#ffc02e', .28, { emissive: '#ff9a00', emissiveIntensity: .45 }), 0, 5.0, 0);
  for (const o of [paws, snow, lamps]) o.frustumCulled = false;
  return { root, star, twinkle(n) { for (let i = 0; i < L; i++) { const v = .45 + .75 * Math.max(0, Math.sin(n * 2.6 + i * 1.9)); lamps.setColorAt(i, col.copy(tone[i % 4]).multiplyScalar(v)); } lamps.instanceColor.needsUpdate = true; } };
};
window.Fir3D.light = scene => {
  const T = window.THREE, key = new T.DirectionalLight('#fff0dc', 2.9), rim = new T.DirectionalLight('#7fb0ff', 1.6); key.position.set(-2.6, 4.2, 6); rim.position.set(3, 2, -2);
  scene.add(new T.HemisphereLight('#dfeaff', '#7f8fc0', 1.9), key, rim);
};
/* Ёлка среди пожеланий: свой небольшой холст, медленно поворачивается, рисуется только когда видна */
window.FirView = function (host, calm) {
  const T = window.THREE, gl = new T.WebGLRenderer({ alpha: true, antialias: true }), scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60), fir = window.Fir3D(); scene.add(fir.root); window.Fir3D.light(scene);
  host.append(gl.domElement); let on = false, t0 = 0;
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w) return; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(w, h, false); cam.aspect = w / h; const dist = Math.max(6 / 2, 4.1 / 2 / cam.aspect) / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, 3.3, dist); cam.lookAt(0, 2.6, 0); cam.updateProjectionMatrix(); paint(performance.now()); };
  const paint = ms => { const n = calm ? 1 : ms / 1000; fir.root.rotation.y = n * .28; fir.star.rotation.y = -n * .28 + Math.sin(n) * .4; fir.twinkle(n); gl.render(scene, cam); };
  const loop = ms => { if (!on) return; if (ms - t0 > 24) { t0 = ms; paint(ms); } requestAnimationFrame(loop); };
  new ResizeObserver(size).observe(host); size();
  new IntersectionObserver(e => { const was = on; on = e[0].isIntersecting && !calm; if (on && !was) requestAnimationFrame(loop); }).observe(host);
};

window.Gifts3D = function (host, before) {
  const T = window.THREE, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const gl = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const el = gl.domElement; el.className = 'three'; el.setAttribute('aria-hidden', 'true'); host.insertBefore(el, before);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 10, 9000);

  const mat = (color, roughness = .75, extra) => new T.MeshStandardMaterial({ color, roughness, ...extra });
  const M = {
    red: mat('#d3163f', .62), dark: mat('#8f0f2e', .7), fur: mat('#f4f7ff', 1), beard: mat('#ffffff', .95), skin: mat('#ffc7a0', .6), pink: mat('#ff8c80', .6),
    gold: mat('#ffc13b', .35, { metalness: .1 }), blue: mat('#2f7fe8', .8), eye: mat('#101634', .12), boot: mat('#dfe5f5', .95),
    violet: mat('#8a3fd0', .4), teal: mat('#10a0a4', .4), orange: mat('#ff8a1c', .4), white: mat('#ffffff', .45), snow: mat('#dbe6ff', 1),
    deer: mat('#a8683a', .8), deerDark: mat('#5f3820', .8), horn: mat('#f0d9ac', .7), nose: mat('#ff2a3a', .3, { emissive: '#ff1020', emissiveIntensity: 1.2 })
  };
  const mesh = (g, m, x = 0, y = 0, z = 0, parent) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent?.add(o); return o; };
  const ball = (r, m, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const o = mesh(new T.SphereGeometry(r, 28, 20), m, x, y, z, parent); o.scale.set(sx, sy, sz); return o; };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const tube = (pts, r, m, parent) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 28, r, 14), m, 0, 0, 0, parent);

  function rbox(w, h, d, m, parent, r = .05) {
    const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
    s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelSize: r, bevelThickness: r, bevelSegments: 3 }); g.translate(0, 0, -d / 2 + r);
    return mesh(g, m, 0, 0, 0, parent);
  }
  function gift(w, h, d, m, rib) {
    const g = new T.Group(); rbox(w, h, d, m, g); const e = .025, b = w * .2;
    mesh(new T.BoxGeometry(b, h + e, d + e), rib, 0, 0, 0, g); mesh(new T.BoxGeometry(w + e, h + e, b), rib, 0, 0, 0, g);
    for (const s of [-1, 1]) { const o = mesh(new T.TorusGeometry(w * .17, w * .06, 10, 24), rib, s * w * .17, h / 2 + w * .16, 0, g); o.scale.set(1, .8, 1.5); o.rotation.z = s * .5; }
    ball(w * .09, rib, 0, h / 2 + w * .07, 0, g); return g;
  }

  /* ---------- Горка подарков: [ширина, высота, глубина, цвет, лента, x, y низа, z, поворот] ---------- */
  const place = new T.Group(), root = new T.Group(); place.add(root); scene.add(place);
  const heap = (list, parent) => list.map(([w, h, d, m, rib, x, y, z, a]) => { const g = gift(w, h, d, m, rib); g.position.set(x, y + h / 2, z); g.rotation.y = a; g.userData = { y: y + h / 2, a }; parent.add(g); return g; });
  const boxes = heap([
    [1.15, .95, 1, M.teal, M.gold, -.58, 0, 0, .22], [1.02, .74, .95, M.red, M.white, .64, 0, .05, -.26], [.7, .58, .64, M.orange, M.white, .7, .74, 0, .3],
    [.56, .46, .52, M.blue, M.gold, -1.36, 0, .5, -.4], [.52, .42, .5, M.white, M.red, .06, 0, .86, .38], [.44, .38, .42, M.violet, M.gold, 1.36, 0, .62, .5],
    [.8, .64, .7, M.violet, M.gold, -.54, .95, 0, -.18]], root);
  const present = boxes.pop();
  const mound = ball(1, M.snow, 0, -.05, .15, place, 2, .13, 1.15); mound.castShadow = false;

  /* Взрыв коробки: стенки, ленты и конфетти разлетаются из точки p */
  let bits = [];
  function explode(p, size) {
    const add = (g, m, v, n) => { for (let i = 0; i < n; i++) {
      const o = new T.Mesh(g, m), a = rnd(0, TAU), u = rnd(-.55, 1), q = Math.sqrt(1 - Math.min(1, u * u)), f = v * rnd(.5, 1.1);
      o.position.copy(p).add(V(Math.cos(a) * size * .3, u * size * .3, Math.sin(a) * size * .3)); o.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); scene.add(o);
      bits.push({ o, v: V(Math.cos(a) * q * f, u * f, Math.sin(a) * q * f * .8), w: V(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), t: 0 });
    } };
    add(new T.BoxGeometry(size * .8, size * .7, size * .05), M.violet, size * 6, 6); add(new T.BoxGeometry(size * .16, size * .8, size * .06), M.gold, size * 7, 6);
    const c = new T.BoxGeometry(size * .14, size * .09, size * .02); for (const m of [M.gold, M.red, M.teal, M.white, M.orange]) add(c, m, size * 9, 12);
  }
  function moveBits(dt) {
    for (const b of bits) {
      b.t += dt; b.v.multiplyScalar(Math.exp(-1.9 * dt)); b.v.y -= H * .42 * dt; b.o.position.addScaledVector(b.v, dt);
      b.o.rotation.x += b.w.x * dt; b.o.rotation.y += b.w.y * dt; b.o.rotation.z += b.w.z * dt; b.o.scale.setScalar(Math.max(.001, Math.min(1, (2.3 - b.t) / .8)));
      if (b.t > 2.3) scene.remove(b.o);
    }
    bits = bits.filter(b => b.t <= 2.3);
  }

  /* ---------- Ёлки по бокам ---------- */
  const firs = [0, 1].map(i => { const f = window.Fir3D(); f.root.visible = false; f.root.rotation.y = i * 2; scene.add(f.root); return f; });

  /* ---------- Сани ---------- */
  const sled = new T.Group(), hooves = []; sled.visible = false; scene.add(sled);
  {
    const s = new T.Shape(); s.moveTo(-1, .3); s.quadraticCurveTo(-1.25, 1.35, -1.05, 1.5); s.quadraticCurveTo(-.7, 1.45, -.6, .95); s.lineTo(.35, .85); s.quadraticCurveTo(.75, .95, .95, 1.3); s.quadraticCurveTo(1.1, .6, .7, .3); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: .8, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }); g.translate(0, 0, -.4); mesh(g, M.red, 0, 0, 0, sled);
    for (const z of [-.42, .42]) { tube([V(-1.3, .02, z), V(-.4, 0, z), V(.9, 0, z), V(1.45, .2, z), V(1.4, .55, z), V(1.2, .5, z)], .05, M.gold, sled); for (const x of [-.6, .5]) tube([V(x, 0, z), V(x, .2, z), V(x, .35, z)], .035, M.gold, sled); }
    heap([[.62, .5, .6, M.teal, M.gold, -.62, .82, 0, .2], [.5, .42, .5, M.violet, M.gold, .02, .8, .08, -.3], [.42, .36, .4, M.orange, M.white, -.5, 1.32, .02, .5], [.34, .3, .34, M.white, M.red, .4, .82, -.12, .4]], sled);
    [[2.5, -.42], [2.5, .42], [4.1, -.42], [4.1, .42]].forEach(([x, z], i) => {
      const d = new T.Group(); d.position.set(x, .55, z); sled.add(d); hooves.push(d); d.userData = { ph: i * 1.4, legs: [] };
      const b = mesh(new T.CapsuleGeometry(.24, .62, 8, 18), M.deer, 0, .35, 0, d); b.rotation.z = Math.PI / 2;
      tube([V(.38, .42, 0), V(.55, .7, 0), V(.66, .98, 0)], .125, M.deer, d); ball(.17, M.deer, .76, 1.06, 0, d, 1.35, .9, .85); ball(.055, i > 1 ? M.nose : M.deerDark, .99, 1.05, 0, d); ball(.1, M.fur, -.56, .5, 0, d);
      for (const q of [-1, 1]) {
        tube([V(.68, 1.18, q * .06), V(.58, 1.42, q * .16), V(.7, 1.68, q * .22)], .025, M.horn, d); tube([V(.59, 1.4, q * .15), V(.78, 1.5, q * .2), V(.86, 1.62, q * .22)], .02, M.horn, d); ball(.035, M.eye, .84, 1.12, q * .125, d);
        for (const lx of [-.36, .34]) { const l = new T.Group(); l.position.set(lx, .25, q * .13); d.add(l); const m = mesh(new T.CapsuleGeometry(.05, .5, 4, 10), M.deerDark, 0, -.3, 0, l); m.castShadow = false; d.userData.legs.push([l, lx > 0 ? 0 : Math.PI]); }
      }
      tube([V(.3, .62, 0), V(.3, .36, z > 0 ? .26 : -.26), V(.3, .1, 0)], .03, M.gold, d);
      tube([V(.2, .4, 0), V(-.6, .32, 0), V(i > 1 ? -1.4 : -1.5, .3, -z * .3)], .014, M.gold, d);
    });
    sled.traverse(o => { o.castShadow = false; });
  }

  /* ---------- Свет ---------- */
  scene.add(new T.HemisphereLight('#a9c4ff', '#5a2f6a', 1.9));
  const key = new T.DirectionalLight('#fff0dc', 2.7), rim = new T.DirectionalLight('#6fa0ff', 2.4), warm = new T.DirectionalLight('#ff9a7a', 1.1);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key, key.target, rim, warm); rim.position.set(3, 2, -3); warm.position.set(-3, .3, 1.5);

  let W = 1, H = 1, k = 100, look = [0, 0], cur = [0, 0], excited = 0, act = null, fly = null, live = true, dirty = true;
  const mix = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
  const api = {
    sled: null, ratio: 2,
    get busy() { return live || !!fly; },
    resize(w, h, box, sides = []) {
      W = w; H = h; gl.setPixelRatio(Math.min(devicePixelRatio || 1, api.ratio)); gl.setSize(w, h, false);
      cam.aspect = w / h; cam.position.z = h / 2 / Math.tan(cam.fov * Math.PI / 360); cam.far = cam.position.z * 3; cam.updateProjectionMatrix();
      if (box) {
        k = Math.min(box.height / 2.35, box.width / 3.7); place.scale.setScalar(k); place.position.set(box.left + box.width / 2 - w / 2 , h / 2 - box.top - box.height + k * .2, 0);
        key.target.position.copy(place.position).add(V(0, k, 0)); key.position.copy(key.target.position).add(V(-2.6 * k, 4.2 * k, 6 * k));
        Object.assign(key.shadow.camera, { left: -2.4 * k, right: 2.4 * k, top: 2.6 * k, bottom: -2.6 * k, near: k, far: 14 * k }); key.shadow.camera.updateProjectionMatrix(); key.shadow.normalBias = k * .025; key.shadow.bias = -.0006;
      }
      if (box) firs.forEach((f, i) => { const b = sides[i]; f.root.visible = !!b?.width; if (!b?.width) return; const back = -k * 2.6, m = 1 - back / cam.position.z, q = b.height / 5.5 * m; f.root.scale.setScalar(q); f.root.position.set((b.left + b.width / 2 - w / 2) * m, (h / 2 - b.top - b.height * .955) * m, back); f.base = f.root.position.y; });
      dirty = true;
    },
    look(x, y) { look = [(x - W / 2 - place.position.x) / W * 2, (H / 2 - y - place.position.y - k) / H * 2]; },
    retire() { live = place.visible = false; dirty = true; }, // праздник уже начался без 3D: нужны только сани
    cheer() { excited = 1; },
    // бросок: подарок прилетает в точку (x, y) ровно через sec секунд
    toss(x, y, sec) { act = { t: 0, sec, to: V(x - W / 2, H / 2 - y, 0), from: null }; },
    sleigh(small) { const dir = Math.random() < .5 ? 1 : -1; fly = { t: 0, dir, len: 8, s: Math.min(W * (small ? .98 : .42), 560) / 6.6 }; sled.visible = true; },
    frame(dt, now, still) {
      if (!live && !fly) { if (dirty) { el.style.display = 'none'; dirty = false; } api.sled = null; return; }
      el.style.display = '';
      if (live) {
        const f = 1 - Math.exp(-dt * 5); cur[0] += (Math.max(-1, Math.min(1, look[0])) - cur[0]) * f; cur[1] += (Math.max(-1, Math.min(1, look[1])) - cur[1]) * f; excited = Math.max(0, excited - dt * 1.6);
        const n = still ? 0 : now;
        firs.forEach((f, i) => { if (!f.root.visible) return; f.root.rotation.y = i * 2 + cur[0] * .35 + n * .12; f.star.rotation.y = -f.root.rotation.y + Math.sin(n + i) * .35; f.twinkle(n + i); });
        root.rotation.y = cur[0] * .45 + Math.sin(n * .7) * .1; root.rotation.x = -cur[1] * .08;
        boxes.forEach((b, i) => { b.rotation.z = Math.sin(n * 16 + i * 2) * .06 * excited; b.position.y = b.userData.y + Math.abs(Math.sin(n * 9 + i)) * .07 * excited; });
        if (!act) { const hop = Math.max(0, Math.sin(n * 2.4)) ** 2; present.position.y = present.userData.y + hop * .12 + excited * .1; present.rotation.z = Math.sin(n * 4.8) * .05 * (hop + excited); present.rotation.y = present.userData.a + Math.sin(n * 1.2) * .12; }
        if (act) {
          act.t += dt; const t = act.t, hit = .5;
          const dip = t < .4 ? ease(t / .4) : 1 - ease(clamp((t - .4) / .2)), up = Math.sin(clamp((t - .4) / .5) * Math.PI);
          root.scale.set(1 + dip * .05 - up * .03, 1 - dip * .14 + up * .07, 1 + dip * .05 - up * .03);
          if (t >= hit && !act.from) { scene.attach(present); act.from = present.position.clone(); act.k = present.scale.x; }
          if (act.from) {
            const q = clamp((t - hit) / (act.sec - hit)), e = 1 - (1 - q) ** 1.7, p = present;
            p.position.lerpVectors(act.from, act.to, e); p.position.x += Math.sin(q * Math.PI) * W * .05; p.position.z = Math.sin(q * Math.PI) * k * 2.2;
            p.rotation.x += dt * 5; p.rotation.y += dt * 7; p.scale.setScalar(act.k * (1 + .35 * Math.sin(q * Math.PI)) * (q > .92 ? 1 + (q - .92) * 4 : 1));
            const v = p.position.clone().project(cam); api.gift = q < 1 ? { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H } : null;
            if (q >= 1 && p.visible) { p.visible = false; explode(act.to, k * .75); }
          }
          const bye = clamp((t - act.sec + .15) / .8); place.position.y -= bye * bye * dt * k * 9; for (const f of firs) if (f.base !== undefined) { f.root.position.y = f.base - ease(clamp((t - act.sec + .15) / 1.1)) * f.root.scale.x * 7; if (t > act.sec + 1.1) f.root.visible = false; } if (bye >= 1 && t > act.sec + 2.5) { live = place.visible = false; for (const f of firs) f.root.visible = false; act = null; api.gift = null; dirty = true; }
        }
      }
      moveBits(dt);
      if (fly) {
        fly.t += dt; const q = fly.t / fly.len, L = 6.6 * fly.s, x = mix(-W / 2 - L, W / 2 + L, q) * fly.dir, y = H * (.135 + .08 * Math.sin(q * Math.PI)) + Math.sin(fly.t * 2) * 5;
        const tilt = Math.cos(q * Math.PI) * .16; sled.scale.setScalar(fly.s); sled.position.set(x - fly.dir * 1.6 * fly.s, y, 0); sled.rotation.set(0, fly.dir > 0 ? -.3 : Math.PI + .3, 0); sled.rotation.z = tilt;
        for (const d of hooves) { const a = fly.t * 11 + d.userData.ph; d.position.y = .55 + Math.sin(a) * .09; d.rotation.z = Math.cos(a) * .06; for (const [l, ph] of d.userData.legs) l.rotation.z = Math.sin(a + ph) * .75; }
        api.sled = { x: sled.position.x + W / 2 - fly.dir * fly.s * 1.1, y: H / 2 - y - fly.s * .1, dir: fly.dir, s: fly.s };
        if (q >= 1) { fly = null; sled.visible = false; api.sled = null; dirty = true; }
      }
      gl.render(scene, cam);
    }
  };
  return api;
};
