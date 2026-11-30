/* scene.js — Three.js r128: kraliyet balkonu, masa, krallık, hava döngüsü */
(function () {
"use strict";
const T = THREE, PI = Math.PI;
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();

const R = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R.setSize(innerWidth, innerHeight);
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
document.getElementById("stage").appendChild(R.domElement);
const S = new T.Scene(); S.fog = new T.FogExp2(0xa8603f, 0.0062);
const C = new T.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 700);

/* ---------- yardımcılar ---------- */
const M = (c, r = .8, m = 0, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o));
const mk = (geo, mat, x, y, z, p) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (p || S).add(o); return o; };
const Bx = (w, h, d) => new T.BoxGeometry(w, h, d), Cy = (a, b, h, s = 20) => new T.CylinderGeometry(a, b, h, s), Sp = (r) => new T.SphereGeometry(r, 16, 12);
function tex(w, h, draw, rep) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t;
}
const woodT = tex(512, 256, (g, w, h) => { g.fillStyle = "#3b2314"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${rr(20, 70) | 0},${rr(10, 36) | 0},6,${rr(.15, .5)})`; g.lineWidth = rr(.5, 3); const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rr(-8, 8), w * .6, y + rr(-8, 8), w, y + rr(-5, 5)); g.stroke(); } }, [3, 1]);
const stoneT = (a, b) => tex(512, 512, (g, w, h) => { g.fillStyle = "#26231f"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) { let x = -(y % 2) * 32; while (x < w) { const bw = 60 + rnd() * 50, v = 66 + rnd() * 34 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 10})`; g.fillRect(x + 2, y * 64 + 2, bw - 4, 60); x += bw; } }
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .18})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [a, b]);
const roofT = tex(256, 256, (g, w, h) => { g.fillStyle = "#4a505c"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) { let x = -(y % 2) * 16; while (x < w) { const v = 80 + rnd() * 40 | 0; g.fillStyle = `rgb(${v},${v + 4},${v + 14})`; g.fillRect(x + 1, y * 32 + 1, 30, 30); x += 32; } }
  for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .15})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [3, 3]);
const paperT = (base) => tex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(110,70,20,${rnd() * .08})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, rr(8, 40), 0, 7); g.fill(); }
  g.fillStyle = "rgba(60,35,12,.5)"; for (let y = 40; y < 220; y += 16) g.fillRect(36, y, rr(100, 180), 2); });
const mapT = tex(512, 352, (g, w, h) => { g.fillStyle = "#d3bb86"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,70,20,${rnd() * .07})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, rr(10, 50), 0, 7); g.fill(); }
  g.strokeStyle = "#4f6f86"; g.lineWidth = 9; g.beginPath(); g.moveTo(40, 300); g.bezierCurveTo(180, 120, 300, 320, 470, 60); g.stroke();
  g.strokeStyle = "#5a3d1a"; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(60, 60); g.bezierCurveTo(200, 200, 300, 80, 440, 280); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#7a1118"; [[110, 110], [250, 230], [390, 130], [330, 300]].forEach(([x, y]) => { g.fillRect(x - 7, y - 7, 14, 14); });
  g.strokeStyle = "#3b2a14"; g.lineWidth = 3; g.strokeRect(12, 12, w - 24, h - 24); });
const sealT = tex(128, 128, (g) => { const r = g.createRadialGradient(50, 44, 6, 64, 64, 62); r.addColorStop(0, "#b3262e"); r.addColorStop(1, "#5a0c14"); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
  g.strokeStyle = "rgba(240,190,170,.55)"; g.lineWidth = 3; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.stroke(); g.fillStyle = "rgba(240,190,170,.7)"; g.font = "700 64px serif"; g.textAlign = "center"; g.fillText("V", 64, 86); });
const bannerT = tex(128, 256, (g, w, h) => { g.fillStyle = "#6b1119"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a24a"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = "#c9a24a"; g.beginPath(); g.moveTo(64, 70); g.lineTo(100, 100); g.lineTo(64, 170); g.lineTo(28, 100); g.closePath(); g.fill(); g.fillStyle = "#6b1119"; g.fillRect(58, 84, 12, 70); });
const glowT = tex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const cloudT = tex(256, 96, (g, w, h) => { for (let i = 0; i < 26; i++) { const x = rr(30, w - 30), y = rr(30, h - 30), r = g.createRadialGradient(x, y, 0, x, y, rr(18, 40)); r.addColorStop(0, "rgba(255,255,255,.35)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); } });

const gold = M(0xc9a24a, .35, .65, { emissive: 0x1a1204 }), steel = M(0xb8bcc4, .3, .7), cream = M(0xe8d9b0, .85), wax = M(0x7a1118, .4);
const dark = M(0x1c1612, .7), leather = M(0x3a2312, .8), metals = [];
const envF = (a, b) => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; };
const side = envF("#4a4a78", "#f0a050"), env = new T.CubeTexture([side, side, envF("#1a2040", "#4a4a78"), envF("#2a1a10", "#3a2414"), side, side]); env.needsUpdate = true;
gold.metalness = .9; gold.roughness = .3; steel.metalness = .95; steel.roughness = .22;

/* ---------- gökyüzü, güneş/ay, yıldız, bulut ---------- */
const skyU = { top: { value: new T.Color() }, hor: { value: new T.Color() }, flash: { value: 0 } };
S.add(new T.Mesh(new T.SphereGeometry(450, 24, 16), new T.ShaderMaterial({ uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "uniform vec3 top;uniform vec3 hor;uniform float flash;varying float h;void main(){vec3 c=mix(hor,top,pow(clamp(h,0.,1.),.55));gl_FragColor=vec4(c+flash*vec3(.5,.55,.7)*(1.-clamp(h,0.,1.)*.5),1.);}" })));
const disc = (col, r) => { const m = new T.Mesh(new T.CircleGeometry(r, 32), new T.MeshBasicMaterial({ color: col, transparent: true, fog: false, depthWrite: false })); S.add(m); return m; };
const sunM = disc(0xff9a4a, 26), moonM = disc(0xdfe6f5, 9);
const sg = new T.BufferGeometry(), sp = []; for (let i = 0; i < 800; i++) { const a = rnd() * PI * 2, e = rr(.05, 1.4); sp.push(Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420 - 60); }
sg.setAttribute("position", new T.Float32BufferAttribute(sp, 3));
const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); S.add(stars);
const clouds = []; for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.PlaneGeometry(190, 60), new T.MeshBasicMaterial({ map: cloudT, transparent: true, fog: false, depthWrite: false })); m.position.set(rr(-200, 200), rr(70, 130), rr(-330, -200)); m.rotation.x = .25; S.add(m); clouds.push(m); }

/* ---------- ışıklar ---------- */
const hemi = new T.HemisphereLight(0xffc89a, 0x1a1530, .5); S.add(hemi);
const sunL = new T.DirectionalLight(0xffa050, 1.5); sunL.position.set(-20, 8, -25); sunL.castShadow = true;
Object.assign(sunL.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, near: 1, far: 70 }); sunL.shadow.mapSize.set(1024, 1024); S.add(sunL, sunL.target);
const fillL = new T.DirectionalLight(0xffd2a0, .5); fillL.position.set(4, 8, 14); S.add(fillL);
const moonL = new T.DirectionalLight(0x8fa8ff, 0); moonL.position.set(15, 22, -20); S.add(moonL);
const flashL = new T.PointLight(0xcbdcff, 0, 160); flashL.position.set(0, 40, -60); S.add(flashL);

const flames = [];
/* ---------- balkon ---------- */
const stone = M(0xffffff, .95, 0, { map: stoneT(4, 1) });
mk(Bx(34, .5, 20), M(0xffffff, .95, 0, { map: stoneT(8, 5) }), 0, -2.85, 0);
mk(Bx(34, 1.3, .9), stone, 0, -1.15, -6);                                      /* korkuluk */
mk(Bx(35, .22, 1.3), M(0x6c665c, .9), 0, -.38, -6);
for (let i = -15; i <= 15; i++) mk(Cy(.17, .22, .55, 10), M(0x7a746a, .9), i * 1, -.85, -5.6);
[-12, 12].forEach((x, i) => {                                                  /* sütunlar + flama + meşale */
  mk(Cy(.95, 1.1, 14, 16), M(0xffffff, .95, 0, { map: stoneT(1, 5) }), x, 4.2, -6); mk(Cy(1.35, 1.35, .5, 16), M(0x6c665c, .9), x, -2.3, -6); mk(Cy(1.3, 1.1, .6, 16), M(0x6c665c, .9), x, 11.3, -6);
  const b = mk(new T.PlaneGeometry(1.7, 3.4), new T.MeshStandardMaterial({ map: bannerT, side: T.DoubleSide, roughness: .9 }), x * .84, 5.3, -4.9); b.userData.sway = i;
  const t = mk(Cy(.07, .12, .8, 8), M(0x2a1a0e), x * .78, 1.6, -5.1); fire(x * .78, 2.15, -5.1, .14, 3.2);
});

/* ---------- ateşler (mum/meşale) ---------- */
function fire(x, y, z, r, inten) {
  const m = new T.Mesh(new T.ConeGeometry(r, r * 3.2, 8), new T.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .95, fog: false })); m.position.set(x, y, z); S.add(m);
  const l = new T.PointLight(0xff9a3c, inten, 16, 2); l.position.set(x, y + .2, z); S.add(l); flames.push({ m, l, b: inten, p: rnd() * 9 });
}

/* ---------- masa ---------- */
const desk = new T.Group(); S.add(desk);
const wd = M(0xffffff, .5, 0, { map: woodT, color: 0xcdb7a0 });
mk(Bx(15, .4, 6.4), wd, 0, -.2, 0, desk); mk(Bx(15.6, .14, 6.9), gold, 0, -.42, 0, desk);
mk(Bx(15, 1.6, .3), wd, 0, -1.2, 3.1, desk); mk(Bx(15.2, .1, .4), gold, 0, -.55, 3.2, desk);
[-7, 7].forEach(x => [-2.7, 2.7].forEach(z => mk(Bx(.7, 2.4, .7), wd, x, -1.7, z, desk)));
mk(Bx(13.2, .03, 4.8), M(0x24090f, 1), 0, .01, -.2, desk).scale.y = .6;       /* bordo masa örtüsü şeridi */

const items = {}, hits = [];
function grp(x, z, ry = 0) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g); return g; }
function item(g, id) {                                                          /* yalnızca bu obje için malzeme kopyası + isabet kutusu */
  g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (o.material.metalness > .6) { o.material.envMap = env; metals.push(o.material); } } });

  g.traverse(o => { if (o.isMesh) { o.userData.grp = g; hits.push(o); } }); g.userData.id = id; items[id] = g;
}
/* Sütuna çakılmış küçük ziyaretçi notu panosu: tıklanınca ortak duvar defteri açılır. */
{
  // Panoyu sol sütunun kameraya bakan yüzüne, görünür yüksekliğe taşı.
  const g = grp(-11.25, -4.55, 0);
  g.position.y = 3.35;
  const boardMat = M(0x2b160f, .9), paperMat = M(0xffffff, .95, 0, { map: paperT("#ead9ad") });
  mk(Bx(2.05, 1.78, .18), boardMat, 0, 0, 0, g);
  mk(Bx(1.91, 1.64, .045), gold, 0, 0, .115, g);
  mk(new T.PlaneGeometry(1.78, 1.50), paperMat, 0, -.035, .145, g);
  const labelTex = tex(512, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#6b1119"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#f1d58e"; c.font = "bold 48px Georgia"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("NOT BIRAK", w / 2, h / 2);
  });
  const labelMat = new T.MeshBasicMaterial({ map: labelTex, transparent: false, toneMapped: false });
  mk(new T.PlaneGeometry(1.45, .36), labelMat, 0, .47, .18, g);
  mk(Sp(.10), wax, 0, .69, .19, g);
  const lineMat = M(0x7a5b32, .95);
  [-.12, -.27, -.42].forEach((y, i) => mk(Bx(1.05 - (i % 2) * .14, .025, .014), lineMat, 0, y, .18, g));
  // Geniş görünmez hit alanı, çerçevenin tamamından tıklanabilsin.
  const hitMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0, colorWrite: false, depthWrite: false, side: T.DoubleSide });
  mk(new T.PlaneGeometry(2.25, 2.0), hitMat, 0, 0, .24, g);
  item(g, "wallnote");
}

/* parşömen */
{ const g = grp(-5.7, -1.2, .3); const sc = mk(Cy(.3, .3, 2.3, 20), M(0xffffff, .85, 0, { map: paperT("#d9c28a") }), 0, .32, 0, g); sc.rotation.z = PI / 2;
  [-1.2, 1.2].forEach(x => mk(Cy(.12, .12, .16, 12), gold, x, .32, 0, g).rotation.z = PI / 2); item(g, "parsomen"); }
/* kraliyet mührü */
{ const g = grp(3.0, -.9); mk(Cy(.62, .7, .14, 24), gold, 0, .07, 0, g); mk(Cy(.2, .26, .8, 14), leather, 0, .55, 0, g); mk(Sp(.26), gold, 0, 1.05, 0, g);
  mk(Cy(.5, .5, .06, 28), wax, -1.3, .03, .2, g); const d = mk(new T.CircleGeometry(.42, 28), M(0xffffff, .4, 0, { map: sealT }), -1.3, .07, .2, g); d.rotation.x = -PI / 2; item(g, "muhur"); }
/* harita */
{ const g = grp(-3.1, .2, -.1); mk(Bx(3.4, .03, 2.35), M(0xffffff, .9, 0, { map: mapT }), 0, .02, 0, g);
  [[-1.5, -1], [1.5, 1]].forEach(([x, z]) => mk(Sp(.17), gold, x, .17, z, g)); item(g, "harita"); }
/* kılıç: sivri uçlu kenar profilli uzun kılıç */
{ const g = grp(1.2, 2.35, -.03);
  const bs = new T.Shape(); bs.moveTo(0, -.15); bs.lineTo(2.9, -.115); bs.lineTo(3.75, 0); bs.lineTo(2.9, .115); bs.lineTo(0, .15); bs.closePath();
  const bg = new T.ExtrudeGeometry(bs, { depth: .05, bevelEnabled: false }); bg.rotateX(-PI / 2);
  mk(bg, steel, 0, .04, 0, g); mk(Bx(3.1, .03, .05), M(0x8a8f99, .25, .95), 1.55, .095, 0, g);
  mk(Bx(.16, .1, 1.1), gold, -.04, .09, 0, g); [-.55, .55].forEach(z => mk(Sp(.085), gold, -.04, .09, z, g)); mk(Bx(.2, .06, .3), gold, .05, .09, 0, g);
  const gr = mk(Cy(.055, .06, .85, 12), leather, -.55, .09, 0, g); gr.rotation.z = PI / 2; for (let i = 0; i < 6; i++) mk(new T.TorusGeometry(.062, .012, 6, 12), M(0x1a0f08, .8), -.2 - i * .13, .09, 0, g).rotation.y = PI / 2;
  mk(Sp(.14), gold, -1.05, .09, 0, g).scale.set(.6, 1, 1); item(g, "kilic"); }
/* kitap */
{ const g = grp(-1.6, -1.6, .12); [[2.2, .38, 1.6, 0x4a1219, 0], [1.9, .3, 1.4, 0x1c2a4a, .38], [1.7, .26, 1.2, 0x3a2a14, .68]].forEach(([w, h, d, c, y], i) => { mk(Bx(w, h, d), M(c, .6), 0, y + h / 2, 0, g); mk(Bx(w - .1, h - .1, d + .04), cream, 0, y + h / 2, 0, g); mk(Bx(w + .03, h, .1), M(c, .6), 0, y + h / 2, -d / 2, g); mk(Bx(w + .04, .04, d + .04), gold, 0, y + h * .8, 0, g).scale.x = .98; });
  mk(Bx(1.5, .02, .9), gold, .1, .97, 0, g); item(g, "kitap"); }
/* taç */
{ const g = grp(.7, -1.9); mk(Cy(.75, .8, .24, 24), M(0x3a0a12, .9), 0, .12, 0, g);
  const base = mk(new T.TorusGeometry(.6, .12, 10, 28), gold, 0, .55, 0, g); base.rotation.x = PI / 2;
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, x = Math.cos(a) * .6, z = Math.sin(a) * .6; mk(new T.ConeGeometry(.13, .55, 8), gold, x, .9, z, g); mk(Sp(.1), M(0x9b1c2a, .25, .5, { emissive: 0x2a0408 }), x, 1.22, z, g); } item(g, "tac"); }
/* mektup */
{ const g = grp(4.9, .7, .2); mk(Bx(2, .05, 1.35), cream, 0, .03, 0, g);
  const f = new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-1, 0), new T.Vector2(1, 0), new T.Vector2(0, -.7)])), M(0xbfa86c, .85, 0, { side: T.DoubleSide })); f.rotation.x = -PI / 2; f.position.set(0, .07, -.675); f.castShadow = true; g.add(f);
  mk(Cy(.2, .2, .05, 20), wax, 0, .1, -.05, g); item(g, "mektup"); }
/* kalkan: Mia Entertainment sitesine açılır (içerik yerine doğrudan bağlantı) */
{ const g = grp(5.0, -1.7, -.15); g.position.y = 1.1; g.rotation.x = -.2;
  const sh = (k) => { const q = new T.Shape(); q.moveTo(-.7 * k, .85 * k); q.lineTo(.7 * k, .85 * k); q.lineTo(.7 * k, 0); q.quadraticCurveTo(.7 * k, -.7 * k, 0, -1.1 * k); q.quadraticCurveTo(-.7 * k, -.7 * k, -.7 * k, 0); q.closePath(); return q; };
  mk(new T.ExtrudeGeometry(sh(1.07), { depth: .06, bevelEnabled: false }), gold, 0, -.01, -.03, g);
  mk(new T.ExtrudeGeometry(sh(1), { depth: .1, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 }), M(0x6b1119, .5, .2), 0, 0, 0, g);
  const vt = tex(128, 160, (c, w, h) => { c.strokeStyle = "#c9a24a"; c.lineCap = "round"; c.lineWidth = 16; c.beginPath(); c.moveTo(24, 26); c.lineTo(64, 128); c.lineTo(104, 26); c.stroke(); });
  mk(new T.PlaneGeometry(1.0, 1.25), new T.MeshStandardMaterial({ map: vt, transparent: true, roughness: .4, metalness: .5, emissive: 0x2a1c06, emissiveMap: vt }), 0, .1, .16, g).castShadow = false;
  mk(Sp(.13), gold, 0, .55, .17, g); [-1, 1].forEach(sx => mk(Bx(.07, .9, .07), M(0x2a1a0e), sx * .25, -.55, -.32, g).rotation.x = .4); item(g, "kalkan"); }

/* süsler (tıklanmaz): mumlar, hokka+tüy kalem, kadeh, hokka */
[[-6.4, -2.2, 1], [6.3, -2, 1.3]].forEach(([x, z, h]) => { const g = grp(x, z); mk(Cy(.34, .38, .07), gold, 0, .04, 0, g); mk(Cy(.15, .15, h, 14), cream, 0, .07 + h / 2, 0, g); fire(x, .3 + h, z, .09, 1.6); });
{ const g = grp(5.6, 1.9); mk(Cy(.26, .32, .34), dark, 0, .17, 0, g); mk(Cy(.01, .035, 1.9, 6), M(0xf2ede0, .9), .5, .95, 0, g).rotation.z = -.5; }
{ const g = grp(-6.2, 1.5); mk(Cy(.3, .34, .06), gold, 0, .03, 0, g); mk(Cy(.06, .06, .5), gold, 0, .3, 0, g); mk(Cy(.36, .2, .45, 24), gold, 0, .78, 0, g); }

/* ---------- krallık ---------- */
const gy = z => -6 + Math.max(0, -z - 34) * .032, dm = new T.Object3D();
const gGeo = new T.PlaneGeometry(560, 400); gGeo.rotateX(-PI / 2); gGeo.translate(0, 0, -200);
for (let i = 0; i < gGeo.attributes.position.count; i++) gGeo.attributes.position.setY(i, gy(gGeo.attributes.position.getZ(i)));
S.add(new T.Mesh(gGeo, M(0x4a4034, 1, 0, { map: stoneT(30, 24) })));
const col = new T.Color(), chim = [], bend = z => Math.sin(z * .045) * 9;
const wallColors = [0xe6dcc0, 0xd9bf8a, 0xc9bca6, 0xd9b9a0, 0xeee6d2, 0xcdb78f];
const roofColors = [0xa9553a, 0x8e4331, 0x7a3b2c, 0x5f5e66, 0x6b4a3a, 0x4c4a50];
const thatchColors = [0xb89a5a, 0xa58b4e, 0x9a8250, 0xc2a766];
const timberColors = [0x2d1b0f, 0x3b2414, 0x241810, 0x33200f];
const shutterColors = [0x3d5a3a, 0x6a2a22, 0x2f4a66, 0x5a3a1c];
const windowDark = M(0x211a18, .65), windowGlow = M(0xf0a34c, .45, .05, { emissive: 0x6b3210 });

/* ---- Orta çağ evleri: ahşap iskeletli cephe, çıkmalı üst kat, dik çatı, taş temel ----
   Tüm parçalar malzeme başına tek geometride birleştirilir (yüzlerce ev için hafif kalır). */
const plasterT = tex(256, 256, (g, w, h) => { g.fillStyle = "#e9e9e9"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${rnd() < .5 ? "90,70,40" : "255,255,255"},${rnd() * .09})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, rr(6, 34), 0, 7); g.fill(); }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .07})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [1, 1]);
const timberT = tex(128, 128, (g, w, h) => { g.fillStyle = "#d2d2d2"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(0,0,0,${rr(.08, .3)})`; g.lineWidth = rr(.5, 2); const x = rnd() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rr(-6, 6), h * .3, x + rr(-6, 6), h * .6, x + rr(-4, 4), h); g.stroke(); } }, [1, 1]);
const tileT = tex(128, 128, (g, w, h) => { g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) { for (let x = -(y % 2) * 8; x < w; x += 16) { const v = 150 + rnd() * 70 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x + 1, y * 16, 14, 14); g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(x + 1, y * 16 + 13, 14, 3); } } }, [1, 1]);
const thatchT = tex(128, 128, (g, w, h) => { g.fillStyle = "#b4b4b4"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { const v = 110 + rnd() * 120 | 0; g.strokeStyle = `rgba(${v},${v},${v},.8)`; g.lineWidth = rr(.6, 1.8); const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-3, 3), y + rr(8, 22)); g.stroke(); }
  g.fillStyle = "rgba(0,0,0,.18)"; for (let y = 20; y < h; y += 32) g.fillRect(0, y, w, 3); }, [1, 1]);
const hm = (map, r, o) => new T.MeshStandardMaterial(Object.assign({ map, color: 0xffffff, roughness: r, metalness: 0, vertexColors: true }, o || {}));
const hPlaster = hm(plasterT, .95), hTimber = hm(timberT, .9), hStone = hm(stoneT(1, 1), .98, { emissive: 0x2a2620 }), hTile = hm(tileT, .85), hThatch = hm(thatchT, 1);

/* Birim üçgen prizma (genişlik 1, yükseklik 1, uzunluk 1; tabanı y=0) — rof() ölçekleyerek çatı yapar. */
const gable = (() => { const sh = new T.Shape(); sh.moveTo(-.5, 0); sh.lineTo(.5, 0); sh.lineTo(0, 1); sh.closePath();
  const g = new T.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); g.computeVertexNormals(); return g; })();
const hb = new Map(), UB = new T.BoxGeometry(1, 1, 1), HM = new T.Matrix4(), FM = new T.Matrix4();
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color();
function put(geo, mat, tint, sx, sy, sz, x, y, z, rx, ry, rz, uv) {
  _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0)), _s.set(sx, sy, sz));
  const g = geo.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(HM, FM).multiply(_m));
  let b = hb.get(mat); if (!b) { b = { pos: [], nor: [], uv: [], col: [], idx: [], n: 0 }; hb.set(mat, b); }
  const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, su = uv ? uv[0] : 1, sv = uv ? uv[1] : 1;
  if (mat.vertexColors) _c.setHex(tint);
  for (let i = 0; i < P.count; i++) {
    b.pos.push(P.getX(i), P.getY(i), P.getZ(i)); b.nor.push(N.getX(i), N.getY(i), N.getZ(i)); b.uv.push(U.getX(i) * su, U.getY(i) * sv);
    if (mat.vertexColors) b.col.push(_c.r, _c.g, _c.b);
  }
  if (g.index) for (let i = 0; i < g.index.count; i++) b.idx.push(g.index.getX(i) + b.n); else for (let i = 0; i < P.count; i++) b.idx.push(i + b.n);
  b.n += P.count;
}
const bx = (mat, tint, sx, sy, sz, x, y, z, rx, ry, rz, uv) => put(UB, mat, tint, sx, sy, sz, x, y, z, rx, ry, rz, uv);
const setFace = (x, z, ry) => FM.makeRotationY(ry || 0).setPosition(x, 0, z);
function flushHouses() {
  hb.forEach((b, mat) => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(b.pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(b.nor, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(b.uv, 2));
    if (mat.vertexColors) g.setAttribute("color", new T.Float32BufferAttribute(b.col, 3));
    g.setIndex(new T.BufferAttribute(new Uint32Array(b.idx), 1));
    const m = new T.Mesh(g, mat); m.receiveShadow = true; S.add(m);
  }); hb.clear();
}

/* Ahşap iskelet: yüzey z=0 düzleminde, dışa bakar. W genişlik, H yükseklik, y0 alt. */
function frame(W, H, y0, tc) {
  const r = (sx, sy, x, y) => bx(hTimber, tc, sx, sy, .12, x, y, .06);
  r(W + .02, .15, 0, y0 + .075); r(W + .02, .15, 0, y0 + H - .075);
  r(.15, H, -W / 2 + .075, y0 + H / 2); r(.15, H, W / 2 - .075, y0 + H / 2);
  const n = Math.max(1, Math.round(W / 1.15) - 1);
  for (let i = 1; i <= n; i++) r(.1, H, -W / 2 + W * i / (n + 1), y0 + H / 2);
  [-1, 1].forEach(sd => { const x0 = sd * (W / 2 - .1), x1 = sd * (W / 2 - W * .22), dx = x1 - x0, dy = H - .3, L = Math.hypot(dx, dy);
    bx(hTimber, tc, L, .1, .1, (x0 + x1) / 2, y0 + .15 + dy / 2, .06, 0, 0, Math.atan2(dy, dx)); });
}
function win(u, v, ww, wh, lit, tc, shutter) {
  bx(hTimber, tc, ww + .2, wh + .2, .1, u, v, .08);
  bx(lit ? windowGlow : windowDark, 0, ww, wh, .06, u, v, .12);
  bx(hTimber, tc, .05, wh, .03, u, v, .16); bx(hTimber, tc, ww, .05, .03, u, v, .16);
  bx(hTimber, tc, ww + .34, .09, .22, u, v - wh / 2 - .13, .15);
  if (shutter) [-1, 1].forEach(sd => bx(hTimber, shutter, ww * .46, wh, .05, u + sd * (ww / 2 + ww * .23 + .11), v, .11));
}

function makeHouse(x, z, w, d, h, roofH, wallHex, roofHex, rot, style) {
  HM.compose(_p.set(x, gy(z) + .02, z), _q.setFromEuler(_e.set(0, rot, 0)), _s.set(1, 1, 1)); FM.identity();
  const two = style % 3 !== 0, thatch = style % 4 === 0, tc = timberColors[style % timberColors.length];
  const h1 = two ? 2.1 : 2.4, h2 = two ? 1.85 : 0, y0 = .5, y1 = y0 + h1, top = y1 + h2;
  const wu = two ? w + .36 : w, du = two ? d + .5 : d, zu = two ? .25 : 0, zf = zu + du / 2;
  // taş temel + zemin kat
  bx(hStone, 0xffffff, w + .14, .6, d + .14, 0, .3, 0, 0, 0, 0, [2, 1]);
  bx(hPlaster, wallHex, w, h1, d, 0, y0 + h1 / 2, 0);
  if (two) {
    bx(hPlaster, wallHex, wu, h2, du, 0, y1 + h2 / 2, zu);
    bx(hTimber, tc, wu + .04, .2, du + .04, 0, y1 + .1, zu);
    [-1, 0, 1].forEach(k => bx(hTimber, tc, .13, .3, .45, k * (w / 2 - .3), y1 - .15, d / 2 + .2));
  }
  // cepheler: ön + iki yan
  const faces = [[0, d / 2, 0, w, y0, h1], [-w / 2, 0, -PI / 2, d, y0, h1], [w / 2, 0, PI / 2, d, y0, h1]];
  if (two) faces.push([0, zf, 0, wu, y1, h2], [-wu / 2, zu, -PI / 2, du, y1, h2], [wu / 2, zu, PI / 2, du, y1, h2]);
  faces.forEach(f => { setFace(f[0], f[1], f[2]); frame(f[3], f[5], f[4], tc); });
  // ön cephe: kapı + pencereler
  const sh = style % 5 < 3 ? shutterColors[style % shutterColors.length] : 0, lit = k => (style * 7 + k) % 3 !== 0;
  setFace(0, d / 2, 0);
  const dw = .8, dh = 1.6;
  bx(hTimber, 0x1f130b, dw, dh, .09, 0, y0 + dh / 2, .1); bx(hTimber, tc, dw + .3, .17, .14, 0, y0 + dh + .08, .09);
  [-1, 1].forEach(sd => bx(hTimber, tc, .13, dh, .14, sd * (dw / 2 + .07), y0 + dh / 2, .09));
  bx(hStone, 0xffffff, dw + .5, .14, .45, 0, y0 - .02, .25);
  [-1, 1].forEach((sd, k) => win(sd * w * .33, y0 + h1 * .6, .46, .56, lit(k), tc, sh));
  if (two) { setFace(0, zf, 0); [-1, 1].forEach((sd, k) => win(sd * wu * .28, y1 + h2 * .55, .46, .56, lit(k + 2), tc, sh)); }
  // yan pencereler
  [-1, 1].forEach(sd => { setFace(sd * w / 2, 0, sd * PI / 2); win(0, y0 + h1 * .6, .42, .5, false, tc, 0);
    if (two) { setFace(sd * wu / 2, zu, sd * PI / 2); win(0, y1 + h2 * .55, .42, .5, false, tc, 0); } });
  FM.identity();
  // dik çatı + kabaran saçak
  const half = wu / 2 + .3, rise = roofH + .12, L = Math.hypot(half, rise), ang = Math.atan2(rise, half), th = thatch ? .4 : .2;
  const rMat = thatch ? hThatch : hTile, rTint = thatch ? thatchColors[style % thatchColors.length] : roofHex, rl = du + .7;
  bx(rMat, rTint, L + .1, th, rl, -half / 2, top + (roofH - .12) / 2, zu, 0, 0, ang, [3, 2]);
  bx(rMat, rTint, L + .1, th, rl, half / 2, top + (roofH - .12) / 2, zu, 0, 0, -ang, [3, 2]);
  bx(hTimber, tc, .18, .16, rl + .1, 0, top + roofH + .06, zu);
  // alınlık: sıvalı üçgen + kiriş + payanda
  const gh = roofH * (wu / 2) / half - .04;
  put(gable, hPlaster, wallHex, wu, gh, .14, 0, top, zf - .07, 0, 0, 0);
  put(gable, hPlaster, wallHex, wu, gh, .14, 0, top, zu - du / 2 + .07, 0, 0, 0);
  bx(hTimber, tc, .13, gh, .1, 0, top + gh / 2, zf + .04); bx(hTimber, tc, wu * .55, .11, .1, 0, top + gh * .42, zf + .04);
  [-1, 1].forEach(sd => bx(hTimber, tc, L + .2, .24, .08, sd * half / 2 * -1, top + (roofH - .12) / 2 + .02, zf + .36, 0, 0, sd * ang));
  // taş baca
  if (style % 3 !== 1) {
    const cx = wu * .26, cz = zu - du * .18, ch = roofH + .95;
    bx(hStone, 0xd8cfc0, .55, ch, .6, cx, top - .2 + ch / 2, cz, 0, 0, 0, [1, 2]);
    bx(hStone, 0x8a8174, .72, .12, .76, cx, top - .2 + ch + .06, cz);
    chim.push([x + cx * Math.cos(rot) + cz * Math.sin(rot), gy(z) + top + roofH + 1.5, z - cx * Math.sin(rot) + cz * Math.cos(rot)]);
  }
  // han tabelası (bazı evlerde)
  if (style % 5 === 1) {
    bx(hTimber, tc, .07, .07, .65, w * .38, y0 + h1 * .8, d / 2 + .32); bx(hTimber, [0x8a2a20, 0xc9a24a, 0x2f4a66][style % 3], .05, .4, .46, w * .38, y0 + h1 * .8 - .26, d / 2 + .42);
  }
}

// Sokak planı: sıralı, kaydırılmış bloklar ve geniş orta cadde; her ev kendi zemin yüksekliğine oturur.
let houseIndex = 0;
for (let row = 0; row < 10; row++) {
  const z = -48 - row * 15.2;
  const offset = row % 2 ? 5.0 : 0;
  for (let colIndex = 0; colIndex < 22; colIndex++) {
    const x = -108 + colIndex * 10.2 + offset;
    const roadX = bend(z);
    if (Math.abs(x - roadX) < 8.5) continue;
    if (Math.hypot(x + 24, z + 100) < 22) continue; // katedral boşluğu
    if (Math.hypot(x - 54, z + 168) < 31) continue; // kale boşluğu
    if (Math.abs(x) > 102 && row < 2) continue;
    const w = rr(3.4, 4.5), d = rr(3.7, 5.0), roofH = rr(2.3, 3.2);
    const wi = wallColors[houseIndex % wallColors.length];
    const ri = roofColors[(houseIndex * 5 + row) % roofColors.length];
    makeHouse(x, z, w, d, 0, roofH, wi, ri, rr(-.08, .08), houseIndex++);
  }
}
flushHouses();

const sone = M(0xffffff, .95, 0, { map: stoneT(2, 4), color: 0xcfc6b6, emissive: 0x3a342c }), slate = M(0x3a3f4a, .85), reds = M(0x7a2a20, .85);
function tb(geo, k = 8) { const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); let u, v; if (ax > .5) { u = p.getZ(i); v = p.getY(i); } else if (ay > .5) { u = p.getX(i); v = p.getZ(i); } else { u = p.getX(i); v = p.getY(i); } uv.setXY(i, u / k, v / k); } return geo; }
const soneW = M(0xffffff, .95, 0, { map: stoneT(1, 1), color: 0xcfc6b6, emissive: 0x3a342c }), soneC = M(0xffffff, .95, 0, { map: stoneT(5, 3), color: 0xcfc6b6, emissive: 0x3a342c }), slateT = M(0x5a606e, .85, 0, { map: roofT }), darkW = M(0x100d0c, 1);
const spire = (g, x, y, z, r, h, mat) => mk(new T.ConeGeometry(r, h, 8).translate(0, h / 2, 0), mat || slate, x, y, z, g);
{ /* katedral */
  const g = new T.Group(); g.position.set(-24, gy(-100), -100); S.add(g);
  const bx = (w, h, d, x, y, z, m) => mk(tb(Bx(w, h, d).translate(0, h / 2, 0)), m || soneW, x, y, z, g);
  const rof = (span, hh, len, x, y, z, ry) => { const r = mk(gable, slateT, x, y, z, g); r.scale.set(span, hh, len); r.rotation.y = ry || 0; };
  bx(9, 14, 34, 0, 0, 0); rof(10.4, 7.5, 35, 0, 14, 0); bx(26, 11, 8, 0, 0, -4); rof(9.6, 6, 27, 0, 11, -4, PI / 2);
  for (let i = -3; i <= 3; i++) [-1, 1].forEach(sd => bx(.9, 9, 1.4, sd * 5, 0, i * 4.2 + (i < 0 ? -3 : 3)));
  [-4.8, 4.8].forEach(x => { bx(5.4, 30, 5.4, x, 0, 18); bx(6.1, 1.1, 6.1, x, 30, 18);
    [-1, 1].forEach(a => [-1, 1].forEach(b => { bx(.8, 31, .8, x + a * 2.8, 0, 18 + b * 2.8); const pc = mk(new T.ConeGeometry(.55, 3, 6).translate(0, 1.5, 0), slateT, x + a * 2.8, 31, 18 + b * 2.8, g); }));
    mk(Bx(1, 5.5, .25), darkW, x, 22, 20.75, g); mk(Bx(1, 3.5, .25), darkW, x, 15, 20.75, g); mk(Bx(.25, 5.5, 1), darkW, x + Math.sign(x) * 2.75, 22, 18, g);
    const sp = mk(new T.ConeGeometry(3.6, 17, 8).translate(0, 8.5, 0), slateT, x, 31.1, 18, g); sp.rotation.y = PI / 8; });
  bx(2.4, 6, 2.4, 0, 17, -4); mk(new T.ConeGeometry(1.9, 19, 8).translate(0, 9.5, 0), slateT, 0, 23, -4, g);
  const rose = mk(new T.CircleGeometry(2.1, 24), new T.MeshBasicMaterial({ color: 0xffb35a }), 0, 11, 17.08, g); rose.castShadow = false; mk(Bx(2.8, 5.2, .3), darkW, 0, 0, 17.1, g).position.y = 2.6; }
{ /* kale */
  const g = new T.Group(); g.position.set(54, gy(-168), -168); S.add(g); const hill = mk(new T.ConeGeometry(34, 14, 16).translate(0, 7, 0), M(0x3c4a30, 1), 0, -7, 0, g);
  mk(tb(Bx(26, 12, 22).translate(0, 6, 0)), soneW, 0, 7, 0, g); mk(tb(Bx(9, 22, 9).translate(0, 11, 0)), soneW, 0, 19, 0, g); spire(g, 0, 41, 0, 7, 9, reds);
  [[-13, -11], [13, -11], [-13, 11], [13, 11]].forEach(([x, z]) => { mk(Cy(3, 3.4, 17, 12).translate(0, 8.5, 0), soneC, x, 7, z, g); spire(g, x, 24, z, 4, 8, reds); }); }
for (let i = 0; i < 9; i++) {
  const spots = [[-86,-76],[-58,-142],[-5,-154],[28,-72],[88,-112],[98,-172],[-92,-178],[18,-190],[-54,-58]];
  const [x,z] = spots[i], h = [13,17,12,19,15,21,14,16,11][i], w = [4.4,5.2,3.8,4.8,4.2,5.5,4.6,4.1,3.9][i];
  const g = new T.Group(); g.position.set(x, gy(z), z); S.add(g);
  mk(tb(Bx(w,h,w*.9).translate(0,h/2,0)), soneC, 0,0,0,g);
  mk(tb(Bx(w+1,.65,w*.9+1).translate(0,.325,0)), soneW, 0,h-.3,0,g);
  mk(Bx(.65,h*.52,.16), darkW, 0,h*.43,w*.46+.04,g);
  mk(Bx(.65,h*.52,.16), darkW, 0,h*.43,-w*.46-.04,g);
  for(let yy=3; yy<h-2; yy+=3.8) {
    mk(Bx(.85,.16,.2), gold, 0,yy,w*.46+.08,g);
    mk(Bx(.85,.16,.2), gold, 0,yy,-w*.46-.08,g);
  }
  spire(g,0,h,0,w*.72,Math.max(3.5,w*1.15),i%3?reds:slate);
}
for (let i = -6; i <= 6; i++) { const x = i * 18 + rr(-3, 3), h = rr(7, 12); mk(tb(Bx(18, h, 2.6).translate(0, h / 2, 0)), soneW, x, gy(-204), -204); if (i % 2 === 0) { const t = new T.Group(); t.position.set(x, gy(-204), -204); S.add(t); mk(Cy(2.4, 2.7, h + 5, 10).translate(0, (h + 5) / 2, 0), soneC, 0, 0, 0, t); spire(t, 0, h + 5, 0, 3.2, 5, slate); } }
[[-250, 70, 0x24304a], [-300, 110, 0x1c2640]].forEach(([z, h, c]) => { const sh = new T.Shape(); sh.moveTo(-420, 0); for (let x = -420; x <= 420; x += 30) sh.lineTo(x, h * (.4 + .6 * Math.abs(Math.sin(x * .013 + h)))); sh.lineTo(420, 0); mk(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: c }), 0, -12, z); });
const SM = 12, sPos = new Float32Array(chim.length * SM * 3), sGeo = new T.BufferGeometry(); sGeo.setAttribute("position", new T.BufferAttribute(sPos, 3));
const smoke = new T.Points(sGeo, new T.PointsMaterial({ color: 0x9a9a9a, size: 5, map: glowT, transparent: true, opacity: .35, depthWrite: false })); S.add(smoke);

/* ---------- yağmur ---------- */
const NR = 1400, rp = new Float32Array(NR * 6); for (let i = 0; i < NR; i++) { const x = rr(-35, 35), y = rr(-6, 24), z = rr(-45, 14); rp.set([x, y, z, x - .15, y - 1.3, z], i * 6); }
const rGeo = new T.BufferGeometry(); rGeo.setAttribute("position", new T.BufferAttribute(rp, 3)); const rain = new T.LineSegments(rGeo, new T.LineBasicMaterial({ color: 0xaec4d8, transparent: true, opacity: 0 })); rain.frustumCulled = false; S.add(rain);

/* ---------- gün batımı → gece → fırtına ---------- */
const K = c => new T.Color(c), kf = [
  { t: 0, top: K(0x39345f), hor: K(0xe9883e), fog: K(0xa8603f), sun: 1.5, moon: 0, amb: .55, stars: 0, rain: 0, cloud: .7, cc: K(0xe58a58), win: .15, sunH: 20 },
  { t: 40, top: K(0x2b2a52), hor: K(0xc9623a), fog: K(0x8c4a3a), sun: .9, moon: 0, amb: .4, stars: 0, rain: 0, cloud: .7, cc: K(0xc9704c), win: .4, sunH: 4 },
  { t: 70, top: K(0x070c20), hor: K(0x1b2a4a), fog: K(0x0d1630), sun: 0, moon: .9, amb: .22, stars: 1, rain: 0, cloud: .25, cc: K(0x34456a), win: 1, sunH: -40 },
  { t: 110, top: K(0x060a1c), hor: K(0x182640), fog: K(0x0b132b), sun: 0, moon: .9, amb: .2, stars: 1, rain: 0, cloud: .3, cc: K(0x34456a), win: 1, sunH: -40 },
  { t: 135, top: K(0x151b24), hor: K(0x2c3844), fog: K(0x27323d), sun: 0, moon: .2, amb: .28, stars: 0, rain: 1, cloud: 1, cc: K(0x2a313a), win: .9, sunH: -40 },
  { t: 175, top: K(0x10151c), hor: K(0x242e38), fog: K(0x202a34), sun: 0, moon: .15, amb: .26, stars: 0, rain: 1, cloud: 1, cc: K(0x262d36), win: .9, sunH: -40 },
  { t: 200, top: K(0x39345f), hor: K(0xe9883e), fog: K(0xa8603f), sun: 1.5, moon: 0, amb: .55, stars: 0, rain: 0, cloud: .7, cc: K(0xe58a58), win: .15, sunH: 20 }];
const CYCLE = 200, st = { top: new T.Color(), hor: new T.Color(), fog: new T.Color(), cc: new T.Color() }; let flash = 0, nextFlash = 5, thunderCb = null, thunderIn = -1;
function sample(t) {
  t %= CYCLE; let i = 0; while (i < kf.length - 2 && t > kf[i + 1].t) i++; const a = kf[i], b = kf[i + 1], u = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))), k = u * u * (3 - 2 * u), L = (x, y) => x + (y - x) * k;
  ["top", "hor", "fog", "cc"].forEach(p => st[p].copy(a[p]).lerp(b[p], k)); return { sun: L(a.sun, b.sun), moon: L(a.moon, b.moon), amb: L(a.amb, b.amb), stars: L(a.stars, b.stars), rain: L(a.rain, b.rain), cloud: L(a.cloud, b.cloud), win: L(a.win, b.win), sunH: L(a.sunH, b.sunH) };
}

/* ---------- güncelleme ---------- */
let time = 0, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
function update(dt, started) {
  time += dt; const sM = reduce ? .5 : 1, s = sample(started ? time * sM : 0), t = time;
  skyU.top.value.copy(st.top); skyU.hor.value.copy(st.hor); S.fog.color.copy(st.fog);
  sunL.intensity = s.sun; sunL.color.setHSL(.08, .9, .55); fillL.intensity = s.sun * .35 + .06; moonL.intensity = s.moon * .7; hemi.intensity = s.amb; hemi.color.copy(st.hor);
  sunM.position.set(-70, s.sunH * .6 + 30, -380); sunM.material.opacity = Math.min(1, Math.max(0, (s.sunH + 10) / 14)); moonM.position.set(90, 70, -380); moonM.material.opacity = s.moon > .5 ? s.moon : 0;
  metals.forEach(m => { m.envMapIntensity = .15 + s.amb * 1.5; });
  stars.material.opacity = s.stars; windowGlow.emissiveIntensity = s.win * 1.35; rain.material.opacity = s.rain * .45; clouds.forEach((c, i) => { c.material.color.copy(st.cc); c.material.opacity = s.cloud * .8; c.position.x += dt * (1 + i * .15); if (c.position.x > 240) c.position.x = -240; });
  flames.forEach(f => { const k = .85 + Math.sin(t * 9 + f.p) * .07 + (reduce ? 0 : rnd() * .1); f.l.intensity = f.b * k * (1.15 - s.sun * .2); f.m.scale.set(k, 1.4 * k, k); f.m.material.opacity = .85; });
  S.children.forEach(o => { if (o.userData.sway !== undefined) o.rotation.y = Math.sin(t * .8 + o.userData.sway) * (.04 + s.rain * .09); });
  if (s.rain > .6 && !reduce) { nextFlash -= dt; if (nextFlash < 0) { flash = 1; nextFlash = rr(3, 9); thunderIn = rr(.4, 1.8); } }
  if (thunderIn >= 0 && (thunderIn -= dt) < 0 && thunderCb) thunderCb(); flash = Math.max(0, flash - dt * 3); skyU.flash.value = flash * .8; flashL.intensity = flash * (6 + rnd() * 4);
  const rpA = rGeo.attributes.position; if (s.rain > .02) { for (let i = 0; i < NR; i++) { const y = rpA.getY(i * 2) - dt * 26; const dy = y < -6 ? 30 : 0; rpA.setY(i * 2, y + dy); rpA.setY(i * 2 + 1, y + dy - 1.3); } rpA.needsUpdate = true; }
  const sp2 = sGeo.attributes.position; chim.forEach((c, k) => { for (let j = 0; j < SM; j++) { const ph = ((t * .12 + j / SM + k * .13) % 1), id = (k * SM + j) * 3; sp2.array[id] = c[0] + ph * (6 + s.rain * 6) + Math.sin(ph * 9 + k) * .6; sp2.array[id + 1] = c[1] + ph * 12; sp2.array[id + 2] = c[2]; } }); sp2.needsUpdate = true;
  return s;
}
function resize() { R.setSize(innerWidth, innerHeight); C.aspect = innerWidth / innerHeight; C.fov = C.aspect < .8 ? 62 : 48; C.updateProjectionMatrix(); }
function dispose() { R.dispose(); S.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); }
window.Scene3D = { R, S, C, hits, items, update, resize, dispose, onThunder: f => { thunderCb = f; }, order: ["parsomen", "muhur", "harita", "kilic", "kitap", "tac", "mektup", "kalkan"] };
resize();
})();
