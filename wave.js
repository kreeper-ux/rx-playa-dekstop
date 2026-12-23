/* RX Playa — анимация «Моей волны»: живое светящееся облако на WebGL.
   Форма дышит в такт музыке, цвет приходит от настроения или обложки. */
(function () {
  'use strict';
  const RX = (window.RX = window.RX || {});

  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uEnergy, uBass, uMid, uHigh;
uniform vec3 uC1, uC2, uC3;

vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return -1. + 2. * fract(sin(p) * 43758.5453);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(
    mix(mix(dot(hash3(i), f), dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
        mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)), dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
    mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)), dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
        mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)), dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5 * uRes) / min(uRes.y, uRes.x * .62);
  p.x *= .66;

  // Плавное искажение пространства: края облака текут, а не вращаются.
  vec2 w = vec2(noise(vec3(p * 2.1, uTime * .22)), noise(vec3(p * 2.1 + 9.2, uTime * .19)));
  p += w * (.075 + .06 * uEnergy);

  float r = length(p);
  vec2 dir = p / max(r, .16);          // гладко в центре, без «звёздочки»
  float ang = atan(p.y, p.x);
  vec3 col = vec3(0.);

  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float slow = noise(vec3(dir * (1.1 + k * .3), uTime * (.2 + k * .06) + k * 7.3));
    float fast = noise(vec3(dir * (2.6 + k * .5), uTime * .5 + k * 3.7));
    float R = .235 + k * .018 + slow * (.075 + .07 * uEnergy) + fast * (.018 + .1 * uMid) + uBass * .075;
    float d = r - R;
    float rim = exp(-abs(d) * (d > 0. ? 15. : 9.));
    float halo = exp(-max(d, 0.) * 5.2);
    vec3 a = i == 0 ? uC1 : (i == 1 ? uC2 : uC3);
    vec3 b = i == 0 ? uC2 : (i == 1 ? uC3 : uC1);
    vec3 c = mix(a, b, .5 + .5 * smoothstep(0., .22, r) * sin(ang + uTime * .25 + k * 2.1));
    col += c * (rim * (.42 + .4 * uBass) + halo * (.13 + .1 * uEnergy));
  }

  // Дымка внутри облака.
  float s = noise(vec3(p * 4.2 + w * 2., uTime * .35)) * .6 + noise(vec3(p * 9., uTime * .5)) * .3;
  float inside = smoothstep(.34, .04, r);
  col += mix(uC2, uC3, .5 + s) * max(s + .22, 0.) * inside * (.35 + .5 * uEnergy + .5 * uHigh);

  // Середина чуть темнее ради читаемости названия, у границ холста свет гаснет полностью.
  col *= 1. - .3 * smoothstep(.26, 0., r);
  col = (1. - exp(-col * 1.25)) * (1. - smoothstep(.45, 1., length(uv * 2. - 1.)));
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  col = max(col, 0.);
  gl_FragColor = vec4(col, max(col.r, max(col.g, col.b)));
}`;

  function toRgb(hex) {
    const n = parseInt(String(hex).replace('#', '').slice(0, 6), 16) || 0;
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }

  function toHsl([r, g, b]) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    if (!d) return [0, 0, l];
    const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
  }

  function fromHsl(h, s, l) {
    const a = s * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + ((h % 360) + 360) % 360 / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return [f(0), f(8), f(4)];
  }

  const DEFAULT_COLORS = ['#fa2d48', '#ff7a3d', '#9a4dff'];

  class WaveVisual {
    constructor() {
      this.canvas = document.createElement('canvas');
      this.canvas.setAttribute('aria-hidden', 'true');
      this.phase = 12;
      this.last = 0;
      this.level = { energy: 0, bass: 0, mid: 0, high: 0 };
      this.target = DEFAULT_COLORS.map(toRgb);
      this.colors = this.target.map((c) => c.slice());
      this.gl = null;
      this.canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); this.gl = null; });
      this.canvas.addEventListener('webglcontextrestored', () => this._init());
      this._init();
    }

    _init() {
      const gl = this.canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
      if (!gl) return;
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader');
        return sh;
      };
      try {
        const prog = gl.createProgram();
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'a');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        this.u = {};
        ['uRes', 'uTime', 'uEnergy', 'uBass', 'uMid', 'uHigh', 'uC1', 'uC2', 'uC3'].forEach((n) => { this.u[n] = gl.getUniformLocation(prog, n); });
        this.gl = gl;
      } catch (err) {
        console.warn('Wave visual disabled:', err.message);
      }
    }

    /** Холст один на всё приложение и переезжает между экранами вместе с контекстом WebGL. */
    mount(host) {
      if (!host || this.canvas.parentNode === host) return;
      host.appendChild(this.canvas);
      host.classList.toggle('no-gl', !this.gl);
    }

    /** Палитра обложки или один цвет настроения. Блеклые цвета заменяются стандартными. */
    setColors(list) {
      const hsl = (list || []).map((c) => toHsl(toRgb(c))).filter((c) => c[1] > 0.22 && c[2] > 0.12 && c[2] < 0.92);
      if (!hsl.length) { this.target = DEFAULT_COLORS.map(toRgb); return; }
      const [h, s, l] = hsl[0];
      while (hsl.length < 3) hsl.push([h + (hsl.length === 1 ? 38 : -52), s, l]);
      this.target = hsl.slice(0, 3).map((c) => fromHsl(c[0], Math.max(0.62, c[1]), Math.min(0.66, Math.max(0.5, c[2]))));
    }

    /** levels: { energy, bass, mid, high } в пределах 0…1; still — без движения. */
    render(now, levels, still) {
      const gl = this.gl;
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
      const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000));
      this.last = now;
      if (!gl || w < 40 || h < 40) return;

      const cur = this.level;
      ['energy', 'bass', 'mid', 'high'].forEach((k) => {
        const to = Math.min(1, Math.max(0, Number(levels[k]) || 0));
        const speed = k === 'energy' ? 1.6 : to > cur[k] ? 11 : 4;
        cur[k] += (to - cur[k]) * (1 - Math.exp(-dt * speed));
      });
      const mix = still ? 1 : 1 - Math.exp(-dt * 1.8);
      this.colors.forEach((c, i) => { for (let j = 0; j < 3; j += 1) c[j] += (this.target[i][j] - c[j]) * mix; });
      if (!still) this.phase += dt * (0.55 + cur.energy * 0.75 + cur.bass * 0.9);

      // Картинка мягкая, поэтому хватает пониженного разрешения.
      const scale = 0.6;
      const pw = Math.round(w * scale), ph = Math.round(h * scale);
      if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; }
      gl.viewport(0, 0, pw, ph);
      gl.uniform2f(this.u.uRes, pw, ph);
      gl.uniform1f(this.u.uTime, this.phase);
      gl.uniform1f(this.u.uEnergy, still ? 0.4 : cur.energy);
      gl.uniform1f(this.u.uBass, still ? 0 : cur.bass);
      gl.uniform1f(this.u.uMid, still ? 0 : cur.mid);
      gl.uniform1f(this.u.uHigh, still ? 0 : cur.high);
      gl.uniform3fv(this.u.uC1, this.colors[0]);
      gl.uniform3fv(this.u.uC2, this.colors[1]);
      gl.uniform3fv(this.u.uC3, this.colors[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  RX.WaveVisual = WaveVisual;
})();
