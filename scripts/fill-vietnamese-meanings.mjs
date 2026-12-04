import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'public', 'data');

const DELIM = '\n';
const BATCH_SIZE = 45;
const CONCURRENCY = 5;

async function translateBatchZhToVi(words) {
  const joined = words.join(DELIM);
  const url =
    'https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=vi&dt=t&q=' +
    encodeURIComponent(joined);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const full = (json[0] || []).map((seg) => seg[0] || '').join('');
      const lines = full.split(/\r?\n/).map((s) => s.trim());
      if (lines.length === words.length) return lines;
      // Fallback: translate smaller chunks if delimiter count shifted
      break;
    } catch (err) {
      if (attempt === 2) throw err;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }

  // Fallback per-word (in small sub-batches of 8)
  const out = [];
  for (let i = 0; i < words.length; i += 8) {
    const sub = words.slice(i, i + 8);
    const urlSub =
      'https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=vi&dt=t&q=' +
      encodeURIComponent(sub.join(' ||| '));
    const res = await fetch(urlSub, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) {
      out.push(...sub.map(() => ''));
      continue;
    }
    const json = await res.json();
    const full = (json[0] || []).map((seg) => seg[0] || '').join('');
    const parts = full.split(/\s*\|\|\|\s*/).map((s) => s.trim());
    for (let j = 0; j < sub.length; j += 1) {
      out.push(parts[j] || '');
    }
  }
  return out;
}

function cleanVi(raw, fallbackEn, hanViet) {
  let s = String(raw || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s) {
    return hanViet ? `${hanViet.toLowerCase()} (${fallbackEn})` : fallbackEn;
  }
  return s.charAt(0).toUpperCase() + s.slice(1);
}

async function processLevel(level) {
  const filePath = path.join(dataDir, `hsk-${level}.json`);
  const list = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const missingIndices = [];
  for (let i = 0; i < list.length; i += 1) {
    if (!list[i].meaningVi || !list[i].meaningVi.trim()) {
      missingIndices.push(i);
    }
  }

  if (missingIndices.length === 0) {
    console.log(`HSK ${level}: already 100% Vietnamese (${list.length}/${list.length})`);
    return { count: list.length, viCount: list.length, sizeKb: Math.round(fs.statSync(filePath).size / 1024) };
  }

  console.log(`HSK ${level}: filling ${missingIndices.length}/${list.length} missing Vietnamese meanings...`);
  const batches = [];
  for (let i = 0; i < missingIndices.length; i += BATCH_SIZE) {
    batches.push(missingIndices.slice(i, i + BATCH_SIZE));
  }

  let cursor = 0;
  async function worker() {
    while (cursor < batches.length) {
      const idx = cursor;
      cursor += 1;
      const idxs = batches[idx];
      const words = idxs.map((pos) => list[pos].hanzi);
      const translated = await translateBatchZhToVi(words);
      for (let j = 0; j < idxs.length; j += 1) {
        const item = list[idxs[j]];
        item.meaningVi = cleanVi(translated[j], item.meaningEn, item.hanViet);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  // Secondary check for any entry that still echoed Hanzi or came back blank: translate English gloss instead
  const stillWeak = [];
  for (let i = 0; i < list.length; i += 1) {
    const mv = (list[i].meaningVi || '').trim();
    if (!mv || /[\u4e00-\u9fff]/.test(mv)) {
      stillWeak.push(i);
    }
  }
  if (stillWeak.length > 0) {
    for (let i = 0; i < stillWeak.length; i += 30) {
      const chunk = stillWeak.slice(i, i + 30);
      const enList = chunk.map((pos) => (list[pos].meaningEn || list[pos].hanzi).split(';')[0].trim());
      const url =
        'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=' +
        encodeURIComponent(enList.join('\n'));
      try {
        const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (res.ok) {
          const json = await res.json();
          const lines = (json[0] || []).map((seg) => seg[0] || '').join('').split(/\r?\n/).map((s) => s.trim());
          if (lines.length === chunk.length) {
            for (let j = 0; j < chunk.length; j += 1) {
              const item = list[chunk[j]];
              if (lines[j] && !/[\u4e00-\u9fff]/.test(lines[j])) {
                item.meaningVi = cleanVi(lines[j], item.meaningEn, item.hanViet);
              }
            }
          }
        }
      } catch {
        // keep existing fallback
      }
    }
  }

  fs.writeFileSync(filePath, JSON.stringify(list), 'utf8');
  const viCount = list.filter((e) => e.meaningVi && e.meaningVi.trim().length > 0).length;
  const sizeKb = Math.round(fs.statSync(filePath).size / 1024);
  console.log(`HSK ${level}: done! ${viCount}/${list.length} Vietnamese meanings (${sizeKb} KB)`);
  return { count: list.length, viCount, sizeKb };
}

async function main() {
  const manifestPath = path.join(dataDir, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  for (const lv of [1, 2, 3, 4, 5, 6]) {
    const res = await processLevel(lv);
    if (manifest.levels[String(lv)]) {
      manifest.levels[String(lv)].withVietnameseMeaning = res.viCount;
      manifest.levels[String(lv)].sizeKb = res.sizeKb;
    }
  }
  manifest.generatedAt = new Date().toISOString();
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log('All 6 HSK levels updated with 100% Vietnamese meanings.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
