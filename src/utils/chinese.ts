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

/** Sanitize user-entered text to prevent HTML/script injection (XSS). */
export function sanitizeText(raw: string): string {
  return raw
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export interface PronunciationToken {
  char: string;
  pinyin: string;
  tone: 0 | 1 | 2 | 3 | 4;
  status: 'match' | 'missing' | 'mismatch';
}

export interface PronunciationAnalysis {
  percent: number;
  matchedChars: number;
  totalChars: number;
  tokens: PronunciationToken[];
  feedbackTips: string[];
}

/**
 * Compare spoken Chinese transcript against reference Hanzi & Pinyin,
 * returning per-character match status and tone coaching tips.
 */
export function analyzeSpeakingPronunciation(
  spoken: string,
  referenceZh: string,
  referencePy: string
): PronunciationAnalysis {
  const refChars = referenceZh.match(CJK_RE) ?? [];
  const spokenChars = spoken.match(CJK_RE) ?? [];
  const pySyllables = referencePy
    .replace(/[.,!?;:，。！？；：“”"']/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (refChars.length === 0) {
    return { percent: 0, matchedChars: 0, totalChars: 0, tokens: [], feedbackTips: [] };
  }

  // LCS alignment to find matched characters in order
  const n = refChars.length;
  const m = spokenChars.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      if (refChars[i - 1] === spokenChars[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const matchedIndices = new Set<number>();
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (refChars[i - 1] === spokenChars[j - 1]) {
      matchedIndices.add(i - 1);
      i -= 1;
      j -= 1;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }

  const tokens: PronunciationToken[] = refChars.map((ch, idx) => {
    const py = pySyllables[idx] ?? '';
    const tone = detectPinyinTone(py);
    const isMatch = matchedIndices.has(idx);
    const status: PronunciationToken['status'] = isMatch
      ? 'match'
      : spokenChars.length === 0
      ? 'missing'
      : 'mismatch';
    return { char: ch, pinyin: py, tone, status };
  });

  const matchedCount = matchedIndices.size;
  const percent = Math.round((matchedCount / refChars.length) * 100);

  const missedTokens = tokens.filter((t) => t.status !== 'match');
  const feedbackTips: string[] = [];
  if (spokenChars.length > 0 && missedTokens.length > 0) {
    const missedTone3 = missedTokens.filter((t) => t.tone === 3).map((t) => `${t.char}(${t.pinyin})`);
    const missedTone2 = missedTokens.filter((t) => t.tone === 2).map((t) => `${t.char}(${t.pinyin})`);
    if (missedTone3.length > 0) {
      feedbackTips.push(`Chú ý hạ thấp giọng ở thanh 3: ${missedTone3.slice(0, 4).join(', ')}`);
    }
    if (missedTone2.length > 0) {
      feedbackTips.push(`Chú ý đọc dứt khoát lên giọng ở thanh 2: ${missedTone2.slice(0, 4).join(', ')}`);
    }
    if (missedTone3.length === 0 && missedTone2.length === 0) {
      feedbackTips.push(
        `Các chữ cần đọc rõ hơn: ${missedTokens
          .slice(0, 5)
          .map((t) => `${t.char}(${t.pinyin})`)
          .join(', ')}`
      );
    }
  } else if (spokenChars.length > 0 && percent >= 90) {
    feedbackTips.push('Phát âm chuẩn xác! Độ nhận diện từng chữ đạt mức xuất sắc.');
  }

  return {
    percent,
    matchedChars: matchedCount,
    totalChars: refChars.length,
    tokens,
    feedbackTips,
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
