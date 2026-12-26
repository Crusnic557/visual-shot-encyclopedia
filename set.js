/* The film set: one street, one courier in a yellow raincoat, one take-apart camera.
   Every live example on the page points a camera at this same set. */
'use strict';
function makeStage() {
  const T = THREE, W = 1280, H = 720, rad = d => d * Math.PI / 180;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true });
  R.setPixelRatio(1); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  R.localClippingEnabled = true; R.setClearColor(0, 0);
  const scene = new T.Scene(), root = scene;
  const persp = new T.PerspectiveCamera(38, W / H, .02, 260), orth = new T.OrthographicCamera(-1, 1, 1, -1, -80, 200);
  let cam = persp, osize = 5;

  /* ---------- small builders ---------- */
  const cache = {}, lam = c => cache[c] || (cache[c] = new T.MeshLambertMaterial({ color: c }));
  const std = (c, r = .6, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
  const put = (p, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m.isMaterial ? m : lam(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (p, w, h, d, m, x, y, z) => put(p, new T.BoxGeometry(w, h, d), m, x, y, z);
  const cyl = (p, a, b, h, m, x, y, z, n = 24) => put(p, new T.CylinderGeometry(a, b, h, n), m, x, y, z);
  const sph = (p, r, m, x, y, z) => put(p, new T.SphereGeometry(r, 28, 20), m, x, y, z);
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- the street ---------- */
  const city = grp(root), rowL = grp(city), rowR = grp(city);
  const winM = new T.MeshLambertMaterial({ color: '#24506b' }), flat = (w, d, c, x, y, z) => { const o = box(city, w, .02, d, c, x, y, z); o.castShadow = false; return o; };
  flat(300, 300, '#eec7a8', 0, -.03, 0); flat(6.4, 90, '#5f7d8c', 0, 0, -10);
  for (const s of [-1, 1]) { const k = box(city, 2, .12, 90, '#f3dcc6', s * 4.2, .05, -10); k.castShadow = false; }
  for (let i = -3; i <= 3; i++) flat(.46, 2.6, '#ffffff', i * .86, .012, 0);
  for (let z = -46; z < 30; z += 3) if (Math.abs(z) > 2.4) flat(.12, 1.4, '#ffffff', 0, .012, z);
  const pal = ['#e8604c', '#f6e3c5', '#4f9a94', '#f2a07b', '#38708f', '#fbf3e6', '#d9788a'];
  for (const [row, s] of [[rowL, -1], [rowR, 1]]) {
    const M = []; let z = 26, i = s > 0 ? 2 : 0;
    while (z > -50) {
      const w = 4.6 + rnd() * 2.4, h = 4.2 + rnd() * 4.4, c = pal[i++ % pal.length], zc = z - w / 2;
      box(row, 5, h, w - .06, c, s * 7.7, h / 2, zc); box(row, 5.3, .22, w + .05, '#fff7ea', s * 7.7, h + .1, zc);
      const n = Math.floor(w / 1.35), f = Math.floor((h - 2.4) / 1.55);
      for (let a = 0; a < n; a++) for (let b = 0; b < f; b++) M.push([s * 5.19, 3.15 + b * 1.55, zc + (a - (n - 1) / 2) * 1.35, 1, 1]);
      M.push([s * 5.19, 1.25, zc + .6, 1.5, 3.2]); box(row, .1, 2, .9, '#2b3440', s * 5.17, 1.05, zc - w / 2 + .85);
      if (i % 2) { const a = box(row, 1, .08, w * .8, i % 4 > 1 ? '#e8604c' : '#ffffff', s * 4.8, 2.35, zc); a.rotation.z = s * .32; }
      z -= w;
    }
    const im = new T.InstancedMesh(new T.BoxGeometry(.06, .95, .7), winM, M.length), q = new T.Matrix4();
    M.forEach((v, k) => im.setMatrixAt(k, q.makeScale(1, v[3], v[4]).setPosition(v[0], v[1], v[2]))); im.frustumCulled = false; row.add(im);
  }
  const bulb = new T.MeshLambertMaterial({ color: '#fff6da' });
  for (const s of [-1, 1]) for (let z = 16; z > -40; z -= 9) {
    const x = s * 3.55, zz = z + (s > 0 ? 3 : 0);
    cyl(city, .05, .07, 3.5, '#2b3440', x, 1.8, zz, 10); sph(city, .19, bulb, x, 3.65, zz);
    cyl(city, .09, .12, 1.3, '#7a5644', x + s * .5, .7, zz - 4, 8);
    const l = put(city, new T.IcosahedronGeometry(.85, 1), '#5fae7b', x + s * .5, 2, zz - 4); l.scale.y = 1.15;
  }
  { const g = grp(city, 0, 0, -52); box(g, 5, 13, 5, '#fbf3e6', 0, 6.5, 0); put(g, new T.ConeGeometry(4.2, 4, 4), '#e8604c', 0, 15, 0).rotation.y = Math.PI / 4;
    const f = cyl(g, 1.5, 1.5, .2, '#ffffff', 0, 10.4, 2.6, 40); f.rotation.x = Math.PI / 2; box(g, .16, 1.1, .1, '#2b3440', 0, 10.8, 2.8); box(g, .8, .16, .1, '#2b3440', .3, 10.4, 2.8); }
  const parasol = grp(city, 4.05, 0, 3.2);
  cyl(parasol, .03, .03, 2.4, '#fff7ea', 0, 1.2, 0, 8); cyl(parasol, .45, .45, .05, '#fff7ea', 0, .85, 0);
  for (let i = 0; i < 10; i++) { const o = put(parasol, new T.ConeGeometry(1.05, .5, 6, 1, true, i * Math.PI / 5, Math.PI / 5), new T.MeshLambertMaterial({ color: i % 2 ? '#ffffff' : '#e8604c', side: 2 }), 0, 2.45, 0); o.receiveShadow = false; }
  const clouds = grp(city); for (let i = 0; i < 9; i++) { const g = grp(clouds, -34 + i * 9, 19 + (i % 3) * 3.4, -58 - (i % 2) * 8); for (let k = 0; k < 4; k++) { const s = sph(g, 1.6 + (k % 2) * .8, '#ffffff', k * 1.8, (k % 2) * .5, 0); s.scale.y = .6; s.castShadow = false; } }

  /* ---------- the van ---------- */
  const van = grp(root); { box(van, 1.7, 1.35, 3.4, '#2f9c95', 0, 1.1, 0); box(van, 1.66, .7, .9, '#2f9c95', 0, .78, 1.95); box(van, 1.5, .55, .08, winM, 0, 1.42, 1.72);
    box(van, 1.74, .16, 3.44, '#ffffff', 0, 1.02, 0); for (const x of [-.82, .82]) for (const z of [-1.1, 1.5]) { const w = cyl(van, .33, .33, .2, '#222a33', x, .34, z); w.rotation.z = Math.PI / 2; } for (const x of [-.55, .55]) sph(van, .11, bulb, x, .8, 2.38); }

  /* ---------- people and dog ---------- */
  const skin = std('#c98a64', .7), white = std('#ffffff', .35), dark = std('#1b1a1c', .25);
  function person(coatC, trimC, hairC, irisC) {
    const g = grp(root), coat = std(coatC, .55, 0, { side: 2 }), trim = std(trimC, .6), hair = std(hairC, .8), P = { g };
    const limb = (x, y) => grp(g, x, y, 0);
    for (const s of [-1, 1]) {
      const l = P[s < 0 ? 'legL' : 'legR'] = limb(s * .1, .62); cyl(l, .075, .065, .5, '#2f3e55', 0, -.25, 0); box(l, .14, .13, .26, '#23303f', 0, -.55, .04);
      const a = P[s < 0 ? 'armL' : 'armR'] = limb(s * .22, 1.25); cyl(a, .068, .078, .5, coat, 0, -.25, 0, 18); sph(a, .055, skin, 0, -.54, 0); sph(a, .075, coat, 0, 0, 0); a.rotation.z = s * .2;
    }
    cyl(g, .2, .34, .78, coat, 0, .9, 0, 30); const sh = sph(g, .22, coat, 0, 1.24, 0); sh.scale.set(1.1, .55, .85);
    for (let i = 0; i < 4; i++) { const b = sph(g, .02, trim, 0, 1.14 - i * .17, .23 + i * .03); b.scale.z = .6; }
    const sc = put(g, new T.TorusGeometry(.115, .048, 10, 26), trim, 0, 1.345, .01); sc.rotation.x = Math.PI / 2;
    box(g, .34, .44, .18, trim, 0, 1.02, -.3);
    const hd = P.head = grp(g, 0, 1.53, 0);
    const f = sph(hd, .165, skin, 0, 0, 0); f.scale.set(1, 1.12, 1);
    const hood = put(hd, new T.SphereGeometry(.212, 40, 26, Math.PI / 2 + 1.12, Math.PI * 2 - 2.24), coat, 0, .008, -.02); hood.scale.set(1, 1.1, 1.04);
    const hr = put(hd, new T.SphereGeometry(.176, 30, 14, 0, Math.PI * 2, 0, .98), hair, 0, .022, .0); hr.scale.set(1, 1.1, 1.02); hr.rotation.x = -.16;
    P.eyes = [];
    for (const s of [-1, 1]) {
      const e = grp(hd, s * .058, .012, .146); P.eyes.push(e); e.rotation.y = s * .3;
      const w = sph(e, .029, white, 0, 0, 0); w.scale.set(1.12, .86, .5); const ir = sph(e, .0165, std(irisC, .3), 0, 0, .0085); ir.scale.z = .45; const pu = sph(e, .0085, dark, 0, 0, .0135); pu.scale.z = .4; const hl = sph(e, .0035, white, .006, .007, .0172); hl.castShadow = false;
      const br = box(hd, .062, .011, .014, hair, s * .06, .06, .153); br.rotation.set(0, s * .36, -s * .1); sph(hd, .021, std('#d97f66', .8), s * .092, -.05, .124).scale.z = .35;
    }
    sph(hd, .021, skin, 0, -.026, .168); const mo = put(hd, new T.TorusGeometry(.03, .0055, 8, 18, Math.PI * .8), std('#8d3f35', .7), 0, -.062, .153); mo.rotation.z = Math.PI * 1.1;
    const c = P.cam = grp(g, 0, 1.02, .335); box(c, .2, .125, .075, std('#2a2f38', .5), 0, 0, 0); box(c, .2, .03, .077, std('#e9e4da', .5), 0, .062, 0); const ln = cyl(c, .047, .05, .07, std('#14171c', .35), 0, -.004, .06); ln.rotation.x = Math.PI / 2; const gl = cyl(c, .034, .034, .006, std('#6fc3e0', .08, .3), 0, -.004, .097); gl.rotation.x = Math.PI / 2; cyl(c, .014, .014, .02, std('#ff4a36', .4), .065, .085, 0); for (const s of [-1, 1]) { const st = cyl(g, .007, .007, .36, std('#5a3a2c', .8), s * .1, 1.2, .24, 6); st.rotation.set(-.42, 0, s * .16); }
    return P;
  }
  const A = person('#ffc219', '#e8472f', '#2c1d18', '#3a7d8c'), B = person('#3557b7', '#ffffff', '#7a3b1e', '#5b7a35');
  const dog = grp(root); { const c = std('#a8683f', .8), b = put(dog, new T.CapsuleGeometry(.12, .3, 6, 14), c, 0, .33, 0); b.rotation.x = Math.PI / 2; const h = dog.head = grp(dog, 0, .5, .26); sph(h, .115, c, 0, 0, 0); const n = sph(h, .06, '#f3dcc6', 0, -.03, .1); n.scale.z = 1.2; sph(h, .02, dark, 0, -.01, .17); for (const s of [-1, 1]) { sph(h, .014, dark, s * .045, .035, .1); const e = sph(h, .05, '#6d3d22', s * .1, .03, -.01); e.scale.set(.5, 1.4, .8); for (const z of [-.16, .16]) cyl(dog, .03, .028, .28, c, s * .07, .14, z, 8); } dog.tail = grp(dog, 0, .42, -.27); const t = cyl(dog.tail, .012, .025, .24, c, 0, .09, -.05, 8); t.rotation.x = -.5; }

  /* ---------- the take-apart camera ---------- */
  const prod = grp(root), parts = []; const PM = { shell: std('#ece7dc', .5, .05, { side: 2 }), blk: std('#23272e', .45, .1, { side: 2 }), ring: std('#aab2b8', .28, .75, { side: 2 }), glass: std('#7fd0ea', .05, .1, { transparent: true, opacity: .55 }), red: std('#ff4a36', .4), pcb: std('#1f7f73', .55), gold: std('#e8b43c', .35, .5), bat: std('#ffc219', .5) };
  const rr = (w, h, d, r, hole) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); if (hole) { const c = new T.Path(); hole(c); s.holes.push(c); } const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 18 }); g.translate(0, 0, -d / 2); return g; };
  const part = (z, off, fx, fy) => { const g = grp(prod); parts.push({ g, z, off, fx, fy }); return g; }, tube = (p, r1, r2, d, m, z = 0) => { const o = put(p, new T.LatheGeometry([[r2, -d / 2], [r1, -d / 2], [r1, d / 2], [r2, d / 2], [r2, -d / 2]].map(a => new T.Vector2(a[0], a[1])), 48), m, 0, 0, z); o.rotation.x = Math.PI / 2; return o; }, disc = (p, r, m, z, bulge = .3) => { const o = sph(p, r, m, 0, 0, z); o.scale.z = bulge; return o; };
  { const back = part(-.3, -1.35, -2, -.78); put(back, rr(1.7, 1.06, .1, .14), PM.shell); put(back, rr(.95, .62, .02, .05), PM.blk, -.2, 0, -.08);
    const pcb = part(-.14, -.72, -.15, -.78); put(pcb, rr(1.3, .8, .02, .05), PM.pcb); box(pcb, .4, .3, .05, PM.blk, 0, 0, .05); box(pcb, .3, .2, .02, PM.glass, 0, 0, .085); for (let i = 0; i < 6; i++) box(pcb, .06, .12, .05, PM.gold, -.5 + i * .055, -.3, .04); for (const x of [.38, .5]) cyl(pcb, .04, .04, .08, PM.ring, x, .25, .05).rotation.x = Math.PI / 2;
    const bat = part(-.02, -.28, 2.75, -.78); put(bat, rr(.34, .74, .13, .05), PM.bat, -.55, 0, 0); box(bat, .16, .05, .08, PM.ring, -.55, .4, 0);
    const mid = part(0, .1, -2, .7); put(mid, rr(1.7, 1.06, .42, .14, c => { c.moveTo(-.76, -.44); c.lineTo(-.76, .44); c.lineTo(.76, .44); c.lineTo(.76, -.44); }), PM.shell);
    const dial = part(0, .1, -.27, -.65); cyl(dial, .15, .15, .1, PM.ring, .55, .62, 0, 36); cyl(dial, .09, .09, .09, PM.red, .24, .61, 0, 30); box(dial, .34, .1, .2, PM.blk, -.3, .61, 0);
    const fr = part(.3, .75, -.1, .7); put(fr, rr(1.7, 1.06, .1, .14, c => c.absarc(.06, -.03, .36, 0, Math.PI * 2, true)), PM.blk); const v = sph(fr, .07, PM.glass, -.62, .32, .06); v.scale.z = .4;
    const l = (z, off, fx, fy, fn) => { const g = part(z, off, fx, fy), q = grp(g, .06, -.03, 0); fn(q); };
    l(.36, 1.3, 1.25, .73, g => { tube(g, .4, .3, .2, PM.ring); disc(g, .29, PM.glass, 0); }); l(.56, 1.85, 2.15, .73, g => { tube(g, .37, .28, .2, PM.blk); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, b = box(g, .02, .02, .17, PM.ring, Math.cos(a) * .375, Math.sin(a) * .375, 0); b.rotation.z = a; } }); l(.74, 2.4, 1.25, -.75, g => { tube(g, .34, .25, .16, PM.ring); disc(g, .25, PM.glass, .03, .35); }); }
  prod.position.y = .8;


  /* ---------- soft studio reflections, used by the car and the product ---------- */
  const env = (() => { const s = new T.Scene(), g = new T.PMREMGenerator(R); s.background = new T.Color('#5f7780'); const pan = (w, h, x, y, z, c, i) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); }; pan(13, 3, 0, 9, 0, '#ffffff', 5); pan(3, 9, -9, 3, 3, '#ffffff', 3); pan(3, 9, 9, 3, -2, '#dff2ff', 2.4); pan(40, 40, 0, -5, 0, '#7a6a60', .6); return g.fromScene(s, .03).texture; })();
  for (const k of ['ring', 'blk', 'glass']) { PM[k].envMap = env; PM[k].envMapIntensity = k === 'blk' ? .35 : .8; }

  /* ---------- the car: an invented two-door, front facing +z ---------- */
  const car = grp(root), wheels = [], CM = { paint: std('#e0402a', .26, .2, { envMap: env, envMapIntensity: .75 }), glass: std('#13222a', .07, .3, { envMap: env, envMapIntensity: .9 }), rim: std('#ccd4d8', .22, .8, { envMap: env }), tyre: std('#1a1f25', .85), blk: std('#1d2329', .5), lamp: std('#fffaf0', .2, 0, { emissive: '#fff1c8', emissiveIntensity: 0 }), tail: std('#a81c12', .3, 0, { emissive: '#ff2a16', emissiveIntensity: .2 }) };
  { const ext = (w, b, m, fn) => { const s = new T.Shape(); fn(s); const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 22 }); g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2); return put(car, g, m); };
    ext(1.62, .07, CM.paint, s => { s.moveTo(-2, .36); s.lineTo(-1.74, .34); s.absarc(-1.3, .36, .44, Math.PI, 0, true); s.lineTo(.86, .32); s.absarc(1.3, .36, .44, Math.PI, 0, true); s.lineTo(1.98, .34); s.quadraticCurveTo(2.14, .38, 2.12, .56); s.quadraticCurveTo(2.08, .74, 1.82, .8); s.quadraticCurveTo(1.3, .9, .74, .94); s.lineTo(-1.45, .97); s.quadraticCurveTo(-1.95, .97, -2.06, .86); s.quadraticCurveTo(-2.12, .6, -2, .36); });
    ext(1.24, .08, CM.glass, s => { s.moveTo(.82, .94); s.quadraticCurveTo(.3, 1.32, -.08, 1.33); s.lineTo(-.7, 1.33); s.quadraticCurveTo(-1.25, 1.3, -1.68, .96); });
    ext(1.26, .035, CM.paint, s => { s.moveTo(.2, 1.36); s.quadraticCurveTo(-.05, 1.42, -.3, 1.43); s.lineTo(-.72, 1.42); s.quadraticCurveTo(-1, 1.38, -1.12, 1.3); s.quadraticCurveTo(-.9, 1.36, -.7, 1.38); s.lineTo(-.1, 1.38); });
    box(car, 1.6, .1, 1.7, CM.blk, 0, .3, 0); box(car, 1.02, .15, .06, CM.blk, 0, .47, 2.185); box(car, 1.3, .06, .08, CM.blk, 0, .33, 2.1); box(car, .46, .1, .03, CM.lamp, 0, .6, -2.2);
    for (const s of [-1, 1]) {
      const l = sph(car, .13, CM.lamp, s * .62, .655, 2.1); l.scale.set(1.35, .62, .6); box(car, .42, .085, .05, CM.tail, s * .56, .8, -2.13); box(car, .16, .1, .1, CM.paint, s * .93, 1.0, .56);
      box(car, .012, .02, 1.5, CM.blk, s * .885, .5, -.05); box(car, .012, .52, .012, CM.blk, s * .885, .7, .62); box(car, .012, .52, .012, CM.blk, s * .885, .72, -.72); box(car, .02, .03, .17, CM.rim, s * .89, .84, -.5); box(car, .05, .42, .06, CM.paint, s * .69, 1.14, -.62).rotation.x = -.12;
      for (const z of [-1.3, 1.3]) { const w = grp(car, s * .77, .36, z); wheels.push(w); const t = cyl(w, .36, .36, .23, CM.tyre, 0, 0, 0, 40); t.rotation.z = Math.PI / 2; const r = cyl(w, .25, .25, .2, CM.blk, s * .022, 0, 0, 36); r.rotation.z = Math.PI / 2; const o = put(w, new T.TorusGeometry(.245, .018, 10, 40), CM.rim, s * .118, 0, 0); o.rotation.y = Math.PI / 2; for (let i = 0; i < 5; i++) { const b = box(w, .03, .47, .045, CM.rim, s * .115, 0, 0); b.rotation.x = i * Math.PI / 5; } const c = cyl(w, .05, .05, .05, CM.rim, s * .12, 0, 0); c.rotation.z = Math.PI / 2; }
    } }

  /* ---------- a stand and backdrop for the product ---------- */
  const podium = grp(root), props = grp(podium); { cyl(podium, 1.3, 1.3, .13, '#f7e6d3', 0, .065, 0, 72); cyl(podium, 1.08, 1.08, .13, '#e8604c', 0, .19, 0, 72); const a = new T.Shape(); a.moveTo(-1.5, 0); a.lineTo(-1.5, 2.4); a.absarc(0, 2.4, 1.5, Math.PI, 0, true); a.lineTo(1.5, 0); put(props, new T.ExtrudeGeometry(a, { depth: .25, bevelEnabled: false, curveSegments: 40 }), '#e88a6c', 0, 0, -4.8); box(props, 1.1, 2.6, 1.1, '#2f9c95', -2.9, 1.3, -4.2); box(props, 1.3, 1.2, 1.3, '#ffc219', 2.9, .6, -4); sph(props, .62, '#f7e6d3', 2.9, 1.82, -4); props.children.forEach(o => { o.castShadow = false; }); }

  /* ---------- the valley: lake, mountains, pines ---------- */
  const fl = (c, o = {}) => new T.MeshLambertMaterial({ color: c, flatShading: true, ...o }), land = grp(root), lakeM = fl('#4fa3c4'), foam = grp(land), sky2 = grp(land);
  const hill = (x, z) => { const d = Math.hypot(x, (z + 10) * .8), k = Math.min(1, Math.max(0, (d - 17) / 46)); return k * k * (5 + 4 * Math.sin(x * .13 + 1) + 4 * Math.cos(z * .11) + 2 * Math.sin((x + z) * .27)); };
  { const g = new T.PlaneGeometry(260, 240, 90, 84); g.rotateX(-Math.PI / 2); g.translate(0, 0, -50); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.max(-.02, hill(p.getX(i), p.getZ(i)))); g.computeVertexNormals(); put(land, g, fl('#86b566')).castShadow = false;
    const lk = put(land, new T.CircleGeometry(13, 60), lakeM, 0, .05, -15); lk.rotation.x = -Math.PI / 2; lk.scale.y = .72; lk.renderOrder = -1; lk.castShadow = false; for (let i = 0; i < 26; i++) { const o = box(foam, .7 + rnd(), .01, .05, '#d8f1f6', (rnd() - .5) * 17, .07, -15 + (rnd() - .5) * 11); o.castShadow = false; }
    for (const [x, z, r, h, c] of [[-30, -62, 21, 25, '#7d8fa0'], [6, -78, 27, 36, '#6f8296'], [40, -66, 22, 27, '#8494a4'], [-62, -88, 30, 33, '#7487a0'], [70, -100, 34, 38, '#74889c'], [-14, -112, 34, 44, '#8093a6'], [30, -122, 38, 40, '#8296aa']]) { const m = put(land, new T.ConeGeometry(r, h, 7, 1), fl(c), x, h / 2 - 1, z); m.rotation.y = x; const s = put(land, new T.ConeGeometry(r * .34, h * .34, 7, 1), fl('#ffffff'), x, h * .83 - .96, z); s.rotation.y = x; m.castShadow = s.castShadow = false; }
    const Q = [], M = new T.Matrix4(); for (let i = 0; Q.length < 170 && i < 900; i++) { const x = (rnd() - .5) * 90, z = 16 - rnd() * 74; if (Math.hypot(x, (z + 15) * 1.3) > 15.5 && Math.abs(x) > 6 + rnd() * 5) Q.push([x, hill(x, z), z, .8 + rnd() * .9]); }
    for (const [y, r, h, c] of [[1.5, 1, 2.4, '#3f7f59'], [2.9, .72, 2, '#4a9064']]) { const im = new T.InstancedMesh(new T.ConeGeometry(r, h, 7), fl(c), Q.length); Q.forEach((q, i) => im.setMatrixAt(i, M.makeScale(q[3], q[3], q[3]).setPosition(q[0], q[1] + y * q[3], q[2]))); im.castShadow = true; im.frustumCulled = false; land.add(im); }
    for (const [x, z, s] of [[1.5, 3.6, .62], [2.5, 2.8, .4], [-3.6, 1, .5], [-4.6, .2, .8]]) { const o = put(land, new T.IcosahedronGeometry(s, 0), fl('#a39a92'), x, s * .4, z); o.rotation.set(x, z, 1); } for (let i = 0; i < 34; i++) { const x = -3 + rnd() * 7, z = 3 + rnd() * 3.4; cyl(land, .008, .008, .3, '#4f8f4a', x, .15, z, 4); sph(land, .045, i % 3 ? '#e8472f' : '#ffc219', x, .31, z).scale.y = .7; }
    for (let i = 0; i < 9; i++) { const c = grp(sky2, -70 + i * 17, 30 + (i % 3) * 7, -118 + (i % 2) * 12); for (let k = 0; k < 4; k++) { const o = sph(c, 3.4 + (k % 2) * 1.6, '#ffffff', k * 4, (k % 2) * 1.1, 0); o.scale.y = .5; o.castShadow = false; } } }

  /* ---------- animals ---------- */
  const deer = grp(root), bird = grp(root); { const c = std('#b5733f', .8), w = std('#f0d9b8', .8), d = std('#4a2f20', .7), b = sph(deer, .27, c, 0, .98, 0); b.scale.set(.85, .95, 1.9); sph(deer, .2, w, 0, .88, 0).scale.set(.9, .9, 2); for (const x of [-.13, .13]) for (const z of [-.34, .34]) { cyl(deer, .05, .032, .8, c, x, .42, z, 8); cyl(deer, .036, .036, .09, d, x, .045, z, 8); }
    const n = cyl(deer, .085, .14, .55, c, 0, 1.32, .52, 12); n.rotation.x = .5; sph(deer, .07, w, 0, 1.1, -.52); const h = deer.head = grp(deer, 0, 1.6, .68); sph(h, .12, c, 0, 0, 0).scale.set(.9, 1, 1.15); const s = sph(h, .075, w, 0, -.035, .13); s.scale.set(.85, .8, 1.35); sph(h, .026, dark, 0, -.015, .23); for (const k of [-1, 1]) { sph(h, .021, dark, k * .088, .035, .075); const e = sph(h, .07, c, k * .15, .075, -.05); e.scale.set(1.4, .55, .4); e.rotation.z = k * .35; const a = cyl(h, .011, .017, .36, d, k * .1, .25, -.05, 6); a.rotation.z = -k * .42; for (const [y, r] of [[.26, .5], [.36, -1.2]]) { const t = cyl(h, .007, .011, .16, d, k * (.1 + (y - .25) * .45 + (r > 0 ? -.03 : .06)), y + .05, -.02, 5); t.rotation.z = k * r; } }
    const W = std('#ffffff', .7), g = std('#5c7480', .7); sph(bird, .13, W, 0, 0, 0).scale.set(.85, .8, 2); sph(bird, .085, W, 0, .05, .27); const bk = put(bird, new T.ConeGeometry(.026, .13, 8), std('#ffb01f', .5), 0, .04, .4); bk.rotation.x = Math.PI / 2; sph(bird, .012, dark, .06, .08, .31); sph(bird, .012, dark, -.06, .08, .31); box(bird, .16, .015, .2, g, 0, 0, -.33); bird.w = [-1, 1].map(k => { const a = grp(bird, k * .07, .04, .03); box(a, .42, .02, .22, W, k * .21, 0, 0); const o = grp(a, k * .42, 0, 0); box(o, .4, .016, .16, g, k * .2, 0, -.02); a.o = o; a.k = k; return a; }); }

  /* ---------- under the sea ---------- */
  const sea = grp(root), rays3 = grp(sea), weed = [], turtle = grp(sea); { const g = new T.PlaneGeometry(90, 90, 44, 44); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .25 * Math.sin(p.getX(i) * .9) * Math.cos(p.getZ(i) * .7)); g.computeVertexNormals(); put(sea, g, fl('#d8c493'));
    for (let i = 0; i < 30; i++) { const x = (rnd() - .5) * 17, z = -9 + rnd() * 10; if (Math.abs(x) < 1.8 && z > -3) continue; if (i % 3) { const w = put(sea, new T.ConeGeometry(.09, 1.3 + rnd() * 1.5, 5).translate(0, .7, 0), fl(i % 2 ? '#2f8f6a' : '#4fae72'), x, 0, z); weed.push(w); } else for (let k = 0; k < 5; k++) put(sea, new T.IcosahedronGeometry(.2 + rnd() * .22, 1), fl(['#f2705c', '#f3a64b', '#d9608f'][i % 9 / 3 | 0]), x + (rnd() - .5) * .7, .25 + rnd() * .35, z + (rnd() - .5) * .7); }
    for (let i = 0; i < 7; i++) { const r = put(rays3, new T.CylinderGeometry(.35, 1.5, 13, 14, 1, true), new T.MeshBasicMaterial({ color: '#dffaff', transparent: true, opacity: .1, side: 2, depthWrite: false, blending: T.AdditiveBlending, fog: false }), -7 + i * 2.3, 5.5, -4 - (i % 3) * 2); r.rotation.z = .28; r.castShadow = r.receiveShadow = false; }
    const sh = sph(turtle, .42, fl('#5d8a4a'), 0, 0, 0); sh.scale.set(.95, .42, 1.15); sph(turtle, .4, fl('#e6d49c'), 0, -.05, 0).scale.set(.9, .35, 1.1); sph(turtle, .13, fl('#7fa860'), 0, .02, .58); turtle.f = [[-1, .28, .62], [1, .28, .62], [-1, -.36, .34], [1, -.36, .34]].map(([k, z, l]) => { const a = grp(turtle, k * .3, -.03, z), o = sph(a, .2, fl('#7fa860'), k * l * .5, 0, -.06); o.scale.set(l * 2.3, .16, .75); a.k = k; return a; }); }
  const fs = new T.Shape(); fs.moveTo(.3, 0); fs.quadraticCurveTo(.1, .15, -.16, .035); fs.lineTo(-.31, .13); fs.lineTo(-.26, 0); fs.lineTo(-.31, -.13); fs.lineTo(-.16, -.035); fs.quadraticCurveTo(.1, -.15, .3, 0); const NF = 96, fish = new T.InstancedMesh(new T.ExtrudeGeometry(fs, { depth: .03, bevelEnabled: true, bevelSize: .015, bevelThickness: .03, bevelSegments: 2 }), fl('#ffffff'), NF), FD = [], fo = new T.Object3D(); fish.frustumCulled = false; sea.add(fish);
  for (let i = 0; i < NF; i++) { FD.push([rnd(), (rnd() - .5) * 2, (rnd() - .5) * 2, .6 + rnd() * .7]); fish.setColorAt(i, new T.Color(['#ffb02e', '#ff7a4d', '#fff1c9'][i % 3])); }

  /* ---------- extra pieces for single entries ---------- */
  const corner = grp(root); { box(corner, 6, 6.6, 6, '#e8604c', 0, 3.3, 0); box(corner, 6.4, .26, 6.4, '#fff7ea', 0, 6.7, 0); for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const y = 1.5 + b * 1.85; box(corner, .85, 1.1, .08, winM, -2.1 + a * 1.4, y, 3.01); box(corner, .08, 1.1, .85, winM, 3.01, y, -2.1 + a * 1.4); } }
  const arch = grp(root), leaves = grp(root); { const c = lam('#3a2c3f'); box(arch, 3, 5, .3, c, -2.05, 1.5, 0); box(arch, 3, 5, .3, c, 2.05, 1.5, 0); box(arch, 1.2, 2, .3, c, 0, 2.88, 0); for (let i = 0; i < 9; i++) { const a = put(leaves, new T.IcosahedronGeometry(.16 + rnd() * .1, 1), i % 2 ? '#3f8a5f' : '#2f6f4d', -.82 + (i % 3) * .11, .78 + i * .085, 0); a.scale.set(1.2, .8, .5); } }
  const floor = put(root, new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .22 })); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  const wall = put(root, new T.PlaneGeometry(14, 9), std('#e7d8cb', .9), 0, 2, -.95); wall.castShadow = false;
  const ball = sph(root, .16, std('#e8472f', .45), 0, 0, 0);

  /* ---------- lights ---------- */
  const hemi = new T.HemisphereLight(), key = new T.DirectionalLight(), fill = new T.DirectionalLight(), rim = new T.DirectionalLight(), p1 = new T.PointLight('#ff3fa0', 0, 14, 1.6), p2 = new T.PointLight('#8fc4ff', 0, 14, 1.6);
  scene.add(hemi, key, key.target, fill, rim, p1, p2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .045;
  const fog = new T.Fog('#fff', 30, 90), bg = new T.Color(); let L = [];
  const from = (o, az, el, i, c, d = 20) => { o.position.set(d * Math.sin(rad(az)) * Math.cos(rad(el)), d * Math.sin(rad(el)), d * Math.cos(rad(az)) * Math.cos(rad(el))); o.intensity = i; o.color.set(c); if (i > 0) L.push({ az, el, c, k: o === key }); };
  const amb = (s, g, i) => { hemi.color.set(s); hemi.groundColor.set(g); hemi.intensity = i; };
  const sky = c => { bg.set(c); scene.background = bg; fog.color.set(c); };
  const span = s => { const c = key.shadow.camera; if (c.right !== s) { c.left = c.bottom = -s; c.right = c.top = s; c.near = 1; c.far = 60; c.updateProjectionMatrix(); } };
  const looks = {
    day() { sky('#a6dcec'); amb('#e6f6ff', '#eec0a0', 1.75); from(key, 28, 55, 2.7, '#fff1d6'); },
    golden() { sky('#ffc08a'); amb('#ffc7a0', '#a86a78', 1.35); from(key, 179, 19, 5.6, '#ff9a4d'); from(fill, -25, 18, 1, '#ffd2ac'); },
    night() { sky('#161a3d'); amb('#5262c0', '#2a1838', .8); from(key, 20, 60, .25, '#8aa0ff'); p1.position.set(-1.7, 1.9, 1.3); p1.intensity = 13; p2.position.set(1.9, 1.7, .9); p2.intensity = 12; winM.emissive.set('#ffc66b'); bulb.emissive.set('#ffe2a8'); L = [{ az: -52, el: 20, c: '#ff3fa0' }, { az: 62, el: 20, c: '#28d3ff' }]; }
  };

  /* ---------- helpers that the entries use ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, lerp = (a, b, p) => a + (b - a) * p;
  const S = {
    R, W, H, scene, A, B, dog, van, prod, parts, PM, city, rowR, rowL, corner, arch, leaves, wall, ball, clouds, car, wheels, CM, land, lakeM, foam, sky2, deer, bird, sea, rays3, turtle, podium, props, key, fill, rim, floor, T, clamp, ease, lerp, rad, from, amb, sky, parasol,
    get L() { return L; }, get cam() { return cam; }, tgt: new T.Vector3(),
    reset() {
      for (const o of [city, rowL, rowR, van, A.g, dog, A.head]) o.visible = true;
      for (const o of [B.g, prod, corner, arch, leaves, wall, ball, floor, car, podium, land, deer, bird, sea]) o.visible = false; lakeM.colorWrite = foam.visible = sky2.visible = turtle.visible = rays3.visible = true; sky2.position.x = 0; deer.position.set(0, 0, 0); deer.rotation.y = 0; props.visible = true; car.position.set(0, 0, 0); leaves.scale.set(1, 1, 1); for (const w of wheels) w.rotation.x = 0; for (const k in CM) CM[k].colorWrite = CM[k].depthWrite = true; CM.lamp.emissiveIntensity = 0; CM.paint.envMapIntensity = .75; CM.glass.envMapIntensity = .9;
      city.position.set(0, 0, 0); clouds.position.x = 0; van.position.set(-1.7, 0, -10); van.rotation.y = 0; prod.rotation.set(0, 0, 0); prod.position.set(0, .8, 0);
      for (const p of [A, B]) { p.g.position.set(0, 0, 0); p.g.rotation.set(0, 0, 0); p.g.scale.set(1, 1, 1); p.head.rotation.set(0, 0, 0); p.armL.rotation.set(0, 0, -.2); p.armR.rotation.set(0, 0, .2); p.legL.rotation.x = p.legR.rotation.x = 0; for (const e of p.eyes) e.scale.y = 1; }
      dog.position.set(.85, 0, .15); dog.rotation.y = -.35; dog.head.rotation.set(0, 0, 0);
      for (const p of parts) { p.g.position.set(0, 0, p.z); p.g.rotation.set(0, 0, 0); p.g.visible = true; }
      for (const k in PM) { const m = PM[k]; m.wireframe = false; m.clippingPlanes = null; if (k !== 'glass') { m.transparent = false; m.opacity = 1; m.depthWrite = true; } else m.opacity = .55; }
      wall.position.z = -.95; wall.material.color.set('#e7d8cb'); fill.intensity = rim.intensity = p1.intensity = p2.intensity = 0; winM.emissive.set(0); bulb.emissive.set(0); L = []; key.target.position.set(0, .8, 0); key.castShadow = true; key.shadow.radius = 2; span(13);
      looks.day(); scene.fog = fog; persp.up.set(0, 1, 0); cam = persp;
    },
    lit(n) { L = []; fill.intensity = rim.intensity = 0; looks[n](); },
    studio(c = '#bfe3ea', shadow = .22) { city.visible = van.visible = dog.visible = false; floor.visible = true; floor.material.opacity = shadow; scene.fog = null; bg.set(c); scene.background = bg; span(3); L = []; fill.intensity = rim.intensity = 0; amb('#ffffff', '#d8c4b6', 1.5); from(key, 35, 50, 2.6, '#fff4e0'); },
    /* swap the street for the valley, or for the sea bed */
    valley(lit = 'day') { city.visible = van.visible = dog.visible = A.g.visible = false; land.visible = true; S.lit(lit); if (lit === 'golden') { amb('#ffe0c8', '#a39a8c', 2); fill.intensity = 1.5; } },
    haze(a, b) { fog.near = a; fog.far = b; },
    graze(t) { deer.head.rotation.y = Math.sin(t * .8) * .5; deer.head.rotation.x = Math.sin(t * .5) * .12; },
    flap(t) { for (const a of bird.w) { a.rotation.z = a.k * Math.sin(t * 9) * .6; a.o.rotation.z = a.k * Math.sin(t * 9 - .9) * .5; } },
    dive(t) { city.visible = van.visible = dog.visible = A.g.visible = false; sea.visible = true; sky('#2286ad'); amb('#bdf0ff', '#2a6f86', 1.9); L = []; from(key, 20, 78, 2.2, '#e8fbff'); fill.intensity = rim.intensity = 0; weed.forEach((w, i) => w.rotation.z = Math.sin(t * 1.2 + i) * .16); rays3.children.forEach((r, i) => r.material.opacity = .07 + .05 * Math.sin(t * 1.1 + i * 2)); for (const f of turtle.f) f.rotation.z = f.k * Math.sin(t * 2.2) * .45; },
    school(t, x, y, z, r = 1) { FD.forEach(([a, b, c, s], i) => { const q = a * 6.283 + t * .55, R1 = (2.1 + b * .75) * r; fo.position.set(x + Math.cos(q) * R1 * 1.5, y + c * .75 * r + Math.sin(q * 2) * .25, z + Math.sin(q) * R1); fo.rotation.set(0, -q - Math.PI / 2 + Math.sin(t * 9 + i) * .16, 0); fo.scale.setScalar(s * r); fo.updateMatrix(); fish.setMatrixAt(i, fo.matrix); }); fish.instanceMatrix.needsUpdate = true; },
    /* put the car in the street in place of the people */
    showCar(lamps = 0) { A.g.visible = dog.visible = van.visible = false; car.visible = true; CM.lamp.emissiveIntensity = lamps; },
    lights() { L = []; key.intensity = fill.intensity = rim.intensity = 0; },
    at(px, py, pz, tx, ty, tz, fov = 38, roll = 0) { cam = persp; persp.fov = fov; persp.position.set(px, py, pz); S.tgt.set(tx, ty, tz); persp.lookAt(S.tgt); if (roll) persp.rotateZ(rad(roll)); const d = persp.position.distanceTo(S.tgt); fog.near = d + 22; fog.far = d + 95; },
    /* az: degrees round the subject, 0 = in front. el: degrees above eye line. h: metres of scene that fill the frame height. */
    look(az, el, h, y = 1.4, o = {}) {
      const fov = o.fov || 38, d = h / (2 * Math.tan(rad(fov / 2))), x = o.x || 0, z = o.z || 0; persp.up.set(0, 1, 0); if (el > 85) persp.up.set(-Math.sin(rad(az)), 0, -Math.cos(rad(az)));
      const c = Math.cos(rad(el)); if (Math.abs(Math.sin(rad(az))) * c * d > 4.6) (Math.sin(rad(az)) > 0 ? rowR : rowL).visible = false;
      S.at(x + d * Math.sin(rad(az)) * c, Math.max(.06, y + d * Math.sin(rad(el))), z + d * Math.cos(rad(az)) * c, x, y, z, fov, o.roll || 0);
    },
    ortho(az, el, size, y = 1, x = 0, z = 0) { cam = orth; osize = size; const d = 30, c = Math.cos(rad(el)); orth.up.set(0, 1, 0); if (el > 85) orth.up.set(-Math.sin(rad(az)), 0, -Math.cos(rad(az))); orth.position.set(x + d * Math.sin(rad(az)) * c, y + d * Math.sin(rad(el)), z + d * Math.cos(rad(az)) * c); S.tgt.set(x, y, z); orth.lookAt(S.tgt); scene.fog = null; },
    idle(t, p = A) { p.head.rotation.y = Math.sin(t * .9) * .13; p.head.rotation.x = Math.sin(t * .6) * .04; const b = (t % 2.7) < .13 ? .08 : 1; for (const e of p.eyes) e.scale.y = b; dog.tail.rotation.z = Math.sin(t * 13) * .5; dog.head.rotation.y = Math.sin(t * .8) * .4; p.g.scale.y = 1 + Math.sin(t * 2.2) * .004; },
    walk(t, p = A, k = 7) { const a = Math.sin(t * k) * .55; p.legL.rotation.x = a; p.legR.rotation.x = -a; p.armL.rotation.x = -a * .8; p.armR.rotation.x = a * .8; p.g.position.y = Math.abs(Math.cos(t * k)) * .03; },
    dogwalk(t) { dog.position.y = Math.abs(Math.sin(t * 9)) * .05; dog.tail.rotation.z = Math.sin(t * 14) * .5; },
    explode(e) { for (const p of parts) p.g.position.z = p.z + p.off * e * .85; },
    lay(e) { for (const p of parts) { p.g.position.set(p.fx * e, p.fy * e, p.z * (1 - e)); } },
    pr(t, P = 6, a = .1, b = .84) { return ease(clamp((t / P - a) / (b - a))); },
    draw(w, h) { if (cam === persp) { persp.aspect = w / h; persp.updateProjectionMatrix(); } else { const a = w / h; orth.left = -osize * a / 2; orth.right = osize * a / 2; orth.top = osize / 2; orth.bottom = -osize / 2; orth.updateProjectionMatrix(); } R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true); R.render(scene, cam); }
  };
  return S;
}
