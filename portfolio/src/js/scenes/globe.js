import {
  Group,
  Mesh,
  Object3D,
  Points,
  SphereGeometry,
  RingGeometry,
  CylinderGeometry,
  TorusGeometry,
  BufferGeometry,
  BufferAttribute,
  ShaderMaterial,
  MeshBasicMaterial,
  Color,
  Vector3,
  MathUtils,
  BackSide,
  DoubleSide,
  AdditiveBlending,
} from 'three';
import { createStage } from './stage.js';
import { palette, damp, reducedMotion, trackPointer } from './common.js';
import { GLOBE_DOTS } from './globe-dots.js';

const toSphere = (latitude, longitude, radius) => {
  const phi = ((90 - latitude) * Math.PI) / 180;
  const theta = ((longitude + 180) * Math.PI) / 180;
  return new Vector3(-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
};

const NORMAL_VERTEX = 'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const EARTH_FRAGMENT = 'uniform vec3 c1,c2;varying vec3 n;void main(){float f=pow(1.-max(n.z,0.),2.5);gl_FragColor=vec4(mix(c1,c2,f*.9),1.);}';
const HALO_FRAGMENT = 'uniform vec3 c;varying vec3 n;void main(){float i=pow(.66-dot(n,vec3(0,0,1.)),3.);gl_FragColor=vec4(c,1.)*i*0.6;}';
const DOTS_VERTEX = 'uniform float s;varying float f;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=s/-mv.z;f=normalize(normalMatrix*position).z;}';
const DOTS_FRAGMENT = 'uniform vec3 c;varying float f;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(c,.25+.75*smoothstep(-.1,.6,f));}';

// Dotted globe with a pulsing Beirut marker. Drag to spin; after a few idle seconds it eases back
// to face Beirut. `pin` is the HTML label kept over the marker.
export function createGlobe(canvas, pin) {
  return createStage(canvas, ({ scene, camera }) => {
    camera.position.set(0, 0, 7.4);
    const radius = 2;
    const tilt = new Group();
    scene.add(tilt);
    const earth = new Group();
    tilt.add(earth);

    earth.add(
      new Mesh(
        new SphereGeometry(radius * 0.985, 64, 48),
        new ShaderMaterial({
          uniforms: { c1: { value: new Color(palette.ink) }, c2: { value: new Color(0x1a1060) } },
          vertexShader: NORMAL_VERTEX,
          fragmentShader: EARTH_FRAGMENT,
        })
      )
    );
    const halo = new Mesh(
      new SphereGeometry(radius * 1.18, 64, 48),
      new ShaderMaterial({
        uniforms: { c: { value: new Color(palette.blue) } },
        side: BackSide,
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
        vertexShader: NORMAL_VERTEX,
        fragmentShader: HALO_FRAGMENT,
      })
    );
    scene.add(halo);

    // Land dots: Uint16 pairs of (latitude + 90) × 10 and (longitude + 180) × 10.
    const bytes = Uint8Array.from(atob(GLOBE_DOTS), (char) => char.charCodeAt(0));
    const coords = new Uint16Array(bytes.buffer);
    const positions = new Float32Array((coords.length / 2) * 3);
    for (let k = 0; k < coords.length; k += 2) {
      const point = toSphere(coords[k] / 10 - 90, coords[k + 1] / 10 - 180, radius);
      positions.set([point.x, point.y, point.z], (k / 2) * 3);
    }
    const dotGeometry = new BufferGeometry();
    dotGeometry.setAttribute('position', new BufferAttribute(positions, 3));
    const dotMaterial = new ShaderMaterial({
      uniforms: { s: { value: 0 }, c: { value: new Color(0xd9d6cf) } },
      transparent: true,
      depthWrite: false,
      vertexShader: DOTS_VERTEX,
      fragmentShader: DOTS_FRAGMENT,
    });
    earth.add(new Points(dotGeometry, dotMaterial));

    // Beirut marker: dot, expanding ring and a stem whose tip carries the HTML pin.
    const beirut = toSphere(33.89, 35.5, radius);
    const marker = new Group();
    marker.position.copy(beirut);
    marker.lookAt(beirut.clone().multiplyScalar(2));
    earth.add(marker);
    const white = new MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    marker.add(new Mesh(new SphereGeometry(0.06, 20, 12), white));
    const ripple = new Mesh(new RingGeometry(0.09, 0.12, 48), new MeshBasicMaterial({ color: 0x5a48ff, transparent: true, toneMapped: false, side: DoubleSide }));
    marker.add(ripple);
    const stem = new Mesh(new CylinderGeometry(0.008, 0.008, 0.7, 8), white);
    stem.rotation.x = Math.PI / 2;
    stem.position.z = 0.35;
    marker.add(stem);
    const pinAnchor = new Object3D();
    pinAnchor.position.z = 0.72;
    marker.add(pinAnchor);

    const homeAngle = -Math.atan2(beirut.x, beirut.z);
    earth.rotation.y = homeAngle;
    tilt.rotation.x = 0.42;
    tilt.rotation.z = -0.12;

    // Two thin orbit rings, each with a small satellite.
    const orbits = [
      [2.65, palette.white, 1.15, 0.3, 0.22],
      [2.95, palette.blue, -0.6, -0.5, 0.7],
    ].map(([orbitRadius, color, rotationX, rotationZ, opacity]) => {
      const orbit = new Group();
      orbit.rotation.set(rotationX, 0, rotationZ);
      scene.add(orbit);
      orbit.add(new Mesh(new TorusGeometry(orbitRadius, 0.008, 8, 200), new MeshBasicMaterial({ color, transparent: true, opacity, toneMapped: false })));
      const satellite = new Mesh(new SphereGeometry(0.05, 16, 10), new MeshBasicMaterial({ color, toneMapped: false }));
      satellite.position.x = orbitRadius;
      orbit.add(satellite);
      return orbit;
    });

    const pointer = trackPointer(canvas);
    let velocity = 0;
    let dragX = null;
    let angle = homeAngle;
    let idle = 0;
    canvas.addEventListener('pointerdown', (event) => {
      dragX = event.clientX;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (dragX === null) return;
      velocity = (event.clientX - dragX) * 6e-3;
      angle += velocity;
      dragX = event.clientX;
      idle = 0;
    });
    const release = () => {
      dragX = null;
    };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    const pinPosition = new Vector3();

    return {
      resize(width, height) {
        const tanHalf = Math.tan(MathUtils.degToRad(camera.fov / 2));
        const distance = 6.4 / (2 * tanHalf * Math.min(camera.aspect, 1));
        camera.position.z = distance;
        // Scale the dots with the globe's on-screen size.
        const globePixels = ((2 * radius) / (2 * tanHalf * distance)) * height;
        dotMaterial.uniforms.s.value = (((distance - radius) * globePixels) / 115) * Math.min(devicePixelRatio, 2);
      },
      update(dt, time) {
        idle += dt;
        if (dragX === null) {
          velocity *= Math.exp(-3 * dt);
          angle += velocity;
          if (!reducedMotion && idle > 1.2) angle += dt * 0.12;
        }
        if (idle > 6) {
          const delta = ((((homeAngle - angle) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          angle += delta * (1 - Math.exp(-0.8 * dt));
          if (Math.abs(delta) < 0.02) idle = 1.3;
        }
        earth.rotation.y = angle;
        tilt.rotation.x = damp(tilt.rotation.x, 0.42 + (pointer.inside ? -pointer.y * 0.12 : 0), 3, dt);

        const pulse = (time * 0.7) % 1;
        ripple.scale.setScalar(1 + pulse * 2.4);
        ripple.material.opacity = 1 - pulse;
        orbits[0].rotation.y = time * 0.25;
        orbits[1].rotation.y = -time * 0.18;

        pinAnchor.getWorldPosition(pinPosition);
        const facing = pinPosition.z > 0.4;
        pinPosition.project(camera);
        pin.style.transform = `translate(${(pinPosition.x * 0.5 + 0.5) * canvas.clientWidth}px, ${(-pinPosition.y * 0.5 + 0.5) * canvas.clientHeight}px)`;
        pin.style.opacity = facing ? 1 : 0;
      },
    };
  });
}
