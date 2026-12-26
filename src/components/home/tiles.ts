// The homepage's 3D tiles: one phone deals itself out into three, turns into a stack of hooks and back, following the scroll.
// Pictures are drawn small on a 2D canvas and read back, so every solid spot becomes a tile with that spot's colour.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { box, circle, coffee, coffeeCloseUp, creator, line, paintClip, type Clip } from "./clips";

type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, t: number) => void;
type Shape = { pos: Float32Array; rgb: Float32Array; size: Float32Array; repaint: (t: number) => void };
type Spot = { x: number; y: number; z: number; turn: number };

const COUNT = 2400;
const W = 328, H = 200, UNIT = 0.022; // the drawing's size, and how big one of its pixels is in 3D
const INK = "#0a0a14";
const PHONE_GAP = 2.42; // from one phone's middle to the next, in 3D

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const follow = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
// Screen colours to the light values three.js works in.
const LINEAR = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });

/** Turns a drawing into places and colours for the tiles, picking the tile size that uses them all. */
function readShape(draw: Draw): Shape {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  const paint = (t: number) => {
    c.clearRect(0, 0, W, H);
    c.save();
    draw(c, t);
    c.restore();
    return c.getImageData(0, 0, W, H).data;
  };
  const first = paint(0);
  const solid = (step: number) => {
    const spots: [x: number, y: number, pixel: number][] = [];
    for (let y = step / 2; y < H; y += step) {
      for (let x = step / 2; x < W; x += step) {
        const pixel = (Math.floor(y) * W + Math.floor(x)) * 4;
        if (first[pixel + 3] > 130) spots.push([x, y, pixel]);
      }
    }
    return spots;
  };
  let small = 1.2, step = 12;
  for (let i = 0; i < 18; i++) {
    const middle = (small + step) / 2;
    if (solid(middle).length > COUNT) small = middle;
    else step = middle;
  }
  const spots = solid(step).sort((a, b) => a[0] + a[1] * 0.35 - b[0] - b[1] * 0.35);
  const pos = new Float32Array(COUNT * 3), rgb = new Float32Array(COUNT * 3), size = new Float32Array(COUNT), pixels = new Int32Array(COUNT);
  let before = -1;
  for (let i = 0; i < COUNT; i++) {
    const at = Math.min(spots.length - 1, Math.floor((i * spots.length) / COUNT)), [x, y, pixel] = spots[at];
    pos[i * 3] = (x - W / 2) * UNIT;
    pos[i * 3 + 1] = (H / 2 - y) * UNIT;
    pixels[i] = pixel;
    size[i] = at === before ? 0 : step * UNIT * 0.97; // spare tiles hide
    before = at;
  }
  const color = (data: Uint8ClampedArray) => {
    for (let i = 0; i < COUNT; i++) for (let n = 0; n < 3; n++) rgb[i * 3 + n] = LINEAR[data[pixels[i] + n]];
  };
  color(first);
  let last = 0;
  return { pos, rgb, size, repaint: (t) => { if (t - last >= 0.08) { last = t; color(paint(t)); } } };
}

function drawings(font: string): Shape[] {
  const letter = (c: Ctx, text: string, x: number, y: number, size: number, back: string) => {
    c.font = `900 ${size}px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const w = c.measureText(text).width + size * 0.5;
    box(c, x - w / 2, y - size * 0.62, w, size * 1.2, size * 0.2, back);
    c.fillStyle = INK;
    c.fillText(text, x, y + size * 0.04);
  };
  const phone = (c: Ctx, clip: Clip, x: number, y: number, name: string, back: string, t: number) => {
    box(c, x, y, 100, 190, 17, INK);
    c.save();
    c.beginPath();
    c.roundRect(x + 5.5, y + 5.5, 89, 179, 12);
    c.clip();
    paintClip(c, clip, x, y, 100, 190, t);
    if (name) letter(c, name, x + 50, y + 162, 36, back);
    c.restore();
  };
  const three = readShape((c, t) => {
    phone(c, coffee, 4, 8, "A", "#fff", t);
    phone(c, creator, 114, 4, "B", "#ffc021", t + 0.4);
    phone(c, coffeeCloseUp, 224, 8, "C", "#fff", t + 0.8);
  });
  const one = readShape((c, t) => phone(c, coffee, 114, 5, "", "", t));
  const hooks = readShape((c, t) => {
    ["#ffc021", "#ff8fc4", "#8fd6ff"].forEach((fill, i) => {
      const y = 8 + i * 66, picked = Math.floor(t * 0.9) % 3 >= i;
      box(c, 30, y, 268, 56, 14, fill);
      box(c, 86, y + 14, 150, 10, 4, INK);
      box(c, 86, y + 32, 110, 10, 4, INK);
      circle(c, 58, y + 28, 15, picked ? INK : "#fff");
      if (picked) line(c, `M51 ${y + 28}L56 ${y + 34}L65 ${y + 22}`, 5, "#fff");
    });
  });
  return [three, one, hooks, three];
}

/** Starts the scene on a canvas; `track` is the tall part of the page whose scroll drives it. Returns a stop function, or null without WebGL. */
export function startTiles(canvas: HTMLCanvasElement, track: HTMLElement, font: string): (() => void) | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const frame = canvas.parentElement!;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
  const light = new THREE.PMREMGenerator(renderer), room = light.fromScene(new RoomEnvironment(), 0.04);
  light.dispose();
  scene.environment = room.texture;
  scene.environmentIntensity = 0.8;
  const sun = new THREE.DirectionalLight("#fff", 2.2);
  sun.position.set(-4, 6, 8);
  const geometry = new RoundedBoxGeometry(1, 1, 1.25, 2, 0.2), material = new THREE.MeshStandardMaterial({ metalness: 0.32, roughness: 0.24 });
  const tiles = new THREE.InstancedMesh(geometry, material, COUNT);
  tiles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  tiles.frustumCulled = false;
  tiles.setColorAt(0, new THREE.Color("#fff")); // makes the colour list
  const colors = tiles.instanceColor!;
  const group = new THREE.Group();
  group.add(tiles);
  scene.add(sun, group);

  const shapes = drawings(font);
  const random = Float32Array.from({ length: COUNT * 4 }, () => Math.random());
  const push = new Float32Array(COUNT * 3), speed = new Float32Array(COUNT * 3); // how far taps have knocked each tile
  let waves: { x: number; y: number; t: number }[] = [];
  let hover: THREE.Vector3 | null = null;
  let clock = 0, last = 0, place = 0, tiltX = 0, tiltY = 0, seen = true;
  const pointer = { x: 0, y: 0 }, home = { x: 0, y: 0 };

  const resize = () => {
    const w = frame.clientWidth, h = frame.clientHeight;
    if (!w || !h) return;
    const phone = w < 760 || w / h < 0.95;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 2 : 1.75));
    renderer.setSize(w, h, false);
    let distance = phone ? Math.max(h < 720 ? 19 : 15, (14.4 * h) / w) : 14.4;
    home.x = 0;
    home.y = distance * (phone ? (w > 600 ? 0.08 : 0.085) : 0.075);
    if (h < 480) [distance, home.x, home.y] = [17, 3.6, 0]; // a phone on its side: tiles on the right, words on the left
    camera.position.set(0, 0, distance);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(), hit = new THREE.Vector3(), front = new THREE.Vector3();
  const spotUnder = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    plane.setFromNormalAndCoplanarPoint(front.set(0, 0, 1).applyQuaternion(group.quaternion), group.position);
    return ray.ray.intersectPlane(plane, hit) ? group.worldToLocal(hit.clone()) : null;
  };

  // With three phones showing, each one floats and turns a little on its own.
  const spread = (s: Spot, apart: number, a: number, t: number) => {
    const side = s.x < -1.27 ? -1 : s.x > 1.27 ? 1 : 0;
    const w = apart * (1 - Math.abs(Math.sin(a * Math.PI))), across = s.x - side * PHONE_GAP, turn = -side * 0.34 * w;
    if (!calm) s.y += Math.sin(t * 1.5 + side * 1.6) * 0.1 * w;
    s.x = side * PHONE_GAP + across * Math.cos(turn) + side * 0.1 * w;
    s.z += -across * Math.sin(turn) + (side ? 0.35 : 0) * w;
    s.turn = turn;
  };

  const matrix = new THREE.Matrix4(), quaternion = new THREE.Quaternion(), euler = new THREE.Euler(), at = new THREE.Vector3(), scale = new THREE.Vector3();
  const spot: Spot = { x: 0, y: 0, z: 0, turn: 0 };
  const drawFrame = (dt: number) => {
    const t = (clock += dt);
    const box = track.getBoundingClientRect(), want = clamp(-box.top / Math.max(1, box.height - innerHeight)) * 3;
    place = mix(place, want, follow(calm ? 60 : 5, dt));
    const step = Math.min(2, Math.floor(place)), between = clamp((place - step - 0.24) / 0.52);
    const opening = calm ? 1 : smooth(1.7, 3, t), dealing = step === 0 && between === 0 && opening < 1; // at the start, one phone becomes three
    const A = dealing ? shapes[1] : shapes[step], B = dealing ? shapes[0] : shapes[step + 1], f = dealing ? opening : between;
    const apart = dealing ? 0 : step === 0 ? 1 - between : step === 2 ? between : 0;
    const born = calm ? 1 : clamp(t / 1.6);
    if (!calm) for (const s of new Set([A, B])) s.repaint(t);

    tiltX = mix(tiltX, pointer.x, follow(4, dt));
    tiltY = mix(tiltY, pointer.y, follow(4, dt));
    group.position.set(home.x, home.y, 0);
    group.rotation.set(tiltY * 0.1 + (calm ? 0 : Math.sin(t * 0.6) * 0.04), tiltX * 0.2 + (calm ? 0 : Math.sin(t * 0.45) * 0.12), 0);
    waves = waves.filter((w) => t - w.t < 0.7);

    for (let i = 0; i < COUNT; i++) {
      const j = i * 3, r = random[i * 4], r1 = random[i * 4 + 1], r2 = random[i * 4 + 2], r3 = random[i * 4 + 3];
      let a = clamp(f * 1.7 - r * 0.7);
      a = a * a * (3 - 2 * a);
      const arc = Math.sin(a * Math.PI), away = born < 1 ? (1 - clamp(born * 1.8 - r * 0.8)) ** 3 : 0;
      const x = mix(A.pos[j], B.pos[j], a) + arc * (r2 - 0.5) * 2.6 + away * (r1 - 0.5) * 16;
      const y = mix(A.pos[j + 1], B.pos[j + 1], a) + arc * (r3 - 0.5) * 2.6 + away * (r2 - 0.5) * 12;
      const z = arc * (r1 - 0.35) * 4.4 + away * (r3 * 10 - 2);
      for (const w of waves) {
        const dx = x - w.x, dy = y - w.y, d = Math.hypot(dx, dy) + 0.01, ring = Math.exp(-((d - (t - w.t) * 7) ** 2) * 3);
        speed[j] += (dx / d) * ring * 70 * dt;
        speed[j + 1] += (dy / d) * ring * 70 * dt;
        speed[j + 2] += ring * (90 + r * 130) * dt;
      }
      if (hover) {
        const d = (x - hover.x) ** 2 + (y - hover.y) ** 2;
        if (d < 0.5) speed[j + 2] += (1 - d / 0.5) * 34 * dt;
      }
      let knocked = 0;
      for (let n = j; n < j + 3; n++) {
        speed[n] += (-34 * push[n] - 5.2 * speed[n]) * dt;
        push[n] += speed[n] * dt;
        knocked += Math.abs(push[n]);
      }
      const tumble = arc * 5 + away * 6 + knocked * 1.4, ripple = calm ? 0 : Math.sin(t * 1.6 + x * 1.5 + y) * 0.045;
      spot.x = x + push[j];
      spot.y = y + push[j + 1];
      spot.z = z + push[j + 2] + ripple;
      spot.turn = 0;
      if (apart) spread(spot, apart, a, t);
      euler.set(tumble * (r1 - 0.5) + ripple * 2, tumble * (r2 - 0.5) + spot.turn, tumble * (r3 - 0.5));
      matrix.compose(at.set(spot.x, spot.y, spot.z), quaternion.setFromEuler(euler), scale.setScalar(mix(A.size[i], B.size[i], a) || 0.0001));
      matrix.toArray(tiles.instanceMatrix.array, i * 16);
      for (let n = j; n < j + 3; n++) colors.array[n] = mix(A.rgb[n], B.rgb[n], a);
    }
    tiles.instanceMatrix.needsUpdate = true;
    colors.needsUpdate = true;
    renderer.render(scene, camera);
  };

  const events = new AbortController(), on = { signal: events.signal };
  let down: { x: number; y: number } | null = null;
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true, ...on });
  canvas.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; }, on);
  canvas.addEventListener("pointerup", (e) => {
    const p = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 ? spotUnder(e) : null;
    if (p) waves.push({ x: p.x, y: p.y, t: clock });
    down = null;
  }, on);
  canvas.addEventListener("pointermove", (e) => { hover = e.pointerType === "mouse" ? spotUnder(e) : null; }, on);
  canvas.addEventListener("pointerleave", () => { hover = null; }, on);
  const sizes = new ResizeObserver(resize), views = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; });
  resize();
  sizes.observe(frame);
  views.observe(canvas);
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (seen && !document.hidden) drawFrame(dt);
  });

  return () => {
    renderer.setAnimationLoop(null);
    events.abort();
    sizes.disconnect();
    views.disconnect();
    geometry.dispose();
    material.dispose();
    tiles.dispose();
    room.dispose();
    renderer.dispose();
  };
}
