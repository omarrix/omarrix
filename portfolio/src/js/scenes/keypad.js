import { DirectionalLight, PointLight, Group, Mesh, MeshPhysicalMaterial, MeshBasicMaterial, PlaneGeometry, CanvasTexture, SRGBColorSpace, Raycaster, Color } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createStage } from './stage.js';
import { palette, damp, reducedMotion, roomEnvironment, trackPointer } from './common.js';

// Key face: the tool's glyph (or a four-point spark for AI tools) with its name underneath.
function keyTexture(tool) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  const draw = () => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = tool.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (tool.glyph === 'spark') {
      ctx.beginPath();
      const cx = 128;
      const cy = 112;
      const outer = 58;
      const inner = 14;
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 - Math.PI / 2;
        const radius = i % 2 ? inner : outer;
        ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.font = tool.arabic ? '600 112px "Readex Pro", Tahoma, sans-serif' : '600 92px Geist, Arial, sans-serif';
      ctx.fillText(tool.glyph, 128, tool.arabic ? 104 : 112);
    }
    // globalAlpha is not reset between draws, so the redraw after fonts load also renders the
    // glyph at 72%. That is how the live keypad looks, so it is kept.
    ctx.globalAlpha = 0.72;
    ctx.font = '500 25px Geist, Arial, sans-serif';
    ctx.fillText(tool.sub, 128, 200);
    texture.needsUpdate = true;
  };
  draw();
  if (document.fonts) {
    Promise.all([document.fonts.load('600 40px Geist'), document.fonts.load('600 40px "Readex Pro"', 'ع')]).then(draw, () => {});
  }
  return texture;
}

// Toolkit keypad: four keys per row on a dark base. Keys dip when pressed, rise on hover, and the
// last pressed key turns blue. Every 3.2 s without input a key taps by itself.
// Returns { press(index) } immediately; it works once the scene has been built.
export function createKeypad(canvas, tools, onPress) {
  let api = null;
  createStage(canvas, ({ renderer, scene, camera }) => {
    scene.environment = roomEnvironment(renderer);
    const key = new DirectionalLight(0xffffff, 1.3);
    key.position.set(-3, 8, 5);
    scene.add(key);
    const glow = new PointLight(palette.blue, 90, 30);
    glow.position.set(5, 2, -4);
    scene.add(glow);

    const board = new Group();
    scene.add(board);
    const columns = 4;
    const rows = Math.ceil(tools.length / columns);
    const pitch = 1.32;
    const base = new Mesh(
      new RoundedBoxGeometry(columns * pitch + 0.5, 0.6, rows * pitch + 0.5, 5, 0.22),
      new MeshPhysicalMaterial({ color: 0x0e0e10, roughness: 0.55, metalness: 0.2, clearcoat: 0.4, envMapIntensity: 0.4 })
    );
    base.position.y = -0.3;
    board.add(base);

    const capGeometry = new RoundedBoxGeometry(1.12, 0.6, 1.12, 5, 0.16);
    const faceGeometry = new PlaneGeometry(0.98, 0.98);
    faceGeometry.rotateX(-Math.PI / 2);
    const keys = tools.map((tool, index) => {
      const keyGroup = new Group();
      const cap = new Mesh(capGeometry, new MeshPhysicalMaterial({ color: palette.char, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.45 }));
      const face = new Mesh(faceGeometry, new MeshBasicMaterial({ map: keyTexture(tool), transparent: true, toneMapped: false }));
      face.position.y = 0.301;
      keyGroup.add(cap, face);
      const column = index % columns;
      const row = Math.floor(index / columns);
      keyGroup.position.set((column - (columns - 1) / 2) * pitch, 0.3, (row - (rows - 1) / 2) * pitch);
      keyGroup.userData = { i: index, y: 0.3, press: 0, hover: 0, on: 0, cap };
      cap.userData.key = face.userData.key = keyGroup;
      board.add(keyGroup);
      return keyGroup;
    });
    board.rotation.y = -0.38;

    const pointer = trackPointer(canvas);
    const raycaster = new Raycaster();
    let hovered = null;
    let lastPress = performance.now();
    let demoKey = 0;
    let active = 0;
    const activeColor = new Color(palette.blue);
    const idleColor = new Color(palette.char);

    const press = (index) => {
      keys[index].userData.press = 1;
      active = index;
      lastPress = performance.now();
      onPress(index);
    };
    const keyUnderPointer = () => {
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(keys, true)[0];
      return hit ? hit.object.userData.key : null;
    };
    canvas.addEventListener('click', () => {
      const target = keyUnderPointer();
      if (target) press(target.userData.i);
    });

    api = {
      press,
      resize(width) {
        const narrow = width < 600;
        camera.position.set(0, narrow ? 9.2 : 7.6, narrow ? 8.6 : 7);
        camera.lookAt(0, -0.2, 0.2);
      },
      update(dt, time) {
        hovered = pointer.inside ? keyUnderPointer() : null;
        canvas.style.cursor = hovered ? 'pointer' : '';
        if (!reducedMotion && performance.now() - lastPress > 3200) {
          lastPress = performance.now();
          keys[demoKey % keys.length].userData.press = 0.55;
          demoKey += 3;
        }
        board.position.y = reducedMotion ? 0 : Math.sin(time * 0.9) * 0.06;
        board.rotation.x = damp(board.rotation.x, pointer.inside ? -pointer.y * 0.08 : 0, 3, dt);
        board.rotation.z = damp(board.rotation.z, pointer.inside ? -pointer.x * 0.06 : 0, 3, dt);
        keys.forEach((keyGroup) => {
          const state = keyGroup.userData;
          state.hover = damp(state.hover, keyGroup === hovered ? 1 : 0, 10, dt);
          state.press = Math.max(0, state.press - dt * 3.2);
          const dip = Math.sin(Math.min(state.press, 1) * Math.PI);
          keyGroup.position.y = state.y + state.hover * 0.12 - dip * 0.32;
          state.on = damp(state.on, state.i === active ? 1 : 0, 8, dt);
          state.cap.material.color.copy(idleColor).lerp(activeColor, state.on);
        });
      },
    };
    return api;
  });
  return { press: (index) => api && api.press(index) };
}
