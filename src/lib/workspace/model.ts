import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createDisplay } from "./monitor";

type Finish = number | T.Material;
const pi = Math.PI;
const flat = (color: number) => new T.MeshBasicMaterial({ color });

function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const child = new T.Group();
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}

export function createDesk(name: string, status: string) {
  const scene = new T.Scene();
  const table = group(scene);
  const materials = new Map<number, T.Material>();
  const boxes = new Map<string, T.BufferGeometry>();
  const sphere = new T.SphereGeometry(1, 22, 16);

  function material(finish: Finish) {
    if (typeof finish !== "number") return finish;
    if (!materials.has(finish))
      materials.set(finish, new T.MeshStandardMaterial({ color: finish, roughness: 0.56 }));
    return materials.get(finish)!;
  }

  function mesh(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    finish: Finish,
    x: number,
    y: number,
    z: number,
  ) {
    const object = new T.Mesh(geometry, material(finish));
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  // Reuse the keyboard keycaps and other repeated shapes.
  function box(
    parent: T.Object3D,
    finish: Finish,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    radius = 0.04,
  ) {
    const key = [width, height, depth, radius].join();
    if (!boxes.has(key)) boxes.set(key, new RoundedBoxGeometry(width, height, depth, 2, radius));
    return mesh(parent, boxes.get(key)!, finish, x, y, z);
  }

  function cyl(
    parent: T.Object3D,
    finish: Finish,
    x: number,
    y: number,
    z: number,
    bottom: number,
    height: number,
    top = bottom,
  ) {
    return mesh(parent, new T.CylinderGeometry(top, bottom, height, 40), finish, x, y, z);
  }

  function ball(
    parent: T.Object3D,
    finish: Finish,
    x: number,
    y: number,
    z: number,
    width: number,
    height = width,
    depth = width,
  ) {
    const object = mesh(parent, sphere, finish, x, y, z);
    object.scale.set(width, height, depth);
    return object;
  }

  function ring(
    parent: T.Object3D,
    finish: Finish,
    x: number,
    y: number,
    z: number,
    radius: number,
    tube: number,
  ) {
    return mesh(parent, new T.TorusGeometry(radius, tube, 12, 44), finish, x, y, z);
  }

  function wire(parent: T.Object3D, finish: Finish, points: [number, number, number][], radius: number) {
    const path = new T.CatmullRomCurve3(points.map((point) => new T.Vector3(...point)));
    return mesh(parent, new T.TubeGeometry(path, 28, radius, 9, false), finish, 0, 0, 0);
  }

  // A radial texture gives each object a soft contact shadow without a shadow map.
  const mask = document.createElement("canvas");
  mask.width = mask.height = 128;
  const ctx = mask.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [offset, alpha] of [
    [0, 1],
    [0.38, 0.64],
    [0.7, 0.23],
    [1, 0],
  ])
    gradient.addColorStop(offset, "rgba(255,255,255," + alpha + ")");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const soft = new T.CanvasTexture(mask);

  function shade(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    width: number,
    depth: number,
    opacity = 0.75,
  ) {
    const shadow = new T.MeshBasicMaterial({
      map: soft,
      color: 0x100717,
      transparent: true,
      depthWrite: false,
      opacity,
    });
    mesh(parent, new T.PlaneGeometry(width, depth), shadow, x, y, z).rotation.x = -pi / 2;
  }
  const ink = 0x1c2031,
    steel = 0x444760,
    cream = 0xffecc5,
    clay = 0xe46335,
    green = 0x418e69;
  const env = new T.HemisphereLight(0xfff3fa, 0xc69bff, 1.5);
  scene.add(env);
  function sun(x: number, y: number, z: number, color: number, power: number) {
    const a = new T.DirectionalLight(color, power);
    a.position.set(x, y, z);
    scene.add(a);
    return a;
  }
  sun(4, 6, 4, 0xffe6ce, 1.65);
  sun(-4, 4, -5, 0x998aff, 3.2);
  sun(1, 2, -4, 0xff7e5a, 1.2);
  const light = new T.PointLight(0xffa33a, 8, 5),
    backlight = new T.PointLight(0x9164ff, 2.8, 3.9);
  light.position.set(-2.62, 1.65, 0.2);
  backlight.position.set(0.4, 1.6, -0.15);
  table.add(light, backlight);

  // Walnut desktop, legs and desk mat.
  shade(table, 0, -1.65, 0, 9, 6, 0.28);
  shade(table, 0, -1.64, 0, 7.4, 4, 0.31);
  for (const x of [-2.77, 2.77]) {
    for (const z of [-1.15, 1.13]) {
      cyl(table, ink, x, -0.93, z, 0.135, 1.36, 0.19);
      cyl(table, 0xd69456, x, -1.51, z, 0.14, 0.14);
    }
    box(table, steel, x, -0.39, 0, 0.45, 0.27, 2.85);
  }
  box(table, 0x693529, 0, -0.22, 0, 6.84, 0.22, 3.64, 0.11);
  box(table, 0xc27949, 0, -0.107, 0, 6.9, 0.23, 3.68, 0.115);
  box(table, 0x272438, 0.12, 0.038, 0.86, 3.63, 0.045, 1.55, 0.02);
  shade(table, 0.1, 0.02, -0.73, 5, 1.94);

  // Monitor, cables and speakers.
  const screen = group(table, 0.08, 0, -0.88);
  screen.userData.action = "screen";
  box(screen, steel, 0, 0.078, 0, 1.44, 0.15, 0.83, 0.07);
  box(screen, steel, 0, 0.57, 0, 0.48, 1.1, 0.24);
  box(screen, steel, 0, 1.92, 0, 3.81, 2.34, 0.23, 0.115);
  box(screen, 0x10111f, 0, 1.92, 0.063, 3.78, 2.31, 0.2, 0.1);
  const { display, setTerminal } = createDisplay(name, status);
  mesh(screen, new T.PlaneGeometry(3.54, 2.03), display, 0, 1.946, 0.166);
  ball(screen, flat(0x8affce), 1.64, 0.84, 0.169, 0.023);
  wire(
    table,
    ink,
    [
      [0.1, 1.1, -1.1],
      [1.6, 0.07, -1.28],
      [2.25, 0.05, -1.1],
      [2.48, 0.19, -0.73],
    ],
    0.034,
  );
  for (const i of [-1, 1]) {
    const p = group(table, 2.28 * i, 0, -0.76);
    p.rotation.y = -i * 0.2;
    shade(p, 0, 0.018, 0, 1.12, 1.27);
    box(p, ink, 0, 0.5, 0, 0.56, 0.99, 0.61, 0.08);
    for (const [y, s] of [
      [0.36, 0.208],
      [0.77, 0.103],
    ]) {
      ring(p, steel, 0, y, 0.31, s, 0.02);
      ball(p, 0x0c0a18, 0, y, 0.308, s, 0.99 * s, 0.042);
      ball(p, 0x575068, 0, y, 0.354, s * 0.48, s * 0.48, 0.05);
    }
  }

  // Keyboard and mouse.
  const kbd = group(table, -0.22, 0.064, 0.93);
  kbd.userData.action = "screen";
  shade(kbd, 0, 0.003, 0, 3.21, 1.38);
  box(kbd, 0x12111d, 0, 0.082, 0, 2.46, 0.16, 0.985, 0.08);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 13; j++) {
      if (i === 4 && j > 3 && j < 9) continue;
      const space = i === 4 && j === 3;
      box(
        kbd,
        (i === 0 && j === 0) || (i === 2 && j === 12)
          ? clay
          : (j === 0 || j === 12 || i === 4) && !space
            ? 0x706485
            : cream,
        (j - 6 + (space ? 2.5 : 0)) * 0.179,
        0.189 - i * 0.01,
        (i - 2) * 0.177,
        space ? 1.05 : 0.156,
        0.105,
        0.154,
        0.025,
      );
    }
  shade(table, 1.41, 0.07, 0.94, 0.87, 1.32);
  ball(table, cream, 1.41, 0.12, 0.94, 0.197, 0.14, 0.342);
  ball(table, ink, 1.41, 0.248, 0.83, 0.023, 0.021, 0.067);

  // Anglepoise lamp.
  const lamp = group(table, -2.93, 0, -0.62);
  lamp.userData.action = "lamp";
  shade(lamp, 0, 0.021, 0, 1.32, 1.3);
  cyl(lamp, clay, 0, 0.08, 0, 0.4, 0.15, 0.39);
  wire(
    lamp,
    0xee9452,
    [
      [0, 0.12, 0],
      [-0.26, 1.45, -0.17],
      [-0.23, 2.48, -0.2],
      [0.3, 2.68, 0.18],
      [0.6, 2.45, 0.48],
    ],
    0.048,
  );
  const shadeLamp = group(lamp, 0.62, 2.34, 0.5);
  shadeLamp.rotation.z = 0.44;
  shadeLamp.rotation.x = -0.23;
  cyl(shadeLamp, clay, 0, 0.08, 0, 0.49, 0.52, 0.22);
  cyl(shadeLamp, 0xffad52, 0, 0.41, 0, 0.13, 0.16);
  const lit = flat(0xfff3ac);
  cyl(shadeLamp, lit, 0, -0.188, 0, 0.456, 0.03);
  ball(shadeLamp, lit, 0, -0.19, 0, 0.18);
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: 0xff9d37,
      blending: T.AdditiveBlending,
      opacity: 0.46,
      depthWrite: false,
    }),
  );
  glow.scale.setScalar(2.3);
  glow.position.set(0.77, 1.96, 0.93);
  lamp.add(glow);

  // Plant and mug.
  let seed = 119;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const plant = group(table, 2.96, 0, -0.98);
  shade(plant, 0, 0.022, 0, 1.32, 1.4);
  cyl(plant, cream, 0, 0.324, 0, 0.28, 0.64, 0.38);
  cyl(plant, 0x48232b, 0, 0.65, 0, 0.335, 0.02);
  for (let i = 0; i < 21; i++) {
    const a = i * 2.4,
      b = random() * 0.87 + 0.25,
      leaf = group(plant, 0, 0.61, 0);
    leaf.rotation.y = a;
    const stem = group(leaf);
    stem.rotation.z = b;
    ball(stem, [green, 0x7fb947, 0x55b785, 0x247559][i % 4], 0, 0.53, 0, 0.14, 0.43 + random() * 0.28, 0.078);
  }
  const cup = group(table, -2.69, 0, 0.65);
  shade(cup, 0.05, 0.025, 0, 1.26, 1.16);
  cyl(cup, 0x72bca7, 0, 0.34, 0, 0.29, 0.65, 0.325);
  ring(cup, 0x83d2b2, 0, 0.676, 0, 0.302, 0.026).rotation.x = pi / 2;
  cyl(cup, 0x351819, 0, 0.669, 0, 0.286, 0.01);
  ring(cup, 0x76c3b2, -0.315, 0.35, 0, 0.177, 0.054);

  // F-AI model car.
  const car = group(table, 2.61, 0.051, 0.79);
  car.userData.action = "car";
  car.rotation.y = -0.2;
  const red = 0xe41d24;
  shade(table, 2.61, 0.029, 0.79, 1.64, 2.67);
  box(car, ink, 0, 0.093, 0, 0.63, 0.1, 1.48);
  box(car, red, 0, 0.196, -0.1, 0.63, 0.26, 0.83, 0.118);
  box(car, red, 0, 0.206, 0.446, 0.209, 0.177, 1.02, 0.08);
  box(car, ink, 0, 0.068, 0.914, 1.04, 0.047, 0.21);
  for (const i of [-1, 1]) {
    for (const z of [-0.54, 0.59]) {
      const wheel = group(car, 0.436 * i, 0.188, z);
      wheel.rotation.z = pi / 2;
      cyl(wheel, 0x090c16, 0, 0, 0, 0.201, 0.218);
      cyl(wheel, steel, 0, 0, 0, 0.111, 0.224);
      cyl(wheel, 0x181720, 0, 0, 0, 0.064, 0.229);
      cyl(wheel, 0xe2b026, 0, -i * 0.084, 0, 0.204, 0.018);
    }
    for (const z of [-0.72, 0.93])
      box(car, red, 0.45 * i, z < 0 ? 0.371 : 0.107, z, 0.068, z < 0 ? 0.269 : 0.148, 0.241);
    box(car, red, 0.36 * i, 0.107, 0.91, 0.215, 0.061, 0.196);
  }
  box(car, ink, 0, 0.443, -0.738, 0.895, 0.088, 0.231);
  box(car, red, 0, 0.314, -0.648, 0.129, 0.227, 0.18);
  ball(car, red, 0, 0.343, -0.273, 0.153, 0.2, 0.283);
  ball(car, ink, 0, 0.331, 0.036, 0.154, 0.066, 0.202);
  ball(car, 0xffba1c, 0, 0.374, 0.037, 0.101, 0.102, 0.101);
  return {
    scene,
    table,
    car,
    cup,
    setLamp(on: boolean) {
      glow.visible = on;
      light.intensity = on ? 8 : 0;
      lit.color.setHex(on ? 0xfff3ac : 0x9d6953);
      env.intensity = on ? 1.5 : 0.8;
    },
    setScreen(terminal: boolean) {
      setTerminal(terminal);
      backlight.color.setHex(terminal ? 0x55ffc3 : 0x9164ff);
    },
  };
}
