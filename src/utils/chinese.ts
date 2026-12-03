export interface LayoutLineCheck {
  lineIndex: number;
  text: string;
  role: 'title' | 'paragraph' | 'salutation' | 'signature';
  leadCells: number;
  ok: boolean;
  message: string;
}

export interface GridCell {
  char: string;
  isIndent?: boolean;
  isPunct?: boolean;
}

export const FULLWIDTH_SPACE = '\u3000';
const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g;
const LINE_START_FORBIDDEN = /^[，。！？；：、）】》」』”’,.!?;:]/;
const HALFWIDTH_PUNCT = /[,.;:!?()]/g;

/** Count Chinese Hanzi characters only (matches HSK composition rules). */
export function countHanzi(text: string): number {
  const m = text.match(CJK_RE);
  return m ? m.length : 0;
}

/** Count visible non-whitespace characters (Hanzi + punctuation + digits/latin). */
export function countVisibleChars(text: string): number {
  return text.replace(/\s+/g, '').length;
}

/** Detect tone number 1-4 (0 for neutral) from a single Pinyin syllable. */
export function detectPinyinTone(syllable: string): 0 | 1 | 2 | 3 | 4 {
  if (/[āēīōūǖĀĒĪŌŪǕ]/.test(syllable)) return 1;
  if (/[áéíóúǘÁÉÍÓÚǗ]/.test(syllable)) return 2;
  if (/[ǎěǐǒǔǚǍĚǏǑǓǙ]/.test(syllable)) return 3;
  if (/[àèìòùǜÀÈÌÒÙǛ]/.test(syllable)) return 4;
  return 0;
}

/** Strip Vietnamese & Pinyin diacritics for accent-insensitive search. */
export function foldText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/** Measure leading indentation in square-grid cells (1 fullwidth space = 1 cell, 2 ASCII spaces = 1 cell). */
export function leadingCells(line: string): number {
  let cells = 0;
  for (const ch of line) {
    if (ch === FULLWIDTH_SPACE) cells += 1;
    else if (ch === ' ') cells += 0.5;
    else if (ch === '\t') cells += 2;
    else break;
  }
  return cells;
}

/**
 * Validate Chinese composition layout on 20-column 方格纸 (grid paper).
 * Rules mirror standard HSK composition conventions:
 * - Standard paragraphs indent 2 cells at the start.
 * - Punctuation should use fullwidth Chinese marks rather than ASCII marks.
 * - Lines should not start with closing/clause punctuation.
 */
export function checkCompositionLayout(
  text: string,
  options?: { expectTitle?: boolean; minChars?: number; maxChars?: number; keywords?: string[] }
): {
  lines: LayoutLineCheck[];
  warnings: string[];
  keywordsMatched: string[];
  keywordsMissing: string[];
  hanziCount: number;
} {
  const rawLines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim().length > 0);
  const warnings: string[] = [];
  const lines: LayoutLineCheck[] = [];

  rawLines.forEach((raw, idx) => {
    const trimmed = raw.trim();
    const lead = leadingCells(raw);
    const isLikelyTitle =
      options?.expectTitle && idx === 0 && trimmed.length <= 16 && !/[。！？]$/.test(trimmed);

    if (isLikelyTitle) {
      const target = Math.max(2, Math.floor((20 - trimmed.length) / 2));
      const ok = lead >= Math.max(1, target - 3) && lead <= target + 3;
      lines.push({
        lineIndex: idx,
        text: trimmed,
        role: 'title',
        leadCells: lead,
        ok,
        message: ok
          ? 'Tiêu đề đã căn giữa hợp lý.'
          : `Tiêu đề đang lùi ${lead} ô; nên lùi khoảng ${target} ô để cân giữa dòng 20 ô.`,
      });
    } else {
      const ok = lead >= 1.5 && lead <= 2.5;
      lines.push({
        lineIndex: idx,
        text: trimmed,
        role: 'paragraph',
        leadCells: lead,
        ok,
        message: ok
          ? 'Đoạn văn lùi đầu dòng 2 ô đúng quy chuẩn.'
          : `Đoạn ${idx + 1} đang lùi ${lead} ô; quy chuẩn 方格纸 cần lùi đầu dòng đúng 2 ô (2 dấu cách toàn góc).`,
      });
    }

    if (LINE_START_FORBIDDEN.test(trimmed)) {
      warnings.push(`Dòng ${idx + 1} mở đầu bằng dấu câu (${trimmed[0]}). Hãy đưa dấu câu về cuối dòng trước.`);
    }
  });

  if (HALFWIDTH_PUNCT.test(text)) {
    warnings.push('Bài có dấu câu nửa góc ASCII (, . ? !). Nên dùng dấu câu tiếng Trung toàn góc (，。？！).');
  }

  const hanziCount = countHanzi(text);
  if (options?.minChars && hanziCount > 0 && hanziCount < options.minChars) {
    warnings.push(`Hiện có ${hanziCount} chữ Hán, còn thiếu ${options.minChars - hanziCount} chữ so với mức tối thiểu ${options.minChars}.`);
  }
  if (options?.maxChars && hanziCount > options.maxChars) {
    warnings.push(`Hiện có ${hanziCount} chữ Hán, vượt quá mức khuyến nghị ${options.maxChars} chữ.`);
  }

  const keywordsMatched: string[] = [];
  const keywordsMissing: string[] = [];
  for (const kw of options?.keywords ?? []) {
    if (text.includes(kw)) keywordsMatched.push(kw);
    else keywordsMissing.push(kw);
  }

  return { lines, warnings, keywordsMatched, keywordsMissing, hanziCount };
}

/** Auto-format paragraphs with 2 fullwidth-space indents and Chinese punctuation. */
export function autoFormatComposition(text: string): string {
  const replaced = text
    .replace(/\r/g, '')
    .replace(/,/g, '，')
    .replace(/\./g, '。')
    .replace(/\?/g, '？')
    .replace(/!/g, '！')
    .replace(/:/g, '：')
    .replace(/;/g, '；');
  return replaced
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return '';
      return `${FULLWIDTH_SPACE}${FULLWIDTH_SPACE}${trimmed}`;
    })
    .filter(Boolean)
    .join('\n');
}

/** Convert composition text into 20-column grid paper rows (方格纸). */
export function buildGridRows(text: string, cols = 20, minRows = 8): GridCell[][] {
  const rows: GridCell[][] = [];
  const rawLines = text.replace(/\r/g, '').split('\n');

  for (const raw of rawLines) {
    if (!raw.trim() && rows.length > 0) continue;
    const cells: GridCell[] = [];
    let i = 0;
    while (i < raw.length) {
      const ch = raw[i];
      if (ch === FULLWIDTH_SPACE) {
        cells.push({ char: '', isIndent: true });
        i += 1;
      } else if (ch === ' ') {
        if (raw[i + 1] === ' ') {
          cells.push({ char: '', isIndent: true });
          i += 2;
        } else {
          cells.push({ char: '' });
          i += 1;
        }
      } else {
        cells.push({
          char: ch,
          isPunct: /[，。！？；：、（）【】《》“”‘’]/.test(ch),
        });
        i += 1;
      }
    }

    if (cells.length === 0) {
      rows.push(Array.from({ length: cols }, () => ({ char: '' })));
      continue;
    }

    for (let start = 0; start < cells.length; start += cols) {
      const slice = cells.slice(start, start + cols);
      while (slice.length < cols) slice.push({ char: '' });
      rows.push(slice);
    }
  }

  while (rows.length < minRows) {
    rows.push(Array.from({ length: cols }, () => ({ char: '' })));
  }
  return rows;
}

/** Compute character-level overlap score (0-100) for speaking transcript vs reference Hanzi. */
export function scoreChineseSimilarity(spoken: string, reference: string): {
  percent: number;
  matchedChars: number;
  totalChars: number;
} {
  const norm = (s: string) => (s.match(CJK_RE) ?? []).join('');
  const a = norm(spoken);
  const b = norm(reference);
  if (!b.length) return { percent: 0, matchedChars: 0, totalChars: 0 };

  const counts = new Map<string, number>();
  for (const ch of a) counts.set(ch, (counts.get(ch) ?? 0) + 1);

  let matched = 0;
  for (const ch of b) {
    const left = counts.get(ch) ?? 0;
    if (left > 0) {
      matched += 1;
      counts.set(ch, left - 1);
    }
  }

  return {
    percent: Math.round((matched / b.length) * 100),
    matchedChars: matched,
    totalChars: b.length,
  };
}

/** Format today's local date as YYYY-MM-DD. */
export function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Compute days remaining from today until target YYYY-MM-DD (negative if past). */
export function daysUntil(targetIso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(targetIso)) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = targetIso.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}
