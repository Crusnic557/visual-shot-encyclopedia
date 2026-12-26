/* Page logic: builds the cards, runs one shared 3D renderer for every visible canvas, mixer, scenes, quiz. */
'use strict';
const $ = s => document.querySelector(s), esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let playing = !calm, clock = 0;

/* ---------- mixer ---------- */
const MIX = {
  size: { ews: ['Extreme wide', 'Extreme wide shot', 13, 3.6], ws: ['Wide, full subject', 'Wide full-body shot', 2.5, .95], ms: ['Medium', 'Medium shot from the waist up', 1.05, 1.28], mcu: ['Medium close-up', 'Medium close-up', .74, 1.42], cu: ['Close-up', 'Close-up of the face', .47, 1.53] },
  angle: { eye: ['Eye level', 'eye-level angle', 8, 1], low: ['Low angle', 'low angle looking up', 6, -24], high: ['High angle', 'high angle looking down', 6, 42], top: ['Top-down', 'top-down overhead view, camera pointing straight down', 0, 90], dutch: ['Dutch angle', 'Dutch angle with a tilted horizon', 10, -4, 18], tq: ['Three-quarter', 'three-quarter view', 45, 6], profile: ['Profile', 'profile side view', 90, 0], behind: ['From behind', 'seen from behind', 180, 5] },
  move: { static: ['Static', 'static locked-off camera'], push: ['Push in', 'slow push in'], pull: ['Pull out', 'slow pull out'], orbit: ['Orbit', 'camera orbits around the subject'], pan: ['Pan', 'slow pan from left to right'], truck: ['Truck', 'camera trucks sideways'], crane: ['Crane up', 'crane shot rising up and away'], dzoom: ['Dolly zoom', 'dolly zoom, subject stays the same size while the background stretches'], hand: ['Handheld', 'subtle handheld shake'] },
  on: { person: ['A person'], product: ['A product'], car: ['A car'] },
  light: { day: ['Daylight', 'bright daylight'], golden: ['Golden hour', 'golden hour, low warm sun and long shadows'], night: ['Neon night', 'night, lit by pink and cyan neon'], silh: ['Silhouette', 'backlit silhouette against a bright sky'] }
};
const mx = { on: 'person', size: 'ws', angle: 'low', move: 'orbit', light: 'golden' };
/* product and car framing: height in frame, height to aim at, how far to aim from the middle towards the near side */
const OBJ = {
  person: { sub: 'a courier in a yellow raincoat', place: 'on a colourful city street' },
  product: { sub: 'a small retro film camera', place: 'on a round plinth in a peach studio', half: [.85, .8], ews: [7.5, 1.7, 0], ws: [2.25, .72, 0], ms: [1.4, .78, .5], mcu: [.95, .8, .8], cu: [.55, .78, 1] },
  car: { sub: 'a red two-door sports car', place: 'on a colourful city street', half: [.88, 2.1], ews: [11.5, 2.8, 0], ws: [2.9, .74, 0], ms: [1.9, .74, .5], mcu: [1.25, .72, .8], cu: [.72, .68, 1] }
}, OSAY = { ews: 'Extreme wide shot', ws: 'Full shot', ms: 'Medium shot', mcu: 'Medium close-up', cu: 'Close-up detail' };
function setOn(v) { const was = OBJ[mx.on]; mx.on = v; for (const k of ['sub', 'place']) { const i = $('#m-' + k); if (!i.value.trim() || i.value === was[k]) i.value = OBJ[v][k]; } }
for (const k in MIX) $('#m-' + k).innerHTML = Object.entries(MIX[k]).map(([v, a]) => `<option value="${v}">${a[0]}</option>`).join('');
function mixText() { for (const k in mx) $('#m-' + k).value = mx[k]; const v = i => $('#m-' + i).value.trim(); $('#mixOut').textContent = `${mx.on === 'person' ? MIX.size[mx.size][1] : OSAY[mx.size]} of ${v('sub') || 'the subject'}${v('place') ? ' ' + v('place') : ''}, ${MIX.angle[mx.angle][1]}, ${MIX.move[mx.move][1]}, ${MIX.light[mx.light][1]}${v('style') ? ', ' + v('style') : ''}.`; }
$('#ctl').addEventListener('input', ev => { const k = ev.target.id.slice(2); if (k in mx) { if (k === 'on') setOn(ev.target.value); else mx[k] = ev.target.value; mixV.t0 = clock; } mixText(); mixV.done = 0; });
$('#rnd').onclick = () => { for (const k in MIX) if (k !== 'on') { const o = Object.keys(MIX[k]).filter(v => v !== mx[k]); mx[k] = o[Math.random() * o.length | 0]; } mixV.t0 = clock; mixV.done = 0; mixText(); };
const mixE = { P: 8, still: .1, f(t) {
  const ob = mx.on === 'person' ? null : OBJ[mx.on], [H, Y] = ob ? ob[mx.size] : MIX.size[mx.size].slice(2), [, , AZ, EL, RO = 0] = MIX.angle[mx.angle], p = S.pr(t, 8, .06, .9); let az = AZ, el = EL, h = H, y = Y, x = 0, roll = RO, fov = 38, yaw = 0;
  if (mx.on === 'product') { pd(); S.podium.visible = true; }
  if (mx.light === 'silh') { S.amb('#40283a', '#1a0c14', .35); S.key.intensity = .25; S.sky('#ffb877'); S.CM.paint.envMapIntensity = S.CM.glass.envMapIntensity = .04; } else if (mx.light !== 'day' || mx.on !== 'product') S.lit(mx.light); S.idle(t); if (mx.on === 'car') S.showCar(mx.light === 'day' ? 0 : 1.6);
  if (mx.on === 'car' && mx.size === 'ws') h *= el > 60 ? 1.75 : el > 30 ? 1.3 : 1;
  if (mx.move === 'push') h *= S.lerp(1.6, .85, p); if (mx.move === 'pull') h *= S.lerp(.8, 2.1, p); if (mx.move === 'orbit') az += t / 8 * 360; if (mx.move === 'pan') yaw = S.lerp(17, -17, p); if (mx.move === 'truck') x = S.lerp(-.55, .55, p) * h; if (mx.move === 'crane') { el = Math.min(88, el + 34 * p); h *= S.lerp(1, 2.4, p); } if (mx.move === 'dzoom') fov = S.lerp(12, 84, p);
  if (mx.move === 'hand') { yaw = Math.sin(t * 2.3) * .8 + Math.sin(t * 5.1) * .5; y += Math.sin(t * 3.7) * .012 * h; roll += Math.sin(t * 1.9) * 1.3; }
  const r = S.rad(az), near = ob ? ob[mx.size][2] * (el > 60 ? .4 : 1) : 0, hx = ob ? ob.half[0] * near * Math.sin(r) : 0, hz = ob ? ob.half[1] * near * Math.cos(r) : 0; if (ob && Math.cos(r) < 0 && h > 2.6) S.props.visible = false;
  S.look(az, el, h, y, { fov, roll, x: x * Math.cos(r) + hx, z: -x * Math.sin(r) + hz }); if (yaw) S.cam.rotateOnWorldAxis(new S.T.Vector3(0, 1, 0), S.rad(yaw));
} };

/* ---------- cards ---------- */
$('#lib').innerHTML = CATS.map(([c, n, d]) => `<section id="${c}" data-c="${c}"><h2>${n}</h2><p>${d}</p><div class="grid">${E.filter(v => v.cat === c).map(v => `<article id="e-${v.id}"><button class="pic" data-big="${v.id}" aria-label="Enlarge ${esc(v.name)}"><canvas data-e="${v.id}"></canvas></button><h3>${esc(v.name)}</h3>${v.aka ? `<p class="aka">Also: ${esc(v.aka)}</p>` : ''}${v.def ? `<p>${esc(v.def)}</p><p><b>Good for:</b> ${esc(v.use)}</p>` : `<p class="aka">Uses: ${esc(v.terms)}</p>`}${v.mix ? `<p class="mixup">${esc(v.mix)}</p>` : ''}<div class="say"><span id="s-${v.id}">${esc(v.say)}</span><button data-copy="#s-${v.id}" aria-label="Copy the words for ${esc(v.name)}">Copy</button></div></article>`).join('')}</div></section>`).join('');
$('#chips').innerHTML = [['', 'All ' + E.length], ...CATS].map(([c, n]) => `<button data-cat="${c}" aria-pressed="${!c}">${n}</button>`).join('');
let cur = '';
function filter(jump) { const q = $('#q').value.trim().toLowerCase(); let n = 0; document.querySelectorAll('#lib section').forEach(s => { let k = 0; s.querySelectorAll('article').forEach(a => { const v = byId[a.id.slice(2)], ok = (!cur || v.cat === cur) && (!q || [v.name, v.aka, v.def, v.use, v.say, v.mix, v.terms].join(' ').toLowerCase().includes(q)); a.hidden = !ok; k += ok; }); s.hidden = !k; n += k; }); $('#none').hidden = n > 0; document.querySelectorAll('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cur)); if (jump) $('main').scrollIntoView({ block: 'start' }); }
$('#q').oninput = () => filter(); $('#chips').onclick = ev => { const b = ev.target.closest('button'); if (b) { cur = b.dataset.cat; filter(1); } };

/* ---------- copy ---------- */
let tt; const toast = s => { const o = $('#toast'); o.textContent = s; o.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => o.classList.remove('on'), 1600); };
addEventListener('click', ev => { const b = ev.target.closest('[data-copy]'); if (!b) return; const o = $(b.dataset.copy); navigator.clipboard.writeText(o.textContent).then(() => toast('Copied'), () => { getSelection().selectAllChildren(o); toast('Press Ctrl+C to copy the selected text'); }); });

/* ---------- the shared renderer ---------- */
const views = [], pool = []; const tmp = (i, w, h) => { const c = pool[i] || (pool[i] = document.createElement('canvas')); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
function blurred(w, h, k) { let src = S.R.domElement, sy = S.H - h, cw = w, ch = h, i = 0, f = 1; while (f < k) { const s = Math.min(2, k / f), nw = Math.max(2, cw / s), nh = Math.max(2, ch / s), [c, x] = tmp(i++, nw, nh); x.drawImage(src, 0, sy, cw, ch, 0, 0, c.width, c.height); src = c; sy = 0; cw = c.width; ch = c.height; f *= s; } while (cw * 2 < w) { const [c, x] = tmp(i++, cw * 2, ch * 2); x.drawImage(src, 0, sy, cw, ch, 0, 0, c.width, c.height); src = c; sy = 0; cw = c.width; ch = c.height; } return [src, sy, cw, ch]; }
function shot(x, G, fn, t, o = {}) {
  const X = o.x || 0, Y = o.y || 0, w = Math.round(o.w || G.w), h = Math.round(o.h || G.h); S.reset(); fn(t); S.draw(w, h);
  x.save(); if (o.clip) { x.beginPath(); o.clip(x); x.clip(); } x.globalAlpha = o.a ?? 1; let src = S.R.domElement, sy = S.H - h, sw = w, sh = h;
  const k = o.blur ? 1 + (o.blur - 1) * h / 330 : 1; if (k > 1.15) [src, sy, sw, sh] = blurred(w, h, k);
  if (o.mask) { const [c, q] = tmp(20, w, h); q.drawImage(src, 0, sy, sw, sh, 0, 0, w, h); const g = q.createLinearGradient(0, 0, 0, h); o.mask.forEach(([a, b]) => g.addColorStop(a, `rgba(0,0,0,${b})`)); q.globalCompositeOperation = 'destination-in'; q.fillStyle = g; q.fillRect(0, 0, w, h); src = c; sy = 0; sw = w; sh = h; }
  if (o.smear > 3) for (let i = 0; i < 18; i++) { x.globalAlpha = 1 / (i + 1); x.drawImage(src, 0, sy, sw, sh, X + (i / 17 - 1) * o.smear, Y, w + o.smear, h); } else x.drawImage(src, 0, sy, sw, sh, X, Y, w, h);
  x.restore();
}
/* the little map: samples the example's own camera path, so it can never disagree with the picture */
function map(G, ent, t, v) {
  const x = G.x, m = ent.m, z = G.h * .36, X = G.h * .045, Y = G.h - z - X, u = G.u; x.save(); x.beginPath(); x.roundRect(X, Y, z, z, u * 3); x.fillStyle = 'rgba(14,42,50,.9)'; x.fill(); x.clip(); x.translate(X + z / 2, Y + z / 2);
  if (m.startsWith('light')) { const sd = m === 'lightside', r = z * .36; tri(x, sd ? r : 0, sd ? 0 : r, sd ? -1 : 0, sd ? 0 : -1, u * 3.4); for (const l of S.L) { const a = S.rad(l.az), b = S.rad(l.el), q = sd ? Math.cos(b) * Math.cos(a) : Math.sin(a) * Math.max(.75, Math.cos(b)), p = sd ? -Math.sin(b) : Math.cos(a) * Math.max(.75, Math.cos(b)); x.strokeStyle = l.c; x.globalAlpha = .75; x.lineWidth = u * 1.1; x.beginPath(); x.moveTo(q * r, p * r); x.lineTo(q * r * .34, p * r * .34); x.stroke(); x.globalAlpha = 1; dot(x, q * r, p * r, u * 3.4, '#e8472f'); } dot(x, 0, 0, u * 3.2, K.yel); return x.restore(); }
  const P = ent.P, s = m === 'side', V = new S.T.Vector3(), get = q => { S.reset(); ent.f(q); const c = S.cam.position, d = S.cam.getWorldDirection(V), a = S.A.g.position; return s ? [c.z, -c.y, d.z, -d.y, a.z, -1] : [c.x, c.z, d.x, d.z, a.x, a.z]; };
  if (!v.path) { v.path = []; for (let i = 0; i <= 40; i++) v.path.push(get(i / 40 * P * .999)); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of v.path) for (const [i, j] of [[0, 1], [4, 5]]) { const px = Math.max(-30, Math.min(30, p[i])); a = Math.min(a, px); b = Math.max(b, px); c = Math.min(c, p[j]); d = Math.max(d, p[j]); } if (s) d = Math.max(d, 0); v.box = [(a + b) / 2, (c + d) / 2, Math.max(b - a, d - c, 2) * 1.5]; }
  const [cx, cy, sz] = v.box, k = z / sz, f = (a, b) => [(a - cx) * k, (b - cy) * k]; if (s) { x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(-z, f(0, 0)[1], z * 2, u * .8); }
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = u * .8; x.setLineDash([u * 1.8, u * 1.8]); x.beginPath(); v.path.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...f(p[0], p[1]))); x.stroke(); x.setLineDash([]);
  const p = get(t), a = f(p[4], p[5]); if (s) { const top = f(p[4], -1.7), bot = f(p[4], 0); x.strokeStyle = K.yel; x.lineCap = 'round'; x.lineWidth = Math.max(u * 2.6, k * .4); x.beginPath(); x.moveTo(top[0], top[1] + x.lineWidth / 2); x.lineTo(bot[0], bot[1] - x.lineWidth / 2); x.stroke(); } else dot(x, a[0], a[1], u * 3.2, K.yel); tri(x, ...f(p[0], p[1]), p[2], p[3], u * 3.6); x.restore();
}
function tri(x, a, b, dx, dy, r) { const n = Math.hypot(dx, dy); x.save(); x.translate(a, b); if (n < .12) { x.strokeStyle = '#fff'; x.lineWidth = r * .4; x.strokeRect(-r * .7, -r * .7, r * 1.4, r * 1.4); return x.restore(); } x.rotate(Math.atan2(dy, dx)); x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(r * 5, -r * 1.9); x.lineTo(r * 5, r * 1.9); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(r * 1.1, 0); x.lineTo(-r * .9, -r); x.lineTo(-r * .9, r); x.fill(); x.restore(); }
function film(v, t, ent = v.ent) {
  const cv = v.cv, w = Math.min(v.max || 640, Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2))) || 480, h = Math.round(w * 9 / 16); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const x = v.x, G = { x, w, h, u: h / 100, shot: (fn, q, o) => shot(x, G, fn, q, o) }; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.setLineDash([]); x.lineCap = 'butt'; x.textAlign = 'left';
  if (ent.d) ent.d(G, t); else G.shot(ent.f, t); if (ent.o) ent.o(G, t); if (ent.m && !v.nomap) map(G, ent, t, v);
}
const view = (cv, ent, o = {}) => { const v = { cv, ent, x: cv.getContext('2d'), t0: 0, on: false, done: 0, ...o }; views.push(v); cv._v = v; return v; };
const mixV = view($('#mixCv'), mixE, { max: 1280 });
document.querySelectorAll('canvas[data-e]').forEach(c => view(c, byId[c.dataset.e]));

/* ---------- scenes ---------- */
let rec = 0; const LONG = new Set(['pull', 'crane', 'explode', 'fpv', 'whip']);
const recE = { P: 1, d(g, t) { let a = 0, i = 0; const s = RECIPES[rec].s; while (i < s.length - 1 && t >= a + s[i][2]) a += s[i++][2]; const [id, , len] = s[i], ent = typeof id === 'string' ? byId[id] : { f: id, P: 6 }, q = LONG.has(id) ? (t - a) / len * ent.P * .97 : t - a; ent.d ? ent.d(g, q) : g.shot(ent.f, q); document.querySelectorAll('#shots button').forEach((b, k) => { b.setAttribute('aria-current', k === i); b.lastChild.style.width = k < i ? '100%' : k > i ? 0 : (t - a) / len * 100 + '%'; }); } };
const recV = view($('#recCv'), recE, { max: 1000 });
function pick(i) { rec = i; const r = RECIPES[i]; recE.P = r.s.reduce((a, b) => a + b[2], 0); recV.t0 = clock; recV.done = 0; $('#recT').innerHTML = RECIPES.map((q, k) => `<button data-r="${k}" aria-pressed="${k === i}">${q.n}</button>`).join(''); $('#recW').textContent = r.w; $('#recP').textContent = r.p; $('#shots').innerHTML = r.s.map((q, k) => `<li><button data-s="${k}"><b>${q[1]}</b><span>${q[3]}</span><i></i></button></li>`).join(''); }
$('#recT').onclick = ev => { const b = ev.target.closest('button'); if (b) pick(+b.dataset.r); };
$('#shots').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; let a = .01; for (let i = 0; i < +b.dataset.s; i++) a += RECIPES[rec].s[i][2]; recV.t0 = clock - a; if (!playing && S) film(recV, a + .4); }; pick(0);

/* ---------- quiz ---------- */
const Q = E.filter(v => v.f && v.quiz !== 0 && ['size', 'angle', 'view', 'move', 'light'].includes(v.cat)); let ans, right = 0, asked = 0, bag = [];
const quizV = view($('#quizCv'), Q[0], { max: 1000, nomap: 1 }), mixUp = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
function ask() { if (!bag.length) bag = mixUp([...Q]); ans = bag.pop(); quizV.ent = ans; quizV.t0 = clock; quizV.done = 0; const o = mixUp([ans, ...mixUp(Q.filter(v => v.cat === ans.cat && v !== ans)).slice(0, 3)]); $('#opts').innerHTML = o.map(v => `<button data-a="${v.id}">${esc(v.name)}</button>`).join(''); $('#fb').textContent = asked ? `${right} right out of ${asked}` : ''; }
$('#opts').onclick = ev => { const b = ev.target.closest('button'); if (!b || b.parentNode.dataset.k === ans.id) return; b.parentNode.dataset.k = ans.id; asked++; const ok = b.dataset.a === ans.id; right += ok; if (!ok) b.className = 'n'; $(`#opts [data-a="${ans.id}"]`).className = 'y'; $('#fb').textContent = `${ok ? 'Yes.' : 'Not this time. It is: ' + ans.name + '.'} ${ans.def} ${right} right out of ${asked}.`; };
$('#next').onclick = () => { delete $('#opts').dataset.k; ask(); }; ask();

/* ---------- enlarge ---------- */
const dlg = $('#big'), bigV = { cv: $('#bigCv'), x: $('#bigCv').getContext('2d'), max: 1280 }; let big = null, bt = 0, bplay = true;
$('#lib').addEventListener('click', ev => { const b = ev.target.closest('[data-big]'); if (!b || !S) return; big = byId[b.dataset.big]; bigV.path = null; bt = 0; bplay = !calm; $('#bigP').textContent = bplay ? 'Pause' : 'Play'; $('#bigN').textContent = big.name; $('#bigD').textContent = big.def || big.say; dlg.showModal(); film(bigV, 0, big); });
$('#bigX').onclick = () => dlg.close(); dlg.addEventListener('close', () => { big = null; views.forEach(v => v.done = 0); }); dlg.onclick = ev => { if (ev.target === dlg) dlg.close(); };
$('#bigP').onclick = () => { bplay = !bplay; $('#bigP').textContent = bplay ? 'Pause' : 'Play'; }; $('#bigR').oninput = ev => { bplay = false; $('#bigP').textContent = 'Play'; bt = ev.target.value / 1000 * big.P * .999; film(bigV, bt, big); };
const setPause = () => $('#pause').textContent = playing ? 'Pause all' : 'Play all'; $('#pause').onclick = () => { playing = !playing; setPause(); }; setPause();

/* ---------- main loop ---------- */
let last = 0, idx = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (big) { if (bplay) { bt = (bt + dt) % big.P; $('#bigR').value = bt / big.P * 1000; film(bigV, bt, big); } return; }
  if (playing) clock += dt; const on = views.filter(v => v.on && (playing || !v.done)); if (!on.length) return; const t0 = performance.now(); let n = 0;
  while (n < on.length && (n === 0 || performance.now() - t0 < 11)) { const v = on[idx++ % on.length]; n++; const P = v.ent.P; film(v, playing || clock > v.t0 ? (((clock - v.t0) % P) + P) % P   : P * (v.ent.still || .5)); v.done = 1; }
}
function start3d() {
  try { if (window.no3d || !window.THREE) throw 0; S = makeStage(); } catch (err) { const n = $('#note'); n.hidden = false; n.textContent = 'The moving examples need 3D graphics, which did not load in this browser. The words all still work. Try reloading, or open the page in Chrome or Edge.'; return; }
  const io = new IntersectionObserver(es => es.forEach(q => { const v = q.target._v; if (q.isIntersecting && !v.on) { v.t0 = clock; v.done = 0; } v.on = q.isIntersecting; }), { rootMargin: '60px' }); views.forEach(v => io.observe(v.cv));
  addEventListener('resize', () => views.forEach(v => v.done = 0)); requestAnimationFrame(q => { last = q; frame(q); });
}
/* keep what was typed or chosen when the page is updated while open */
window.claude?.hot?.snapshot(() => ({ mx: { ...mx }, f: ['sub', 'place', 'style'].map(i => $('#m-' + i).value), q: $('#q').value, cur, rec }));
const boot = d => { if (d?.mx) { for (const k in mx) if (d.mx[k] in MIX[k]) mx[k] = d.mx[k];['sub', 'place', 'style'].forEach((i, k) => $('#m-' + i).value = d.f[k]); $('#q').value = d.q; cur = d.cur; if (d.rec) pick(d.rec); filter(); } mixText(); };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {}); mixText();
