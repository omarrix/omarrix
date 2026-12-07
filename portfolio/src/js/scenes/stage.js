import { WebGLRenderer, SRGBColorSpace, NeutralToneMapping, Scene, PerspectiveCamera, Clock } from 'three';

// Shared renderer, camera and render loop for every scene.
// `setup(stage)` builds the scene and returns hooks:
//   resize(width, height)  after the canvas changes size
//   enter()                each time the canvas comes on screen
//   update(dt, elapsed)    every frame while on screen
//   paused()               optional; returning true stops the loop (scrolling restarts it)
// The loop only runs while the canvas is within 80px of the viewport.
export function createStage(canvas, setup) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: innerWidth < 760 ? 'low-power' : 'default',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.25 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 200);
  const stage = { renderer, scene, camera, canvas, w: 1, h: 1, visible: false, raf: 0 };
  const api = setup(stage) || {};
  const clock = new Clock();
  let elapsed = 0;

  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return false;
    stage.w = width;
    stage.h = height;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (api.resize) api.resize(width, height);
    return true;
  };

  const frame = () => {
    if (!stage.visible || (api.paused && api.paused())) {
      stage.raf = 0;
      return;
    }
    const dt = Math.min(clock.getDelta(), 1 / 24);
    elapsed += dt;
    if (api.update) api.update(dt, elapsed);
    renderer.render(scene, camera);
    stage.raf = requestAnimationFrame(frame);
  };

  if (api.paused) {
    addEventListener(
      'scroll',
      () => {
        if (stage.visible && !stage.raf && !api.paused()) {
          clock.getDelta();
          stage.raf = requestAnimationFrame(frame);
        }
      },
      { passive: true }
    );
  }

  new ResizeObserver(() => {
    if (fit()) renderer.render(scene, camera);
  }).observe(canvas);

  new IntersectionObserver(
    ([entry]) => {
      stage.visible = entry.isIntersecting;
      if (stage.visible && !stage.raf) {
        clock.getDelta();
        if (api.enter) api.enter();
        stage.raf = requestAnimationFrame(frame);
      }
    },
    { rootMargin: '80px' }
  ).observe(canvas);

  // First frame. Posing at time zero first means a scene that arrives after the page is
  // revealed starts from its intro pose instead of flashing its default one.
  if (fit()) {
    if (api.update) api.update(0, 0);
    renderer.render(scene, camera);
  }
  return api;
}
