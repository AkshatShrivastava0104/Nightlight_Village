const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const IMAGES_DIR = path.join(__dirname, '..', 'assets', 'images');
if (!fs.existsSync(IMAGES_DIR)) {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
}

// CRC32 implementation for PNG chunks
function createCRC32Table() {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  return table;
}

const crcTable = createCRC32Table();
function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function makePng(width, height, renderFn) {
  // Raw RGBA pixels with filter byte per line
  const rawData = Buffer.alloc(height * (1 + width * 4));
  let offset = 0;

  for (let y = 0; y < height; y++) {
    rawData[offset++] = 0; // Filter: None
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = renderFn(x, y, width, height);
      rawData[offset++] = Math.max(0, Math.min(255, Math.floor(r)));
      rawData[offset++] = Math.max(0, Math.min(255, Math.floor(g)));
      rawData[offset++] = Math.max(0, Math.min(255, Math.floor(b)));
      rawData[offset++] = Math.max(0, Math.min(255, Math.floor(a)));
    }
  }

  const compressedData = zlib.deflateSync(rawData);

  // PNG Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type: RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace

  function makeChunk(type, data) {
    const chunk = Buffer.alloc(8 + data.length + 4);
    chunk.writeUInt32BE(data.length, 0);
    chunk.write(type, 4);
    data.copy(chunk, 8);
    const typeAndData = chunk.subarray(4, 8 + data.length);
    chunk.writeUInt32BE(crc32(typeAndData), 8 + data.length);
    return chunk;
  }

  const ihdrChunk = makeChunk('IHDR', ihdrData);
  const idatChunk = makeChunk('IDAT', compressedData);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Color palette
const HEX = {
  bg: [21, 23, 63, 255],
  darkHouse: [45, 48, 100, 255],
  warmGold: [255, 217, 142, 255],
  coral: [255, 143, 163, 255],
  mint: [143, 227, 198, 255],
  lavender: [183, 156, 237, 255],
  indigo: [59, 58, 143, 255],
  cream: [246, 238, 220, 255],
  starYellow: [255, 223, 85, 255],
  owlBody: [92, 84, 150, 255],
  owlBelly: [235, 225, 210, 255],
  owlEyes: [255, 255, 255, 255],
  black: [20, 20, 30, 255],
  orange: [255, 150, 50, 255],
};

// House renderer helper
function renderHouse(accentColor, isLit = true) {
  return (x, y, w, h) => {
    // Relative coordinates [0..1]
    const u = x / w;
    const v = y / h;

    // Outer margin
    if (u < 0.1 || u > 0.9 || v < 0.1 || v > 0.9) return [0, 0, 0, 0];

    // Roof (triangle top)
    const roofBaseY = 0.45;
    if (v < roofBaseY) {
      const roofSlope = (roofBaseY - v) / (roofBaseY - 0.12);
      const halfWidth = 0.4 * (1 - roofSlope);
      if (Math.abs(u - 0.5) > halfWidth) return [0, 0, 0, 0];
      return HEX.indigo;
    }

    // Body of the cottage
    if (u < 0.18 || u > 0.82 || v > 0.88) return [0, 0, 0, 0];

    // Glowing window in center
    const winLeft = 0.35, winRight = 0.65, winTop = 0.50, winBottom = 0.78;
    if (u >= winLeft && u <= winRight && v >= winTop && v <= winBottom) {
      if (isLit) {
        return accentColor;
      } else {
        return [28, 30, 68, 255];
      }
    }

    return HEX.darkHouse;
  };
}

// Owl renderer helper
function renderOwl(emotion = 'happy', size = 128) {
  return (x, y, w, h) => {
    const u = x / w;
    const v = y / h;
    const dx = u - 0.5;
    const dy = v - 0.55;

    // Body ellipse
    if ((dx * dx) / 0.12 + (dy * dy) / 0.18 > 1) {
      // Ears
      const earLeft = Math.hypot(u - 0.3, v - 0.22);
      const earRight = Math.hypot(u - 0.7, v - 0.22);
      if (earLeft < 0.12 || earRight < 0.12) return HEX.owlBody;
      return [0, 0, 0, 0];
    }

    // Belly patch
    if ((dx * dx) / 0.05 + ((dy - 0.1) * (dy - 0.1)) / 0.06 < 1) {
      return HEX.owlBelly;
    }

    // Eyes
    const eyeLeftDist = Math.hypot(u - 0.36, v - 0.45);
    const eyeRightDist = Math.hypot(u - 0.64, v - 0.45);

    if (eyeLeftDist < 0.11 || eyeRightDist < 0.11) {
      // Pupil / expression
      if (emotion === 'sleepy') {
        if (v > 0.45) return HEX.black;
        return HEX.owlEyes;
      }
      if (eyeLeftDist < 0.04 || eyeRightDist < 0.04) {
        return HEX.black;
      }
      return HEX.owlEyes;
    }

    // Beak
    if (Math.abs(u - 0.5) < 0.06 * (1 - (v - 0.53) / 0.1) && v >= 0.53 && v <= 0.63) {
      return HEX.orange;
    }

    return HEX.owlBody;
  };
}

// Generate house icons
fs.writeFileSync(path.join(IMAGES_DIR, 'house_unlit.png'), makePng(128, 128, renderHouse(HEX.warmGold, false)));
fs.writeFileSync(path.join(IMAGES_DIR, 'house_lit_warm.png'), makePng(128, 128, renderHouse(HEX.warmGold, true)));
fs.writeFileSync(path.join(IMAGES_DIR, 'house_lit_coral.png'), makePng(128, 128, renderHouse(HEX.coral, true)));
fs.writeFileSync(path.join(IMAGES_DIR, 'house_lit_mint.png'), makePng(128, 128, renderHouse(HEX.mint, true)));
fs.writeFileSync(path.join(IMAGES_DIR, 'house_lit_lavender.png'), makePng(128, 128, renderHouse(HEX.lavender, true)));

// Generate owls
const emotions = ['happy', 'thinking', 'surprised', 'sleepy', 'celebrating', 'hopeful'];
emotions.forEach(e => {
  fs.writeFileSync(path.join(IMAGES_DIR, `owl_${e}.png`), makePng(128, 128, renderOwl(e)));
});
fs.writeFileSync(path.join(IMAGES_DIR, 'owl_hero.png'), makePng(256, 256, renderOwl('happy')));

// Background
fs.writeFileSync(path.join(IMAGES_DIR, 'bg_game.png'), makePng(320, 640, (x, y, w, h) => {
  const v = y / h;
  const r = Math.floor(21 * (1 - v * 0.4));
  const g = Math.floor(23 * (1 - v * 0.4));
  const b = Math.floor(63 * (1 - v * 0.2));
  return [r, g, b, 255];
}));

// Star sticker fx_stars.png
fs.writeFileSync(path.join(IMAGES_DIR, 'fx_stars.png'), makePng(128, 128, (x, y, w, h) => {
  const dx = (x - w / 2) / (w / 2);
  const dy = (y - h / 2) / (h / 2);
  const r = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  // 5 point star shape
  const starR = 0.4 + 0.35 * Math.cos(5 * angle);
  if (r < starR) {
    return HEX.starYellow;
  }
  return [0, 0, 0, 0];
}));

// Buttons / icons
function renderIcon(type) {
  return (x, y, w, h) => {
    const dx = (x - w / 2) / (w / 2);
    const dy = (y - h / 2) / (h / 2);
    const r = Math.hypot(dx, dy);
    // Circular background
    if (r > 0.88) return [0, 0, 0, 0];
    if (r > 0.8) return HEX.indigo;
    return [35, 38, 90, 240];
  };
}

const icons = [
  'icon_hint.png',
  'icon_restart.png',
  'icon_sound_on.png',
  'icon_sound_off.png',
  'icon_daily.png',
  'icon_settings.png',
];
icons.forEach(name => {
  fs.writeFileSync(path.join(IMAGES_DIR, name), makePng(96, 96, renderIcon(name)));
});

// App icon (1024x1024, no transparency)
fs.writeFileSync(path.join(IMAGES_DIR, 'app_icon.png'), makePng(512, 512, (x, y, w, h) => {
  const owlPixel = renderOwl('happy')(x, y, w, h);
  if (owlPixel[3] > 0) {
    return owlPixel;
  }
  return HEX.bg;
}));

console.log('All image assets created successfully in assets/images/!');
