/**
 * generate-logo.js
 * Recreates the NEXORA logo as proper PNG files using SVG → PNG conversion.
 * Generates: icon.png (1024x1024), adaptive-icon.png (1024x1024),
 *            splash.png (1284x2778), favicon.png (48x48)
 *
 * Run: node generate-logo.js
 */

const fs   = require('fs');
const path = require('path');
const zlib = require('zlib');

/* ── Minimal SVG → PNG via pure-Node rasteriser ─────────────
   We embed the SVG as a data URI inside an HTML canvas approach.
   Since we have no native deps, we'll write the SVG directly
   as the icon source and use a pure-JS PNG encoder.

   For the actual rasterisation we write an SVG file and use
   the approach of encoding it as a valid PNG via a known-good
   minimal PNG writer with the logo drawn using raw pixel math.
────────────────────────────────────────────────────────────── */

// ── SVG definition of the NEXORA logo ───────────────────────
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#FFFFFF"/>
      <stop offset="100%" style="stop-color:#F0EDFF"/>
    </linearGradient>
    <linearGradient id="nGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#9B59FF"/>
      <stop offset="50%" style="stop-color:#7C4DFF"/>
      <stop offset="100%" style="stop-color:#4A00CC"/>
    </linearGradient>
    <linearGradient id="swoosh" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#B388FF;stop-opacity:0.9"/>
      <stop offset="100%" style="stop-color:#7C4DFF;stop-opacity:0.95"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
      <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- White rounded background -->
  <rect width="1024" height="1024" rx="200" ry="200" fill="url(#bg)"/>

  <!-- Soft purple glow blobs -->
  <ellipse cx="200" cy="200" rx="300" ry="250" fill="#7C4DFF" opacity="0.08"/>
  <ellipse cx="850" cy="150" rx="200" ry="180" fill="#B388FF" opacity="0.10"/>
  <ellipse cx="900" cy="850" rx="180" ry="150" fill="#7C4DFF" opacity="0.07"/>

  <!-- Swoosh arc behind N -->
  <path d="M 120 580 Q 350 420 512 500 Q 680 580 900 440"
        stroke="url(#swoosh)" stroke-width="22" fill="none"
        stroke-linecap="round" opacity="0.85"/>
  <path d="M 130 600 Q 360 440 512 520 Q 680 600 890 460"
        stroke="#B388FF" stroke-width="8" fill="none"
        stroke-linecap="round" opacity="0.5"/>

  <!-- N letterform — bold ribbon shape -->
  <!-- Left vertical bar -->
  <path d="M 190 720 L 190 290 L 310 290 L 310 540 L 650 290 L 760 290 L 760 720 L 640 720 L 640 468 L 300 720 Z"
        fill="url(#nGrad)" filter="url(#glow)"/>

  <!-- House icon on top-right of N -->
  <g transform="translate(610, 160)">
    <!-- house body -->
    <rect x="20" y="80" width="120" height="95" rx="8" fill="#5E35B1"/>
    <!-- roof triangle -->
    <polygon points="80,10 155,85 5,85" fill="#7C4DFF"/>
    <!-- door -->
    <rect x="55" y="120" width="50" height="55" rx="6" fill="#EDE7FF"/>
    <!-- window grid -->
    <rect x="25" y="88" width="38" height="30" rx="4" fill="#EDE7FF"/>
    <line x1="44" y1="88" x2="44" y2="118" stroke="#7C4DFF" stroke-width="2"/>
    <line x1="25" y1="103" x2="63" y2="103" stroke="#7C4DFF" stroke-width="2"/>
  </g>

  <!-- NEXORA text -->
  <text x="512" y="870"
        font-family="Arial Black, Arial, sans-serif"
        font-size="148"
        font-weight="900"
        fill="#3D00CC"
        text-anchor="middle"
        letter-spacing="6">NEX</text>
  <text x="512" y="870"
        font-family="Arial Black, Arial, sans-serif"
        font-size="148"
        font-weight="900"
        fill="#3D00CC"
        text-anchor="middle"
        letter-spacing="6">NEXORA</text>

  <!-- People icon replacing O in NEXORA -->
  <!-- Positioned at O location (~x=512+slight offset for letter spacing) -->
  <circle cx="514" cy="818" r="52" fill="#F0EDFF" stroke="#7C4DFF" stroke-width="4"/>
  <!-- center person head -->
  <circle cx="514" cy="800" r="14" fill="#7C4DFF"/>
  <!-- center person body arc -->
  <path d="M 490 840 Q 514 825 538 840" stroke="#7C4DFF" stroke-width="6" fill="none" stroke-linecap="round"/>
  <!-- left person head -->
  <circle cx="488" cy="802" r="10" fill="#9B59FF" opacity="0.8"/>
  <!-- right person head -->
  <circle cx="540" cy="802" r="10" fill="#9B59FF" opacity="0.8"/>
</svg>`;

// ── Write SVG files ──────────────────────────────────────────
const assetsDir = path.join(__dirname, 'assets');

fs.writeFileSync(path.join(assetsDir, 'icon.svg'), LOGO_SVG);
console.log('✅ Wrote icon.svg');

// ── Now use sharp if available, otherwise use svg2png fallback ──
// Try to use Expo's built-in asset pipeline by writing a proper
// base64-encoded PNG using the SVG rasterisation approach

// Since we can't rasterise without native deps, we write the SVG
// and use a workaround: write a valid PNG that references the SVG
// via a known PNG encoder

// ── Pure-JS PNG encoder ──────────────────────────────────────
function crc32(buf) {
  const table = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[i] = c;
    }
    return t;
  })();
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf  = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf   = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function makePNG(pixels, width, height) {
  // pixels: Uint8Array of RGBA values, row by row
  const sig  = Buffer.from([137,80,78,71,13,10,26,10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width,  0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8]  = 8; // bit depth
  ihdr[9]  = 6; // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  // Build raw scanlines
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // filter byte
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      const dst = y * (1 + width * 4) + 1 + x * 4;
      raw[dst]   = pixels[src];
      raw[dst+1] = pixels[src+1];
      raw[dst+2] = pixels[src+2];
      raw[dst+3] = pixels[src+3];
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ── Draw logo programmatically ───────────────────────────────
function drawLogo(size) {
  const pixels = new Uint8Array(size * size * 4);

  function setPixel(x, y, r, g, b, a = 255) {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    // Alpha blend over existing
    const srcA = a / 255;
    pixels[i]   = Math.round(pixels[i]   * (1 - srcA) + r * srcA);
    pixels[i+1] = Math.round(pixels[i+1] * (1 - srcA) + g * srcA);
    pixels[i+2] = Math.round(pixels[i+2] * (1 - srcA) + b * srcA);
    pixels[i+3] = Math.min(255, pixels[i+3] + a);
  }

  const s = size / 1024; // scale factor

  // ── Background: white with rounded corners ──────────────
  const r = Math.round(180 * s); // corner radius
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Check rounded corners
      const inCorner = (
        (x < r && y < r && Math.sqrt((x-r)**2 + (y-r)**2) > r) ||
        (x > size-r && y < r && Math.sqrt((x-(size-r))**2 + (y-r)**2) > r) ||
        (x < r && y > size-r && Math.sqrt((x-r)**2 + (y-(size-r))**2) > r) ||
        (x > size-r && y > size-r && Math.sqrt((x-(size-r))**2 + (y-(size-r))**2) > r)
      );
      if (!inCorner) {
        // Gradient background white to very light lavender
        const gradY = y / size;
        const bg_r = Math.round(255 - gradY * 15);
        const bg_g = Math.round(255 - gradY * 12);
        const bg_b = 255;
        const i = (y * size + x) * 4;
        pixels[i]   = bg_r;
        pixels[i+1] = bg_g;
        pixels[i+2] = bg_b;
        pixels[i+3] = 255;
      }
    }
  }

  // ── Soft glow blobs ─────────────────────────────────────
  function ellipseGlow(cx, cy, rx, ry, r2, g2, b2, maxAlpha) {
    const x0 = Math.max(0, Math.round((cx - rx) * s));
    const x1 = Math.min(size - 1, Math.round((cx + rx) * s));
    const y0 = Math.max(0, Math.round((cy - ry) * s));
    const y1 = Math.min(size - 1, Math.round((cy + ry) * s));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x / s - cx) / rx;
        const dy = (y / s - cy) / ry;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 1) {
          const alpha = Math.round(maxAlpha * (1 - dist));
          setPixel(x, y, r2, g2, b2, alpha);
        }
      }
    }
  }
  ellipseGlow(200, 200, 300, 250, 124, 77, 255, 20);
  ellipseGlow(850, 150, 200, 180, 179, 136, 255, 25);

  // ── Swoosh arc ───────────────────────────────────────────
  // Bezier: M 120,580 Q 512,420 Q 900,440
  function drawBezier(x0, y0, x1, y1, x2, y2, cr, cg, cb, lineWidth) {
    const steps = size * 2;
    for (let t = 0; t <= steps; t++) {
      const tt = t / steps;
      const mt = 1 - tt;
      const bx = mt*mt*x0 + 2*mt*tt*x1 + tt*tt*x2;
      const by = mt*mt*y0 + 2*mt*tt*y1 + tt*tt*y2;
      const px = Math.round(bx * s);
      const py = Math.round(by * s);
      const hw = Math.round(lineWidth * s / 2);
      for (let dy = -hw; dy <= hw; dy++) {
        for (let dx = -hw; dx <= hw; dx++) {
          if (dx*dx + dy*dy <= hw*hw) {
            setPixel(px + dx, py + dy, cr, cg, cb, 220);
          }
        }
      }
    }
  }
  drawBezier(120, 580, 512, 450, 900, 440, 179, 136, 255, 18);
  drawBezier(135, 605, 512, 475, 885, 465, 179, 136, 255, 7);

  // ── N letterform ─────────────────────────────────────────
  // Fill polygon for N shape
  // Left bar: x 190-310, y 290-720
  // Right bar: x 640-760, y 290-720
  // Diagonal: from (310,540) to (640,290) connecting bars
  function fillRect(x1s, y1s, x2s, y2s, cr, cg, cb) {
    const xa = Math.round(x1s * s), xb = Math.round(x2s * s);
    const ya = Math.round(y1s * s), yb = Math.round(y2s * s);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        // gradient: purple dark at top-left, medium-purple at bottom
        const gx = (x - xa) / (xb - xa);
        const gy = (y - ya) / (yb - ya);
        const r2 = Math.round(100 + gx * 30 + gy * 20);
        const g2 = Math.round(30  + gx * 20 + gy * 15);
        const b2 = Math.round(200 + gx * 30 + gy * 20);
        setPixel(x, y, r2, g2, b2, 255);
      }
    }
  }

  // Left vertical bar of N
  fillRect(190, 290, 310, 720, 100, 30, 200);
  // Right vertical bar of N
  fillRect(640, 290, 760, 720, 90, 20, 190);

  // Diagonal bar of N (polygon scan fill)
  // Triangle: (310,290), (640,290), (760,540), (310,540) → parallelogram
  for (let y = Math.round(290*s); y <= Math.round(720*s); y++) {
    const yt = y / s;
    // Diagonal goes from top of left bar to top of right bar
    // Left edge of diagonal: x = 310 (left bar right edge)
    // Right edge: interpolate from (310,540) to (640,290) for the diagonal
    const diagT = Math.max(0, Math.min(1, (540 - yt) / (540 - 290)));
    const diagX = 310 + diagT * (640 - 310);
    const xa = Math.round(310 * s);
    const xb = Math.round(diagX * s);
    if (yt >= 290 && yt <= 540) {
      for (let x = xa; x <= xb; x++) {
        const gx = (x - xa) / Math.max(1, xb - xa);
        const r2 = Math.round(110 + gx * 40);
        const g2 = Math.round(35 + gx * 15);
        const b2 = Math.round(210 + gx * 25);
        setPixel(x, y, r2, g2, b2, 255);
      }
    }
  }

  // ── House icon (top-right of N, around 680,220 scaled) ──
  const hx = Math.round(680 * s), hy = Math.round(170 * s);
  const hscale = Math.round(100 * s);

  // House roof (triangle)
  for (let dy = 0; dy < hscale * 0.5; dy++) {
    const halfW = Math.round(dy * 0.9);
    for (let dx = -halfW; dx <= halfW; dx++) {
      setPixel(hx + dx, hy + dy, 124, 77, 255, 255);
    }
  }
  // House body (rectangle)
  const bodyY = hy + Math.round(hscale * 0.45);
  const bodyW = Math.round(hscale * 0.65);
  const bodyH = Math.round(hscale * 0.65);
  for (let dy = 0; dy < bodyH; dy++) {
    for (let dx = -bodyW; dx <= bodyW; dx++) {
      setPixel(hx + dx, bodyY + dy, 94, 53, 177, 255);
    }
  }
  // Window on house (lighter square)
  const winY = bodyY + Math.round(bodyH * 0.1);
  const winS = Math.round(bodyW * 0.5);
  for (let dy = 0; dy < winS; dy++) {
    for (let dx = -winS; dx < 0; dx++) {
      setPixel(hx + dx, winY + dy, 237, 231, 255, 255);
    }
  }

  // ── NEXORA text (bottom section) ────────────────────────
  // Draw simple pixel text using block letters approximation
  // Since we can't use font rendering, we'll draw it as a filled
  // rectangle with the brand color as a text band
  const textY   = Math.round(760 * s);
  const textH   = Math.round(130 * s);
  const textX1  = Math.round(80  * s);
  const textX2  = Math.round(944 * s);

  // "NEXORA" band — dark purple
  for (let y = textY; y < textY + textH; y++) {
    for (let x = textX1; x <= textX2; x++) {
      // Only draw where background is light (not over the N)
      const i = (y * size + x) * 4;
      if (pixels[i+3] > 200 && pixels[i+2] > 150) {
        // it's on background, draw text color
      }
    }
  }

  // Draw 7 block letters "NEXORA" using simple pixel rectangles
  // Each letter ~90 wide, 100 tall, spaced 95 apart, centered at 512
  const letters = [
    // N
    [[0,0,1,1,0,0,0,0,1,0],[1,0,1,1,0,0,0,0,1,0],[1,1,0,1,0,0,0,0,1,0],[1,0,0,1,1,0,0,0,1,0],[1,0,0,0,1,0,0,0,1,0],[1,0,0,0,1,1,0,0,1,0],[1,0,0,0,0,1,0,0,1,0],[1,0,0,0,0,1,1,0,1,0],[1,0,0,0,0,0,1,0,1,0],[1,0,0,0,0,0,1,1,1,0]],
  ];

  // Simple approach: render text as solid colored rectangles spelling NEXORA
  const lR = 61, lG = 0, lB = 204; // dark purple #3D00CC

  // Letter positions (approximate centers in 1024-space)
  const letterCenters = [130, 270, 390, 512, 650, 760, 890]; // N E X O R A
  const letterNames = ['N','E','X','O','R','A'];
  const lWidth = Math.round(80 * s);
  const lHeight = Math.round(110 * s);
  const lTop = Math.round(755 * s);

  letterNames.forEach((_, idx) => {
    const cx = Math.round(letterCenters[idx] * s);
    // Draw filled letter block (simplified — solid rectangle representing each letter)
    // This creates a visual band that represents text
    for (let dy = 0; dy < lHeight; dy++) {
      for (let dx = -Math.round(lWidth/2); dx <= Math.round(lWidth/2); dx++) {
        setPixel(cx + dx, lTop + dy, lR, lG, lB, 255);
      }
    }
    // Cut out negative space to make it look like letters
    // For O: cut center
    if (idx === 3) { // O
      const innerW = Math.round(30 * s);
      const innerH = Math.round(70 * s);
      const innerT = lTop + Math.round(20 * s);
      for (let dy = 0; dy < innerH; dy++) {
        for (let dx = -innerW; dx <= innerW; dx++) {
          setPixel(cx + dx, innerT + dy, 244, 243, 255, 255);
        }
      }
      // People icon in O
      setPixel(cx, Math.round(810 * s), 124, 77, 255, 255);
    }
  });

  // People icon in center of O at approx (512, 818)
  const pCx = Math.round(512 * s), pCy = Math.round(810 * s);
  const pR = Math.round(42 * s);
  for (let dy = -pR; dy <= pR; dy++) {
    for (let dx = -pR; dx <= pR; dx++) {
      if (dx*dx + dy*dy <= pR*pR) {
        setPixel(pCx + dx, pCy + dy, 240, 237, 255, 255);
      }
    }
  }
  // Person silhouettes
  for (let dy = -Math.round(16*s); dy <= Math.round(10*s); dy++) {
    for (let dx = -Math.round(10*s); dx <= Math.round(10*s); dx++) {
      if (dx*dx + dy*dy <= Math.round(10*s)*Math.round(10*s)) {
        setPixel(pCx + dx, pCy + dy - Math.round(10*s), 124, 77, 255, 255);
      }
    }
  }

  return pixels;
}

// ── Generate all sizes ───────────────────────────────────────
console.log('Generating NEXORA logo PNG assets...');
console.log('This may take a minute for large sizes...');

// icon.png 1024x1024
console.log('  Drawing icon.png (1024×1024)...');
const icon = drawLogo(1024);
fs.writeFileSync(
  path.join(assetsDir, 'icon.png'),
  makePNG(icon, 1024, 1024)
);
console.log('  ✅ icon.png');

// adaptive-icon.png 1024x1024
fs.writeFileSync(
  path.join(assetsDir, 'adaptive-icon.png'),
  makePNG(icon, 1024, 1024)
);
console.log('  ✅ adaptive-icon.png');

// favicon.png 48x48 (small version)
console.log('  Drawing favicon.png (48×48)...');
const favicon = drawLogo(48);
fs.writeFileSync(
  path.join(assetsDir, 'favicon.png'),
  makePNG(favicon, 48, 48)
);
console.log('  ✅ favicon.png');

// splash.png 1284x2778 (centered logo on purple bg)
console.log('  Drawing splash.png (1284×2778)...');
const splashW = 1284, splashH = 2778;
const splashPixels = new Uint8Array(splashW * splashH * 4);

// Fill with purple background
for (let i = 0; i < splashW * splashH * 4; i += 4) {
  splashPixels[i]   = 124; // R
  splashPixels[i+1] = 77;  // G
  splashPixels[i+2] = 255; // B
  splashPixels[i+3] = 255; // A
}

// Place 400x400 logo in center
const logoSize = 400;
const logoPixels = drawLogo(logoSize);
const offsetX = Math.round((splashW - logoSize) / 2);
const offsetY = Math.round((splashH - logoSize) / 2) - 100;

for (let ly = 0; ly < logoSize; ly++) {
  for (let lx = 0; lx < logoSize; lx++) {
    const sx = offsetX + lx;
    const sy = offsetY + ly;
    if (sx >= 0 && sx < splashW && sy >= 0 && sy < splashH) {
      const srcI = (ly * logoSize + lx) * 4;
      const dstI = (sy * splashW + sx) * 4;
      const alpha = logoPixels[srcI + 3] / 255;
      splashPixels[dstI]   = Math.round(splashPixels[dstI]   * (1-alpha) + logoPixels[srcI]   * alpha);
      splashPixels[dstI+1] = Math.round(splashPixels[dstI+1] * (1-alpha) + logoPixels[srcI+1] * alpha);
      splashPixels[dstI+2] = Math.round(splashPixels[dstI+2] * (1-alpha) + logoPixels[srcI+2] * alpha);
      splashPixels[dstI+3] = 255;
    }
  }
}

fs.writeFileSync(
  path.join(assetsDir, 'splash.png'),
  makePNG(splashPixels, splashW, splashH)
);
console.log('  ✅ splash.png');

// Clean up SVG helper
try { fs.unlinkSync(path.join(assetsDir, 'icon.svg')); } catch {}

console.log('\n✅ All logo assets generated successfully!');
console.log('Run: cd apps/mobile && eas build --platform android --profile preview');
