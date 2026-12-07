import { DirectionalLight, PointLight, Mesh, SphereGeometry, MeshPhysicalMaterial, CanvasTexture, SRGBColorSpace, Raycaster, Plane, Vector3, Quaternion, MathUtils } from 'three';
import { createStage } from './stage.js';
import { palette, roomEnvironment, trackPointer } from './common.js';

// Equirectangular label texture: the word is drawn twice so it reads from the front and the back.
function labelTexture(text, background, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  const draw = () => {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 1024, 512);
    let size = 96;
    ctx.font = `600 ${size}px Geist, Arial, sans-serif`;
    while (ctx.measureText(text).width > 330 && size > 40) {
      size -= 2;
      ctx.font = `600 ${size}px Geist, Arial, sans-serif`;
    }
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.save();
    ctx.scale(1, 1.3);
    ctx.fillText(text, 256, 256 / 1.3);
    ctx.fillText(text, 768, 256 / 1.3);
    ctx.restore();
    texture.needsUpdate = true;
  };
  draw();
  // Redraw once the web font is available.
  if (document.fonts) document.fonts.load('600 40px Geist').then(draw, () => {});
  return texture;
}

// Skill bubbles that drop in, settle toward the centre and get pushed away by the pointer.
export function createBubbles(canvas, labels) {
  return createStage(canvas, ({ renderer, scene, camera }) => {
    scene.environment = roomEnvironment(renderer);
    const key = new DirectionalLight(0xffffff, 1.2);
    key.position.set(2, 6, 8);
    scene.add(key);
    const glow = new PointLight(palette.blue, 120, 40);
    glow.position.set(-7, -4, 2);
    scene.add(glow);
    camera.position.set(0, 0, 16);

    // [bubble colour, text colour]
    const swatches = [
      ['#f2f0eb', '#0b0b0c'],
      ['#1c1c1f', '#f2f0eb'],
      ['#f2f0eb', '#2b17ff'],
      ['#1c1c1f', '#f2f0eb'],
      ['#2b17ff', '#ffffff'],
    ];
    const bubbles = labels.map((label, index) => {
      const [background, color] = swatches[index % swatches.length];
      const radius = 0.92 + ((index * 7) % 5) * 0.08;
      const mesh = new Mesh(
        new SphereGeometry(radius, 56, 36),
        new MeshPhysicalMaterial({ map: labelTexture(label, background, color), roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.55 })
      );
      mesh.rotation.set((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.3);
      scene.add(mesh);
      return { mesh, r: radius, p: new Vector3(), v: new Vector3() };
    });

    const pointer = trackPointer(canvas);
    const raycaster = new Raycaster();
    const plane = new Plane(new Vector3(0, 0, 1), 0);
    const hit = new Vector3();
    // Half the visible width and height at z = 0, updated on resize.
    let halfWidth = 6;
    let halfHeight = 4;
    const drop = () =>
      bubbles.forEach((bubble, index) => {
        bubble.p.set((Math.random() - 0.5) * halfWidth * 1.4, halfHeight + 2 + index * 0.7, (Math.random() - 0.5) * 2);
        bubble.v.set(0, -2, 0);
      });
    drop();

    let dropped = false;
    const axis = new Vector3();
    const roll = new Quaternion();
    const gap = new Vector3();

    return {
      resize(width) {
        camera.position.z = width < 600 ? 18 : 17;
        halfHeight = Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        halfWidth = halfHeight * camera.aspect;
      },
      // Drop the bubbles again the first time the section is seen.
      enter() {
        if (dropped) return;
        dropped = true;
        drop();
      },
      update(dt) {
        let pointerX = 1e3;
        let pointerY = 1e3;
        if (pointer.inside) {
          raycaster.setFromCamera(pointer, camera);
          if (raycaster.ray.intersectPlane(plane, hit)) {
            pointerX = hit.x;
            pointerY = hit.y;
          }
        }

        // Pull toward the centre, push away from the pointer (harder while pressed), damp.
        const spread = Math.max(1, camera.aspect * 0.9);
        for (const bubble of bubbles) {
          bubble.v.x += (-bubble.p.x / spread) * 2.2 * dt;
          bubble.v.y += -bubble.p.y * 2.6 * dt;
          bubble.v.z += -bubble.p.z * 6 * dt;
          const dx = bubble.p.x - pointerX;
          const dy = bubble.p.y - pointerY;
          const distance = Math.hypot(dx, dy);
          if (distance < 2.6 && distance > 1e-3) {
            const push = (2.6 - distance) * (pointer.down ? 30 : 14) * dt;
            bubble.v.x += (dx / distance) * push;
            bubble.v.y += (dy / distance) * push;
          }
          bubble.v.multiplyScalar(Math.exp(-1.6 * dt));
        }

        // Separate overlapping bubbles and exchange some of their closing speed.
        for (let i = 0; i < bubbles.length; i++) {
          for (let j = i + 1; j < bubbles.length; j++) {
            const a = bubbles[i];
            const b = bubbles[j];
            gap.subVectors(b.p, a.p);
            const distance = gap.length();
            const minimum = a.r + b.r;
            if (distance < minimum && distance > 1e-4) {
              gap.multiplyScalar(((minimum - distance) / distance) * 0.5);
              a.p.sub(gap);
              b.p.add(gap);
              const closing = b.v.clone().sub(a.v).dot(gap.clone().normalize());
              if (closing < 0) {
                const impulse = gap.clone().normalize().multiplyScalar(closing * 0.5);
                a.v.add(impulse);
                b.v.sub(impulse);
              }
            }
          }
        }

        // Move, bounce off the sides and floor, and roll in the direction of travel.
        for (const bubble of bubbles) {
          bubble.p.addScaledVector(bubble.v, dt);
          const maxX = halfWidth - bubble.r;
          const floor = halfHeight - bubble.r;
          if (bubble.p.x > maxX) {
            bubble.p.x = maxX;
            bubble.v.x *= -0.5;
          }
          if (bubble.p.x < -maxX) {
            bubble.p.x = -maxX;
            bubble.v.x *= -0.5;
          }
          if (bubble.p.y < -floor) {
            bubble.p.y = -floor;
            bubble.v.y *= -0.5;
          }
          bubble.mesh.position.copy(bubble.p);
          const speed = Math.hypot(bubble.v.x, bubble.v.y);
          if (speed > 0.01) {
            axis.set(-bubble.v.y, bubble.v.x, 0).normalize();
            roll.setFromAxisAngle(axis, ((speed * dt) / bubble.r) * 0.6);
            bubble.mesh.quaternion.premultiply(roll);
          }
        }
      },
    };
  });
}
