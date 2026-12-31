// The home page's one continuous scene: an adding machine, the bill it prints, and a camera that follows the scroll.
import { NeutralToneMapping, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DynamicDrawUsage, Euler, FrontSide, GLTFLoader, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Raycaster, RoomEnvironment, Scene, ShadowMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer } from '../vendor/three.js';

const W = 1.4, ROWS = 200, COLS = 10, SLOT = new Vector3(0, .93, -.28);
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (k) => k * k * (3 - 2 * k);

// Rest poses. at: chapter + progress through it. Between two poses everything is eased.
// c camera, t what it looks at, m/r machine place and turn, x how far it is taken apart,
// o how much paper is out, d how detached the paper is, q/w its place and turn, g folded, s size, l lean, u curl.
const base = { c: [0, 3.5, 7.4], t: [0, .85, 0], f: 34, m: [0, 0, 0], r: [0, 0, 0], x: 0, o: .5, d: 0, q: [0, 0, 0], w: [0, 0, 0], g: 0, s: 1, l: -.1, u: 1.5 };
export const pose = (at, wide, tall) => ({ at, wide: { ...base, ...wide }, tall: { ...base, ...wide, ...tall } });
const far = [0, -9, -3];
const POSES = [
  pose(0, { c: [0, 3.75, 7.9], t: [0, .86, 0], r: [0, -.42, 0], o: .52 }, { c: [0, 5.0, 11.8], t: [0, .55, 0], r: [0, -.34, 0], o: .46 }),
  pose(.45, { c: [0, 3.75, 7.9], t: [0, .86, 0], r: [0, -.30, 0], o: .52 }, { c: [0, 5.0, 11.8], t: [0, .55, 0], r: [0, -.25, 0], o: .46 }),
  // the little screen, where the message gets typed and deleted
  pose(1.12, { c: [0, 3.0, 3.5], t: [0, 1.06, 0], r: [0, .05, 0], o: 0 }, { c: [0, 5.4, 7.2], t: [0, .8, 0], o: 0 }),
  pose(1.86, { c: [0, 2.75, 3.0], t: [0, .98, 0], r: [0, -.05, 0], o: 0 }, { c: [0, 5.4, 7.2], t: [0, .8, 0], o: 0 }),
  // print
  pose(2.12, { c: [-1.6, 3.1, 5.4], t: [-.75, 1.05, 0], r: [0, .3, 0], o: .02 }, { c: [0, 4.2, 9.2], t: [0, .9, 0], o: .02 }),
  pose(2.6, { c: [-1.1, 2.7, 5.4], t: [-.75, 2.1, -.3], r: [0, .12, 0], o: 1, u: .7, l: -.05 }, { c: [0, 3.2, 8.6], t: [0, 1.75, -.3], o: 1, u: .7, l: -.05 }),
  pose(2.9, { c: [-.95, 2.6, 5.1], t: [-.75, 2.25, -.3], r: [0, .05, 0], o: 1, u: .5, l: 0 }, { c: [0, 3.0, 8.4], t: [0, 1.85, -.3], o: 1, u: .5, l: 0 }),
  // tear, fold, send
  pose(3.18, { c: [0, 2.2, 7.6], t: [0, 1.9, 0], m: [0, -3.6, 0], r: [.25, .3, 0], o: 1, d: 1, q: [1.35, 1.95, .3], w: [-.25, -.45, .14], s: 1.42, u: .5, l: 0 }, { c: [0, 2.2, 11.5], t: [0, 1.9, 0], m: [0, -5, 0], o: 1, d: 1, q: [0, .72, .3], s: 1.22, w: [-.25, -.45, .14], u: .4, l: 0 }),
  pose(3.5, { c: [0, 2.2, 7.6], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [1.35, 1.95, .5], w: [-.5, .35, -.1], g: .62, s: 1.6, u: .2, l: 0 }, { c: [0, 2.2, 11.5], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [0, .8, .6], w: [-.55, .35, -.1], g: .62, s: 1.3, u: .2, l: 0 }),
  pose(3.74, { c: [0, 2.2, 7.6], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [1.35, 1.95, .8], w: [-.12, -.3, .08], g: 1, s: 1.75, u: 0, l: 0 }, { c: [0, 2.2, 11.5], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [0, .8, 1.1], w: [-.12, -.28, .06], g: 1, s: 1.3, u: 0, l: 0 }),
  pose(3.98, { c: [0, 2.2, 7.6], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [6.5, 5.2, -1.5], w: [.5, .9, -.7], g: 1, u: 0, l: 0 }, { c: [0, 2.2, 11.5], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [3.6, 6.8, -1.5], w: [.5, .9, -.7], g: 1, u: 0, l: 0 }),
  // it opens at the other end
  pose(4.02, { c: [0, 1.9, 7.2], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [-6, 4.6, -1], w: [.3, -.9, .7], g: 1, u: 0, l: 0 }, { c: [0, 1.9, 9.6], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [-3.4, 5.6, -1], w: [.3, -.9, .7], g: 1, u: 0, l: 0 }),
  pose(4.24, { c: [0, 1.9, 7.2], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [-1.42, 1.9, .5], w: [-.05, .26, .03], g: 0, s: 1.26, u: .35, l: .02 }, { c: [0, 1.9, 9.6], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [0, 3.2, 0], w: [-.05, .2, .03], g: 0, s: 1.12, u: .35, l: .02 }),
  pose(4.88, { c: [0, 1.9, 7.2], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [-1.42, 1.9, .5], w: [-.03, .18, .02], g: 0, s: 1.26, u: .35, l: .02 }, { c: [0, 1.9, 9.6], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [0, 3.2, 0], w: [-.05, .14, .02], g: 0, s: 1.12, u: .35, l: .02 }),
  // turn it over: the calendar, with a hole punched for every reminder
  pose(5.2, { c: [0, 1.9, 7.2], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [1.5, 1.9, .5], w: [-.04, Math.PI * 2 - .24, -.03], s: 1.3, u: .22, l: 0 }, { c: [0, 1.9, 9.6], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [0, 3.3, 0], w: [-.04, Math.PI * 2 - .12, -.02], s: 1.02, u: .22, l: 0 }),
  pose(5.86, { c: [0, 1.9, 7.2], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [1.5, 1.9, .5], w: [-.04, Math.PI * 2 - .14, -.02], s: 1.3, u: .22, l: 0 }, { c: [0, 1.9, 9.6], t: [0, 1.9, 0], m: far, o: 1, d: 1, q: [0, 3.3, 0], w: [-.04, Math.PI * 2 - .08, -.02], s: 1.02, u: .22, l: 0 }),
  // the machine comes back and opens up
  pose(6.14, { c: [0, 3.0, 9.4], t: [0, 1.0, 0], m: [0, 0, 0], r: [.1, -.7, 0], x: 0, o: 0, d: 0, w: [0, Math.PI * 2, 0] }, { c: [0, 4.0, 14], t: [0, .4, 0], r: [.1, -.7, 0], o: 0, d: 0, w: [0, Math.PI * 2, 0] }),
  pose(6.5, { c: [0, 3.4, 10.6], t: [0, 1.0, 0], r: [.2, -.5, 0], x: 1, o: 0, w: [0, Math.PI * 2, 0] }, { c: [0, 4.4, 18], t: [0, .6, 0], r: [.22, -.62, 0], x: 1, o: 0, w: [0, Math.PI * 2, 0] }),
  pose(6.84, { c: [0, 3.4, 10.6], t: [0, 1.0, 0], r: [.2, .12, 0], x: 1, o: 0, w: [0, Math.PI * 2, 0] }, { c: [0, 4.4, 18], t: [0, .6, 0], r: [.22, -.2, 0], x: 1, o: 0, w: [0, Math.PI * 2, 0] }),
  pose(7.2, { c: [0, 3.9, 8.6], t: [0, 1.0, 0], r: [0, .3, 0], x: 0, o: 0, w: [0, Math.PI * 2, 0] }, { c: [0, 5, 13], t: [0, .8, 0], r: [0, .3, 0], x: 0, o: 0, w: [0, Math.PI * 2, 0] }),
  // the end
  pose(8, { c: [0, 3.7, 8.4], t: [0, 1.02, 0], r: [0, .34, 0], o: .5, w: [0, Math.PI * 2, 0] }, { c: [0, 4.6, 12.4], t: [0, .9, 0], r: [0, .26, 0], o: .44, w: [0, Math.PI * 2, 0] }),
];
const KEYS = Object.keys(base);

export async function stage(canvas, { receipt, calendar, still, onKey, onHover, poses = POSES }) {
  let gl;
  try { gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
  let vw = 1, vh = 1, box = { left: 0, top: 0 };
  const small = matchMedia('(max-width: 760px)').matches;
  gl.setPixelRatio(Math.min(small ? 1.75 : 2, devicePixelRatio || 1));
  gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = .92;
  gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(34, 1, .1, 60);
  const pm = new PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62; pm.dispose();
  const sun = new DirectionalLight('#fff1dc', 2.5); sun.position.set(-4.2, 7.5, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 20 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  const rim = new DirectionalLight('#ffd6e4', .9); rim.position.set(5, 3, -4); scene.add(rim);
  const floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: .26, color: '#3a0b14' })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;

  /* ---------- the machine ---------- */
  const root = new URL('../3d/', import.meta.url).href, tl = new TextureLoader();
  const [gltf, aoBody, aoBase] = await Promise.all([new GLTFLoader().loadAsync(root + 'machine.glb'), tl.loadAsync(root + 'ao-body.webp'), tl.loadAsync(root + 'ao-base.webp')]);
  const machine = new Group(); machine.add(gltf.scene, floor); scene.add(machine);
  const lcd = document.createElement('canvas'); lcd.width = 1536; lcd.height = 188;
  const lcdMap = new CanvasTexture(lcd); lcdMap.colorSpace = SRGBColorSpace; lcdMap.anisotropy = 8; lcdMap.flipY = false;
  const keys = {}, parts = [], home = new Map();
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = !/_t$/.test(o.name);
    if (o.name === 'body' || o.name === 'base') { const t = o.name === 'body' ? aoBody : aoBase; t.flipY = false; o.material = o.material.clone(); o.material.aoMap = t; o.material.aoMapIntensity = 1; if (o.name === 'body') o.material.color.set('#f3e4c4'); }
    if (/^key_go/.test(o.name) && !/_t$/.test(o.name)) o.material.color.set('#f21800'), o.material.envMapIntensity = .55;
    if (o.name === 'lcd') { o.material = new MeshBasicMaterial({ map: lcdMap, toneMapped: false }); o.castShadow = false; }
  });
  for (const o of [...gltf.scene.children]) {
    const id = /^key_(\w+)$/.exec(o.name)?.[1];
    home.set(o, o.position.clone());
    if (id) keys[id] = { o, v: 0, y: 0, up: new Vector3(0, 1, 0).applyQuaternion(o.quaternion) };
    // Where each part goes when the machine is taken apart.
    const p = o.position, n = o.name;
    const go = n === 'base' ? [0, -.75, 0] : n === 'body' ? [0, 0, 0] : id ? [p.x * .5, 1.15 + (id === 'go' ? .35 : 0) - p.z * .25, .55 + p.z * .22] : /^(lcd|lcdbed)$/.test(n) ? [0, 1.05 + (n === 'lcd' ? .14 : 0), -.1] : /^wellbed/.test(n) ? [0, .45, .25] : /^(teeth|rail)$/.test(n) ? [0, 1.75, -.35] : /^(roll|core|axle)$/.test(n) ? [n === 'core' ? -1.1 : n === 'axle' ? -2.0 : 0, 1.0, -1.0] : /^(cheek|cap)/.test(n) ? [Math.sign(p.x) * (n.startsWith('cap') ? 1.1 : .6), .35, -.9] : /^(label|lamp)$/.test(n) ? [0, 0, .45] : [0, 0, 0];
    parts.push({ o, go: new Vector3(...go), lag: id ? .1 + Math.abs(p.x) * .12 : Math.random() * .12 });
  }

  /* ---------- the paper: one bent sheet, rebuilt every frame ---------- */
  const front = new CanvasTexture(receipt), back = new CanvasTexture(calendar);
  for (const t of [front, back]) { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; }
  const L = W * receipt.height / receipt.width, n = (ROWS + 1) * (COLS + 1);
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), idx = [];
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) { const a = i * (COLS + 1) + j, b = a + COLS + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new BufferGeometry();
  for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) geo.setAttribute(k, new BufferAttribute(a, s).setUsage(DynamicDrawUsage));
  geo.setIndex(idx);
  const face = new MeshStandardMaterial({ map: front, roughness: .82, side: FrontSide, alphaTest: .5, envMapIntensity: .9 });
  const rear = new MeshStandardMaterial({ color: '#f3efe6', map: front, roughness: .9, side: BackSide, alphaTest: .5 });
  // The back of thermal paper is blank: keep the holes, drop the print.
  rear.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= texture2D( map, vMapUv ).a;'); };
  const sheet = new Group(), A = new Mesh(geo, face), B = new Mesh(geo, rear);
  for (const m of [A, B]) { m.frustumCulled = false; m.receiveShadow = true; }
  A.castShadow = true; face.shadowSide = rear.shadowSide = 2; sheet.add(A, B); scene.add(sheet);
  let kick = 0, flutter = 0;
  function bend(q, time) {
    const out = q.o * L, ds = L / ROWS, zs = [], ys = [], th = []; let y = 0, z = 0;
    for (let i = ROWS; i >= 0; i--) { // from the slot up to the leading edge
      const d = i * ds, s = out - d, top = clamp(1 - d / 1.25), air = still ? 0 : Math.sin(time * .9 + s * 1.3) * .035 * clamp(s / L);
      let a = q.l * clamp(s / .5) + q.u * top * top * (.45 + .55 * q.o) + air + kick * .3 * Math.sin(s * 7 - time * 22) * clamp(s) + flutter * .16 * Math.sin(s * 3.2 - time * 7);
      if (q.g) for (const [at, dir] of [[2 / 3, 1], [1 / 3, -1]]) a += dir * q.g * 3.02 * ease(clamp((s - at * L) / .05 + .5)) * (dir > 0 ? 1 : 1);
      if (s > 0) { const step = Math.min(ds, s); y += Math.cos(a) * step; z += Math.sin(a) * step; }
      zs[i] = z; ys[i] = y; th[i] = a;
    }
    const my = ys.reduce((a, b) => a + b) / (ROWS + 1) * q.d, mz = zs.reduce((a, b) => a + b) / (ROWS + 1) * q.d;
    const cup = .05 * (1 - q.g);
    let k = 0, uvk = 0;
    for (let i = 0; i <= ROWS; i++) {
      const v = Math.min(i / ROWS, out / L), cs = Math.cos(th[i]), sn = Math.sin(th[i]);
      for (let j = 0; j <= COLS; j++) {
        const u = j / COLS, x = (u - .5) * W, b = -cup * (x * x) * 1.6, nx = cup * 3.2 * x;
        P[k] = x; P[k + 1] = ys[i] - my - sn * b; P[k + 2] = zs[i] - mz + cs * b;
        N[k] = nx; N[k + 1] = -sn; N[k + 2] = cs; k += 3;
        U[uvk++] = u; U[uvk++] = 1 - v;
      }
    }
    for (const a of ['position', 'normal', 'uv']) geo.attributes[a].needsUpdate = true;
    sheet.visible = q.o > .005;
  }

  /* ---------- drawing on the little screen: a real dot matrix, so any script works ---------- */
  const dots = document.createElement('canvas'), dg = dots.getContext('2d', { willReadFrequently: true });
  let lcdKey = '';
  function screen(left, right = '', cursor = false) {
    const key = left + '|' + right + cursor; if (key === lcdKey) return; lcdKey = key;
    const cw = 192, ch = 23, px = lcd.width / cw, g = lcd.getContext('2d');
    dots.width = cw; dots.height = ch; dg.fillStyle = '#000'; dg.font = '600 17px "Host Grotesk", "PingFang SC", "Microsoft YaHei", sans-serif'; dg.textBaseline = 'middle';
    const rw = right ? dg.measureText(right).width : 0; dg.textAlign = 'right'; dg.fillText(right, cw - 5, 12.5); dg.textAlign = 'left';
    let t = left; while (t && dg.measureText(t).width > cw - 14 - rw) t = t.slice(1);
    dg.fillText(t, 5, 12.5); if (cursor) dg.fillRect(7 + dg.measureText(t).width, 4, 2, 16);
    const data = dg.getImageData(0, 0, cw, ch).data;
    g.fillStyle = '#b9c98a'; g.fillRect(0, 0, lcd.width, lcd.height);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const a = data[(y * cw + x) * 4 + 3]; g.fillStyle = a > 105 ? '#17230f' : 'rgb(40 60 20 / .055)'; g.fillRect(x * px + .6, y * px + 2.6, px - 1.2, px - 1.2); }
    lcdMap.needsUpdate = true; wake();
  }

  /* ---------- pointer: hover and press the real keys ---------- */
  const ray = new Raycaster(), mouse = new Vector2(9, 9), pt = { x: 0, y: 0, tx: 0, ty: 0 };
  let hot = null, live = false;
  const pick = () => {
    if (!live) return null;
    ray.setFromCamera(mouse, cam);
    const hit = ray.intersectObjects(gltf.scene.children, true)[0]; let o = hit?.object;
    while (o && !/^key_\w+$/.test(o.name)) o = o.parent;
    return o ? /^key_(\w+?)(_t)?$/.exec(o.name)[1] : null;
  };
  const press = (id, quiet) => { const k = keys[id]; if (!k) return; k.v = -.055; k.held = performance.now() + 90; wake(); if (!quiet) onKey?.(id); };
  const over = (e) => !e.target.closest?.('a, button, input, label, select, textarea, [data-solid]');
  const aim = (e) => { box = canvas.getBoundingClientRect(); pt.tx = (e.clientX - box.left) / vw * 2 - 1; pt.ty = (e.clientY - box.top) / vh * 2 - 1; };
  addEventListener('pointermove', (e) => {
    aim(e); mouse.set(pt.tx, -pt.ty);
    flutter = Math.min(1, flutter + Math.hypot(e.movementX || 0, e.movementY || 0) * .0025);
    const id = e.pointerType === 'mouse' && over(e) ? pick() : null;
    if (id !== hot) { hot = id; onHover?.(id); } wake();
  }, { passive: true });
  addEventListener('click', (e) => { if (!over(e)) return; aim(e); mouse.set(pt.tx, -pt.ty); const id = pick(); if (id) press(id); });

  /* ---------- time ---------- */
  let goal = 0, now = 0, raf = 0, last = 0, side = front, extra = 0, extraGoal = 0, shown = true, intro = still ? 1 : 0, onFrame;
  const S = {}, slot = new Vector3(), free = new Vector3(), qa = new Quaternion(), qb = new Quaternion(), eu = new Euler(), v3 = new Vector3();
  const arr = (a, b, k) => (Array.isArray(a) ? a.map((x, i) => mix(x, b[i], k)) : mix(a, b, k));
  function sample(p) {
    let i = 0; while (i < poses.length - 2 && p > poses[i + 1].at) i++;
    const a = poses[i], b = poses[Math.min(i + 1, poses.length - 1)], k = ease(clamp((p - a.at) / (b.at - a.at || 1))), f = vw / vh < .9 ? 'tall' : 'wide';
    for (const x of KEYS) S[x] = arr(a[f][x], b[f][x], k);
  }
  function frame(ms) {
    raf = 0;
    const dt = clamp((ms - last) / 1000, .001, .05), time = ms / 1000; last = ms;
    now = still ? goal : mix(now, goal, 1 - Math.exp(-dt * 9));
    extra = mix(extra, extraGoal, 1 - Math.exp(-dt * 5)); kick *= Math.exp(-dt * 4); flutter *= Math.exp(-dt * 1.6);
    intro = Math.min(1, intro + dt / 1.5);
    pt.x = mix(pt.x, pt.tx, 1 - Math.exp(-dt * 4)); pt.y = mix(pt.y, pt.ty, 1 - Math.exp(-dt * 4));
    sample(now); live = now < .8 || now > 7.3;
    if (live) S.o = clamp(S.o * (1 - .0) + extra, 0, 1);
    const land = 1 - Math.pow(1 - intro, 4);
    if (now < 1) { S.m = [S.m[0], S.m[1] + (1 - land) * 5, S.m[2]]; S.r = [S.r[0] + (1 - land) * .5, S.r[1] - (1 - land) * 2.2, S.r[2]]; S.o *= ease(clamp((intro - .55) / .45)); }
    const aspect = vw / vh, sway = still ? 0 : 1, wide = aspect < .9 ? 1 : Math.max(1, 1.5 / aspect);
    cam.fov = S.f; cam.aspect = aspect;
    cam.position.set(mix(S.t[0], S.c[0], wide) + pt.x * .28 * sway, mix(S.t[1], S.c[1], wide) - pt.y * .16 * sway, mix(S.t[2], S.c[2], wide));
    cam.lookAt(S.t[0], S.t[1], S.t[2]); cam.updateProjectionMatrix();
    machine.position.set(...S.m); machine.rotation.set(S.r[0], S.r[1] + pt.x * .07 * sway * (S.x ? 2.5 : 1), S.r[2]); machine.updateMatrixWorld();
    floor.visible = S.x < .02 && S.m[1] > -.5; machine.visible = S.m[1] > -8;
    for (const { o, go, lag } of parts) { const k = ease(clamp((S.x * 1.25 - lag) / 1)); o.position.copy(home.get(o)).addScaledVector(go, k); if (still) continue; if (S.x > .01) o.position.y += Math.sin(time * .8 + go.x * 3 + go.z) * .025 * k; }
    for (const id in keys) { const k = keys[id], aim = performance.now() < (k.held || 0) ? -.055 : id === hot ? -.014 : 0; k.y = mix(k.y, aim, 1 - Math.exp(-dt * 26)); k.o.position.addScaledVector(k.up, k.y); }
    if (keys.go && now > 1.9 && now < 3) keys.go.o.position.addScaledVector(keys.go.up, -.06 * clamp(1 - Math.abs(now - 2.17) * 14));
    // The sheet flips when it is edge-on, so the print can change unseen.
    const want = S.w[1] > Math.PI * .5 && S.w[1] < Math.PI * 2 + .01 && now < 6 ? back : front;
    if (want !== side) { side = want; face.map = rear.map = want; }
    slot.copy(SLOT).applyMatrix4(machine.matrixWorld); free.set(...S.q); machine.getWorldQuaternion(qa); qb.setFromEuler(eu.set(S.w[0] + pt.y * .12 * sway, S.w[1] + pt.x * .16 * sway, S.w[2]));
    sheet.position.lerpVectors(slot, free, S.d); sheet.quaternion.slerpQuaternions(qa, qb, S.d); sheet.scale.setScalar(S.s);
    bend(S, time);
    sun.target.position.set(S.t[0], S.t[1] - .5, 0); sun.position.set(S.t[0] - 4.2, S.t[1] + 6.7, 5);
    onFrame?.(now, S);
    gl.render(scene, cam);
    const calm = still && Math.abs(goal - now) < .0005 && Math.abs(extraGoal - extra) < .001 && intro === 1 && Object.values(keys).every((k) => Math.abs(k.y) < .001 && performance.now() > (k.held || 0));
    if (!raf && shown && !document.hidden && !calm) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && shown && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  const size = () => { vw = canvas.clientWidth || 1; vh = canvas.clientHeight || 1; gl.setSize(vw, vh, false); wake(); };
  new ResizeObserver(size).observe(canvas); document.addEventListener('visibilitychange', wake); size();
  await gl.compileAsync(scene, cam);
  wake();
  return {
    to(p) { goal = p; wake(); }, jump(p) { goal = now = p; wake(); }, screen, press,
    show(on) { shown = on; canvas.style.visibility = on ? '' : 'hidden'; wake(); },
    print() { kick = 1; extra = -.5; extraGoal = .16; wake(); },
    redraw() { front.needsUpdate = back.needsUpdate = true; wake(); }, nudge() { kick = .7; wake(); },
    spot(name) { const o = gltf.scene.getObjectByName(name); if (!o) return null; (name === 'base' ? o.localToWorld(v3.set(-1.15, .05, 1.3)) : o.getWorldPosition(v3)).project(cam); return [(v3.x + 1) / 2 * vw, (1 - v3.y) / 2 * vh]; },
    frame(fn) { onFrame = fn; }, get at() { return now; }, info: () => gl.info.render,
  };
}
