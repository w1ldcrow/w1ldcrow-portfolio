import * as THREE from "three/webgpu";
import type { Node } from "three/webgpu";
import { screenCoordinate, screenUV, uniform } from "three/tsl";
import { tslExports } from "vgpu/three";
import inkModule from "./ink.wgsl";
import * as inkTsl from "./ink-tsl";

type In = Node | number;
type Ink = {
  sky: {
    uv: In;
    pixel: In;
    aspect: In;
    time: In;
    sun: In;
    sunR: In;
    rush: In;
    bg: In;
    paper: In;
    accent: In;
  };
};

export type SceneOptions = {
  canvas: HTMLCanvasElement;
  /** Scroll progress through the pinned hero, 0 → 1. */
  getProgress: () => number;
  reducedMotion: boolean;
  onReady: () => void;
  onLost: () => void;
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Starts the hero scene: on WebGPU with the vgpu WGSL module, otherwise on
 * three's WebGL2 backend with the TSL port (./ink-tsl.ts). Resolves to a
 * teardown function, or null when only a software renderer is available
 * (the section keeps its CSS ground).
 */
export async function startScene({
  canvas,
  getProgress,
  reducedMotion,
  onReady,
  onLost,
}: SceneOptions): Promise<(() => void) | null> {
  let disposed = false;
  const lost = (why: string) => {
    if (disposed) return;
    console.warn("[hero] GPU context lost:", why);
    onLost();
  };
  // The device is made here, not by three: a plain device (three asks for
  // every optional feature, which some drivers refuse), and software
  // adapters are turned away before anything is built.
  const adapter = await navigator.gpu?.requestAdapter();
  let device: GPUDevice | undefined;
  if (adapter && !adapter.info.isFallbackAdapter) {
    const core = "core-features-and-limits" as GPUFeatureName;
    device = await adapter.requestDevice({
      requiredFeatures: adapter.features.has(core) ? [core] : [],
    });
    device.lost.then((info) => lost(`${info.reason} ${info.message}`));
  }
  const renderer = new THREE.WebGPURenderer({
    canvas,
    device,
    forceWebGL: !device,
    antialias: true,
    alpha: false,
  });
  // Colours are raw sRGB token values written out untouched, so the canvas
  // ground is pixel-identical to the page's --ink.
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  await renderer.init();
  const onContextLost = () => lost("webgl");
  if (!device) {
    const gl = (renderer.backend as { gl?: WebGL2RenderingContext }).gl;
    const debug = gl?.getExtension("WEBGL_debug_renderer_info");
    const name = String(
      gl?.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
    if (!gl || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) {
      renderer.dispose();
      return null;
    }
    canvas.addEventListener("webglcontextlost", onContextLost);
  }

  // The vgpu callables take the same named inputs as the TSL port; only
  // their static types are looser.
  const { sky } = device
    ? (tslExports<Ink>(inkModule)("sky") as unknown as typeof inkTsl)
    : inkTsl;

  /* ----- uniforms ----- */
  const uTime = uniform(0);
  const uAspect = uniform(1);
  const uDpr = uniform(1);
  const uRush = uniform(0);
  const uSun = uniform(new THREE.Vector2(0.5, 0.5));
  const uSunR = uniform(0.2);
  const uBg = uniform(new THREE.Vector3());
  const uPaper = uniform(new THREE.Vector3());
  const uAccent = uniform(new THREE.Vector3());

  const scene = new THREE.Scene();
  scene.backgroundNode = sky({
    uv: screenUV,
    pixel: screenCoordinate.div(uDpr),
    aspect: uAspect,
    time: uTime,
    sun: uSun,
    sunR: uSunR,
    rush: uRush,
    bg: uBg,
    paper: uPaper,
    accent: uAccent,
  });
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
  const dummy = new THREE.Object3D();

  /* ----- petals ----- */
  const PETALS = 140;
  const petalGeometry = new THREE.PlaneGeometry(0.1, 0.055);
  const petalMaterial = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  petalMaterial.colorNode = uAccent;
  const petals = new THREE.InstancedMesh(
    petalGeometry,
    petalMaterial,
    PETALS,
  );
  petals.frustumCulled = false;
  scene.add(petals);

  const petalSeeds = Array.from({ length: PETALS }, (_, i) => {
    const r = (k: number) => {
      const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return s - Math.floor(s);
    };
    return [r(1), r(2), r(3), r(4)];
  });

  /* ----- theme ----- */
  const scratch = new THREE.Color();
  function readToken(style: CSSStyleDeclaration, name: string, out: THREE.Vector3) {
    scratch.setStyle(
      style.getPropertyValue(name).trim() || "#000",
      THREE.LinearSRGBColorSpace,
    );
    out.set(scratch.r, scratch.g, scratch.b);
  }
  function readTheme() {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    readToken(style, "--ink", uBg.value);
    readToken(style, "--paper", uPaper.value);
    readToken(style, "--accent", uAccent.value);
  }

  /* ----- size ----- */
  let width = 0;
  let height = 0;
  // Tier by viewport and pointer type; core/memory hints lie in some browsers.
  let maxDpr =
    window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches
      ? 1.5
      : 2;
  function resize() {
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    if (w === width && h === height && dpr === uDpr.value) return;
    width = w;
    height = h;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uAspect.value = camera.aspect;
    uDpr.value = dpr;
    requestRender();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  /* ----- choreography ----- */
  let elapsed = 0;

  function update() {
    const t = elapsed;
    const p = getProgress();
    const wide = camera.aspect >= 1.05;
    uTime.value = t;

    // Push in and sink with the scroll.
    const dive = ease(seg(p, 0.3, 1));
    camera.position.set(0, lerp(0, -0.6, dive), lerp(9, 6.5, dive));
    camera.lookAt(0, 0, 0);

    /* petals: drift down-wind, wrapped in a box around the stage */
    for (let i = 0; i < PETALS; i++) {
      const [a, b, c, d] = petalSeeds[i];
      const fall = t * (0.25 + b * 0.5);
      dummy.position.set(
        ((a * 16 + t * (0.5 + c) + Math.sin(fall * 2 + i) * 0.4) % 16) - 8,
        5 - ((d * 10 + fall) % 10),
        c * 8 - 5,
      );
      dummy.rotation.set(t * (1 + a * 2), t * (0.6 + b * 2), i);
      dummy.scale.setScalar(0.6 + d);
      dummy.updateMatrix();
      petals.setMatrixAt(i, dummy.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;

    // The sun sits behind the print: right of the copy on wide screens,
    // above it on narrow ones. It swells as the scroll dives in.
    uSun.value.set(wide ? 0.72 : 0.5, wide ? 0.46 : 0.3);
    uSunR.value = (wide ? 0.36 : 0.2) * (1 + dive * 0.5);
    uRush.value = dive * 0.9;
  }

  /* ----- loop ----- */
  let running = false;
  let lastNow = 0;
  let needsRender = false;
  let started = false;
  // Reduced motion: one still frame, redrawn on scroll, resize and switch.
  let still = reducedMotion;

  // Frame budget: after warm-up, if most frames in a window miss ~24 fps,
  // drop to 1× pixel ratio, then stop animating.
  let frames = 0;
  let sampled = 0;
  let slow = 0;
  function checkBudget(rawDt: number) {
    if (++frames <= 20) return;
    sampled++;
    if (rawDt > 1 / 24) slow++;
    if (sampled < 45) return;
    if (slow > 30) {
      if (maxDpr > 1) {
        maxDpr = 1;
        resize();
      } else {
        still = true;
        setRunning(false);
      }
    }
    sampled = 0;
    slow = 0;
  }

  function frame(now: number) {
    const rawDt = lastNow ? (now - lastNow) / 1000 : 1 / 60;
    const dt = Math.min(0.05, rawDt);
    lastNow = now;
    elapsed += dt;
    update();
    renderer.render(scene, camera);
    checkBudget(rawDt);
  }
  function setRunning(next: boolean) {
    if (next === running) return;
    running = next;
    lastNow = 0;
    renderer.setAnimationLoop(next ? frame : null);
  }
  function requestRender() {
    if (!still || !started || needsRender) return;
    needsRender = true;
    requestAnimationFrame(() => {
      needsRender = false;
      if (disposed) return;
      update();
      renderer.render(scene, camera);
    });
  }

  let visible = true;
  const sync = () => {
    if (!still) setRunning(visible && !document.hidden);
  };
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  const onScroll = () => requestRender();
  window.addEventListener("scroll", onScroll, { passive: true });

  readTheme();
  resize();
  update();
  await renderer.compileAsync(scene, camera);
  if (disposed) return null;
  renderer.render(scene, camera);
  started = true;
  onReady();
  visibilityObserver.observe(canvas);
  sync();

  return () => {
    disposed = true;
    setRunning(false);
    visibilityObserver.disconnect();
    resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("scroll", onScroll);
    petalGeometry.dispose();
    petalMaterial.dispose();
    petals.dispose();
    renderer.dispose();
    canvas.removeEventListener("webglcontextlost", onContextLost);
    device?.destroy();
  };
}
