/* RX Playa — 3D-сцена сайта: серия портативных колонок, «Моя волна» и монитор со снимками плеера.
   Прокрутка ведёт камеру по ключевым кадрам из KEYS, звук приходит из window.RX.sound. */
import * as T from './assets/vendor/three.min.js';

const RX = (window.RX = window.RX || {});
const canvas = document.getElementById('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const stages = [...document.querySelectorAll('[data-stage]')];
const { clamp, lerp, smoothstep } = T.MathUtils;
const SHOTS = ['home', 'nowplaying', 'equalizer', 'library'];
const UP = Math.PI / 2;

/* ---------- Ключевые кадры ----------
   cam — камера, look — куда смотрит, a/b/c — колонки [x, z, поворот, наклон (UP — стоит), масштаб],
   wave — волна [x, y, масштаб, яркость], title — [y, прозрачность, масштаб], mon — высота монитора. */
const HIDDEN = -6;
const TITLE_WIDTH = 12.8;
const KEYS = {
  wide: {
    hero: { cam: [0, 1.9, 14.2], look: [0, 2.3, 0], a: [3.25, 3, -0.3, 0, 0.78], b: [1.25, -1.2, 0.15, UP, 0.86], c: [4.75, -1.5, -0.4, UP, 0.86], wave: [0.6, 3.2, 1.3, 1], title: [4.35, 1, 1], mon: HIDDEN },
    wave: { cam: [0, 2.1, 11.6], look: [0, 2.3, 0], a: [-3.75, 0.6, -0.85, 0, 0.82], b: [-13, -3, 0.4, UP, 0.8], c: [3.75, 0.6, 0.85, 0, 0.82], wave: [0, 2.75, 1.15, 1], title: [6.5, 0, 1], mon: HIDDEN },
    parts: { cam: [0, 2.5, 11.8], look: [0, 1.6, 0], a: [2.75, -0.8, -0.62, 0, 0.84], b: [-13, -3, 0.4, UP, 0.8], c: [13, -2, -0.6, 0, 0.8], wave: [2.6, 2.6, 1.3, 0.42], title: [6.5, 0, 1], mon: HIDDEN },
    screens: { cam: [0, 2.6, 12.3], look: [0, 2.95, 0], a: [-4.15, 0.9, 0.42, 0, 0.5], b: [-4.7, -0.6, 0.3, UP, 0.5], c: [4.2, 0.5, -0.4, UP, 0.5], wave: [0, 2.6, 1.35, 0.75], title: [6.5, 0, 1], mon: 0 },
    final: { cam: [0, 1.8, 14], look: [0, 1.6, 0], a: [-3.9, 1.2, 0.42, 0, 0.74], b: [-5.2, -1, 0.3, UP, 0.8], c: [4.6, 0, -0.42, UP, 0.8], wave: [0, 2.9, 1.2, 1], title: [3.75, 1, 0.56], mon: HIDDEN },
  },
  tall: {
    hero: { cam: [0, 2.2, 19], look: [0, -0.35, 0], a: [0, 1.6, -0.22, 0, 0.78], b: [-1.1, -0.6, 0.25, UP, 0.74], c: [1.15, -0.9, -0.35, UP, 0.74], wave: [0, 3, 0.8, 1], title: [4.12, 1, 0.43], mon: HIDDEN },
    wave: { cam: [0, 2.2, 18], look: [0, 0.4, 0], a: [-1.35, -0.2, 0.95, 0, 0.66], b: [-9, -3, 0.4, UP, 0.7], c: [1.35, -0.2, -0.95, 0, 0.66], wave: [0, 3, 0.72, 1], title: [7, 0, 0.43], mon: HIDDEN },
    parts: { cam: [0, 2.6, 20.5], look: [0, -1.65, 0], a: [0.15, -1.2, -0.5, 0, 0.62], b: [-9, -3, 0.4, UP, 0.7], c: [9, -2, -0.6, 0, 0.7], wave: [0, 2.4, 0.9, 0.42], title: [7, 0, 0.43], mon: HIDDEN },
    screens: { cam: [0, 2.5, 20.5], look: [0, 1.5, 0], a: [-0.95, 1.6, 0.3, 0, 0.36], b: [-9, -3, 0.4, UP, 0.5], c: [1.75, 1.5, -0.35, UP, 0.32], wave: [0, 2.9, 0.85, 0.8], title: [7, 0, 0.43], mon: 0 },
    final: { cam: [0, 2.2, 19], look: [0, -0.2, 0], a: [0, 1.5, 0.22, 0, 0.74], b: [-1.15, -0.8, 0.3, UP, 0.7], c: [1.1, -0.6, -0.3, UP, 0.7], wave: [0, 3, 0.8, 1], title: [4.2, 1, 0.43], mon: HIDDEN },
  },
};

/* ---------- Волна: шейдер из приложения ----------
   Считается один раз за кадр в небольшую текстуру: фон, отражение и экран монитора берут её готовой. */
const WAVE_SIZE = [512, 288];
const WAVE_FRAG = `
varying vec2 vUv;
uniform float uTime, uEnergy, uBass, uMid, uHigh;
uniform vec3 uC1, uC2, uC3;
vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return -1. + 2. * fract(sin(p) * 43758.5453);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(
    mix(mix(dot(hash3(i), f), dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
        mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)), dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
    mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)), dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
        mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)), dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
}
void main() {
  vec2 p = (vUv - .5) * vec2(1.7778, 1.);
  p.x *= .66;
  vec2 w = vec2(noise3(vec3(p * 2.1, uTime * .22)), noise3(vec3(p * 2.1 + 9.2, uTime * .19)));
  p += w * (.075 + .06 * uEnergy);
  float r = length(p);
  vec2 dir = p / max(r, .16);
  float ang = atan(p.y, p.x);
  vec3 col = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float slow = noise3(vec3(dir * (1.1 + k * .3), uTime * (.2 + k * .06) + k * 7.3));
    float fast = noise3(vec3(dir * (2.6 + k * .5), uTime * .5 + k * 3.7));
    float R = .235 + k * .018 + slow * (.075 + .07 * uEnergy) + fast * (.018 + .1 * uMid) + uBass * .075;
    float d = r - R;
    float rim = exp(-abs(d) * (d > 0. ? 15. : 9.));
    float halo = exp(-max(d, 0.) * 5.2);
    vec3 a = i == 0 ? uC1 : (i == 1 ? uC2 : uC3);
    vec3 b = i == 0 ? uC2 : (i == 1 ? uC3 : uC1);
    col += mix(a, b, .5 + .5 * smoothstep(0., .22, r) * sin(ang + uTime * .25 + k * 2.1)) * (rim * (.42 + .4 * uBass) + halo * (.13 + .1 * uEnergy));
  }
  float s = noise3(vec3(p * 4.2 + w * 2., uTime * .35)) * .6 + noise3(vec3(p * 9., uTime * .5)) * .3;
  col += mix(uC2, uC3, .5 + s) * max(s + .22, 0.) * smoothstep(.34, .04, r) * (.35 + .5 * uEnergy + .5 * uHigh);
  col *= 1. - .3 * smoothstep(.26, 0., r);
  col = (1. - exp(-col * 1.25)) * (1. - smoothstep(.45, 1., length(vUv * 2. - 1.)));
  gl_FragColor = vec4(col, 1.);
}`;
const UV_VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';

function start() {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const small = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  // Чёткость ограничена числом точек, а не только плотностью экрана: на 4K встроенная графика иначе не успевает.
  let ratio = Math.min(devicePixelRatio || 1, small ? 1.6 : 2, Math.max(1, Math.sqrt(2.5e6 / (innerWidth * innerHeight))));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.add('no-3d'));

  const BG = new T.Color('#0b0b0d');
  const scene = new T.Scene();
  scene.background = BG;
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 80);

  /* ---------- Свет и отражения ---------- */
  scene.environment = studioLight(renderer);
  scene.environmentIntensity = 0.75;
  const key = new T.SpotLight('#ffffff', 420, 40, 0.5, 0.9, 2);
  key.position.set(-4.5, 8, 11);
  key.target.position.set(1, 1.2, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  scene.add(key, key.target);
  // Цветные подсветки сзади дают контур: их цвет приходит от волны.
  const rims = [[-7, 3.6, -3.2], [7, 3.2, -3.2], [0, 5.5, -3.6]].map((at) => {
    const light = new T.PointLight('#ffffff', 60, 24, 2);
    light.position.set(...at);
    scene.add(light);
    return light;
  });

  /* ---------- Волна и крупное название ---------- */
  const u = {
    uTime: { value: 12 }, uEnergy: { value: 0.6 }, uBass: { value: 0 }, uMid: { value: 0 }, uHigh: { value: 0 },
    uC1: { value: new T.Vector3() }, uC2: { value: new T.Vector3() }, uC3: { value: new T.Vector3() },
  };
  const waveMap = new T.WebGLRenderTarget(...WAVE_SIZE, { type: T.HalfFloatType, depthBuffer: false });
  const waveScene = new T.Scene();
  waveScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, vertexShader: UV_VERT, fragmentShader: WAVE_FRAG, depthTest: false })));
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const look3 = { uMap: { value: waveMap.texture }, uOpacity: { value: 1 }, uLinear: { value: 0 } };
  const wave = new T.Mesh(
    new T.PlaneGeometry(16, 9),
    new T.ShaderMaterial({
      uniforms: look3, transparent: true, premultipliedAlpha: true, depthWrite: false,
      vertexShader: 'varying vec2 vUv; varying float vY; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec2 vUv; varying float vY; uniform sampler2D uMap; uniform float uOpacity, uLinear;
        void main() {
          vec3 c = texture2D(uMap, vUv).rgb * uOpacity * (.25 + .75 * smoothstep(0., 1.6, vY));
          c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
          c = max(c, 0.);
          gl_FragColor = vec4(mix(c, c * c, uLinear), max(c.r, max(c.g, c.b)));
        }`,
    }),
  );
  wave.position.z = -4;
  wave.renderOrder = 1;
  const title = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false }));
  title.position.z = -2.4;
  title.renderOrder = 2;
  scene.add(wave, title);

  /* ---------- Предметы ---------- */
  const mats = materials();
  const model = speakerModel();
  const fabric = weave();
  const speakers = { a: speaker(model, mats, fabric), b: speaker(model, mats, fabric), c: speaker(model, mats, fabric) };
  speakers.b.paint([0.2, 0.2, 0.23]);
  const monitor = makeMonitor(mats, waveMap.texture, small);
  scene.add(speakers.a.root, speakers.b.root, speakers.c.root, monitor.root);

  /* ---------- Глянцевый пол: сцена отражается в текстуру ---------- */
  const mirror = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType });
  const mirrorCam = new T.PerspectiveCamera();
  const floor = new T.Mesh(
    new T.PlaneGeometry(60, 40),
    new T.ShaderMaterial({
      uniforms: { tMirror: { value: mirror.texture }, uMatrix: { value: new T.Matrix4() }, uBg: { value: BG }, uPx: { value: new T.Vector2() }, uGloss: { value: 0.3 } },
      vertexShader: 'uniform mat4 uMatrix; varying vec4 vP; varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vP = uMatrix * w; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D tMirror; uniform vec3 uBg; uniform vec2 uPx; uniform float uGloss; varying vec4 vP; varying vec3 vW;
        void main() {
          vec2 uv = vP.xy / vP.w;
          vec3 c = vec3(0.); float sum = 0.;
          for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
            float k = 1. / (1. + float(x * x + y * y));
            c += min(texture2D(tMirror, uv + vec2(float(x), float(y) * 1.6) * uPx * 1.5).rgb, vec3(1.6)) * k; sum += k;
          }
          float near = 1. - smoothstep(4., 15., length(vW.xz * vec2(.75, 1.)));
          gl_FragColor = vec4(mix(uBg, c / sum, uGloss * near), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 2;
  scene.add(floor);
  const above = [new T.Plane(new T.Vector3(0, 1, 0), 0)];

  function drawMirror() {
    mirrorCam.fov = camera.fov;
    mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
    mirrorCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    // Камера под полом: положение и направление отражены, картинка по горизонтали совпадает.
    mirrorCam.position.set(camera.position.x, -camera.position.y, camera.position.z);
    mirrorCam.up.set(0, 1, 0);
    mirrorCam.lookAt(look.x, -look.y, look.z);
    mirrorCam.updateMatrixWorld();
    floor.material.uniforms.uMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
    const word = title.visible;
    floor.visible = title.visible = false;
    look3.uLinear.value = 1;
    renderer.clippingPlanes = above;
    renderer.setRenderTarget(mirror);
    renderer.render(scene, mirrorCam);
    renderer.setRenderTarget(null);
    renderer.clippingPlanes = [];
    look3.uLinear.value = 0;
    floor.visible = true;
    title.visible = word;
  }

  /* ---------- Размер окна ---------- */
  let width = 0, height = 0, tall = false;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    width = w; height = h;
    tall = w / h < 0.86;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    mirror.setSize(Math.round(w * ratio * 0.36), Math.round(h * ratio * 0.36));
    floor.material.uniforms.uPx.value.set(1 / mirror.width, 1 / mirror.height);
    floor.material.uniforms.uGloss.value = tall ? 0.15 : 0.3;
    camera.aspect = w / h;
    // Между телефоном и широким экраном отодвигаем камеру, чтобы колонки не срезало.
    camera.fov = tall ? 30 * clamp(0.5 / camera.aspect, 1.06, 1.25) : 30 * clamp(1.68 / camera.aspect, 1, 1.7);
    camera.updateProjectionMatrix();
    measure();
  }

  function drawTitle() {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 400;
    const g = c.getContext('2d');
    g.font = '800 400px Unbounded, Manrope, sans-serif';
    g.font = `800 ${(400 * 2010) / g.measureText('RX PLAYA').width}px Unbounded, Manrope, sans-serif`;
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('RX PLAYA', 1024, 215);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    title.material.map = map;
    title.material.needsUpdate = true;
  }

  /* ---------- Цвета ---------- */
  const colors = RX.palette(null).map((c) => c.slice());
  let target = RX.palette(null);
  RX.setMood = (hex) => { target = RX.palette(hex && [hex]); wake(); };

  /* ---------- Прокрутка → состояние сцены ---------- */
  const look = new T.Vector3();
  let state = null, shot = 0, ready = false, awake = 0, boxes = [], cover = { top: 0, end: 0 };
  function wake(ms = 1500) { awake = Math.max(awake, performance.now() + ms); }

  // Положения разделов меняются только вместе с размером страницы, в кадре их не читаем.
  function measure() {
    const y = scrollY;
    boxes = stages.map((el) => { const b = el.getBoundingClientRect(); return { name: el.dataset.stage, top: b.top + y, size: b.height - innerHeight }; });
    const c = document.getElementById('content').getBoundingClientRect();
    cover = { top: c.top + y, end: c.bottom + y - innerHeight };
    wake();
  }

  function progress() {
    // Внутри секции кадр держится, между секциями плавно перетекает в следующий.
    const y = scrollY;
    let i = 0;
    while (i < boxes.length - 1 && boxes[i + 1].top <= y) i++;
    const cur = boxes[i], next = boxes[i + 1];
    const end = cur.top + cur.size;
    const t = next && y > end ? clamp((y - end) / (next.top - end), 0, 1) : 0;
    const inside = Object.fromEntries(boxes.map((b) => [b.name, b.size > 1 ? clamp((y - b.top) / b.size, 0, 1) : 0]));
    return { from: cur.name, to: next ? next.name : cur.name, t: smoothstep(t, 0, 1), raw: t, inside };
  }

  const copies = stages.map((el) => ({ stage: el.dataset.stage, node: el.querySelector('.copy, .shots-copy'), was: 1 }));
  const blend = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : lerp(a, b, t));
  function wanted() {
    const p = progress();
    const set = KEYS[tall ? 'tall' : 'wide'];
    const a = set[p.from], b = set[p.to];
    const out = {};
    for (const k in a) out[k] = blend(a[k], b[k], p.t);
    const near = (name) => (p.from === name ? 1 : 0) * (1 - p.t) + (p.to === name && p.from !== name ? 1 : 0) * p.t;
    const x = p.inside.parts;
    out.explode = near('parts') * smoothstep(x, 0.04, 0.5) * (1 - smoothstep(x, 0.86, 1));
    out.turn = near('parts') * (x - 0.5);
    out.from = p.from;
    out.raw = p.raw;
    out.shot = p.inside.screens * (SHOTS.length - 1);
    return out;
  }

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; wake(); }, { passive: true });
  }
  addEventListener('scroll', () => wake(), { passive: true });

  function apply(s, level) {
    const px = calm.matches ? 0 : pointer.sx, py = calm.matches ? 0 : pointer.sy;
    camera.position.set(s.cam[0] + px * 0.9, s.cam[1] - py * 0.35, s.cam[2]);
    look.set(...s.look);
    // На низких телефонах опускаем сцену из-под шапки.
    if (tall) look.y += Math.max(0, 68 / height - 0.08) * 16;
    // Коротким телефонам сцену уменьшаем и поднимаем, чтобы текст не закрывал колонки. Монитору места хватает.
    const short = tall ? clamp((740 - height) / 100, 0, 1) * clamp(-s.mon / 6, 0, 1) : 0;
    look.y -= short * 0.95;
    const zoom = 1 - short * 0.18;
    if (Math.abs(camera.zoom - zoom) > 1e-4) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
    camera.lookAt(look);
    camera.updateMatrixWorld();
    for (const name in speakers) {
      const [x, z, ry, tilt, size] = s[name], sp = speakers[name], main = name === 'a';
      const hop = level.bass * 0.035;
      sp.root.scale.setScalar(size);
      // Лежит на боку, стоит на торце, а между ними перекатывается, не проваливаясь в пол.
      sp.root.position.set(x, size * (Math.abs(Math.sin(tilt)) * LONG + Math.abs(Math.cos(tilt)) * RADIUS + hop), z);
      sp.root.rotation.set(0, ry + px * 0.22 + (main ? s.turn * 0.5 : 0), tilt, 'YXZ');
      sp.root.visible = Math.abs(x) < 8.5;
      sp.pose(main ? s.explode : 0, level.bass);
    }
    wave.position.x = s.wave[0]; wave.position.y = s.wave[1];
    wave.scale.setScalar(s.wave[2]);
    look3.uOpacity.value = s.wave[3];
    title.position.y = s.title[0];
    title.scale.set(TITLE_WIDTH * s.title[2], (TITLE_WIDTH * s.title[2] * 400) / 2048, 1);
    title.material.opacity = s.title[1] * 0.96;
    title.visible = s.title[1] > 0.01;
    monitor.root.position.y = s.mon;
    monitor.root.visible = s.mon > HIDDEN + 0.1;
    monitor.root.scale.setScalar(tall ? 0.8 : 1);
    monitor.show(s.shot);
    const at = Math.round(s.shot);
    if (at !== shot) { shot = at; RX.onShot?.(at); }
    placeLabels(s.explode);
    // Подписи гаснут, пока камера летит к следующей сцене.
    for (const el of copies) {
      const to = el.stage === s.from ? clamp(1 - s.raw * 4.5, 0, 1) : 1;
      if (to !== el.was) { el.was = to; el.node.style.opacity = to; el.node.style.visibility = to < 0.02 ? 'hidden' : ''; }
    }
  }

  /* ---------- Подписи к деталям колонки ---------- */
  const labels = [...document.querySelectorAll('[data-part]')];
  const v = new T.Vector3();
  function placeLabels(e) {
    const on = e > 0.55 && !tall;
    for (const el of labels) {
      if (el.classList.contains('on') !== on) el.classList.toggle('on', on);
      if (!on) continue;
      speakers.a.anchor(el.dataset.part, v).project(camera);
      el.style.transform = `translate(${((v.x + 1) / 2) * width}px, ${((1 - v.y) / 2) * height}px)`;
    }
  }

  /* ---------- Кадр ---------- */
  const level = { energy: 0.5, bass: 0, mid: 0, high: 0 };
  let last = 0, slow = 0, frames = 0, tick = 0, lite = false;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || !ready || !width) { last = now; return; }
    // Непрозрачные разделы закрывают сцену целиком: рисовать незачем.
    if (scrollY >= cover.top && scrollY <= cover.end) { state = null; last = now; return; }
    const heard = RX.sound?.levels();
    const busy = heard || now < awake;
    tick++;
    // В покое движется только волна: ей хватает половины кадров, а без анимаций рисовать нечего.
    if (!busy && (calm.matches || tick % 2)) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;

    const t = now / 1000;
    const idle = { energy: 0.6, bass: 0.16 + 0.12 * Math.sin(t * 1.9), mid: 0.16 + 0.1 * Math.sin(t * 1.3 + 1), high: 0.15 };
    const want = calm.matches && !heard ? { energy: 0.5, bass: 0, mid: 0, high: 0 } : heard || idle;
    for (const k in level) level[k] += (want[k] - level[k]) * (1 - Math.exp(-dt * (k === 'energy' ? 1.6 : want[k] > level[k] ? 16 : 6)));

    const goal = wanted();
    const ease = calm.matches || !state ? 1 : 1 - Math.exp(-dt * 7);
    if (!state) state = goal;
    const next = {};
    for (const k in goal) next[k] = k === 'from' || k === 'raw' ? goal[k] : blend(state[k], goal[k], ease);
    state = next;
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 4));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 4));

    const mix = calm.matches ? 1 : 1 - Math.exp(-dt * 2.6);
    colors.forEach((c, i) => { for (let j = 0; j < 3; j++) c[j] += (target[i][j] - c[j]) * mix; u[`uC${i + 1}`].value.fromArray(c); });
    rims.forEach((light, i) => { light.color.setRGB(...colors[i], T.SRGBColorSpace); light.intensity = (i === 2 ? 70 : 105) * (0.7 + level.bass * 0.9); });
    speakers.a.paint(colors[0]);
    speakers.c.paint(colors[2]);
    if (!calm.matches) u.uTime.value += dt * (0.55 + level.energy * 0.75 + level.bass * 0.9);
    u.uEnergy.value = level.energy; u.uBass.value = level.bass; u.uMid.value = level.mid; u.uHigh.value = level.high;

    apply(state, level);
    renderer.setRenderTarget(waveMap);
    renderer.render(waveScene, flat);
    renderer.setRenderTarget(null);
    if (now < awake) renderer.shadowMap.needsUpdate = true;
    if (!lite || tick % 2) drawMirror();
    renderer.render(scene, camera);
    if (!canvas.classList.contains('ready')) canvas.classList.add('ready');

    // Если видеокарта не успевает, снижаем чёткость, а не плавность.
    if (!busy) return;
    frames++;
    slow += dt;
    if (frames === 50) {
      if (slow / frames > 0.024) {
        if (ratio > 0.9) { ratio = Math.max(0.9, ratio * 0.8); resize(); } else lite = true;
      }
      frames = 0; slow = 0;
    }
  }

  new ResizeObserver(resize).observe(canvas);
  new ResizeObserver(measure).observe(document.body);
  document.fonts.load('800 100px Unbounded', 'RX PLAYA').catch(() => {}).then(async () => {
    drawTitle();
    mats.decal.map = decals();
    resize();
    // Шейдеры собираются заранее, чтобы прокрутка не запиналась на первом показе монитора.
    await renderer.compileAsync(scene, camera).catch(() => {});
    ready = true;
    wake(2500);
    // Снимки для монитора нужны только тем, кто начал листать.
    const fetchShots = () => monitor.load(renderer).then(() => wake());
    if (scrollY > 0) fetchShots(); else addEventListener('scroll', fetchShots, { once: true, passive: true });
  });
  requestAnimationFrame(frame);
}

/* ---------- Студийный свет для отражений ---------- */
function studioLight(renderer) {
  const room = new T.Scene();
  room.background = new T.Color(0.02, 0.02, 0.025);
  const panel = (power, w, h, x, y, z) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(power, power, power), side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel(9, 6, 1.6, 0, 7, 3);
  panel(7, 0.8, 6, -7, 1.5, 3.5);
  panel(5, 0.8, 6, 7, 1.5, 3);
  panel(1.6, 8, 1.2, 0, 1.4, 9);
  const pmrem = new T.PMREMGenerator(renderer);
  const map = pmrem.fromScene(room, 0.025).texture;
  pmrem.dispose();
  return map;
}

function materials() {
  const std = (color, roughness, metalness, extra) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  return {
    body: std('#26262c', 0.42, 0.3),
    inside: std('#101013', 0.95, 0, { side: T.DoubleSide }),
    metal: std('#c9c9d2', 0.24, 1),
    dark: std('#3a3a42', 0.36, 0.9),
    soft: std('#111114', 0.6, 0.05),
    cone: std('#2a2a31', 0.5, 0.35, { side: T.DoubleSide }),
    copper: std('#d98a52', 0.3, 1),
    cell: std('#e8e8ee', 0.45, 0.1),
    decal: std('#ffffff', 0.32, 0.25, { transparent: true, depthWrite: false }),
  };
}

/* ---------- Ткань: плетение нитей в карте нормалей ---------- */
function weave() {
  const n = 128, threads = 8, step = n / threads;
  const h = (x, y) => {
    x = ((x % n) + n) % n; y = ((y % n) + n) % n;
    const i = Math.floor(x / step), j = Math.floor(y / step);
    const a = (x % step) / step - 0.5, b = (y % step) / step - 0.5;
    // Саржа: нити перекрывают друг друга со сдвигом, получается косой рубчик.
    const over = (i + j) % 4 < 2;
    const along = over ? a : b, across = over ? b : a;
    return Math.sqrt(Math.max(0, 1 - across * across * 3.6)) * (0.72 + 0.28 * Math.cos(along * Math.PI));
  };
  const bump = new Uint8Array(n * n * 4), shade = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (h(x - 1, y) - h(x + 1, y)) * 2.1, dy = (h(x, y - 1) - h(x, y + 1)) * 2.1, k = 1 / Math.hypot(dx, dy, 1), at = (y * n + x) * 4;
    bump.set([(dx * k * 0.5 + 0.5) * 255, (dy * k * 0.5 + 0.5) * 255, (k * 0.5 + 0.5) * 255, 255], at);
    const s = 255 * clamp(0.34 + 0.66 * h(x, y) ** 2, 0, 1);
    shade.set([s, s, s, 255], at);
  }
  const make = (data) => {
    const t = new T.DataTexture(data, n, n, T.RGBAFormat);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
    return t;
  };
  return { normal: make(bump), shade: make(shade) };
}

/* ---------- Надписи колонки: слева логотип, справа кнопки и знак для торцов ---------- */
const MARK = 'M142.673 587.458C156.137 564.68 185.634 557.171 208.339 570.696H208.363C373.538 668.803 646.056 677.824 803.759 629.96C829.083 622.28 855.863 636.576 863.537 661.9C871.211 687.236 856.927 713.999 831.585 721.698C650.553 776.654 349.61 766.036 159.441 653.143C136.614 639.624 129.148 610.206 142.673 587.458ZM213.749 425.386C225.316 406.567 249.917 400.631 268.705 412.198C406.463 496.89 616.454 521.412 779.396 471.951C800.527 465.569 822.846 477.478 829.26 498.574C835.624 519.705 823.709 541.982 802.614 548.408C616.491 604.882 385.105 577.526 226.906 480.312C208.118 468.745 202.183 444.15 213.749 425.386ZM276.478 285.823C285.657 270.768 305.363 265.994 320.418 275.235C440.747 348.734 592.225 365.381 770.619 324.622C787.81 320.706 804.946 331.476 808.862 348.673C812.797 365.87 802.069 383.005 784.836 386.922C589.612 431.542 422.154 412.32 287.064 329.763C272.01 320.522 267.237 300.877 276.478 285.823Z';
function decals() {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1536;
  const g = c.getContext('2d');
  g.scale(2, 2);
  // Тёмная кромка вокруг знаков: логотип читается как накладка, а не как краска.
  g.shadowColor = 'rgba(0, 0, 0, .75)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 400px Unbounded, Manrope, sans-serif';
  g.font = `800 ${(400 * 960) / g.measureText('RX').width}px Unbounded, Manrope, sans-serif`;
  const m = g.measureText('RX');
  g.textBaseline = 'alphabetic';
  g.fillText('RX', 512, 256 + m.actualBoundingBoxAscent / 2);
  // Кнопки: минус, пуск, плюс.
  g.fillRect(40, 632, 90, 16);
  g.beginPath(); g.moveTo(232, 590); g.lineTo(232, 690); g.lineTo(318, 640); g.fill();
  g.fillRect(420, 632, 90, 16); g.fillRect(457, 595, 16, 90);
  g.translate(720, 512); g.scale(0.25, 0.25); g.fill(new Path2D(MARK));
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

/* ---------- Портативная колонка ----------
   Цилиндр лежит вдоль оси X, логотип смотрит на +Z. Геометрия собирается один раз на всю серию. */
const RADIUS = 0.94, LONG = 2.2;
const rad = (deg) => (deg * Math.PI) / 180;
function rounded(shape, w, h, r) {
  const x = -w / 2, y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y); shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  shape.lineTo(x + w, y + h - r); shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  shape.lineTo(x + r, y + h); shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  shape.lineTo(x, y + r); shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return shape;
}
/** Валик с круглым сечением: набор точек для тел вращения. */
const arc = (r, z, a, b, from, to, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const k = lerp(from, to, i / n); return [r + Math.cos(k) * a, z + Math.sin(k) * b]; });
/** Тело вращения вокруг оси X. */
const turned = (points, seg = 72) => new T.LatheGeometry(points.map(([r, x]) => new T.Vector2(r, x)), seg).rotateZ(-Math.PI / 2);
/** Тело вокруг оси Z, растянутое вдоль X на 2a: так получается овальный динамик. */
function oval(points, a = 0, seg = 56) {
  const g = new T.LatheGeometry(points.map(([r, z]) => new T.Vector2(r, z)), seg, Math.PI / seg);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + (Math.sin(Math.PI / seg + (Math.floor(i / points.length) * Math.PI * 2) / seg) > 0 ? a : -a));
  return g.rotateX(Math.PI / 2);
}
/** Кусок цилиндра: x от x0 до x1, угол от a0 до a1 (0 — к зрителю, 90 — верх). */
function patch(r, x0, x1, a0, a1, uv = [0, 0, 1, 1], seg = 28) {
  const pos = [], nor = [], tex = [], index = [];
  for (let j = 0; j <= seg; j++) {
    const k = j / seg, a = rad(lerp(a0, a1, k)), y = Math.sin(a), z = Math.cos(a);
    for (const i of [0, 1]) {
      pos.push(i ? x1 : x0, y * r, z * r); nor.push(0, y, z);
      tex.push(lerp(uv[0], uv[2], i), lerp(uv[1], uv[3], k));
    }
    if (j) { const n = j * 2; index.push(n - 2, n - 1, n + 1, n - 2, n + 1, n); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(tex), 2));
  g.setIndex(index);
  return g;
}
const cloth = (r, a0, a1, seg) => patch(r, -1.92, 1.92, a0, a1, [0, 0, 17, ((a1 - a0) / 360) * 28], seg);

function speakerModel() {
  const parts = [];
  /** Узел: место, сдвиг при разборке, поворот вокруг X и геометрия по материалам. */
  const part = (name, at, shift, items, tilt = 0) => {
    const byMat = {};
    for (const [mat, g] of items) (byMat[mat] = byMat[mat] || []).push(g.index ? g.toNonIndexed() : g);
    parts.push({ name, at, shift, tilt, meshes: Object.entries(byMat).map(([mat, list]) => [mat, list.length > 1 ? T.mergeGeometries(list) : list[0]]) });
  };
  const box = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
  const flip = (g) => g.clone().rotateY(Math.PI);

  // Шасси: задняя половина ткани, труба внутри и плита с проёмами под динамики.
  const plate = rounded(new T.Shape(), 3.76, 1.34, 0.12);
  const slot = new T.Path();
  slot.moveTo(-0.87, 0.47); slot.absarc(-0.87, 0, 0.47, UP, UP * 3); slot.lineTo(-0.03, -0.47); slot.absarc(-0.03, 0, 0.47, -UP, UP); slot.lineTo(-0.87, 0.47);
  plate.holes.push(slot, new T.Path().absarc(1.1, 0, 0.22, 0, Math.PI * 2, true));
  part('body', [0, 0, 0], [0, 0, 0], [
    ['cloth', cloth(0.9, 116, 290, 40)],
    ['rubber', patch(0.925, -1.3, 1.3, 172, 204, undefined, 8)], ['rubber', patch(0.915, -1.5, 1.5, 262, 278, undefined, 6)],
    ['inside', patch(0.872, -1.9, 1.9, 54, 306, undefined, 36)],
    ['body', new T.ExtrudeGeometry(plate, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 28 }).translate(0, 0, 0.46)],
  ]);

  // Передняя сетка открывается вверх, как капот. Логотип лежит чуть выше ткани.
  const hinge = [0, 0.9 * Math.sin(rad(116)), 0.9 * Math.cos(rad(116))];
  const lid = [['cloth', cloth(0.9, -70, 116, 44)], ['inside', patch(0.885, -1.9, 1.9, -70, 116, undefined, 32)]];
  lid.push(['decal', patch(0.912, -1, 1, -31, 33, [0, 1 / 3, 1, 1], 18)]);
  [[-0.62, 0, 0.166], [0, 0.166, 0.375], [0.62, 0.375, 0.535]].forEach(([x, u0, u1]) => {
    lid.push(['decal', patch(0.91, x - 0.13, x + 0.13, 71, 87, [u0, 0.06, u1, 0.28], 4)]);
  });
  part('lid', hinge, [0, 0.95, -0.15], lid.map(([m, g]) => [m, g.translate(...hinge.map((n) => -n))]), -0.72);

  // Овальный низкочастотный динамик, сзади вперёд.
  const W = [-0.45, 0, 0.52];
  part('magnet', W, [0, 0, 0.62], [['dark', oval([[0, -0.5], [0.3, -0.5], [0.32, -0.48], [0.32, -0.32], [0.3, -0.3], [0, -0.3]], 0)], ['metal', oval([[0.322, -0.42], [0.33, -0.41], [0.33, -0.39], [0.322, -0.38]], 0)]]);
  part('coil', W, [0, 0, 0.98], [...Array.from({ length: 7 }, (_, i) => ['copper', new T.TorusGeometry(0.16, 0.014, 6, 36).translate(0, 0, -0.3 + i * 0.028)]), ['cone', oval([[0.145, -0.32], [0.145, -0.08]], 0, 36)]]);
  part('cone', W, [0, 0, 1.42], [
    ['cone', oval([[0.12, -0.2], [0.17, -0.18], [0.25, -0.11], [0.33, -0.02]], 0.42)],
    ['soft', oval(arc(0.375, 0, 0.045, 0.05, 0, Math.PI), 0.42)],
    ['rubber', oval(arc(0, -0.17, 0.15, 0.09, 0, UP, 8), 0.42)],
  ]);
  part('ring', W, [0, 0, 1.86], [['dark', oval([[0.53, -0.02], [0.53, 0.02], [0.515, 0.04], [0.43, 0.04], [0.415, 0.02], [0.415, -0.02]], 0.42)],
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sy) => ['metal', new T.CylinderGeometry(0.018, 0.018, 0.02, 6).rotateX(UP).translate(sx * 0.42, sy * 0.472, 0.045)]))]);

  // Высокочастотный динамик.
  const H = [1.1, 0, 0.52];
  part('tweeter', H, [0, 0, 0.8], [['dark', oval([[0, -0.22], [0.17, -0.22], [0.18, -0.2], [0.18, -0.04], [0, -0.04]], 0, 36)]]);
  part('dome', H, [0, 0, 1.4], [['metal', oval(arc(0, 0, 0.105, 0.085, 0, UP, 8), 0, 36)], ['soft', oval(arc(0.125, 0, 0.022, 0.024, 0, Math.PI, 6), 0, 36)],
    ['dark', oval([[0.25, -0.02], [0.25, 0.02], [0.235, 0.036], [0.19, 0.036], [0.15, 0.01], [0.15, -0.02]], 0, 40)]]);

  // Аккумулятор и плата выезжают из открытых торцов.
  part('battery', [-0.55, -0.1, -0.2], [-1.95, 0, 0], [['cell', turned([[0, -0.75], [0.26, -0.75], [0.28, -0.73], [0.28, 0.73], [0.26, 0.75], [0, 0.75]], 40)],
    ['rubber', turned([[0.283, -0.7], [0.283, -0.35]], 40)], ['metal', turned([[0, -0.8], [0.09, -0.8], [0.09, -0.74]], 24)]]);
  part('board', [0.6, 0, -0.15], [0, 0, 0], [['body', box(1.5, 0.04, 0.8, 0, 0, 0)], ['dark', box(0.3, 0.07, 0.3, 0.2, 0.05, 0.05)], ['dark', box(0.2, 0.05, 0.16, -0.3, 0.045, -0.2)],
    ...[0, 1, 2, 3].map((i) => ['copper', new T.CylinderGeometry(0.05, 0.05, 0.12, 16).translate(-0.4 + i * 0.13, 0.08, 0.26)]), ...[0, 1, 2, 3, 4, 5].map((i) => ['metal', box(0.03, 0.045, 0.1, 0.72, 0.01, -0.28 + i * 0.11)])]);

  // Торцы: резиновое кольцо и пассивный излучатель, который ходит вместе с басом.
  const bumper = turned([[0.88, 1.87], [0.925, 1.885], [RADIUS, 1.92], [RADIUS, 2.02], [0.93, 2.09], [0.9, 2.15], [0.86, 2.188], [0.82, LONG], [0.785, 2.19], [0.765, 2.15], [0.755, 1.92]]);
  const roll = turned(arc(0.675, 2.03, 0.08, 0.055, 0, Math.PI));
  const disc = turned([[0.6, 1.98], [0.6, 2.045], [0.585, 2.06], [0.54, 2.055], [0.3, 2.02], [0.001, 2.005]]);
  const lip = turned([[0.606, 2.03], [0.606, 2.066], [0.59, 2.072], [0.578, 2.062]]);
  const mark = new T.PlaneGeometry(0.8, 0.8);
  for (let i = 0; i < mark.attributes.uv.count; i++) mark.attributes.uv.setXY(i, 0.703 + mark.attributes.uv.getX(i) * 0.25, mark.attributes.uv.getY(i) / 3);
  mark.rotateY(UP).translate(2.05, 0, 0);
  const strap = new T.TubeGeometry(new T.CatmullRomCurve3([[1.95, 0.6, -0.68], [2.1, 0.64, -0.75], [2.38, 0.64, -0.8], [2.55, 0.48, -0.8], [2.42, 0.32, -0.84], [2.1, 0.34, -0.87], [1.95, 0.38, -0.84]].map((p) => new T.Vector3(...p))), 40, 0.036, 8);
  part('bumperR', [0, 0, 0], [0.5, 0, 0], [['rubber', bumper], ['rubber', strap]]);
  part('bumperL', [0, 0, 0], [-1.35, 0, 0], [['rubber', flip(bumper)]]);
  part('driveR', [0, 0, 0], [1.05, 0, 0], [['soft', roll], ['disc', disc], ['metal', lip], ['decal', mark]]);
  part('driveL', [0, 0, 0], [-1.9, 0, 0], [['soft', flip(roll)], ['disc', flip(disc)], ['metal', flip(lip)], ['decal', flip(mark)]]);
  return parts;
}

/** Одна колонка серии: общая геометрия, свои цвета ткани, резины и торцов. */
function speaker(model, shared, fabric) {
  const root = new T.Group();
  const own = {
    cloth: new T.MeshStandardMaterial({ map: fabric.shade, normalMap: fabric.normal, normalScale: new T.Vector2(0.7, 0.7), roughness: 0.86, metalness: 0 }),
    rubber: new T.MeshStandardMaterial({ roughness: 0.46, metalness: 0.05 }),
    disc: new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.75 }),
  };
  const byName = {};
  const nodes = model.map((p) => {
    const g = new T.Group();
    for (const [mat, geometry] of p.meshes) {
      const m = new T.Mesh(geometry, own[mat] || shared[mat]);
      m.castShadow = mat !== 'decal' && mat !== 'inside';
      m.receiveShadow = true;
      g.add(m);
    }
    root.add(g);
    return (byName[p.name] = { ...p, g });
  });
  const inner = ['magnet', 'coil', 'cone', 'ring', 'tweeter', 'dome', 'battery', 'board'].map((n) => byName[n].g);
  const anchors = { low: [byName.ring.g, new T.Vector3(0, -0.53, 0)], high: [byName.dome.g, new T.Vector3(0, 0.25, 0)] };
  const c = new T.Color();
  return {
    root,
    /** Разборка e от 0 до 1; бас толкает излучатели и диффузор. */
    pose(e, bass) {
      for (const p of nodes) {
        p.g.position.set(p.at[0] + p.shift[0] * e, p.at[1] + p.shift[1] * e, p.at[2] + p.shift[2] * e);
        if (p.tilt) p.g.rotation.x = p.tilt * e;
      }
      const k = Math.min(1, bass) * 0.09;
      byName.driveR.g.position.x += k;
      byName.driveL.g.position.x -= k;
      byName.cone.g.position.z += k * 0.6;
      // Пока колонка собрана, внутренностей не видно: видеокарта их не рисует.
      const open = e > 0.005;
      for (const g of inner) g.visible = open;
    },
    paint(rgb) {
      c.setRGB(...rgb, T.SRGBColorSpace);
      own.cloth.color.copy(c).multiplyScalar(0.92);
      own.rubber.color.copy(c).multiplyScalar(0.42);
      own.disc.color.copy(c).multiplyScalar(0.9);
    },
    anchor(name, out) { const [g, p] = anchors[name]; return g.localToWorld(out.copy(p)); },
  };
}

/* ---------- Монитор со снимками приложения ---------- */
function makeMonitor(m, waveTexture, small) {
  const root = new T.Group();
  const w = 6.08, h = 3.8, y = 2.62;
  const shell = new T.Mesh(new T.RoundedBoxGeometry(w + 0.12, h + 0.12, 0.1, 4, 0.05), m.body);
  shell.position.set(0, y, -0.02);
  const neck = new T.Mesh(new T.BoxGeometry(0.46, 1.2, 0.07), m.dark);
  neck.position.set(0, 0.62, -0.22);
  neck.rotation.x = -0.12;
  const foot = new T.Mesh(new T.RoundedBoxGeometry(1.9, 0.06, 1.1, 3, 0.03), m.dark);
  foot.position.set(0, 0.04, -0.1);
  const blank = new T.DataTexture(new Uint8Array([11, 11, 13, 255]), 1, 1, T.RGBAFormat);
  blank.needsUpdate = true;
  const maps = SHOTS.map(() => blank);
  const uniforms = { uA: { value: blank }, uB: { value: blank }, uMix: { value: 0 }, uWave: { value: waveTexture }, uLive: { value: new T.Vector2() } };
  const screen = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({
    uniforms,
    vertexShader: UV_VERT,
    fragmentShader: `varying vec2 vUv; uniform sampler2D uA, uB, uWave; uniform float uMix; uniform vec2 uLive;
      vec3 toLinear(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
      // Отрицательный сдвиг mip-уровня держит мелкий текст резким.
      vec3 shot(sampler2D map, vec2 uv, float live) {
        vec3 c = texture2D(map, uv, -.7).rgb;
        // На главном экране облако живое: его место на снимке пустое, свет приходит из общей текстуры волны.
        vec2 at = (vec2(uv.x, 1. - uv.y) - vec2(.1933, -.024)) / vec2(.7983, .54);
        vec2 p = vec2(.5 + (at.x - .5) * 1.332, 1. - at.y);
        float in1 = step(0., p.x) * step(p.x, 1.) * step(0., p.y) * step(p.y, 1.) * step(uv.y, .938);
        vec3 glow = texture2D(uWave, p).rgb * in1 * live;
        return toLinear(c + glow * (1. - c));
      }
      void main() {
        float k = smoothstep(0., 1., uMix);
        // Новый снимок наезжает справа, старый уходит медленнее и темнеет.
        float edge = 1. - k;
        vec3 c = vUv.x > edge ? shot(uB, vec2(vUv.x - edge, vUv.y), uLive.y) : shot(uA, vec2(vUv.x + k * .3, vUv.y), uLive.x) * (1. - .7 * k);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  screen.position.set(0, y, 0.032);
  root.add(shell, neck, foot, screen);
  return {
    root,
    async load(renderer) {
      await Promise.all(SHOTS.map(async (name, i) => {
        const img = new Image();
        img.src = `assets/shots/screen/${name}${small ? '-s' : ''}.webp`;
        await img.decode();
        const t = new T.CanvasTexture(img);
        t.anisotropy = 8;
        renderer.initTexture(t);
        maps[i] = t;
      })).catch((err) => console.warn('Снимок для монитора не загрузился:', err.message));
    },
    show(at) {
      const i = Math.min(maps.length - 1, Math.floor(at)), j = Math.min(maps.length - 1, i + 1);
      uniforms.uA.value = maps[i];
      uniforms.uB.value = maps[j];
      uniforms.uLive.value.set(i === 0 ? 1 : 0, j === 0 ? 1 : 0);
      // Снимок стоит на месте большую часть пути и меняется в середине.
      uniforms.uMix.value = smoothstep(at - i, 0.36, 0.64);
    },
  };
}

try {
  start();
} catch (err) {
  console.warn('3D-сцена недоступна:', err.message);
  document.documentElement.classList.add('no-3d');
}
