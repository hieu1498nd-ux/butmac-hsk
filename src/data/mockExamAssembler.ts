import { GRAMMAR_BANK } from './grammar';
import { READING_PASSAGES } from './reading';
import { SPEAKING_PROMPTS } from './speaking';
import { WRITING_PROMPTS } from './writing';
import type { HskLevel, MockExam, MockQuestion, VocabItem } from '../types';

export interface OfficialExamBlueprint {
  durationMinutes: number;
  listening: number;
  reading: number;
  writing: number;
  total: number;
  sourceLabel: string;
}

/**
 * Official HSK exam blueprints matching Hanban (汉办真题),
 * Green Book (HSK模拟试题集 — Bộ đề Xanh lá), and Study4 computer-based tests.
 */
export const OFFICIAL_EXAM_BLUEPRINTS: Record<HskLevel, OfficialExamBlueprint> = {
  1: {
    durationMinutes: 40,
    listening: 20,
    reading: 20,
    writing: 0,
    total: 40,
    sourceLabel: 'Chuẩn Hanban · Bộ đề Xanh lá · Study4 (40 câu · 40 phút)',
  },
  2: {
    durationMinutes: 55,
    listening: 35,
    reading: 25,
    writing: 0,
    total: 60,
    sourceLabel: 'Chuẩn Hanban · Bộ đề Xanh lá · Study4 (60 câu · 55 phút)',
  },
  3: {
    durationMinutes: 90,
    listening: 40,
    reading: 30,
    writing: 10,
    total: 80,
    sourceLabel: 'Chuẩn Hanban · Bộ đề Xanh lá · Study4 (80 câu · 90 phút)',
  },
  4: {
    durationMinutes: 105,
    listening: 45,
    reading: 40,
    writing: 15,
    total: 100,
    sourceLabel: 'Chuẩn Hanban · Bộ đề Xanh lá · Study4 (100 câu · 105 phút)',
  },
  5: {
    durationMinutes: 125,
    listening: 45,
    reading: 45,
    writing: 10,
    total: 100,
    sourceLabel: 'Chuẩn Hanban · Bộ đề Xanh lá · Study4 (100 câu · 125 phút)',
  },
  6: {
    durationMinutes: 140,
    listening: 50,
    reading: 50,
    writing: 1,
    total: 101,
    sourceLabel: 'Chuẩn Hanban · Bộ đề Xanh lá · Study4 (101 câu · 140 phút)',
  },
};

/** Deterministic pseudo-random generator seeded by exam ID so each exam stays consistent. */
function makeRng(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 100000) / 100000;
  };
}

function pickDistractors(
  pool: VocabItem[],
  excludeHanzi: string,
  count: number,
  rng: () => number
): VocabItem[] {
  const result: VocabItem[] = [];
  const used = new Set<string>([excludeHanzi]);
  let guard = 0;
  while (result.length < count && guard < 200 && pool.length > 0) {
    guard += 1;
    const cand = pool[Math.floor(rng() * pool.length)];
    if (!cand || used.has(cand.hanzi)) continue;
    used.add(cand.hanzi);
    result.push(cand);
  }
  return result;
}

function shuffleWithAnswer<T>(items: T[], correctIdx: number, rng: () => number): {
  options: T[];
  answerIndex: number;
} {
  const tagged = items.map((val, i) => ({ val, isRight: i === correctIdx }));
  for (let i = tagged.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }
  return {
    options: tagged.map((t) => t.val),
    answerIndex: tagged.findIndex((t) => t.isRight),
  };
}

function listeningPartLabel(level: HskLevel, idx: number): string {
  if (level === 1) {
    if (idx < 5) return '听力 · 第一部分 (Nghe câu · Đúng/Sai)';
    if (idx < 10) return '听力 · 第二部分 (Nghe đối thoại ngắn)';
    if (idx < 15) return '听力 · 第三部分 (Nghe hỏi đáp)';
    return '听力 · 第四部分 (Nghe hiểu tình huống)';
  }
  if (level <= 3) {
    if (idx < 10) return '听力 · 第一部分 (Nghe câu · Đúng/Sai)';
    if (idx < 20) return '听力 · 第二部分 (Nghe hội thoại 2 lượt)';
    if (idx < 30) return '听力 · 第三部分 (Nghe hội thoại dài)';
    return '听力 · 第四部分 (Nghe đoạn ngắn)';
  }
  if (idx < 15) return '听力 · 第一部分 (Nghe đoạn ngắn · Phán đoán)';
  if (idx < 30) return '听力 · 第二部分 (Nghe hội thoại · Chọn đáp án)';
  return '听力 · 第三部分 (Nghe đoạn văn · Suy luận)';
}

function readingPartLabel(level: HskLevel, idx: number): string {
  if (level <= 2) {
    if (idx < 10) return '阅读 · 第一部分 (Nhận diện từ & Pinyin)';
    return '阅读 · 第二部分 (Đọc câu & chọn nghĩa đúng)';
  }
  if (level <= 4) {
    if (idx < 10) return '阅读 · 第一部分 (选词填空 · Chọn từ điền chỗ trống)';
    if (idx < 20) return '阅读 · 第二部分 (Sắp xếp & Ngữ pháp)';
    return '阅读 · 第三部分 (Đọc hiểu đoạn văn)';
  }
  if (level === 5) {
    if (idx < 15) return '阅读 · 第一部分 (选词填空 · Hoàn thành đoạn văn)';
    if (idx < 30) return '阅读 · 第二部分 (Khớp ý chính đoạn văn)';
    return '阅读 · 第三部分 (Đọc hiểu bài dài)';
  }
  if (idx < 10) return '阅读 · 第一部分 (语病辨析 · Tìm câu đúng/sai ngữ pháp)';
  if (idx < 20) return '阅读 · 第二部分 (选词填空 · Từ ngữ văn viết)';
  if (idx < 30) return '阅读 · 第三部分 (选句填空 · Mạch liên kết đoạn)';
  return '阅读 · 第四部分 (Đọc hiểu học thuật)';
}

/**
 * Expand a base curated MockExam into a FULL official-length exam matching Hanban /
 * Green Book / Study4 counts (40 / 60 / 80 / 100 / 100 / 101 questions) and official minutes.
 */
export function buildFullOfficialExam(exam: MockExam, levelVocab: VocabItem[]): MockExam {
  const bp = OFFICIAL_EXAM_BLUEPRINTS[exam.level];
  const rng = makeRng(`${exam.id}:${exam.standard}:${exam.examNumber}`);

  const baseListening = exam.questions.filter((q) => q.section === 'listening');
  const baseReading = exam.questions.filter((q) => q.section === 'reading');
  const baseWriting = exam.questions.filter((q) => q.section === 'writing');

  // Filter usable vocab items (must have hanzi, pinyin, meaningVi)
  const vocabPool = levelVocab.filter((v) => v.hanzi && v.pinyin && v.meaningVi);
  const offset = (exam.examNumber - 1) * 37 + (exam.standard === 'HSK 3.0' ? 0 : 19);

  // 1. Assemble Listening to exact official count
  const listening: MockQuestion[] = baseListening.slice(0, bp.listening).map((q, idx) => ({
    ...q,
    partTitle: q.partTitle ?? listeningPartLabel(exam.level, idx),
  }));

  const levelSpeaking = SPEAKING_PROMPTS.filter((s) => s.level === exam.level);
  let vCursor = offset;
  while (listening.length < bp.listening) {
    const idx = listening.length;
    const partTitle = listeningPartLabel(exam.level, idx);

    if (idx < baseListening.length + levelSpeaking.length && levelSpeaking[idx - baseListening.length]) {
      const sp = levelSpeaking[idx - baseListening.length];
      const d1 = vocabPool[(vCursor + 3) % Math.max(1, vocabPool.length)];
      const d2 = vocabPool[(vCursor + 9) % Math.max(1, vocabPool.length)];
      const { options, answerIndex } = shuffleWithAnswer(
        [
          sp.promptVi,
          d1 ? `Nói về chủ đề “${d1.meaningVi}” ở bệnh viện.` : 'Nhân vật hủy kế hoạch vì trời mưa lớn.',
          d2 ? `Thảo luận chuyện mua “${d2.meaningVi}” vào tuần sau.` : 'Nhân vật đang tìm đường ra sân bay.',
        ],
        0,
        rng
      );
      listening.push({
        id: `${exam.id}-L${idx + 1}`,
        section: 'listening',
        partTitle,
        audioZh: sp.audioZh,
        promptZh: `听录音，选择与内容最相符的一项（Nghe đoạn băng và chọn ý khớp nhất）：`,
        options,
        answerIndex,
        explanation: `Nội dung băng: “${sp.audioZh}” (${sp.promptVi}).`,
      });
      vCursor += 1;
      continue;
    }

    const item = vocabPool[vCursor % Math.max(1, vocabPool.length)];
    vCursor += 1;
    if (!item) break;

    const audioText = item.exampleZh
      ? item.exampleZh
      : `请仔细听这个词：${item.hanzi}。我们在第${item.lesson}课学过“${item.hanzi}”。`;

    if (exam.level <= 2 && idx % 2 === 0) {
      // Hanban Part 1 True/False style
      const isTrue = rng() >= 0.45;
      const shownMeaning = isTrue
        ? item.meaningVi
        : pickDistractors(vocabPool, item.hanzi, 1, rng)[0]?.meaningVi ?? 'Không liên quan';
      listening.push({
        id: `${exam.id}-L${idx + 1}`,
        section: 'listening',
        partTitle,
        audioZh: audioText,
        promptZh: `听录音判断对错：录音中的关键词意思是“${shownMeaning}”。`,
        options: ['✓ Đúng (对)', '✗ Sai (错)'],
        answerIndex: isTrue ? 0 : 1,
        explanation: `Từ khóa trong băng là ${item.hanzi} (${item.pinyin}) = ${item.meaningVi}.`,
      });
    } else {
      const distractors = pickDistractors(vocabPool, item.hanzi, 3, rng);
      const rawOpts = [item, ...distractors].map(
        (v) => `${v.hanzi} (${v.meaningVi})`
      );
      const { options, answerIndex } = shuffleWithAnswer(rawOpts, 0, rng);
      listening.push({
        id: `${exam.id}-L${idx + 1}`,
        section: 'listening',
        partTitle,
        audioZh: audioText,
        promptZh: '听录音，选出录音中提到的核心词语及其正确含义（Chọn từ khóa & nghĩa đúng nghe được）：',
        options,
        answerIndex,
        explanation: `Băng đọc: “${audioText}”. Đáp án đúng: ${item.hanzi} (${item.pinyin}) — ${item.meaningVi}.`,
      });
    }
  }

  // 2. Assemble Reading to exact official count
  const reading: MockQuestion[] = baseReading.slice(0, bp.reading).map((q, idx) => ({
    ...q,
    partTitle: q.partTitle ?? readingPartLabel(exam.level, idx),
  }));

  const levelGrammar = GRAMMAR_BANK.filter((g) => g.level === exam.level);
  const levelReadings = READING_PASSAGES.filter((r) => r.level === exam.level);

  // Pull curated grammar quizzes & reading comprehension items into Reading section
  for (const g of levelGrammar) {
    if (reading.length >= bp.reading) break;
    const idx = reading.length;
    reading.push({
      id: `${exam.id}-R${idx + 1}`,
      section: 'reading',
      partTitle: readingPartLabel(exam.level, idx),
      promptZh: `【语法/语病】${g.quiz.prompt}`,
      options: g.quiz.options,
      answerIndex: g.quiz.answerIndex,
      explanation: `${g.quiz.explanation} (Mẫu câu: ${g.pattern}).`,
    });
  }

  for (const passage of levelReadings) {
    for (const q of passage.questions) {
      if (reading.length >= bp.reading) break;
      const idx = reading.length;
      const snippet = passage.sentences.map((s) => s.zh).join('');
      reading.push({
        id: `${exam.id}-R${idx + 1}`,
        section: 'reading',
        partTitle: readingPartLabel(exam.level, idx),
        promptZh: `【阅读短文】${snippet}\n\n问题：${q.promptZh}`,
        options: q.options,
        answerIndex: q.answerIndex,
        explanation: q.explanation,
      });
    }
  }

  let rCursor = offset + 53;
  while (reading.length < bp.reading) {
    const idx = reading.length;
    const item = vocabPool[rCursor % Math.max(1, vocabPool.length)];
    rCursor += 1;
    if (!item) break;
    const distractors = pickDistractors(vocabPool, item.hanzi, 3, rng);
    const partTitle = readingPartLabel(exam.level, idx);

    if (item.exampleZh && item.exampleZh.includes(item.hanzi)) {
      const blanked = item.exampleZh.replace(item.hanzi, '（　　）');
      const { options, answerIndex } = shuffleWithAnswer(
        [item, ...distractors].map((v) => `${v.hanzi}（${v.pinyin}）`),
        0,
        rng
      );
      reading.push({
        id: `${exam.id}-R${idx + 1}`,
        section: 'reading',
        partTitle,
        promptZh: `【选词填空】${blanked}`,
        options,
        answerIndex,
        explanation: `Điền ${item.hanzi} (${item.pinyin} · ${item.meaningVi}). Câu hoàn chỉnh: ${item.exampleZh}`,
      });
    } else if (idx % 2 === 0) {
      const { options, answerIndex } = shuffleWithAnswer(
        [item, ...distractors].map((v) => v.meaningVi),
        0,
        rng
      );
      reading.push({
        id: `${exam.id}-R${idx + 1}`,
        section: 'reading',
        partTitle,
        promptZh: `选出词语“${item.hanzi}”【${item.pinyin}${item.hanViet ? ` · ${item.hanViet}` : ''}】最准确的含义：`,
        options,
        answerIndex,
        explanation: `${item.hanzi} (${item.pinyin}) [${item.pos}]: ${item.meaningVi}.`,
      });
    } else {
      const { options, answerIndex } = shuffleWithAnswer(
        [item, ...distractors].map((v) => `${v.hanzi}（${v.pinyin}）`),
        0,
        rng
      );
      reading.push({
        id: `${exam.id}-R${idx + 1}`,
        section: 'reading',
        partTitle,
        promptZh: `根据意思选择正确词语：“${item.meaningVi}”${item.hanViet ? `（Hán-Việt: ${item.hanViet}）` : ''}：`,
        options,
        answerIndex,
        explanation: `Từ tương ứng với “${item.meaningVi}” là ${item.hanzi} (${item.pinyin}).`,
      });
    }
  }

  // 3. Assemble Writing to exact official count (0 for HSK 1-2, 10 for HSK 3, 15 for HSK 4, 10 for HSK 5, 1 for HSK 6)
  const writing: MockQuestion[] = [];
  if (bp.writing > 0) {
    const levelWritingPrompts = WRITING_PROMPTS.filter((w) => w.level === exam.level);

    if (exam.level === 6) {
      // HSK 6 has exactly 1 official 缩写 (400-char summary)
      const q = baseWriting[0];
      if (q) {
        writing.push({
          ...q,
          partTitle: '写作 · 缩写 (Tóm tắt bài đọc 400 chữ chuẩn Hanban)',
          writingMinChars: q.writingMinChars ?? 160,
        });
      }
    } else {
      // Fill sentence-ordering / fill-Hanzi / keyword-sentence slots first, keep final essay prompts at the end
      const essaySlots = exam.level === 5 ? 2 : exam.level === 4 ? 5 : 5;
      const orderSlots = Math.max(0, bp.writing - essaySlots);

      let wCursor = offset + 11;
      for (let i = 0; i < orderSlots; i += 1) {
        const item = vocabPool[wCursor % Math.max(1, vocabPool.length)];
        wCursor += 2;
        const promptObj = levelWritingPrompts[i % Math.max(1, levelWritingPrompts.length)];
        if (promptObj?.scrambledParts && i < levelWritingPrompts.length) {
          writing.push({
            id: `${exam.id}-W${writing.length + 1}`,
            section: 'writing',
            partTitle: '书写 · 第一部分 (连词成句 · Sắp xếp từ thành câu)',
            promptZh: `【连词成句】请将下列词语排成正确句子：${promptObj.scrambledParts.join(' / ')}`,
            writingMinChars: 6,
            writingKeywords: promptObj.keywords,
            sampleAnswer: promptObj.sampleAnswer.trim(),
            explanation: promptObj.sampleNote,
          });
        } else if (item) {
          writing.push({
            id: `${exam.id}-W${writing.length + 1}`,
            section: 'writing',
            partTitle:
              exam.level === 3
                ? '书写 · 第一部分 (连词成句 · Sắp xếp từ)'
                : '书写 · 第一部分 (连词成句 · Sắp xếp từ chuẩn Hanban)',
            promptZh: `【造句/组句】请用词语“${item.hanzi}（${item.pinyin} · ${item.meaningVi}）”写出一个完整正确的汉语句子：`,
            writingMinChars: exam.level <= 3 ? 6 : 10,
            writingKeywords: [item.hanzi],
            sampleAnswer: item.exampleZh || `我们今天认真学习了“${item.hanzi}”这个词。`,
            explanation: `Câu phải dùng đúng từ loại [${item.pos}] của “${item.hanzi}” (${item.meaningVi}) và kết thúc bằng dấu câu tiếng Trung.`,
          });
        }
      }

      // Add base writing prompts (HSK 5 80-char paragraphs, HSK 3 fill-in Hanzi, HSK 4 keyword sentences)
      for (const q of baseWriting) {
        if (writing.length >= bp.writing) break;
        writing.push({
          ...q,
          partTitle:
            exam.level === 5
              ? '书写 · 第二部分 (短文写作 · Viết đoạn 80 chữ chuẩn Hanban)'
              : '书写 · 第二部分 (看词造句 / 写汉字)',
        });
      }

      let eCursor = offset + 29;
      while (writing.length < bp.writing) {
        const idx = writing.length;
        const item = vocabPool[eCursor % Math.max(1, vocabPool.length)];
        eCursor += 3;
        if (exam.level === 3 && item) {
          writing.push({
            id: `${exam.id}-W${idx + 1}`,
            section: 'writing',
            partTitle: '书写 · 第二部分 (根据拼音写汉字 · Viết chữ Hán theo Pinyin)',
            promptZh: `【根据拼音写汉字】请根据拼音和越南语意思写出正确的汉字：${item.pinyin}（${item.meaningVi}）`,
            writingMinChars: item.hanzi.length,
            writingKeywords: [item.hanzi],
            sampleAnswer: item.hanzi,
            explanation: `Chữ Hán đúng cho “${item.pinyin}” (${item.meaningVi}) là: ${item.hanzi}.`,
          });
        } else if (exam.level === 5) {
          const wp = levelWritingPrompts[idx % Math.max(1, levelWritingPrompts.length)];
          writing.push({
            id: `${exam.id}-W${idx + 1}`,
            section: 'writing',
            partTitle: '书写 · 第二部分 (短文写作 · Viết đoạn 80 chữ chuẩn Hanban)',
            promptZh: wp
              ? `【80字短文】${wp.instruction}\nTừ khóa: ${(wp.keywords ?? []).join('、')}`
              : '【80字短文】请围绕“高效自学汉语的方法”写一段80字左右的短文。',
            writingMinChars: 75,
            writingKeywords: wp?.keywords,
            sampleAnswer: wp?.sampleAnswer,
            explanation: wp?.sampleNote ?? 'Đoạn văn ~80 chữ, dùng đủ từ khóa, mạch lạc và lùi 2 ô đầu dòng.',
          });
        } else if (item) {
          writing.push({
            id: `${exam.id}-W${idx + 1}`,
            section: 'writing',
            partTitle: '书写 · 第二部分 (看词造句 · Đặt câu theo từ khóa)',
            promptZh: `【看词造句】请用词语“${item.hanzi}”（${item.meaningVi}）造一个通顺完整的句子：`,
            writingMinChars: 10,
            writingKeywords: [item.hanzi],
            sampleAnswer: item.exampleZh || `他在生活和学习中非常重视“${item.hanzi}”。`,
            explanation: `Dùng chính xác từ khóa “${item.hanzi}” đúng ngữ cảnh và dấu câu toàn góc.`,
          });
        } else {
          break;
        }
      }
    }
  }

  return {
    ...exam,
    durationMinutes: bp.durationMinutes,
    description: `${bp.sourceLabel}${exam.description ? ` · ${exam.description}` : ''}`,
    questions: [...listening, ...reading, ...writing],
  };
}
