/**
 * The spray of a perfume, drawn by the graphics chip in one call per frame. Nothing runs between sprays.
 *
 * Built on two open-source projects, both MIT:
 *  - webgl-noise by Ian McEwan (Ashima Arts) and Stefan Gustavson, github.com/stegu/webgl-noise:
 *    `mod289`, `permute` and `snoise` below. It gives the air its swirls.
 *  - smoke.js by Guillermo Webster, github.com/bijection/smoke.js:
 *    puffs that slow down and swell with the square root of their age, and fade in and out.
 * See THIRD_PARTY.md for both licences.
 */

const VERTEX = `
precision highp float;
attribute vec4 seed;   // angle, speed, birth, size: all 0 to 1
attribute float kind;  // 0 fine droplet, 1 cloud, 2 heavier drop
uniform vec2 size;     // canvas, in pixels
uniform vec2 from;     // nozzle, in pixels
uniform float reach;   // how far the cloud travels, in pixels
uniform float time;    // seconds since the press
uniform float turn;    // a different swirl each time
varying float alpha;
varying float soft;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 10.0) * x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 a0 = x - floor(x + 0.5);
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
// Air that neither piles up nor thins out: the sideways slope of the noise.
vec2 swirl(vec2 p) {
  const float e = 0.08;
  return vec2(snoise(p + vec2(0.0, e)) - snoise(p - vec2(0.0, e)), snoise(p - vec2(e, 0.0)) - snoise(p + vec2(e, 0.0))) / (2.0 * e);
}

void main() {
  float cloud = step(0.5, kind) * step(kind, 1.5);
  float drop = step(1.5, kind);
  float life = mix(mix(0.75 + seed.w * 0.95, 1.5 + seed.w * 1.1, cloud), 0.5 + seed.w * 0.35, drop);
  float age = (time - seed.z * 0.3) / life;
  if (age <= 0.0 || age >= 1.0) { gl_Position = vec4(2.0); gl_PointSize = 0.0; alpha = 0.0; soft = 0.0; return; }

  float t = age * life;
  // The pump throws a narrow cone that air stops almost at once: fast out, then it hangs.
  float cone = (seed.x - 0.5) * mix(0.72, 0.6, cloud);
  float far = reach * mix(0.3 + seed.y * 0.95, 0.16 + seed.y * 0.86, cloud);
  float drag = 1.0 - exp(-t * mix(5.2, 4.2, cloud));
  vec2 p = vec2(-cos(cone), sin(cone) - 0.05) * far * drag;
  vec2 air = p / reach * 2.1 + turn;
  float adrift = drag * t / (1.0 + 0.7 * t);
  p += (swirl(air + vec2(time * 0.16, -time * 0.1)) * 0.026 + swirl(air * 2.7 - time * 0.2) * 0.006) * reach * adrift;
  // Every droplet also wanders on its own, so the cloud loosens instead of folding into threads.
  float own = 6.2832 * fract(seed.w * 57.0 + seed.y * 13.0);
  p += vec2(cos(own), sin(own)) * sqrt(fract(seed.x * 91.0)) * reach * 0.17 * adrift;
  p.y += reach * (mix(0.05, 0.022, cloud) * t * t + drop * 0.34 * t * t);
  p.x -= reach * 0.05 * t;

  vec2 at = (from + p) / size * 2.0 - 1.0;
  gl_Position = vec4(at.x, -at.y, 0.0, 1.0);
  float puff = reach * (0.05 + sqrt(age) * (0.26 + seed.w * 0.3));
  gl_PointSize = mix(mix(1.1, 2.7, seed.w * seed.w) * reach / 230.0 + 0.6, puff, cloud) + drop * 0.9;
  float fade = smoothstep(0.0, 0.06, age) * pow(1.0 - age, mix(1.25, 1.7, cloud));
  alpha = fade * mix(0.6, 0.085, cloud) * (1.0 + drop * 0.25);
  soft = cloud;
}`;

const FRAGMENT = `
precision highp float;
uniform vec3 colour;
varying float alpha;
varying float soft;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = alpha * mix(smoothstep(1.0, 0.35, d), exp(-d * d * 3.4) * smoothstep(1.0, 0.7, d), soft);
  // A grain of noise, or such faint edges would show as rings.
  a *= 0.8 + 0.4 * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(colour * a, a);
}`;

const DROPLETS = 1700;
const CLOUDS = 96;
const DROPS = 46;
/** Seconds until the last of a spray has gone. */
const AIRBORNE = 2.95;
/** A sprite larger than this can be refused by the graphics chip, and nobody can tell on a small canvas. */
const SHARPEST = 1.75;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function build(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const count = DROPLETS + CLOUDS + DROPS;
  const data = new Float32Array(count * 5);
  for (let i = 0; i < count; i++) {
    const kind = i < CLOUDS ? 1 : i < CLOUDS + DROPS ? 2 : 0;
    // Two throws added together crowd the middle of the cone, as a real nozzle does.
    data.set([(Math.random() + Math.random()) / 2, Math.random(), Math.random(), Math.random(), kind], i * 5);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const [name, width, offset] of [['seed', 4, 0], ['kind', 1, 16]] as const) {
    const slot = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, width, gl.FLOAT, false, 20, offset);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  return { count, size: at('size'), from: at('from'), reach: at('reach'), time: at('time'), turn: at('turn'), colour: at('colour') };
}

export function createMist(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  const air = gl && build(gl);
  let frame = 0;

  /** Sprays leftwards from (x, y). `reach` is roughly how far the cloud travels, in pixels. `juice` is the colour of the liquid. */
  const spray = (x: number, y: number, reach: number, juice: string) => {
    if (!gl || !air || gl.isContextLost()) return;
    cancelAnimationFrame(frame);
    const k = Math.min(devicePixelRatio || 1, SHARPEST);
    const w = Math.round(canvas.clientWidth * k);
    const h = Math.round(canvas.clientHeight * k);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(air.size, w, h);
    gl.uniform2f(air.from, x * k, y * k);
    gl.uniform1f(air.reach, reach * k);
    gl.uniform1f(air.turn, Math.random() * 40);
    gl.uniform3fv(air.colour, rgb(juice));
    const start = performance.now();
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (t > AIRBORNE) return;
      gl.uniform1f(air.time, Math.max(0, t));
      gl.drawArrays(gl.POINTS, 0, air.count);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
  };

  return {
    spray,
    /** Ends a spray at once and leaves the air empty. */
    stop: () => {
      cancelAnimationFrame(frame);
      gl?.clear(gl.COLOR_BUFFER_BIT);
    },
    /** Phones allow only a few of these at once, so give it back when the bottle leaves. */
    close: () => {
      cancelAnimationFrame(frame);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
