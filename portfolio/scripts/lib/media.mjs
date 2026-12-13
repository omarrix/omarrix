// Responsive image pipeline: AVIF + WebP at several widths, content-hashed names,
// a colour sample for placeholders and a small palette for case studies.
// Encoded files are cached in .cache/media so rebuilds stay fast.

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const IMAGE = /\.(webp|png|jpe?g|avif)$/i;
const WIDTHS = [480, 960, 1440, 2048];

const exists = (p) => fs.access(p).then(() => true, () => false);
const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

async function palette(buffer, count = 5) {
  const { data, info } = await sharp(buffer).flatten({ background: '#ffffff' }).resize(56, 56, { fit: 'inside' }).raw().toBuffer({ resolveWithObject: true });
  const px = [];
  for (let i = 0; i < data.length; i += info.channels) px.push([data[i], data[i + 1], data[i + 2]]);
  // k-means, seeded deterministically across the luminance range
  const sorted = [...px].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  let centers = Array.from({ length: count }, (_, k) => sorted[Math.floor(((k + 0.5) / count) * (sorted.length - 1))].slice());
  let groups = [];
  for (let iter = 0; iter < 12; iter++) {
    groups = centers.map(() => []);
    for (const p of px) {
      let best = 0, bestD = Infinity;
      centers.forEach((c, k) => {
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < bestD) { bestD = d; best = k; }
      });
      groups[best].push(p);
    }
    centers = groups.map((g, k) => (g.length ? [0, 1, 2].map((i) => g.reduce((s, p) => s + p[i], 0) / g.length) : centers[k]));
  }
  return centers
    .map((c, k) => ({ hex: hex(...c), share: groups[k].length / px.length }))
    .filter((c) => c.share > 0.03)
    .sort((a, b) => b.share - a.share);
}

export async function buildMedia({ srcDir, outDir, cacheDir, textures = [] }) {
  await fs.mkdir(path.join(outDir, 'media'), { recursive: true });
  await fs.mkdir(cacheDir, { recursive: true });
  const files = (await fs.readdir(srcDir)).filter((f) => IMAGE.test(f)).sort();
  const manifest = {};
  let encoded = 0;

  for (const file of files) {
    const buffer = await fs.readFile(path.join(srcDir, file));
    const hash = crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 8);
    const base = file.replace(IMAGE, '');
    const metaPath = path.join(cacheDir, `${base}.${hash}.json`);
    let meta;
    if (await exists(metaPath)) meta = JSON.parse(await fs.readFile(metaPath, 'utf8'));
    else {
      const m = await sharp(buffer).metadata();
      const pal = await palette(buffer);
      const stats = await sharp(buffer).flatten({ background: '#ffffff' }).stats();
      meta = { w: m.width, h: m.height, alpha: !!m.hasAlpha, color: hex(stats.dominant.r, stats.dominant.g, stats.dominant.b), palette: pal };
      await fs.writeFile(metaPath, JSON.stringify(meta));
    }

    const widths = [...new Set([...WIDTHS.filter((w) => w < meta.w), Math.min(meta.w, 2048)])].sort((a, b) => a - b);
    const entry = { file, w: meta.w, h: meta.h, color: meta.color, palette: meta.palette, avif: [], webp: [], fallback: '' };

    const jobs = [];
    for (const w of widths) {
      for (const fmt of ['avif', 'webp']) {
        const name = `${base}.${hash}.${w}.${fmt}`;
        const cached = path.join(cacheDir, name);
        jobs.push(
          (async () => {
            if (!(await exists(cached))) {
              let img = sharp(buffer).resize({ width: w, withoutEnlargement: true });
              img = fmt === 'avif' ? img.avif({ quality: 56, effort: 4 }) : img.webp({ quality: 82, effort: 5 });
              await img.toFile(cached);
              encoded++;
            }
            await fs.copyFile(cached, path.join(outDir, 'media', name));
          })(),
        );
        entry[fmt].push({ w, url: `/media/${name}` });
      }
    }
    if (textures.includes(file)) {
      const name = `${base}.${hash}.tex.webp`;
      const cached = path.join(cacheDir, name);
      jobs.push(
        (async () => {
          if (!(await exists(cached))) {
            await sharp(buffer).flatten({ background: '#ffffff' }).resize({ width: 1024, height: 1024, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toFile(cached);
            encoded++;
          }
          await fs.copyFile(cached, path.join(outDir, 'media', name));
        })(),
      );
      entry.texture = `/media/${name}`;
    }
    await Promise.all(jobs);
    entry.fallback = entry.webp.find((v) => v.w >= 960)?.url || entry.webp.at(-1).url;
    manifest[file] = entry;
  }
  return { manifest, encoded };
}
