import type { HskLevel, MockQuestion } from '../types';
import { checkCompositionLayout, countHanzi } from '../utils/chinese';

export interface HanbanCriterionScore {
  name: string;
  score: number;
  maxScore: number;
  comment: string;
}

export interface HanbanWritingGrade {
  engine: 'gemini-ai' | 'hanban-rubric-local';
  totalScore: number; // 0-100
  band: 'Hạng A (Xuất sắc · 85–100)' | 'Hạng B (Khá · 70–84)' | 'Hạng C (Đạt · 55–69)' | 'Hạng D (Chưa đạt · <55)';
  summary: string;
  criteria: HanbanCriterionScore[];
  strengths: string[];
  improvements: string[];
}

const AI_KEY_STORAGE = 'butmac_gemini_api_key_session';

export function getSavedGeminiKey(): string {
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim();
  if (envKey) return envKey;
  try {
    return sessionStorage.getItem(AI_KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
}

export function saveSessionGeminiKey(key: string): void {
  try {
    const clean = key.trim();
    if (clean) sessionStorage.setItem(AI_KEY_STORAGE, clean);
    else sessionStorage.removeItem(AI_KEY_STORAGE);
  } catch {
    // ignore storage errors
  }
}

function bandFromScore(score: number): HanbanWritingGrade['band'] {
  if (score >= 85) return 'Hạng A (Xuất sắc · 85–100)';
  if (score >= 70) return 'Hạng B (Khá · 70–84)';
  if (score >= 55) return 'Hạng C (Đạt · 55–69)';
  return 'Hạng D (Chưa đạt · <55)';
}

const CONNECTORS = [
  '因为', '所以', '虽然', '但是', '不仅', '而且', '如果', '只要', '只有', '无论', '即使', '然而', '于是', '因此', '此外', '总之', '首先', '其次', '最后', '与其', '不如', '随着', '固然',
];

const SUBJECTIVE_MARKERS_HSK6 = ['我认为', '我觉得', '在我看来', '这个故事告诉我们', '让我深受感动'];

/**
 * Deterministic official Hanban Writing Rubric Evaluator (instant offline grader).
 * Follows Hanban HSK 3–6 scoring criteria: content/keywords, grammar/connectors,
 * length target, and 方格纸 layout/punctuation.
 */
export function gradeWritingHanbanLocal(
  level: HskLevel,
  writingQuestions: MockQuestion[],
  writingAnswers: Record<string, string>
): HanbanWritingGrade {
  if (writingQuestions.length === 0) {
    return {
      engine: 'hanban-rubric-local',
      totalScore: 0,
      band: 'Hạng D (Chưa đạt · <55)',
      summary: 'Cấp độ này không có phần thi Viết.',
      criteria: [],
      strengths: [],
      improvements: [],
    };
  }

  let totalTargetChars = 0;
  let totalWrittenChars = 0;
  let totalKeywords = 0;
  let matchedKeywords = 0;
  let answeredItems = 0;
  let layoutWarnings = 0;
  let connectorHits = 0;
  let subjectiveViolation = false;
  let punctuationOkCount = 0;

  for (const q of writingQuestions) {
    const raw = (writingAnswers[q.id] ?? '').trim();
    const minC = q.writingMinChars ?? 10;
    totalTargetChars += minC;
    const hanzi = countHanzi(raw);
    totalWrittenChars += hanzi;
    if (hanzi > 0) answeredItems += 1;

    const kws = q.writingKeywords ?? [];
    totalKeywords += kws.length;
    for (const kw of kws) {
      if (raw.includes(kw)) matchedKeywords += 1;
    }

    const layout = checkCompositionLayout(raw, {
      expectTitle: level === 6,
      minChars: minC,
      keywords: kws,
    });
    layoutWarnings += layout.warnings.length;
    if (/[。！？]$/.test(raw) && !/[,.;:!?]/.test(raw)) punctuationOkCount += 1;

    for (const c of CONNECTORS) {
      if (raw.includes(c)) connectorHits += 1;
    }

    if (level === 6 && SUBJECTIVE_MARKERS_HSK6.some((m) => raw.includes(m))) {
      subjectiveViolation = true;
    }
  }

  if (answeredItems === 0) {
    return {
      engine: 'hanban-rubric-local',
      totalScore: 0,
      band: 'Hạng D (Chưa đạt · <55)',
      summary: 'Bạn chưa nhập bài viết nào trong phần Viết (0/100 điểm theo chuẩn Hanban).',
      criteria: [
        { name: 'Nội dung & Từ khóa (内容与关键词)', score: 0, maxScore: 35, comment: 'Chưa có nội dung bài viết.' },
        { name: 'Ngữ pháp & Mạch lạc (语法与连贯)', score: 0, maxScore: 30, comment: 'Chưa có câu để đánh giá.' },
        { name: 'Độ dài chuẩn đề (字数达标)', score: 0, maxScore: 20, comment: `Cần đạt khoảng ${totalTargetChars} chữ Hán.` },
        { name: 'Chữ Hán, dấu câu & bố cục 方格纸', score: 0, maxScore: 15, comment: 'Chưa có bài nộp.' },
      ],
      strengths: [],
      improvements: ['Hãy hoàn thành các câu viết và đảm bảo đủ từ khóa, dấu câu toàn góc tiếng Trung.'],
    };
  }

  const completionRatio = answeredItems / writingQuestions.length;
  const kwRatio = totalKeywords > 0 ? matchedKeywords / totalKeywords : completionRatio;
  const lengthRatio = Math.min(1, totalWrittenChars / Math.max(1, totalTargetChars));

  // 1. Content & Keywords (35 pts)
  let contentScore = Math.round((completionRatio * 0.45 + kwRatio * 0.55) * 35);
  if (subjectiveViolation) contentScore = Math.max(0, contentScore - 8);

  // 2. Grammar & Coherence (30 pts)
  const connectorTarget = level >= 5 ? 2 : 1;
  const connectorRatio = Math.min(1, connectorHits / connectorTarget);
  const grammarScore = Math.round((completionRatio * 0.65 + connectorRatio * 0.35) * 30);

  // 3. Length compliance (20 pts)
  const lengthScore = Math.round(lengthRatio * 20);

  // 4. Hanzi, Punctuation & Layout (15 pts)
  const punctRatio = punctuationOkCount / Math.max(1, answeredItems);
  const layoutPenalty = Math.min(6, layoutWarnings * 2);
  const formatScore = Math.max(0, Math.round(punctRatio * 15) - layoutPenalty);

  const totalScore = Math.min(100, contentScore + grammarScore + lengthScore + formatScore);

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (kwRatio >= 0.85 && totalKeywords > 0) {
    strengths.push(`Phủ tốt từ khóa yêu cầu (${matchedKeywords}/${totalKeywords} từ khóa).`);
  } else if (totalKeywords > 0) {
    improvements.push(`Còn thiếu từ khóa bắt buộc (${matchedKeywords}/${totalKeywords}). Hãy dùng đủ toàn bộ từ đề cho.`);
  }

  if (lengthRatio >= 0.9) {
    strengths.push(`Độ dài chữ Hán đạt chuẩn (${totalWrittenChars}/${totalTargetChars} chữ mục tiêu).`);
  } else {
    improvements.push(`Độ dài còn thiếu (${totalWrittenChars}/${totalTargetChars} chữ Hán theo yêu cầu Hanban).`);
  }

  if (connectorHits >= connectorTarget) {
    strengths.push('Có sử dụng từ nối/liên từ giúp mạch văn liên kết rõ ràng.');
  } else if (level >= 4) {
    improvements.push('Nên bổ sung liên từ đặc trưng cấp độ (不仅...而且, 因为...所以, 与其...不如, 固然...但) để tăng điểm mạch lạc.');
  }

  if (subjectiveViolation) {
    improvements.push('Lỗi quan trọng chuẩn Hanban HSK 6 缩写: bài có cụm bình luận chủ quan (我认为/我觉得/告诉我们). Cần giữ ngôi thứ ba khách quan hoàn toàn.');
  }

  if (layoutWarnings > 0) {
    improvements.push('Rà soát lại dấu câu toàn góc tiếng Trung (，。？！) và lùi đầu dòng 2 ô chuẩn giấy 方格纸.');
  }

  return {
    engine: 'hanban-rubric-local',
    totalScore,
    band: bandFromScore(totalScore),
    summary: `Điểm phần Viết đánh giá theo thang Hanban HSK ${level}: ${totalScore}/100 (${answeredItems}/${writingQuestions.length} câu đã làm · ${totalWrittenChars} chữ Hán).`,
    criteria: [
      {
        name: 'Nội dung & Từ khóa (内容与关键词)',
        score: contentScore,
        maxScore: 35,
        comment:
          totalKeywords > 0
            ? `Đã làm ${answeredItems}/${writingQuestions.length} câu, khớp ${matchedKeywords}/${totalKeywords} từ khóa.`
            : `Hoàn thành ${answeredItems}/${writingQuestions.length} câu viết.`,
      },
      {
        name: 'Ngữ pháp & Liên kết mạch văn (语法与连贯)',
        score: grammarScore,
        maxScore: 30,
        comment:
          connectorHits > 0
            ? `Nhận diện ${connectorHits} liên từ/cấu trúc nối câu hợp lý.`
            : 'Chưa thấy nhiều từ nối phức; nên bổ sung cặp liên từ đúng cấp HSK.',
      },
      {
        name: 'Độ dài chữ Hán chuẩn đề (字数达标)',
        score: lengthScore,
        maxScore: 20,
        comment: `Tổng ${totalWrittenChars} chữ Hán so với ngưỡng tối thiểu ${totalTargetChars} chữ.`,
      },
      {
        name: 'Dấu câu tiếng Trung & Bố cục 方格纸 (标点与格式)',
        score: formatScore,
        maxScore: 15,
        comment:
          layoutWarnings === 0
            ? 'Dấu câu toàn góc và định dạng đoạn văn đạt yêu cầu.'
            : `Phát hiện ${layoutWarnings} cảnh báo về dấu câu hoặc căn lề ô vuông.`,
      },
    ],
    strengths,
    improvements,
  };
}

/**
 * Grade writing section using live Gemini AI (when API key is supplied)
 * following official Hanban rubric, with automatic fallback to local Hanban rubric grader.
 */
export async function gradeWritingWithAI(
  level: HskLevel,
  writingQuestions: MockQuestion[],
  writingAnswers: Record<string, string>,
  apiKeyOverride?: string
): Promise<HanbanWritingGrade> {
  const localBaseline = gradeWritingHanbanLocal(level, writingQuestions, writingAnswers);
  const apiKey = (apiKeyOverride ?? getSavedGeminiKey()).trim();
  if (!apiKey || localBaseline.totalScore === 0) {
    return localBaseline;
  }

  const submittedPayload = writingQuestions
    .map((q, idx) => ({
      index: idx + 1,
      prompt: q.promptZh,
      keywords: q.writingKeywords ?? [],
      minChars: q.writingMinChars ?? 10,
      answer: (writingAnswers[q.id] ?? '').trim(),
    }))
    .filter((item) => item.answer.length > 0)
    .slice(0, 10);

  const instruction = [
    `Bạn là giám khảo chấm thi viết HSK ${level} theo tiêu chuẩn chính thức của Hanban (汉办 HSK 写作评分标准).`,
    'Hãy chấm phần bài làm viết tiếng Trung bên dưới trên thang 100 điểm và trả về DUY NHẤT một đối tượng JSON hợp lệ (không markdown) có cấu trúc:',
    '{"totalScore": number, "summary": string, "criteria": [{"name": string, "score": number, "maxScore": number, "comment": string}], "strengths": [string], "improvements": [string]}',
    'Yêu cầu 4 tiêu chí có tổng maxScore = 100: (1) Nội dung & Từ khóa (35đ), (2) Ngữ pháp & Trật tự câu (30đ), (3) Từ vựng & Độ dài (20đ), (4) Chữ Hán, dấu câu & Bố cục 方格纸 (15đ).',
    'Nhận xét bằng tiếng Việt rõ ràng, chỉ ra lỗi chữ Hán / 语病 cụ thể và gợi ý câu sửa chuẩn.',
    `Dữ liệu bài thi: ${JSON.stringify(submittedPayload)}`,
  ].join('\n');

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: instruction }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        }),
      }
    );
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid JSON response');
    const parsed = JSON.parse(jsonMatch[0]) as Partial<HanbanWritingGrade>;
    const score = Math.max(0, Math.min(100, Math.round(Number(parsed.totalScore ?? localBaseline.totalScore))));
    return {
      engine: 'gemini-ai',
      totalScore: score,
      band: bandFromScore(score),
      summary: parsed.summary || localBaseline.summary,
      criteria:
        Array.isArray(parsed.criteria) && parsed.criteria.length > 0
          ? parsed.criteria
          : localBaseline.criteria,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : localBaseline.strengths,
      improvements: Array.isArray(parsed.improvements)
        ? parsed.improvements
        : localBaseline.improvements,
    };
  } catch {
    return {
      ...localBaseline,
      summary: `${localBaseline.summary} (Không kết nối được Gemini API — đã chấm bằng bộ tiêu chuẩn Hanban cục bộ.)`,
    };
  }
}
