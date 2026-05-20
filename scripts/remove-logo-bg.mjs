import sharp from "sharp";
import { writeFile } from "node:fs/promises";

const INPUT = "public/logo.png";
const OUTPUT = "public/logo.png";

// Pixels darker than this brightness become transparent.
// Brightness uses perceptual luma (0..255).
const DARK_THRESHOLD = 60;
const SOFT_THRESHOLD = 110; // smooth fade between dark and soft

const img = sharp(INPUT).ensureAlpha();
const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;
if (channels !== 4) throw new Error("expected RGBA");

const out = Buffer.from(data);
for (let i = 0; i < out.length; i += 4) {
  const r = out[i];
  const g = out[i + 1];
  const b = out[i + 2];
  // perceptual luma
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  let alpha = out[i + 3];
  if (luma <= DARK_THRESHOLD) {
    alpha = 0;
  } else if (luma < SOFT_THRESHOLD) {
    const t = (luma - DARK_THRESHOLD) / (SOFT_THRESHOLD - DARK_THRESHOLD);
    alpha = Math.round(alpha * t);
  }
  out[i + 3] = alpha;
}

const result = await sharp(out, { raw: { width, height, channels: 4 } })
  .png({ compressionLevel: 9 })
  .toBuffer();
await writeFile(OUTPUT, result);
console.log(`✔ Wrote ${OUTPUT} (${result.length} bytes, ${width}x${height})`);
