import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from "three";

function texture(paint: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 270;
  paint(canvas.getContext("2d")!);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function sunset(g: CanvasRenderingContext2D) {
  // Keep the stars and shoreline identical to the static fallback.
  const pi = Math.PI;
  let seed = 119;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = g.createLinearGradient(0, 0, 0, 200);
  ["#20185a", "#623cb7", "#df6199", "#ffaf6b", "#ffcc87"].forEach((c, i) => sky.addColorStop(i / 4, c));
  g.fillStyle = sky;
  g.fillRect(0, 0, 480, 270);
  for (let i = 0; i < 85; i++) {
    g.fillStyle = "#fff4da";
    g.fillRect(rand() * 480, rand() * 100, rand() * 2 + 0.6, 2);
  }
  g.fillStyle = "#ffefb2";
  g.beginPath();
  g.arc(285, 131, 57, 0, 2 * pi);
  g.fill();
  for (let j = 0; j < 3; j++) {
    g.fillStyle = ["#a45491", "#6b4489", "#382e6c"][j];
    g.beginPath();
    g.moveTo(0, 188);
    for (let x = 0; x <= 480; x += 4) {
      const y =
        132 +
        j * 17 -
        45 * Math.cos(x / 95) +
        Math.sin(x / 24 + j * 3) * 11 +
        6 * Math.sin(x / 11) +
        rand() * 4;
      g.lineTo(x, y);
    }
    g.lineTo(480, 200);
    g.lineTo(0, 200);
    g.fill();
  }
  const water = g.createLinearGradient(0, 188, 0, 270);
  water.addColorStop(0, "#ee8b96");
  water.addColorStop(1, "#442b96");
  g.fillStyle = water;
  g.fillRect(0, 188, 480, 82);
  for (let i = 0; i < 540; i++) {
    const x = rand() * 480,
      y = 188 + rand() * 82;
    g.fillStyle = Math.abs(x - 280) < rand() * 79 ? "#ffcf8b" : "#65287165";
    g.fillRect(x, y, rand() * 42, 2);
  }
  for (let i = 0; i < 80; i++) {
    const x = rand() * 480,
      s = Math.abs(x - 258) - 88;
    if (s < 0) continue;
    const hh = rand() * s * 0.86 + 9;
    g.fillStyle = "#181338";
    for (let j = 0; j < 6; j++) {
      const y = 267 - hh + (j * hh) / 8;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - (hh * (j + 2)) / 31, y + 0.45 * hh);
      g.lineTo(x + (hh * (j + 2)) / 31, y + 0.45 * hh);
      g.fill();
    }
  }
}

export function createDisplay(name: string, status: string) {
  const wallpaper = texture(sunset);
  const terminal = texture((g) => {
    g.fillStyle = "#171828";
    g.fillRect(0, 0, 480, 270);
    ["#ff8066", "#ffe994", "#96ffbb"].forEach((color, i) => {
      g.fillStyle = color;
      g.beginPath();
      g.arc(30 + i * 25, 26, 6, 0, Math.PI * 2);
      g.fill();
    });
    g.font = "bold 31px monospace";
    ["$ whoami", name, "$ cat now.txt", status, "$ _"].forEach((line, i) => {
      g.fillStyle = line.startsWith("$") ? "#63fac3" : "#fbf4e2";
      g.fillText(line, 26, 78 + i * 42, 436);
    });
  });
  const display = new MeshBasicMaterial({ map: wallpaper });
  return {
    display,
    setTerminal: (visible: boolean) => {
      display.map = visible ? terminal : wallpaper;
    },
  };
}
