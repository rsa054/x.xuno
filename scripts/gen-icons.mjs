// Generates xwise PWA icons as real PNGs — no external deps.
import zlib from "node:zlib";
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.cwd(), "public/icons");
fs.mkdirSync(OUT, { recursive: true });

// --- minimal PNG encoder (RGBA) ---
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
function encodePNG(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// --- drawing ---
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function mix(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}
function smooth(edge, w, d) {
  return Math.max(0, Math.min(1, (edge - d) / w + 0.5));
}
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

const TOP = [0x10, 0xd6, 0x8e];
const BOT = [0x05, 0xa3, 0x66];
const INK = [0x06, 0x28, 0x1c];

function draw(size, { maskable }) {
  const buf = Buffer.alloc(size * size * 4);
  const aa = 1.6 / size;
  const pad = maskable ? 0.1 : 0.0; // safe zone inset for maskable
  const r = maskable ? 0.0 : 0.235; // rounded corners for "any" icons
  // mark geometry (in normalized space)
  const cx = 0.5, cy = 0.5;
  const scale = maskable ? 0.74 : 0.82;
  const half = 0.2 * scale;
  const stroke = 0.088 * scale;
  const a = [cx - half, cy - half], b = [cx + half, cy + half];
  const c = [cx + half, cy - half], d = [cx - half, cy + half];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      let [rr, gg, bb] = mix(TOP, BOT, v);
      let alpha = 1;

      if (!maskable) {
        // rounded-rect SDF for transparent corners
        const qx = Math.abs(u - 0.5) - (0.5 - r);
        const qy = Math.abs(v - 0.5) - (0.5 - r);
        const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r;
        alpha = smooth(0, aa, outside);
      }

      // the "x" mark
      const dm = Math.min(
        distSeg(u, v, a[0], a[1], b[0], b[1]),
        distSeg(u, v, c[0], c[1], d[0], d[1]),
      );
      const markA = smooth(stroke, aa, dm);
      if (markA > 0) {
        rr = lerp(rr, 0xff, markA);
        gg = lerp(gg, 0xff, markA);
        bb = lerp(bb, 0xff, markA);
      }
      void pad;
      void INK;

      const i = (y * size + x) * 4;
      buf[i] = Math.round(rr);
      buf[i + 1] = Math.round(gg);
      buf[i + 2] = Math.round(bb);
      buf[i + 3] = Math.round(alpha * 255);
    }
  }
  return encodePNG(size, size, buf);
}

const targets = [
  { file: "icon-192.png", size: 192, maskable: false },
  { file: "icon-512.png", size: 512, maskable: false },
  { file: "icon-maskable-192.png", size: 192, maskable: true },
  { file: "icon-maskable-512.png", size: 512, maskable: true },
  { file: "apple-touch-icon.png", size: 180, maskable: true },
];

for (const t of targets) {
  fs.writeFileSync(path.join(OUT, t.file), draw(t.size, { maskable: t.maskable }));
  console.log("wrote", t.file);
}
console.log("done");
