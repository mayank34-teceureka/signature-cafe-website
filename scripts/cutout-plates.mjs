import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ARTIFACT_DIR =
  "/Users/mayankkumar/.gemini/antigravity/brain/cbf3947a-7454-4186-bb3a-51cba7011049";
const OUT_DIR = path.resolve(process.cwd(), "public/images");

const PREFIX_TO_OUT = [
  ["plate_kothey_momos_", "plate-kothey-momos.png"],
  ["plate_lamb_smash_burger_", "plate-lamb-smash-burger.png"],
  ["plate_vodka_pasta_", "plate-vodka-pasta.png"],
  ["plate_nutella_pancakes_", "plate-nutella-pancakes.png"],
  ["plate_cheese_fondue_", "plate-cheese-fondue.png"],
  ["plate_pb_brownie_shake_", "plate-pb-brownie-shake.png"],
  ["plate_veg_sushi_boat_", "plate-veg-sushi-boat.png"],
  ["plate_peri_peri_fries_", "plate-peri-peri-fries.png"],
  ["plate_tibetan_breakfast_", "plate-tibetan-breakfast.png"],
  ["plate_tiramisu_", "plate-tiramisu.png"],
];

function findLatestFile(prefix) {
  const files = fs
    .readdirSync(ARTIFACT_DIR)
    .filter((f) => f.startsWith(prefix) && /\.(jpg|jpeg|png)$/i.test(f))
    .sort();
  if (files.length === 0) return null;
  return path.join(ARTIFACT_DIR, files[files.length - 1]);
}

function luma(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Precision radial rim cutout for top-down circular plates on dark studio backgrounds:
 * Scans inward from the outer edge along 360 rays, detects the plate's true outer rim
 * (ignoring soft cast shadows!), fits a smooth median circle `(cx, cy, R)`, and writes
 * a razor-sharp 1200x1200 anti-aliased transparent PNG with ZERO background or shadow.
 */
async function cutoutCircularPlate(inputPath, outputPath) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const cx0 = width / 2;
  const cy0 = height / 2;
  const maxR = Math.min(width, height) * 0.49;

  // Step 1: Sample outer corner/ring baseline luminance & RGB at each angle
  const pxAt = (x, y) => {
    const ix = Math.max(0, Math.min(width - 1, Math.round(x)));
    const iy = Math.max(0, Math.min(height - 1, Math.round(y)));
    const p = (iy * width + ix) * channels;
    return [data[p], data[p + 1], data[p + 2]];
  };

  // Detect plate edge along 360 angles using luminance gradient + color shift vs border
  const radii = [];
  const pts = [];

  for (let deg = 0; deg < 360; deg++) {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    // Local background sample near outer border along this ray
    const bgSample = pxAt(cx0 + cos * maxR * 0.96, cy0 + sin * maxR * 0.96);
    const bgLum = luma(bgSample[0], bgSample[1], bgSample[2]);

    // Compute radial luminance profile inward from outer edge down to 25% radius
    let bestR = null;
    for (let r = maxR * 0.95; r > maxR * 0.3; r -= 1) {
      const [r0, g0, b0] = pxAt(cx0 + cos * r, cy0 + sin * r);
      const [rIn, gIn, bIn] = pxAt(cx0 + cos * (r - 4), cy0 + sin * (r - 4));
      const [rOut, gOut, bOut] = pxAt(cx0 + cos * (r + 4), cy0 + sin * (r + 4));

      const lumIn = luma(rIn, gIn, bIn);
      const lumOut = luma(rOut, gOut, bOut);
      const grad = Math.abs(lumIn - lumOut);

      // Strong rim highlight (works for BOTH cream ceramic AND dark stoneware rim!)
      const isStrongRim = grad > 14 && (lumIn > bgLum + 10 || lumOut < bgLum + 8);
      // Warm non-blue shift (plate rim or food)
      const isWarmRim = rIn - bIn > 12 && rIn - bIn > (rOut - bOut) + 6;
      const brightDiff = luma(r0, g0, b0) - bgLum > 28;

      if (isStrongRim || isWarmRim || brightDiff) {
        bestR = r - 1.5;
        break;
      }
    }

    if (bestR !== null) {
      radii.push(bestR);
      pts.push({ x: cx0 + cos * bestR, y: cy0 + sin * bestR, r: bestR, deg });
    }
  }

  // Filter outliers using median radius (removes the shadow crescent on bottom-right!)
  const sortedR = [...radii].sort((a, b) => a - b);
  const medR = sortedR[Math.floor(sortedR.length / 2)] ?? maxR * 0.72;
  const inliers = pts.filter((pt) => Math.abs(pt.r - medR) < maxR * 0.08);

  // Algebraic circle fit (Kasa least-squares) on clean rim inliers
  let sumX = 0, sumY = 0, sumXX = 0, sumYY = 0, sumXY = 0, sumZ = 0, sumXZ = 0, sumYZ = 0;
  const n = inliers.length;
  for (const pt of inliers) {
    const x = pt.x - cx0;
    const y = pt.y - cy0;
    const z = x * x + y * y;
    sumX += x; sumY += y;
    sumXX += x * x; sumYY += y * y; sumXY += x * y;
    sumZ += z; sumXZ += x * z; sumYZ += y * z;
  }

  let fitCx = cx0;
  let fitCy = cy0;
  let fitR = medR;

  if (n >= 40) {
    // Solve 3x3 linear system for [A, B, C] in x^2 + y^2 + Ax + By + C = 0
    const m = [
      [sumXX, sumXY, sumX, -sumXZ],
      [sumXY, sumYY, sumY, -sumYZ],
      [sumX, sumY, n, -sumZ],
    ];
    for (let i = 0; i < 3; i++) {
      let maxRow = i;
      for (let k = i + 1; k < 3; k++) {
        if (Math.abs(m[k][i]) > Math.abs(m[maxRow][i])) maxRow = k;
      }
      [m[i], m[maxRow]] = [m[maxRow], m[i]];
      const pivot = m[i][i] || 1e-9;
      for (let k = i + 1; k < 3; k++) {
        const f = m[k][i] / pivot;
        for (let j = i; j < 4; j++) m[k][j] -= f * m[i][j];
      }
    }
    const sol = [0, 0, 0];
    for (let i = 2; i >= 0; i--) {
      let s = m[i][3];
      for (let j = i + 1; j < 3; j++) s -= m[i][j] * sol[j];
      sol[i] = s / (m[i][i] || 1e-9);
    }
    const dx = -sol[0] / 2;
    const dy = -sol[1] / 2;
    const candR = Math.sqrt(Math.max(0, dx * dx + dy * dy - sol[2]));
    if (candR > maxR * 0.45 && candR < maxR * 0.96) {
      fitCx = cx0 + dx;
      fitCy = cy0 + dy;
      fitR = candR;
    }
  }

  // Pull radius inward by ~2px to completely trim any faint outer navy halo
  const finalR = fitR - 2.2;
  const feather = 2.2;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dist = Math.hypot(x - fitCx, y - fitCy);
      const p = (y * width + x) * channels;
      if (dist <= finalR - feather) {
        data[p + 3] = 255;
      } else if (dist >= finalR + feather) {
        data[p + 3] = 0;
      } else {
        const t = (finalR + feather - dist) / (2 * feather);
        const smooth = t * t * (3 - 2 * t);
        data[p + 3] = Math.round(smooth * 255);
      }
    }
  }

  const pad = Math.ceil(finalR * 1.05);
  const side = Math.min(width, height, pad * 2);
  const left = Math.max(0, Math.min(width - side, Math.round(fitCx - side / 2)));
  const top = Math.max(0, Math.min(height - side, Math.round(fitCy - side / 2)));

  await sharp(data, { raw: { width, height, channels } })
    .extract({ left, top, width: side, height: side })
    .resize(1200, 1200, { kernel: "lanczos3" })
    .png({ compressionLevel: 8 })
    .toFile(outputPath);

  const stat = fs.statSync(outputPath);
  console.log(
    `OK ${path.basename(outputPath)} — center=(${fitCx.toFixed(1)},${fitCy.toFixed(1)}) R=${finalR.toFixed(1)} inliers=${n}/360 (${(stat.size / 1024).toFixed(0)} KB)`,
  );
}

async function main() {
  let done = 0;
  for (const [prefix, outName] of PREFIX_TO_OUT) {
    const src = findLatestFile(prefix);
    if (!src) {
      console.warn(`MISSING ${prefix}`);
      continue;
    }
    await cutoutCircularPlate(src, path.join(OUT_DIR, outName));
    done++;
  }
  console.log(`Processed ${done}/${PREFIX_TO_OUT.length} plates.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
