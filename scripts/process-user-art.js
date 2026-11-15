const { Jimp } = require('jimp');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = 'C:/Users/Akshat Shrivastava/.gemini/antigravity/brain/80150a24-a231-4f9c-b287-aafd27a6b87e/.user_uploaded/';
const OUT_DIR = path.join(__dirname, '..', 'assets', 'images');

const SRC = {
  HOUSES: path.join(UPLOAD_DIR, 'media_1794743166246_a8a6fe78.jpg'),
  OWL_HERO: path.join(UPLOAD_DIR, 'media_1794743166427_a08a5f5c.jpg'),
  BUTTONS: path.join(UPLOAD_DIR, 'media_1794743166526_f2388c00.jpg'),
  APP_ICON: path.join(UPLOAD_DIR, 'media_1794743166540_9ab55bdf.jpg'),
  EMOTIONS: path.join(UPLOAD_DIR, 'media_1794743166549_61703412.jpg'),
  SHEET: path.join(UPLOAD_DIR, 'media_1794743166559_447ab860.jpg'),
};

/**
 * Remove background color with soft anti-aliased edge falloff
 */
function removeBackground(img, targetR, targetG, targetB, minThresh = 18, maxThresh = 34) {
  const w = img.bitmap.width;
  const h = img.bitmap.height;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = img.bitmap.data[idx];
      const g = img.bitmap.data[idx + 1];
      const b = img.bitmap.data[idx + 2];
      const a = img.bitmap.data[idx + 3];

      const dist = Math.hypot(r - targetR, g - targetG, b - targetB);

      if (dist <= minThresh) {
        img.bitmap.data[idx + 3] = 0;
      } else if (dist < maxThresh) {
        const factor = (dist - minThresh) / (maxThresh - minThresh);
        img.bitmap.data[idx + 3] = Math.round(a * factor);
      }
    }
  }
  return img;
}

/**
 * Crop with optional padding and squaring
 */
function cropRegion(srcImg, x, y, w, h, pad = 4) {
  const clampedX = Math.max(0, x - pad);
  const clampedY = Math.max(0, y - pad);
  const clampedW = Math.min(srcImg.bitmap.width - clampedX, w + pad * 2);
  const clampedH = Math.min(srcImg.bitmap.height - clampedY, h + pad * 2);

  const cropped = srcImg.clone();
  cropped.crop({ x: clampedX, y: clampedY, w: clampedW, h: clampedH });
  return cropped;
}

async function processAll() {
  console.log('Processing user uploaded art...');

  // 1. App Icon (Direct 1024x1024)
  console.log('1. Writing app_icon.png...');
  fs.copyFileSync(SRC.APP_ICON, path.join(OUT_DIR, 'app_icon.png'));

  // 2. Background (bg_game.png from Sheet bottom-left village scene)
  console.log('2. Generating bg_game.png...');
  const sheetImg = await Jimp.read(SRC.SHEET);
  const bgCropped = cropRegion(sheetImg, 22, 445, 370, 211, 0);
  // Resize to a sharp high-res portrait background
  bgCropped.resize({ w: 720, h: 1440 });
  await bgCropped.write(path.join(OUT_DIR, 'bg_game.png'));

  // 3. Owl Hero
  console.log('3. Generating owl_hero.png...');
  const owlHeroSrc = await Jimp.read(SRC.OWL_HERO);
  // Corner color in owl_hero is (3, 4, 74)
  const owlHero = cropRegion(owlHeroSrc, 235, 30, 540, 610, 8);
  removeBackground(owlHero, 3, 4, 74, 20, 36);
  await owlHero.write(path.join(OUT_DIR, 'owl_hero.png'));

  // 4. Six Owl Emotions
  console.log('4. Generating 6 owl emotions...');
  const emotionsSrc = await Jimp.read(SRC.EMOTIONS);
  const emotionBoxes = {
    'owl_happy.png': { x: 44, y: 20, w: 275, h: 260 },
    'owl_thinking.png': { x: 376, y: 20, w: 280, h: 260 },
    'owl_surprised.png': { x: 710, y: 20, w: 275, h: 260 },
    'owl_sleepy.png': { x: 44, y: 350, w: 280, h: 270 },
    'owl_celebrating.png': { x: 360, y: 350, w: 310, h: 270 },
    'owl_hopeful.png': { x: 716, y: 350, w: 265, h: 270 },
  };

  for (const [filename, box] of Object.entries(emotionBoxes)) {
    const cropped = cropRegion(emotionsSrc, box.x, box.y, box.w, box.h, 6);
    removeBackground(cropped, 21, 23, 63, 18, 34);
    await cropped.write(path.join(OUT_DIR, filename));
    console.log(`   Created ${filename}`);
  }

  // 5. Six Icon Buttons
  console.log('5. Generating 6 icon buttons...');
  const buttonsSrc = await Jimp.read(SRC.BUTTONS);
  const buttonBoxes = {
    'icon_hint.png': { x: 86, y: 58, w: 254, h: 258 },
    'icon_restart.png': { x: 378, y: 58, w: 265, h: 258 },
    'icon_sound_on.png': { x: 672, y: 58, w: 270, h: 258 },
    'icon_sound_off.png': { x: 86, y: 346, w: 254, h: 258 },
    'icon_daily.png': { x: 378, y: 346, w: 265, h: 258 },
    'icon_settings.png': { x: 672, y: 346, w: 270, h: 258 },
  };

  for (const [filename, box] of Object.entries(buttonBoxes)) {
    const cropped = cropRegion(buttonsSrc, box.x, box.y, box.w, box.h, 4);
    removeBackground(cropped, 21, 23, 63, 18, 35);
    await cropped.write(path.join(OUT_DIR, filename));
    console.log(`   Created ${filename}`);
  }

  // 6. Houses (Coral, Mint, Lavender, Warm, Unlit)
  console.log('6. Generating cottage tiles...');
  const housesSrc = await Jimp.read(SRC.HOUSES);
  const houseBoxes = {
    'house_lit_coral.png': { x: 42, y: 28, w: 276, h: 292 },
    'house_lit_mint.png': { x: 382, y: 28, w: 276, h: 292 },
    'house_lit_lavender.png': { x: 724, y: 28, w: 280, h: 296 },
  };

  for (const [filename, box] of Object.entries(houseBoxes)) {
    const cropped = cropRegion(housesSrc, box.x, box.y, box.w, box.h, 6);
    removeBackground(cropped, 21, 23, 63, 16, 32);
    await cropped.write(path.join(OUT_DIR, filename));
    console.log(`   Created ${filename}`);
  }

  // 6b. house_lit_warm.png (House 1 with warm gold tinted window)
  console.log('   Creating house_lit_warm.png...');
  const warmHouse = cropRegion(housesSrc, 42, 28, 276, 292, 6);
  removeBackground(warmHouse, 21, 23, 63, 16, 32);
  // Shift coral/pink window highlights to golden warm amber
  const wW = warmHouse.bitmap.width;
  const wH = warmHouse.bitmap.height;
  for (let y = 0; y < wH; y++) {
    for (let x = 0; x < wW; x++) {
      const idx = (y * wW + x) * 4;
      const r = warmHouse.bitmap.data[idx];
      const g = warmHouse.bitmap.data[idx + 1];
      const b = warmHouse.bitmap.data[idx + 2];
      // If in the warm window or lantern region
      if (r > 180 && g > 110 && b < 190) {
        // Boost green/yellow for warm amber glow
        warmHouse.bitmap.data[idx] = Math.min(255, Math.round(r * 1.05));
        warmHouse.bitmap.data[idx + 1] = Math.min(255, Math.round(g * 1.25));
        warmHouse.bitmap.data[idx + 2] = Math.round(b * 0.65);
      }
    }
  }
  await warmHouse.write(path.join(OUT_DIR, 'house_lit_warm.png'));

  // 6c. house_unlit.png (Dark window with warm lamp turned off)
  console.log('   Creating house_unlit.png...');
  const unlitHouse = cropRegion(housesSrc, 42, 28, 276, 292, 6);
  removeBackground(unlitHouse, 21, 23, 63, 16, 32);
  const uW = unlitHouse.bitmap.width;
  const uH = unlitHouse.bitmap.height;
  for (let y = 0; y < uH; y++) {
    for (let x = 0; x < uW; x++) {
      const idx = (y * uW + x) * 4;
      const r = unlitHouse.bitmap.data[idx];
      const g = unlitHouse.bitmap.data[idx + 1];
      const b = unlitHouse.bitmap.data[idx + 2];

      // Window area and lantern glow
      // Lantern is on left: x in ~0..80, y in ~120..220
      // Window is on right: x in ~160..240, y in ~150..225
      const isWindowOrLantern =
        (x > 155 && x < 240 && y > 150 && y < 225) ||
        (x > 10 && x < 75 && y > 120 && y < 220);

      if (isWindowOrLantern && (r > 140 || g > 100)) {
        // Darken to night ambient shadow
        unlitHouse.bitmap.data[idx] = Math.round(r * 0.18);
        unlitHouse.bitmap.data[idx + 1] = Math.round(g * 0.18);
        unlitHouse.bitmap.data[idx + 2] = Math.min(255, Math.round(b * 0.45) + 30);
      }
      // Also dim ground glow
      if (y > 230 && r > 160 && g > 100) {
        unlitHouse.bitmap.data[idx] = Math.round(r * 0.35);
        unlitHouse.bitmap.data[idx + 1] = Math.round(g * 0.35);
        unlitHouse.bitmap.data[idx + 2] = Math.round(b * 0.55);
      }
    }
  }
  await unlitHouse.write(path.join(OUT_DIR, 'house_unlit.png'));

  // 7. fx_stars.png (Star sticker)
  console.log('7. Generating fx_stars.png...');
  const starCropped = cropRegion(sheetImg, 625, 615, 38, 36, 4);
  removeBackground(starCropped, 21, 23, 63, 16, 32);
  starCropped.resize({ w: 128, h: 128 });
  await starCropped.write(path.join(OUT_DIR, 'fx_stars.png'));

  console.log('ALL ART ASSETS EXTRACTED AND SAVED SUCCESSFULLY!');
}

processAll().catch(console.error);
