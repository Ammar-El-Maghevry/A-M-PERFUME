import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { StageColors } from '@/lib/store/palette';

export interface StageLabel {
  name: string;
  nameAr: string;
  concentration: string;
}

export interface StageOptions {
  colors: StageColors;
  label: StageLabel;
  /** Hold still: no intro, no idle sway. Used for reduced motion and for still renders. */
  still?: boolean;
  /** Refractive glass. Costs an extra render pass. */
  refraction?: boolean;
  /** Phones: fewer triangles and pixels, and 30 fps while the bottle only sways. */
  light?: boolean;
  onReady?: () => void;
}

export interface Stage {
  setProduct: (colors: StageColors, label: StageLabel) => void;
  spray: () => void;
  turnTo: (radians: number) => void;
  dispose: () => void;
}

const REST_ANGLE = 0.42;
const MIST = 320;

// Sunlit sand reads much brighter than its base colour.
const sandTone = (hex: string) => new THREE.Color(hex).multiplyScalar(0.7);

function duneHeight(x: number, z: number): number {
  const d = Math.hypot(x, z);
  const far = THREE.MathUtils.smoothstep(d, 1.8, 11);
  const dunes = Math.sin(x * 0.42 + z * 0.18) * 0.5 + Math.sin(x * 0.21 - z * 0.5 + 1.4) * 0.62;
  const near = THREE.MathUtils.smoothstep(d, 0.75, 1.9);
  const wobble = Math.sin(x * 0.9) * 0.7 + Math.sin(x * 0.37 + z * 0.6) * 1.1;
  const ripples = Math.sin(z * 15 + x * 3 + wobble * 2.2) * 0.026;
  return dunes * far * 0.75 + ripples * near;
}

function buildEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x0b0b12);
  const box = new THREE.BoxGeometry();
  const panel = (w: number, h: number, x: number, y: number, z: number, power: number, tint = 0xffffff) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power) }));
    m.scale.set(w, h, 0.1);
    m.position.set(x, y, z);
    m.lookAt(0, 1, 0);
    studio.add(m);
  };
  panel(1.6, 8, -6, 2, 2.4, 6);
  panel(0.7, 8, 5.6, 2, 3.4, 7, 0xfff1dc);
  panel(7, 3, 0, 7, 1, 4);
  panel(3, 5, 4, 2, -6, 5, 0xffe2bd);
  panel(3, 5, -4, 2, -6, 4);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(studio, 0.03).texture;
  pmrem.dispose();
  box.dispose();
  studio.traverse((o) => {
    if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose();
  });
  return tex;
}

function drawLabel(canvas: HTMLCanvasElement, { name, nameAr, concentration }: StageLabel) {
  const g = canvas.getContext('2d')!;
  const { width: w, height: h } = canvas;
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue('--st-display').trim() || 'serif';
  const body = css.getPropertyValue('--st-body').trim() || 'sans-serif';
  g.fillStyle = '#f3f1ea';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a67a2f';
  g.lineWidth = 4;
  g.strokeRect(26, 26, w - 52, h - 52);
  g.fillStyle = '#17183a';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const fit = (text: string, family: string, size: number, y: number) => {
    let s = size;
    do g.font = `400 ${s}px ${family}`;
    while (g.measureText(text).width > w - 110 && (s -= 2) > 20);
    g.fillText(text, w / 2, y);
  };
  fit('A&M', display, 150, h * 0.24);
  g.fillStyle = '#a67a2f';
  g.fillRect(w / 2 - 50, h * 0.39, 100, 4);
  g.fillStyle = '#17183a';
  g.direction = 'rtl';
  fit(nameAr, display, 82, h * 0.53);
  g.direction = 'ltr';
  fit(name, display, 50, h * 0.69);
  fit(concentration, body, 32, h * 0.83);
}

export function createStage(canvas: HTMLCanvasElement, opts: StageOptions): Stage {
  const still = Boolean(opts.still);
  const light = Boolean(opts.light);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: light ? 'default' : 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const env = buildEnvironment(renderer);
  scene.environment = env;
  const bg = new THREE.Color(opts.colors.bg);
  const fog = new THREE.Fog(bg, 8, 21);
  scene.fog = fog;
  // The page behind paints the colour, so sky and page always match exactly.
  renderer.setClearColor(0x000000, 0);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  const key = new THREE.DirectionalLight(0xffe6c4, 2.9);
  key.position.set(-5.2, 3.5, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(light ? 512 : 1024);
  key.shadow.radius = light ? 4 : 7;
  key.shadow.camera.left = key.shadow.camera.bottom = -4;
  key.shadow.camera.right = key.shadow.camera.top = 4;
  key.shadow.bias = -0.0008;
  scene.add(key);
  const glow = new THREE.PointLight(0xffffff, 14, 9);
  glow.position.set(1.5, 1.4, -2.2);
  scene.add(glow);

  // Ground
  const sandGeo = light ? new THREE.PlaneGeometry(2, 2, 110, 190) : new THREE.PlaneGeometry(2, 2, 200, 300);
  sandGeo.rotateX(-Math.PI / 2);
  const sp = sandGeo.attributes.position;
  // Rows crowd around the bottle, where the ripples show, and thin out toward the horizon.
  const spread = (t: number, power: number) => Math.sign(t) * Math.abs(t) ** power;
  for (let i = 0; i < sp.count; i++) {
    const x = spread(sp.getX(i), 1.4) * 17;
    const zt = spread(sp.getZ(i), 1.6);
    const z = zt * (zt < 0 ? 19 : 16);
    sp.setXYZ(i, x, duneHeight(x, z), z);
  }
  sandGeo.computeVertexNormals();
  const sandMat = new THREE.MeshStandardMaterial({ color: sandTone(opts.colors.sand), roughness: 1, envMapIntensity: 0.12 });
  const sand = new THREE.Mesh(sandGeo, sandMat);
  sand.receiveShadow = true;
  scene.add(sand);

  // Bottle
  const bottle = new THREE.Group();
  scene.add(bottle);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.02, metalness: 0, ior: 1.48, envMapIntensity: 1.25,
    clearcoat: 1, clearcoatRoughness: 0.02,
  });
  // Cheap glass: clear in the middle, visible at the edges and wherever light catches it.
  glassMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      #ifndef USE_TRANSMISSION
        float rim = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.5);
        float shine = max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b));
        diffuseColor.a = clamp(.05 + rim * .45 + shine * .8, 0., 1.);
      #endif
      #include <opaque_fragment>`);
  };
  const setRefraction = (on: boolean) => {
    glassMat.transmission = on ? 1 : 0;
    glassMat.thickness = on ? 0.35 : 0;
    glassMat.transparent = !on;
    glassMat.opacity = on ? 1 : 0.24;
    glassMat.depthWrite = on;
    glassMat.needsUpdate = true;
  };
  setRefraction(opts.refraction ?? true);
  const glass = new THREE.Mesh(new RoundedBoxGeometry(1.5, 2, 0.64, 8, 0.13), glassMat);
  glass.position.y = 1;
  glass.castShadow = true;
  glass.renderOrder = 2;
  bottle.add(glass);

  const fade = document.createElement('canvas');
  fade.width = 4;
  fade.height = 128;
  const fg = fade.getContext('2d')!;
  const grad = fg.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#8f8f8f');
  grad.addColorStop(0.55, '#c9c9c9');
  grad.addColorStop(1, '#ffffff');
  fg.fillStyle = grad;
  fg.fillRect(0, 0, 4, 128);
  const fadeTex = new THREE.CanvasTexture(fade);
  fadeTex.colorSpace = THREE.SRGBColorSpace;
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: opts.colors.liquid, map: fadeTex, roughness: 0.18, emissive: opts.colors.liquid,
    emissiveMap: fadeTex, emissiveIntensity: 0.28, envMapIntensity: 0.6,
  });
  const liquid = new THREE.Mesh(new RoundedBoxGeometry(1.27, 1.56, 0.4, 5, 0.07), liquidMat);
  liquid.position.y = 0.99;
  bottle.add(liquid);

  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 640;
  labelCanvas.height = 760;
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  labelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.974),
    // Transparent keeps the label out of the refraction pass, so the glass shows no ghost of it.
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.7, envMapIntensity: 0.9, transparent: true }),
  );
  label.position.set(0, 0.92, 0.325);
  label.renderOrder = 3;
  bottle.add(label);

  const brass = new THREE.MeshStandardMaterial({ color: 0xc89a4a, metalness: 1, roughness: 0.2 });
  const lacquer = new THREE.MeshPhysicalMaterial({ color: 0x0f1024, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 });
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.12, 48), brass);
  collar.position.y = 2.05;
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.24, 40), brass);
  nozzle.position.y = 2.2;
  const cap = new THREE.Group();
  const capBody = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.6, 0.52, 5, 0.035), lacquer);
  capBody.position.y = 0.36;
  const capBand = new THREE.Mesh(new RoundedBoxGeometry(0.615, 0.07, 0.535, 3, 0.02), brass);
  capBand.position.y = 0.06;
  cap.add(capBody, capBand);
  cap.position.y = 2.09;
  for (const m of [collar, nozzle, capBody, capBand]) m.castShadow = true;
  bottle.add(collar, nozzle, cap);

  // Mist
  const mistPos = new Float32Array(MIST * 3).fill(-99);
  const mistVel = new Float32Array(MIST * 3);
  const mistLife = new Float32Array(MIST);
  const mistGeo = new THREE.BufferGeometry();
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
  mistGeo.setAttribute('life', new THREE.BufferAttribute(mistLife, 1));
  const mistMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { tint: { value: new THREE.Color(0xffffff) }, scale: { value: 1 } },
    vertexShader: `attribute float life; varying float vLife; uniform float scale;
      void main(){ vLife = life; vec4 mv = modelViewMatrix * vec4(position,1.);
      gl_PointSize = scale * (.1 + (1. - life) * .62) / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vLife; uniform vec3 tint;
      void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1. || vLife <= 0.) discard;
      gl_FragColor = vec4(tint, pow(1. - d, 2.) * vLife * .17); }`,
  });
  const mist = new THREE.Points(mistGeo, mistMat);
  mist.frustumCulled = false;
  mist.renderOrder = 5;
  scene.add(mist);

  // State
  const target = {
    bg: new THREE.Color(opts.colors.bg),
    sand: sandTone(opts.colors.sand),
    liquid: new THREE.Color(opts.colors.liquid),
  };
  const setLabel = (l: StageLabel) => {
    drawLabel(labelCanvas, l);
    labelTex.needsUpdate = true;
  };
  let currentLabel = opts.label;
  setLabel(currentLabel);
  let disposed = false;
  document.fonts.ready.then(() => !disposed && setLabel(currentLabel));

  let angle = still ? REST_ANGLE : REST_ANGLE - 2.4;
  let angleTarget = REST_ANGLE;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let idleSince = 0;
  let sprayAt = -10;
  let emitted = 0;
  let time = 0;

  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    velocity = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    velocity = (e.clientX - lastX) * 0.0095;
    lastX = e.clientX;
    angleTarget += velocity;
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    angleTarget += velocity * 9;
    idleSince = time;
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  let maxDpr = Math.min(window.devicePixelRatio || 1, light ? 1.5 : 1.75);
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(maxDpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tall = camera.aspect < 0.72;
    // On a phone's home page the text sits under the bottle, so lift it and step back.
    const hero = camera.aspect < 0.62;
    const dist = hero ? 16.6 : tall ? 12.4 : 8.6;
    camera.position.set(0, tall ? 1.9 : 1.75, dist);
    camera.lookAt(0, hero ? 0.3 : tall ? 1.02 : 1.24, 0);
    fog.near = dist - 1;
    fog.far = dist + 11;
    camera.updateProjectionMatrix();
    mistMat.uniforms.scale.value = h * maxDpr * 1.6;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const stepMist = (dt: number) => {
    const since = time - sprayAt;
    if (since > 0.55 && since < 1.05) {
      const dir = new THREE.Vector3(0, 0.12, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), angle + 0.75);
      const n = Math.min(MIST, Math.round(((since - 0.55) / 0.5) * MIST));
      for (; emitted < n; emitted++) {
        const i = emitted * 3;
        const speed = 2 + Math.random() * 3.2;
        mistPos[i] = dir.x * 0.14;
        mistPos[i + 1] = 2.27;
        mistPos[i + 2] = dir.z * 0.14;
        mistVel[i] = dir.x * speed + (Math.random() - 0.5) * 0.9;
        mistVel[i + 1] = dir.y * speed + (Math.random() - 0.4) * 0.9;
        mistVel[i + 2] = dir.z * speed + (Math.random() - 0.5) * 0.9;
        mistLife[emitted] = 1;
      }
    }
    let alive = false;
    for (let p = 0; p < MIST; p++) {
      if (mistLife[p] <= 0) continue;
      alive = true;
      const i = p * 3;
      const drag = Math.exp(-2.3 * dt);
      for (let a = 0; a < 3; a++) {
        mistVel[i + a] *= drag;
        mistPos[i + a] += mistVel[i + a] * dt;
      }
      mistPos[i + 1] += 0.06 * dt;
      mistLife[p] = Math.max(0, mistLife[p] - dt * 0.42);
    }
    mist.visible = alive;
    if (alive) {
      mistGeo.attributes.position.needsUpdate = true;
      mistGeo.attributes.life.needsUpdate = true;
    }
  };

  let slowFrames = 0;
  let measured = 0;
  const draw = (dt: number) => {
    time += dt;
    const k = still ? 1 : 1 - Math.exp(-3.4 * dt);
    bg.lerp(target.bg, k);
    fog.color.copy(bg);
    sandMat.color.lerp(target.sand, k);
    liquidMat.color.lerp(target.liquid, k);
    liquidMat.emissive.copy(liquidMat.color);
    glow.color.copy(liquidMat.color);

    const sway = still || dragging || time - idleSince < 1.5 ? 0 : Math.sin((time - idleSince - 1.5) * 0.5) * 0.2;
    angle += (angleTarget + sway - angle) * (still ? 1 : 1 - Math.exp(-(dragging ? 14 : 2.6) * dt));
    bottle.rotation.y = angle;

    // Lift the cap, press the nozzle, let the mist go, put the cap back.
    const s = time - sprayAt;
    const ease = THREE.MathUtils.smootherstep;
    const lift = ease(s, 0, 0.45) * (1 - ease(s, 2, 2.6));
    cap.position.set(-0.95 * ease(lift, 0.35, 1), 2.09 + 0.75 * lift, 0);
    cap.rotation.z = 0.32 * lift;
    nozzle.position.y = 2.2 - 0.07 * ease(s, 0.48, 0.56) * (1 - ease(s, 1.05, 1.2));
    stepMist(dt);
    renderer.render(scene, camera);
  };

  // Anything the shopper triggers runs at full rate. The idle sway does not need to.
  const busy = () => dragging || time < 2.5 || time - sprayAt < 4.5 || Math.abs(angleTarget - angle) > 0.3;

  let raf = 0;
  let last = 0;
  let onScreen = true;
  let ready = false;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (light && last && now - last < 30 && !busy()) return;
    const raw = last ? (now - last) / 1000 : 0.016;
    last = now;
    draw(Math.min(raw, 0.05));
    if (!ready) {
      ready = true;
      opts.onReady?.();
    }
    // Drop to the cheap glass once if this device cannot keep up.
    if (!still && measured < 50) {
      measured++;
      if (measured > 10 && raw > 0.034) slowFrames++;
      if (measured === 50 && slowFrames > 20) {
        setRefraction(false);
        maxDpr = Math.min(maxDpr, 1);
        resize();
      }
    }
  };
  const update = () => {
    const run = onScreen && !document.hidden && !disposed;
    if (run && !raf) {
      last = 0;
      raf = requestAnimationFrame(loop);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    update();
  });
  io.observe(canvas);
  document.addEventListener('visibilitychange', update);
  update();

  return {
    setProduct(colors, l) {
      target.bg.set(colors.bg);
      target.sand.copy(sandTone(colors.sand));
      target.liquid.set(colors.liquid);
      if (l.name !== currentLabel.name) {
        currentLabel = l;
        setLabel(l);
        // Start turned away so the new label arrives from behind.
        if (!still) {
          angleTarget = REST_ANGLE;
          angle = REST_ANGLE - Math.PI * 1.4;
          idleSince = time + 1;
        }
      }
    },
    spray() {
      if (time - sprayAt < 2.7) return;
      sprayAt = time;
      emitted = 0;
    },
    turnTo(radians) {
      const turns = Math.round((angle - radians) / (Math.PI * 2));
      angleTarget = radians + turns * Math.PI * 2;
      idleSince = time + 6;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', update);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      for (const t of [env, fadeTex, labelTex]) t.dispose();
      renderer.dispose();
    },
  };
}
