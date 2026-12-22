import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

// Pure Node PNG generator for crisp, offline-ready PWA icons (house + health cross on #0B5C6B)
function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function generateIconPng(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const bg = [11, 92, 107, 255]; // #0B5C6B
  const white = [255, 255, 255, 255];

  for (let y = 0; y < size; y++) {
    const rowOffset = y * (1 + size * 4);
    raw[rowOffset] = 0; // filter none
    const ny = y / size;

    for (let x = 0; x < size; x++) {
      const nx = x / size;
      let color = bg;

      // House shape: roof triangle (ny from 0.22 to 0.48) + body rectangle (0.48 to 0.82, nx 0.22 to 0.78)
      const inRoof =
        ny >= 0.20 &&
        ny <= 0.48 &&
        Math.abs(nx - 0.5) <= ((ny - 0.20) / 0.28) * 0.34;
      const inBody =
        ny >= 0.46 && ny <= 0.82 && nx >= 0.23 && nx <= 0.77;

      if (inRoof || inBody) {
        color = white;
        // SUS health cross cut-out inside house body
        const inCrossV = nx >= 0.445 && nx <= 0.555 && ny >= 0.44 && ny <= 0.72;
        const inCrossH = nx >= 0.36 && nx <= 0.64 && ny >= 0.525 && ny <= 0.635;
        if (inCrossV || inCrossH) {
          color = bg;
        }
      }

      const px = rowOffset + 1 + x * 4;
      raw[px] = color[0];
      raw[px + 1] = color[1];
      raw[px + 2] = color[2];
      raw[px + 3] = color[3];
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const pubDir = path.resolve('public');
fs.mkdirSync(pubDir, { recursive: true });
fs.writeFileSync(path.join(pubDir, 'icon-192.png'), generateIconPng(192));
fs.writeFileSync(path.join(pubDir, 'icon-512.png'), generateIconPng(512));
fs.writeFileSync(path.join(pubDir, 'apple-touch-icon.png'), generateIconPng(180));
console.log('Generated PWA PNG icons.');
