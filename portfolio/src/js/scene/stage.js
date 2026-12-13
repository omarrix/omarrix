// The Portfolio Case: an acrylic vitrine holding a print of every project.
// The active print rises out of the case; the camera racks focus between prints.
//
// Camera rig. The final camera is composed every frame from separate layers, and each
// layer is written by exactly one owner:
//   base    — framing for the current composition (resize only)
//   intro   — the establishing shot (one time-based tween)
//   push    — the scroll push-in toward the active print (hero scroll scrub)
//   finale  — the crane for the closing scene (contact scroll scrub)
//   pointer — a small orbit and the key light (pointer, damped here)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';

const PAPER = '#f1ede6';
const GROUND = '#0d0c0b';
const WINE = '#4a0e1b';
const FOV = 30;
const GAP = 0.17;
const PRINT = 1;
const RISE = 1.07;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const backOut = (t, s = 1.6) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function pickTier() {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const saveData = navigator.connection?.saveData;
  if (coarse || innerWidth < 700 || saveData) return 'low';
  return cores >= 8 ? 'high' : 'medium';
}

// Rack focus: sample the print texture from a blurrier mip level.
function withBlur(material, uniform) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBlur = uniform;
    shader.fragmentShader =
      'uniform float uBlur;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#ifdef USE_MAP\n  vec4 sampledDiffuseColor = texture2D( map, vMapUv, uBlur );\n  diffuseColor *= sampledDiffuseColor;\n#endif',
      );
  };
  material.customProgramCacheKey = () => 'rack-focus';
  return material;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Each print is drawn once: a paper border, the project's tone, the artwork fitted in.
async function drawPrint(item, size) {
  const img = await loadImage(item.texture);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = PAPER;
  g.fillRect(0, 0, size, size);
  const b = Math.round(size * 0.045);
  const inner = size - b * 2;
  g.fillStyle = item.tone.bg;
  g.fillRect(b, b, inner, inner);
  const ar = img.naturalWidth / img.naturalHeight;
  const contain = item.contain || ar < 0.8 || ar > 1.25;
  const scale = contain
    ? Math.min(inner / img.naturalWidth, inner / img.naturalHeight) * (item.contain ? 0.78 : 0.9)
    : Math.max(inner / img.naturalWidth, inner / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  g.save();
  g.beginPath();
  g.rect(b, b, inner, inner);
  g.clip();
  g.drawImage(img, b + (inner - w) / 2, b + (inner - h) / 2, w, h);
  g.restore();
  return c;
}

async function drawBlank(size) {
  try {
    await document.fonts.load(`700 ${Math.round(size * 0.12)}px "Mona Sans"`);
  } catch {}
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = PAPER;
  g.fillRect(0, 0, size, size);
  const b = Math.round(size * 0.045);
  g.fillStyle = '#ff5a24';
  g.fillRect(b, b, size - b * 2, size - b * 2);
  g.fillStyle = '#140703';
  g.textBaseline = 'alphabetic';
  g.font = `700 ${Math.round(size * 0.125)}px "Mona Sans", sans-serif`;
  g.fillText('Your', b + size * 0.06, size - b - size * 0.2);
  g.fillText('project', b + size * 0.06, size - b - size * 0.075);
  return c;
}

async function drawName(text) {
  try {
    await document.fonts.load('600 200px "Readex Pro"', text);
  } catch {}
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 640;
  const g = c.getContext('2d');
  g.direction = 'rtl';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#f2eee8';
  g.font = '600 380px "Readex Pro", sans-serif';
  g.fillText(text, c.width / 2, c.height / 2 + 20);
  return c;
}

export async function createStage({ canvas, items, nameArabic, slots, tier = 'medium' }) {
  const n = items.length;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: tier !== 'low',
    powerPreference: 'high-performance',
    stencil: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const shadows = tier !== 'low';
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const maxDpr = tier === 'high' ? 1.75 : 1.5;
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const bg = new THREE.Color(GROUND);
  const groundColor = new THREE.Color(GROUND);
  const wineColor = new THREE.Color(WINE);
  scene.background = bg;
  scene.fog = new THREE.Fog(GROUND, 9, 22);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 80);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  // Lights
  const key = new THREE.SpotLight('#ffd9b5', 0, 18, 0.5, 0.6, 1.2);
  key.position.set(2.4, 4.6, 3.4);
  key.castShadow = shadows;
  key.shadow.mapSize.set(tier === 'high' ? 2048 : 1024, tier === 'high' ? 2048 : 1024);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#e4dccf', 0);
  rim.position.set(-3.5, 2.6, -4.2);
  scene.add(rim);
  const fill = new THREE.HemisphereLight('#efe6dc', '#120f0d', 0);
  scene.add(fill);
  const lights = { level: 0 };

  // Set: floor and plinth
  const floorColor = new THREE.Color('#100e0c');
  const floorWine = new THREE.Color('#3d0c17');
  const floorMat = new THREE.MeshStandardMaterial({ color: floorColor.clone(), roughness: 0.95, envMapIntensity: 0.2 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.14;
  floor.receiveShadow = shadows;
  scene.add(floor);

  const depth = n * GAP + 0.34;
  const caseW = PRINT + 0.26;
  const caseH = 0.72;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(caseW + 0.34, 0.12, depth + 0.5),
    new THREE.MeshStandardMaterial({ color: '#15120f', roughness: 0.7, metalness: 0, envMapIntensity: 0.35 }),
  );
  plinth.position.y = -0.08;
  plinth.castShadow = shadows;
  plinth.receiveShadow = shadows;
  scene.add(plinth);

  // The acrylic case
  const acrylic =
    tier === 'high'
      ? new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, thickness: 0.18, roughness: 0.05, ior: 1.49, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.08 })
      : new THREE.MeshPhysicalMaterial({ color: '#f1efe9', transparent: true, opacity: 0.12, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.1, depthWrite: false });
  const edgeMat = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22 });
  const caseGroup = new THREE.Group();
  const wall = 0.018;
  const panels = [
    [caseW, caseH, wall, 0, caseH / 2, depth / 2],
    [caseW, caseH, wall, 0, caseH / 2, -depth / 2],
    [wall, caseH, depth, caseW / 2, caseH / 2, 0],
    [wall, caseH, depth, -caseW / 2, caseH / 2, 0],
    [caseW, wall, depth, 0, wall / 2, 0],
  ];
  for (const [w, h, d, x, y, z] of panels) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(geo, acrylic);
    m.position.set(x, y, z);
    m.renderOrder = 2;
    caseGroup.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
    e.position.copy(m.position);
    caseGroup.add(e);
  }
  scene.add(caseGroup);

  // Prints
  const printGeo = new THREE.BoxGeometry(PRINT, PRINT, 0.014);
  const paperMat = new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.85 });
  const zFor = (i) => ((n - 1) / 2 - i) * GAP;
  const prints = items.map((item, i) => {
    const uBlur = { value: 0 };
    const face = withBlur(new THREE.MeshStandardMaterial({ color: item.tone.bg, roughness: 0.48, metalness: 0 }), uBlur);
    const mesh = new THREE.Mesh(printGeo, [paperMat, paperMat, paperMat, paperMat, face, paperMat]);
    mesh.position.set(0, wall + PRINT / 2 + 0.01, zFor(i));
    mesh.castShadow = shadows;
    mesh.userData.index = i;
    scene.add(mesh);
    return { item, mesh, face, uBlur, lift: { v: 0 }, baseZ: zFor(i) };
  });

  // The blank print for the closing scene, in front of the others
  const blankBlur = { value: 0 };
  const blankFace = withBlur(new THREE.MeshStandardMaterial({ color: '#ff5a24', roughness: 0.48 }), blankBlur);
  const blank = new THREE.Mesh(printGeo, [paperMat, paperMat, paperMat, paperMat, blankFace, paperMat]);
  const blankZ = zFor(0) + GAP * 0.9;
  blank.position.set(0, wall + PRINT / 2 + 0.01, blankZ);
  blank.castShadow = shadows;
  blank.visible = false;
  scene.add(blank);

  // The name in Arabic, far behind the case: a depth plane that the camera parallaxes against
  const nameBlur = { value: 2.2 };
  const nameMat = withBlur(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.075, depthWrite: false, fog: true }), nameBlur);
  const namePlane = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 4.2), nameMat);
  namePlane.position.set(0.6, 2.1, -7.5);
  scene.add(namePlane);

  // Textures load progressively; a print shows its tone until its artwork arrives.
  const size = tier === 'low' ? 512 : 768;
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const toTexture = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };
  const loads = prints.map(async (p) => {
    try {
      p.face.map = toTexture(await drawPrint(p.item, size));
      p.face.color.set('#ffffff');
      p.face.needsUpdate = true;
    } catch {}
  });
  drawBlank(size).then((c) => {
    blankFace.map = toTexture(c);
    blankFace.color.set('#ffffff');
    blankFace.needsUpdate = true;
  });
  drawName(nameArabic).then((c) => {
    nameMat.map = toTexture(c);
    nameMat.needsUpdate = true;
  });

  // ---------------------------------------------------------------- Rig layers
  const base = { az: 0.62, el: 0.3, r: 6, ty: 1.02, sx: 0, sy: 0 };
  const intro = { k: 1 };
  const push = { p: 0 };
  const finale = { f: 0 };
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  const focus = { z: zFor(0), blur: 3.2 };
  let mode = 'hero';
  let active = 0;
  let w = 1;
  let h = 1;

  // Fit the scene into a DOM slot: the slot decides position and scale.
  // Slots are measured against their own full-screen composition, so the result is
  // the same wherever the page happens to be scrolled.
  // Frame the case into a page element: measure the case's real outline (the plinth and
  // a print raised to its full height) as the camera sees it, find the distance at which
  // it fits the element, then shift the view so it sits in the element's centre.
  const plinthW = caseW + 0.34;
  const plinthD = depth + 0.5;
  const topY = 0.028 + PRINT + RISE;
  const outline = [];
  for (const x of [-plinthW / 2, plinthW / 2])
    for (const y of [-0.14, topY])
      for (const z of [-plinthD / 2, plinthD / 2]) outline.push(new THREE.Vector3(x, y, z));
  const fitCam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  const fitDir = new THREE.Vector3();
  const fitTarget = new THREE.Vector3();
  const fitPoint = new THREE.Vector3();
  function frameFor(slot, view, margin = 0.08) {
    const el = slot?.el;
    const r = el?.getBoundingClientRect();
    const c = slot?.within?.getBoundingClientRect();
    if (!r || !c || !r.width || !r.height) return { r: 6, sx: 0.2, sy: 0 };
    const fw = (r.width / w) * (1 - margin);
    const fh = (r.height / h) * (1 - margin);
    fitCam.aspect = w / h;
    fitCam.updateProjectionMatrix();
    fitTarget.set(0, view.ty, view.tz);
    fitDir.set(Math.sin(view.az) * Math.cos(view.el), Math.sin(view.el), Math.cos(view.az) * Math.cos(view.el));
    const bounds = (dist) => {
      fitCam.position.copy(fitDir).multiplyScalar(dist).add(fitTarget);
      fitCam.lookAt(fitTarget);
      fitCam.updateMatrixWorld();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const p of outline) {
        fitPoint.copy(p).project(fitCam);
        x0 = Math.min(x0, fitPoint.x);
        x1 = Math.max(x1, fitPoint.x);
        y0 = Math.min(y0, fitPoint.y);
        y1 = Math.max(y1, fitPoint.y);
      }
      return { x0, x1, y0, y1 };
    };
    let lo = 1;
    let hi = 60;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      const b = bounds(mid);
      if ((b.x1 - b.x0) / 2 <= fw && (b.y1 - b.y0) / 2 <= fh) hi = mid;
      else lo = mid;
    }
    const b = bounds(hi);
    // Where the outline lands on screen (0..1 from the left and from the top) ...
    const fx = ((b.x0 + b.x1) / 2 + 1) / 2;
    const fy = (1 - (b.y0 + b.y1) / 2) / 2;
    // ... and where the element's centre is.
    const cx = (r.left - c.left + r.width / 2) / w;
    const cy = (r.top - c.top + r.height / 2) / h;
    return { r: hi, sx: cx - fx, sy: cy - fy };
  }
  let heroFrame = { r: 6, sx: 0.2, sy: 0 };
  let finaleFrame = { r: 6, sx: 0.2, sy: 0 };

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Measure slots as laid out at rest (pinned elements report their resting box).
    heroFrame = frameFor(slots.hero, { az: base.az, el: base.el, ty: base.ty, tz: focus.z }, 0.02);
    finaleFrame = frameFor(slots.finale, { az: 0.58, el: 0.22, ty: 1.05, tz: blankZ * 0.6 });
    base.r = heroFrame.r;
    base.sx = heroFrame.sx;
    base.sy = heroFrame.sy;
  }
  resize();

  const target = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const tmp = new THREE.Vector3();

  function printCenter(i, out) {
    const p = prints[i];
    return out.set(0, p.mesh.position.y, p.mesh.position.z);
  }

  function compose(dt) {
    const k = 1 - Math.exp(-dt * 3.2);
    ptr.sx += (ptr.x - ptr.sx) * k;
    ptr.sy += (ptr.y - ptr.sy) * k;

    let az, el, r, sx, sy;
    if (mode === 'finale') {
      const f = easeInOut(clamp(finale.f / 0.62));
      az = lerp(0.18, 0.58, f) + ptr.sx * 0.05;
      el = lerp(1.08, 0.22, f) - ptr.sy * 0.025;
      r = lerp(finaleFrame.r * 1.9, finaleFrame.r, f);
      sx = finaleFrame.sx;
      sy = finaleFrame.sy;
      const by = lerp(0.35, 1.05, f);
      target.set(0, by, lerp(0, blankZ * 0.6, f));
    } else {
      const ik = intro.k;
      az = base.az + ik * 0.62 + ptr.sx * 0.07;
      el = base.el + ik * 0.34 - ptr.sy * 0.035;
      r = base.r + ik * 4.2;
      sx = base.sx;
      sy = base.sy;
      target.set(0, base.ty, focus.z);
      const p = easeInOut(clamp(push.p));
      if (p > 0) {
        // Push-in: face the active print and close in until it overfills the frame.
        printCenter(active, tmp);
        const fill = (0.5 / (tanHalf * Math.max(1, w / h))) * 0.92;
        target.lerp(tmp, p);
        az = lerp(az, 0, p);
        el = lerp(el, 0.02, p);
        r = lerp(r, fill, p);
        sx = lerp(sx, 0, p);
        sy = lerp(sy, 0, p);
      }
    }
    pos.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(r).add(target);
    camera.position.copy(pos);
    camera.lookAt(target);
    camera.setViewOffset(w, h, -sx * w, -sy * h, w, h);
    camera.updateProjectionMatrix();
  }

  function update(dt) {
    compose(dt);
    const L = lights.level;
    key.intensity = 38 * L;
    rim.intensity = 0.9 * L;
    fill.intensity = 0.28 * L + 0.06;
    key.position.set(2.4 + ptr.sx * 1.8, 4.6 - ptr.sy * 0.7, 3.4);

    // Prints: lift, tilt and rack focus
    const finaleOn = mode === 'finale';
    for (const p of prints) {
      const v = finaleOn ? 0 : p.lift.v;
      p.mesh.position.y = 0.018 + PRINT / 2 + 0.01 + v * RISE;
      p.mesh.position.z = p.baseZ + v * 0.06;
      p.mesh.rotation.x = -0.07 * clamp(v, 0, 1.2);
      const dz = Math.abs(p.mesh.position.z - (finaleOn ? blankZ : focus.z));
      const raised = clamp(v);
      p.uBlur.value = clamp(dz * 3.4 * (1 - raised * 0.85) + focus.blur, 0, 5) * (1 - push.p * 0.9);
    }
    printCenter(active, key.target.position);

    if (finaleOn) {
      const t = clamp((finale.f - 0.42) / 0.34);
      const lift = t > 0 ? backOut(t, 1.7) : 0;
      blank.visible = true;
      blank.position.y = 0.018 + PRINT / 2 + 0.01 + lift * RISE;
      blank.rotation.x = -0.06 * clamp(lift, 0, 1.2);
      blankBlur.value = 0;
      key.target.position.set(0, blank.position.y, blankZ);
      const w = smooth(clamp(finale.f / 0.45));
      bg.copy(groundColor).lerp(wineColor, w);
      floorMat.color.copy(floorColor).lerp(floorWine, w);
    } else {
      blank.visible = false;
      bg.copy(groundColor);
      floorMat.color.copy(floorColor);
    }
    scene.fog.color.copy(bg);
  }

  // ---------------------------------------------------------------- Loop
  let running = false;
  let frames = 0;
  let slow = 0;
  function tick(time, deltaTime) {
    if (!running) return;
    const dt = Math.min(deltaTime, 64) / 1000;
    update(dt);
    renderer.render(scene, camera);
    // Adaptive quality: step the pixel ratio down when frames run long.
    if (++frames > 30) {
      slow = deltaTime > 26 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.25);
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h, false);
        slow = 0;
      }
    }
  }
  gsap.ticker.add(tick);

  let resizeTimer;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  });

  // ---------------------------------------------------------------- Carousel
  function raise(i, instant) {
    const lift = prints[i].lift;
    gsap.killTweensOf(lift);
    if (instant) return gsap.set(lift, { v: 1 });
    return gsap
      .timeline()
      .to(lift, { v: -0.035, duration: 0.16, ease: 'power2.in' })
      .to(lift, { v: 1, duration: 1.05, ease: 'back.out(1.5)' });
  }
  function lower(i, instant) {
    const lift = prints[i].lift;
    gsap.killTweensOf(lift);
    if (instant) return gsap.set(lift, { v: 0 });
    return gsap.to(lift, { v: 0, duration: 0.5, ease: 'power3.in' });
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  await Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 2500))]);

  return {
    get active() {
      return active;
    },
    select(i, { instant = false } = {}) {
      if (i === active) return;
      const prev = active;
      active = i;
      lower(prev, instant);
      gsap.killTweensOf(focus, 'z');
      if (instant) {
        focus.z = zFor(i);
        raise(i, true);
      } else {
        gsap.to(focus, { z: zFor(i), duration: 1.0, ease: 'power3.inOut' });
        gsap.delayedCall(0.28, () => active === i && raise(i));
      }
    },
    intro({ skip = false } = {}) {
      if (skip) {
        intro.k = 0;
        lights.level = 1;
        focus.blur = 0;
        raise(active, true);
        return null;
      }
      return gsap
        .timeline()
        .to(intro, { k: 0, duration: 2.6, ease: 'power3.inOut' }, 0)
        .to(lights, { level: 1, duration: 2, ease: 'power2.out' }, 0.15)
        .to(focus, { blur: 0, duration: 1.8, ease: 'power2.inOut' }, 0.5)
        .add(() => raise(active), 1.55);
    },
    setPointer(x, y) {
      ptr.x = x;
      ptr.y = y;
    },
    setPush(p) {
      push.p = p;
    },
    setFinale(f) {
      finale.f = f;
    },
    setMode(m) {
      mode = m;
    },
    setRunning(on) {
      if (running === on) return;
      running = on;
      if (on) frames = 0;
    },
    reframe: resize,
    pick(clientX, clientY) {
      ndc.set((clientX / w) * 2 - 1, -(clientY / h) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(prints.map((p) => p.mesh), false)[0];
      return hit ? hit.object.userData.index : -1;
    },
  };
}
