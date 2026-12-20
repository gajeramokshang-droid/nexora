/**
 * Generates placeholder PNG assets required by EAS build:
 * - assets/icon.png          (1024x1024)
 * - assets/adaptive-icon.png (1024x1024)
 * - assets/splash.png        (1284x2778)
 * - assets/favicon.png       (48x48)
 *
 * Run: node generate-assets.js
 */

const fs = require('fs');
const path = require('path');

// Minimal valid PNG builder (pure Node.js, no dependencies)
// Uses zlib deflate for IDAT chunk
const zlib = require('zlib');

function createSolidPNG(width, height, r, g, b) {
  // PNG signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  function chunk(type, data) {
    const typeBytes = Buffer.from(type, 'ascii');
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.concat([typeBytes, data]);
    const crc = crc32(crcBuf);
    const crcBytes = Buffer.alloc(4);
    crcBytes.writeInt32BE(crc, 0);
    return Buffer.concat([len, typeBytes, data, crcBytes]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // color type RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  // Raw image data: each row is filter_byte(0) + RGB pixels
  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(height * rowSize);
  for (let y = 0; y < height; y++) {
    const offset = y * rowSize;
    raw[offset] = 0; // filter byte
    for (let x = 0; x < width; x++) {
      raw[offset + 1 + x * 3 + 0] = r;
      raw[offset + 1 + x * 3 + 1] = g;
      raw[offset + 1 + x * 3 + 2] = b;
    }
  }

  const compressed = zlib.deflateSync(raw);
  const idat = chunk('IDAT', compressed);
  const iend = chunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, chunk('IHDR', ihdr), idat, iend]);
}

// CRC32 implementation
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return c ^ -1;
}

const assetsDir = path.join(__dirname, 'assets');

// Purple: #7C4DFF = rgb(124, 77, 255)
const purple = [124, 77, 255];

// White for splash background
const white = [244, 243, 255]; // #F4F3FF

console.log('Generating PNG assets...');

// icon.png — 1024x1024 purple
fs.writeFileSync(
  path.join(assetsDir, 'icon.png'),
  createSolidPNG(1024, 1024, ...purple)
);
console.log('✅ assets/icon.png (1024x1024)');

// adaptive-icon.png — 1024x1024 purple
fs.writeFileSync(
  path.join(assetsDir, 'adaptive-icon.png'),
  createSolidPNG(1024, 1024, ...purple)
);
console.log('✅ assets/adaptive-icon.png (1024x1024)');

// splash.png — 1284x2778 light lavender
fs.writeFileSync(
  path.join(assetsDir, 'splash.png'),
  createSolidPNG(1284, 2778, ...white)
);
console.log('✅ assets/splash.png (1284x2778)');

// favicon.png — 48x48 purple
fs.writeFileSync(
  path.join(assetsDir, 'favicon.png'),
  createSolidPNG(48, 48, ...purple)
);
console.log('✅ assets/favicon.png (48x48)');

console.log('\nAll assets generated! You can replace them with real logo images later.');
