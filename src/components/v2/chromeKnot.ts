/**
 * The hero's chrome knot. One tube, two shapes: a tangled torus knot and a straight line
 * across the screen. Scroll progress blends between them with a morph target, so the
 * page literally pulls a mess straight. Loaded lazily so three.js never blocks first paint.
 */
import {
  ACESFilmicToneMapping,
  Color,
  Curve,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Euler,
  Scene,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

class KnotCurve extends Curve<Vector3> {
  constructor() {
    super();
  }
  getPoint(t: number, out = new Vector3()) {
    const a = t * Math.PI * 2;
    // (3,5) torus knot, flattened a little in z so it reads as one tangled loop on screen.
    const p = 3, q = 5, R = 1.05, r = 0.48;
    const k = R + r * Math.cos(q * a);
    return out.set(k * Math.cos(p * a), k * Math.sin(p * a), r * Math.sin(q * a) * 0.9);
  }
}

class LineCurve extends Curve<Vector3> {
  constructor() {
    super();
  }
  getPoint(t: number, out = new Vector3()) {
    // Wider than any viewport, so the straight line runs off both edges.
    return out.set((t - 0.5) * 14, 0, 0);
  }
}

const SEGMENTS = 700;
const RADIAL = 20;
const TUBE = 0.075;
/** Where the straightened line settles: between the headline and the intro copy. */
const LINE_Y = -0.95;

export interface Knot {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  setDark(dark: boolean): void;
  dispose(): void;
}

export function mountKnot(canvas: HTMLCanvasElement, opts: { dark: boolean; still: boolean }): Knot {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 7.2);

  const geo = new TubeGeometry(new KnotCurve(), SEGMENTS, TUBE, RADIAL, true);
  const line = new TubeGeometry(new LineCurve(), SEGMENTS, TUBE, RADIAL, false);
  geo.morphAttributes.position = [line.attributes.position];
  geo.morphAttributes.normal = [line.attributes.normal];
  line.dispose();

  // Holographic chrome: full metal, low roughness, a thin-film sheen that shifts with the angle.
  const mat = new MeshPhysicalMaterial({
    metalness: 1,
    roughness: 0.14,
    iridescence: 1,
    iridescenceIOR: 1.6,
    iridescenceThicknessRange: [180, 620],
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  const mesh = new Mesh(geo, mat);
  mesh.morphTargetInfluences = [0];
  scene.add(mesh);

  const setDark = (dark: boolean) => {
    mat.color = new Color(dark ? "#d9d6ff" : "#9aa0b4");
    scene.environmentIntensity = dark ? 1.15 : 1.35;
  };
  setDark(opts.dark);

  let progress = 0;
  let px = 0, py = 0, tx = 0, ty = 0;
  let spin = 0;
  const spinQ = new Quaternion();
  const flat = new Quaternion();
  const e = new Euler();

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Phones: pull back so the whole knot fits the narrow screen.
    camera.position.z = w < 640 ? 9.6 : 7.2;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(() => {
    resize();
    if (opts.still) draw();
  });
  ro.observe(canvas);
  resize();

  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const draw = () => {
    const p = ease(progress);
    mesh.morphTargetInfluences![0] = p;
    px += (tx - px) * 0.06;
    py += (ty - py) * 0.06;
    e.set(0.35 + py * 0.5, spin + px * 0.6, 0.15);
    spinQ.setFromEuler(e);
    mesh.quaternion.slerpQuaternions(spinQ, flat, p);
    // The knot drifts right of the headline on wide screens and centers once it is a line.
    const wide = camera.aspect > 1.2;
    mesh.position.x = (wide ? 1.5 : 0) * (1 - p);
    // Phones: a smaller knot sits in the gap under the headline instead of behind it.
    mesh.position.y = (wide ? 0 : -0.45) * (1 - p) + LINE_Y * p;
    mesh.scale.setScalar(wide ? 1 : 0.62 + 0.38 * p);
    renderer.render(scene, camera);
  };

  let raf = 0;
  let visible = true;
  let last = performance.now();
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    spin += dt * 0.25 * (1 - progress);
    draw();
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (opts.still || raf || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(canvas);
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);

  if (opts.still) draw();
  else start();

  return {
    setProgress(p) {
      progress = Math.min(1, Math.max(0, p));
      if (opts.still) draw();
    },
    setPointer(x, y) {
      tx = x;
      ty = y;
    },
    setDark(dark) {
      setDark(dark);
      if (opts.still) draw();
    },
    dispose() {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      geo.dispose();
      mat.dispose();
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
