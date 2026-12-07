import { DirectionalLight, PointLight, Group, MeshPhysicalMaterial, ExtrudeGeometry, Mesh, Box3, Vector3, SphereGeometry, MathUtils } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { createStage } from './stage.js';
import { palette, damp, reducedMotion, roomEnvironment } from './common.js';

// Logo paths extruded into the hero object: the first path is the blue base, the others the white lettering.
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 147.76 65.4">
<path fill="#1e00ce" d="M147.76.09H34.43c-.59-.03-1.17-.09-1.77-.09s-1.18.06-1.77.09h-.47v.02C13.46,1.27,0,15.41,0,32.66s13.46,31.39,30.42,32.55v.17h117.34V.09"/>
<path fill="#fff" d="M31.09,10.52c11.86,0,21.48,9.61,21.48,21.48s-9.61,21.48-21.48,21.48-21.48-9.61-21.48-21.48S19.22,10.52,31.09,10.52ZM40.86,32c0-5.4-4.38-9.77-9.77-9.77s-9.77,4.38-9.77,9.77,4.38,9.77,9.77,9.77,9.77-4.38,9.77-9.77Z"/>
<path fill="#fff" d="m82.89 46.14v-21.1h-3.49v21.1h-10.58v-21.1h-3.49v21.1h-10.58v-28.13h33.42c2.87 0 5.29 2.42 5.29 5.29v22.85h-10.58zM101.52 46.14c-2.87 0-5.23-2.42-5.23-5.29v-7.03c0-2.87 2.36-5.23 5.23-5.23h8.83v-3.54h-12.32v-7.03h17.56c2.87 0 5.29 2.42 5.29 5.29v22.85h-19.36zm8.83-10.58h-3.55v3.54h3.55v-3.54zM134.94 25.04v21.1h-10.58v-22.85c0-2.87 2.42-5.29 5.29-5.29h15.81v7.03h-10.52z"/>
</svg>`;

export function createHero(canvas, anchor) {
  return createStage(canvas, ({ renderer, scene, camera }) => {
    scene.environment = roomEnvironment(renderer);
    const key = new DirectionalLight(0xffffff, 1.1);
    key.position.set(3, 5, 7);
    scene.add(key);
    const fill = new PointLight(0xffffff, 45, 30);
    fill.position.set(-6, 4, -2);
    scene.add(fill);
    const glow = new PointLight(palette.blue, 140, 30);
    glow.position.set(6, -3, -1);
    scene.add(glow);

    // root: pointer tilt, scroll and scale · spin: click turns and intro spin · logo: the extruded mark
    const root = new Group();
    scene.add(root);
    const spin = new Group();
    root.add(spin);
    const logo = new Group();
    spin.add(logo);

    const baseMaterial = new MeshPhysicalMaterial({ color: palette.blue, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.35 });
    const letterMaterial = new MeshPhysicalMaterial({ color: palette.white, metalness: 0.25, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1 });
    const baseDepth = 14;
    const baseBevel = 3;
    new SVGLoader().parse(LOGO_SVG).paths.forEach((path, index) => {
      const isBase = index === 0;
      const geometry = new ExtrudeGeometry(SVGLoader.createShapes(path), {
        depth: isBase ? baseDepth : 4.5,
        curveSegments: 32,
        bevelEnabled: true,
        bevelThickness: isBase ? baseBevel : 1.1,
        bevelSize: isBase ? 2.2 : 0.6,
        bevelSegments: isBase ? 10 : 5,
      });
      const mesh = new Mesh(geometry, isBase ? baseMaterial : letterMaterial);
      if (!isBase) mesh.position.z = baseDepth + baseBevel - 1.4;
      logo.add(mesh);
    });
    const scale = 0.04;
    logo.scale.set(scale, -scale, scale); // SVG y points down
    logo.position.sub(new Box3().setFromObject(logo).getCenter(new Vector3()));

    // Four small spheres floating around the logo.
    const chrome = new MeshPhysicalMaterial({ color: palette.chrome, metalness: 1, roughness: 0.08, envMapIntensity: 1.4 });
    const blueGloss = new MeshPhysicalMaterial({ color: palette.blue, roughness: 0.2, clearcoat: 1, envMapIntensity: 0.35 });
    const orbs = [
      [chrome, 0.3, -3.9, 1.4, 0.6],
      [chrome, 0.15, 3.6, 1.9, -0.8],
      [blueGloss, 0.4, -3.1, -1.7, -1.4],
      [chrome, 0.2, 3.3, -1.5, 0.9],
    ].map(([material, radius, x, y, z], index) => {
      const orb = new Mesh(new SphereGeometry(radius, 48, 32), material);
      orb.position.set(x, y, z);
      orb.userData = { x, y, z, ph: index * 1.7 };
      root.add(orb);
      return orb;
    });

    // Pointer across the whole window, not just the canvas.
    const pointer = { x: 0, y: 0 };
    addEventListener(
      'pointermove',
      (event) => {
        pointer.x = (event.clientX / innerWidth) * 2 - 1;
        pointer.y = -(event.clientY / innerHeight) * 2 + 1;
      },
      { passive: true }
    );

    const tilt = { x: 0, y: 0 };
    let turn = 0;
    let turnTarget = 0;
    let offsetY = 0;
    // Intro progress: -1 waiting for the loader, then 0 → 1 over 1.8 s.
    let intro = reducedMotion ? 1 : -1;
    canvas.addEventListener('click', () => {
      turnTarget += Math.PI * 2;
    });

    return {
      // Fit the logo to a share of the canvas width and centre it on #hero-anchor.
      resize: () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width) return;
        const share = width < 760 ? 0.72 : Math.min(0.36, 540 / width);
        const tanHalf = Math.tan(MathUtils.degToRad(camera.fov / 2));
        let distance = 6.3 / (share * 2 * tanHalf * camera.aspect);
        distance = Math.max(distance, 3.2 / (0.42 * 2 * tanHalf));
        camera.position.set(0, 0, distance);
        camera.lookAt(0, 0, 0);
        const canvasBox = canvas.getBoundingClientRect();
        const anchorBox = anchor.getBoundingClientRect();
        offsetY = (0.5 - (anchorBox.top + anchorBox.height / 2 - canvasBox.top) / height) * 2 * distance * tanHalf;
      },
      intro() {
        if (intro < 0) intro = 0;
      },
      paused: () => scrollY > innerHeight * 1.15,
      update(dt, time) {
        const scrolled = Math.min(Math.max(scrollY / innerHeight, 0), 1);
        if (intro >= 0 && intro < 1) intro = Math.min(1, intro + dt / 1.8);
        const eased = intro < 0 ? 0 : 1 - Math.pow(1 - intro, 4);
        const strength = reducedMotion ? 0.35 : 1;
        tilt.x = damp(tilt.x, -pointer.y * 0.38 * strength, 4, dt);
        tilt.y = damp(tilt.y, pointer.x * 0.6 * strength, 4, dt);
        turn = damp(turn, turnTarget, 3.2, dt);
        root.rotation.x = tilt.x + scrolled * 0.5;
        root.rotation.y = tilt.y;
        spin.rotation.y = turn + scrolled * 1.4 - (1 - eased) * 2.4;
        root.position.y = offsetY + (reducedMotion ? 0 : Math.sin(time * 1.1) * 0.08) + scrolled * 1.6 - (1 - eased) * 0.6;
        const size = (1 - scrolled * 0.3) * (0.55 + 0.45 * eased);
        root.scale.setScalar(Math.max(size, 1e-3));
        orbs.forEach((orb) => {
          const home = orb.userData;
          orb.position.set(
            home.x + (reducedMotion ? 0 : Math.sin(time * 0.6 + home.ph) * 0.25) + pointer.x * home.z * 0.25,
            home.y + (reducedMotion ? 0 : Math.cos(time * 0.8 + home.ph) * 0.2) + pointer.y * home.z * 0.2,
            home.z
          );
        });
      },
    };
  });
}
