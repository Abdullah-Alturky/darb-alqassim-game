// Canvas textures: landmark name boards, the Maraya reflection and the fountain spray.
import * as THREE from "../vendor/three/three.module.js";
import { seeded } from "./geo.js";

export const FONT = '"Segoe UI", Tahoma, "Geeza Pro", "Noto Sans Arabic", sans-serif';
const css = (hex) => `#${new THREE.Color(hex).getHexString()}`;

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d")];
}
function texture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const BOARD = { cols: 2, rows: 3 };

// One texture for every board of the level.
export function boardAtlas(names) {
  const [c, g] = canvas(1024, 512);
  const w = 512, h = Math.floor(512 / BOARD.rows);
  names.forEach((name, i) => {
    const x = (i % BOARD.cols) * w, y = Math.floor(i / BOARD.cols) * h;
    g.fillStyle = "#F6EBD2"; g.fillRect(x, y, w, h);
    g.strokeStyle = "#4A2C17"; g.lineWidth = 8; g.strokeRect(x + 10, y + 10, w - 20, h - 20);
    g.fillStyle = "#4A2C17";
    for (let k = 0; k < 13; k++) {
      const a = x + 32 + k * 36;
      g.beginPath(); g.moveTo(a, y + h - 14); g.lineTo(a + 18, y + h - 34); g.lineTo(a + 36, y + h - 14); g.fill();
    }
    g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle";
    let size = 78;
    do { g.font = `700 ${size}px ${FONT}`; size -= 4; } while (g.measureText(name).width > w - 60 && size > 30);
    g.fillText(name, x + w / 2, y + h / 2 - 12);
  });
  const t = texture(c);
  t.anisotropy = 4;
  return t;
}

export function mirrorTexture(topColor, horizon, night = false) {
  const [c, g] = canvas(512, 256);
  const lighter = (hex) => css(new THREE.Color(hex).lerp(new THREE.Color(0xffffff), 0.12).getHex());
  const sky = g.createLinearGradient(0, 0, 0, 175);
  sky.addColorStop(0, lighter(topColor)); sky.addColorStop(1, lighter(horizon));
  g.fillStyle = sky; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#E8C7A0"; g.fillRect(0, 205, 512, 51);
  const ridge = (color, base, amp, seed) => {
    const rnd = seeded(seed);
    const pts = Array.from({ length: 17 }, () => base - rnd() * amp);
    pts[16] = pts[0]; // tiles horizontally
    g.fillStyle = color;
    g.beginPath(); g.moveTo(0, 212);
    pts.forEach((y, i) => { g.lineTo(i * 32, y); g.lineTo(i * 32 + 18, y - 4); });
    g.lineTo(512, 212); g.fill();
  };
  ridge("#DDB095", 170, 45, 4);
  ridge("#C98A6B", 195, 45, 9);
  if (night) { // darker desert below the horizon, and stars above it
    g.fillStyle = "rgba(24,14,44,0.62)"; g.fillRect(0, 130, 512, 126);
    const rnd = seeded(6);
    g.fillStyle = "rgba(255,255,255,0.8)";
    for (let i = 0; i < 70; i++) g.fillRect(rnd() * 512, rnd() * 115, 1.6, 1.6);
  }
  g.strokeStyle = "rgba(40,60,80,0.18)"; g.lineWidth = 1.5;
  for (let i = 0; i <= 24; i++) { g.beginPath(); g.moveTo(i * 512 / 24, 0); g.lineTo(i * 512 / 24, 256); g.stroke(); }
  for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(0, i * 256 / 6); g.lineTo(512, i * 256 / 6); g.stroke(); }
  const t = texture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

export function dotTexture() {
  const [c, g] = canvas(32, 32);
  g.fillStyle = "#ffffff";
  g.beginPath(); g.arc(16, 16, 14, 0, Math.PI * 2); g.fill();
  return texture(c);
}

export function sprayTexture() {
  const [c, g] = canvas(128, 256);
  const rnd = seeded(7);
  for (let i = 0; i < 260; i++) {
    const x = 64 + (rnd() + rnd() - 1) * 50, y = rnd() * 256, r = 6 + rnd() * 14;
    const edge = Math.max(0, 1 - Math.abs(x - 64) / 58);
    for (const dy of [0, -256, 256]) { // tiles vertically
      const s = g.createRadialGradient(x, y + dy, 0, x, y + dy, r);
      s.addColorStop(0, `rgba(255,255,255,${0.35 * edge})`); s.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = s; g.fillRect(x - r, y + dy - r, r * 2, r * 2);
    }
  }
  const t = texture(c);
  t.wrapT = THREE.RepeatWrapping;
  return t;
}
