import {
  MathUtils,
  OrthographicCamera,
  Raycaster,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import { createDesk } from "./model";

export function enableDesk(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!;
  const poster = root.querySelector("img")!;
  const steam = root.querySelector<HTMLElement>(".steam")!;
  const announcement = root.querySelector<HTMLElement>('[role="status"]')!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const status = root.dataset.status!;
  const model = createDesk(root.dataset.name!, status);
  const { scene, table, car, cup } = model;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const width = 8.65;
  const height = (width * canvas.height) / canvas.width;
  const camera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.01, 80);
  const initial = { yaw: 0.43, pitch: 0.414 };
  let { yaw, pitch } = initial;
  const mug = new Vector3();

  // Only paint when the user changes the scene or the car is spinning.
  function draw() {
    camera.position.set(Math.sin(yaw) * 15, Math.tan(pitch) * 15 + 0.72, Math.cos(yaw) * 15);
    camera.lookAt(0, 0.72, 0);
    renderer.render(scene, camera);
    mug.copy(cup.position);
    mug.y += 0.72;
    mug.project(camera);
    steam.style.left = (mug.x + 1) * 50 + "%";
    steam.style.top = (1 - mug.y) * 50 + "%";
  }

  function rotate(horizontal: number, vertical: number) {
    yaw = MathUtils.clamp(yaw + horizontal, -0.98, 1.13);
    pitch = MathUtils.clamp(pitch + vertical, 0.1, 0.94);
    draw();
  }

  const baseY = car.position.y;
  let spinning = false;
  function spin() {
    if (spinning) return;
    if (reduced.matches) {
      car.rotation.y += Math.PI;
      draw();
      return;
    }
    spinning = true;
    const start = performance.now();
    const angle = car.rotation.y;
    function step(now: number) {
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / 1360);
      car.position.y = baseY + Math.sin(t * Math.PI) * 1.14;
      car.rotation.y = angle + 2 * Math.PI * t * t * (3 - 2 * t);
      draw();
      if (t < 1) requestAnimationFrame(step);
      else spinning = false;
    }
    requestAnimationFrame(step);
  }

  let terminal = false;
  function activate(action: string) {
    switch (action) {
      case "lamp": {
        const off = root.toggleAttribute("data-lamp-off");
        model.setLamp(!off);
        announcement.textContent = off ? "Lamp off" : "Lamp on";
        break;
      }
      case "screen":
        terminal = !terminal;
        model.setScreen(terminal);
        announcement.textContent = terminal ? status : "Sunset wallpaper";
        break;
      case "car":
        spin();
        return;
      default:
        return;
    }
    draw();
  }

  const ray = new Raycaster();
  function pick(event: PointerEvent): string | undefined {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((event.clientY - rect.top) / rect.height) * 2,
      ),
      camera,
    );
    for (const hit of ray.intersectObject(table, true)) {
      for (let node: Object3D | null = hit.object; node; node = node.parent) {
        if (node.userData.action) return node.userData.action;
      }
    }
  }

  let drag: { id: number; x: number; y: number; moved: boolean } | undefined;
  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) {
      if (event.pointerType === "mouse") canvas.style.cursor = pick(event) ? "pointer" : "grab";
      return;
    }
    if (drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x,
      dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    drag.x = event.clientX;
    drag.y = event.clientY;
    rotate(-dx / 125, dy / 150);
  });
  canvas.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId || drag.moved) return;
    const action = pick(event);
    if (action) activate(action);
  });
  canvas.addEventListener("lostpointercapture", (event) => {
    if (drag?.id === event.pointerId) drag = undefined;
  });
  canvas.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    switch (event.key) {
      case "l":
      case "L":
        if (!event.repeat) activate("lamp");
        break;
      case "Enter":
        if (!event.repeat) activate("screen");
        break;
      case "c":
      case "C":
        if (!event.repeat) activate("car");
        break;
      case "ArrowLeft":
        rotate(-0.1, 0);
        break;
      case "ArrowRight":
        rotate(0.1, 0);
        break;
      case "ArrowUp":
        rotate(0, 0.1);
        break;
      case "ArrowDown":
        rotate(0, -0.1);
        break;
      case "Home":
        ({ yaw, pitch } = initial);
        draw();
        break;
      default:
        return;
    }
    event.preventDefault();
  });

  function showScene(ready: boolean) {
    canvas.hidden = steam.hidden = !ready;
    poster.hidden = ready;
  }
  canvas.addEventListener("webglcontextlost", () => showScene(false));
  canvas.addEventListener("webglcontextrestored", () => {
    draw();
    showScene(true);
  });
  draw();
  showScene(true);
}
