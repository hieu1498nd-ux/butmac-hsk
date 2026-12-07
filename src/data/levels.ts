import type { CurriculumStandard, HskLevel, LevelMeta } from '../types';

export const HSK_LEVELS: HskLevel[] = [1, 2, 3, 4, 5, 6];

export const LEVEL_META_HSK2: Record<HskLevel, LevelMeta> = {
  1: {
    level: 1,
    standard: 'HSK 2.0',
    textbookName: 'HSK 2.0 Chuẩn hiện hành — Cấp 1',
    title: 'HSK 1 — Khởi đầu giao tiếp (Chuẩn 2.0)',
    cefr: 'A1',
    officialWordTarget: 150,
    cumulativeWords: 150,
    examMinutes: 40,
    passingScore: 120,
    totalScore: 200,
    sectionsSummary: 'Nghe 20 câu · Đọc 20 câu · Đạt từ 120/200 điểm',
    focusDescription:
      'Làm chủ Pinyin, 4 thanh điệu và 150 từ vựng cốt lõi để tự tin chào hỏi, hỏi giờ, mua sắm và giới thiệu bản thân.',
    dailyTasks: [
      { id: 'v1', label: 'Nắm chắc 15 từ vựng giao tiếp HSK 1', tab: 'vocab' },
      { id: 'g1', label: 'Luyện mẫu câu cơ bản (是 / 在 / 吗)', tab: 'grammar' },
      { id: 'r1', label: 'Đọc hiểu hội thoại ngắn kèm thanh điệu màu', tab: 'reading' },
      { id: 's1', label: 'Nghe và nhắc lại 3 câu chào hỏi chuẩn', tab: 'speaking' },
    ],
  },
  2: {
    level: 2,
    standard: 'HSK 2.0',
    textbookName: 'HSK 2.0 Chuẩn hiện hành — Cấp 2',
    title: 'HSK 2 — Giao tiếp đời sống (Chuẩn 2.0)',
    cefr: 'A2',
    officialWordTarget: 150,
    cumulativeWords: 300,
    examMinutes: 55,
    passingScore: 120,
    totalScore: 200,
    sectionsSummary: 'Nghe 35 câu · Đọc 25 câu · Đạt từ 120/200 điểm',
    focusDescription:
      'Mở rộng vốn từ lên 300 từ, dùng thành thạo câu so sánh 比, hành động đang diễn ra 正在 và kinh nghiệm từng làm 过.',
    dailyTasks: [
      { id: 'v2', label: 'Ôn 20 từ vựng chủ đề đi lại & mua sắm', tab: 'vocab' },
      { id: 'g2', label: 'Thực hành câu so sánh 比 và trợ từ 了/过', tab: 'grammar' },
      { id: 'r2', label: 'Đọc đoạn văn sinh hoạt và trả lời câu hỏi', tab: 'reading' },
      { id: 's2', label: 'Luyện nói kế hoạch cuối tuần', tab: 'speaking' },
    ],
  },
  3: {
    level: 3,
    standard: 'HSK 2.0',
    textbookName: 'HSK 2.0 Chuẩn hiện hành — Cấp 3',
    title: 'HSK 3 — Tự tin trò chuyện (Chuẩn 2.0)',
    cefr: 'B1',
    officialWordTarget: 300,
    cumulativeWords: 600,
    examMinutes: 90,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe 40 câu · Đọc 30 câu · Viết 10 câu · Đạt từ 180/300 điểm',
    focusDescription:
      'Chinh phục 600 từ vựng cùng kỹ năng Viết câu chính thức: sắp xếp trật tự từ, câu chữ 把 và các cặp liên từ điều kiện.',
    dailyTasks: [
      { id: 'v3', label: 'Ghi nhớ 20 từ vựng HSK 3 và cách kết hợp từ', tab: 'vocab' },
      { id: 'g3', label: 'Luyện câu chữ 把 và bổ ngữ kết quả', tab: 'grammar' },
      { id: 'w3', label: 'Ghép câu đúng ngữ pháp trên giấy ô vuông', tab: 'writing' },
      { id: 'm3', label: 'Kiểm tra tốc độ với đề thi thử HSK 3', tab: 'mock' },
    ],
  },
  4: {
    level: 4,
    standard: 'HSK 2.0',
    textbookName: 'HSK 2.0 Chuẩn hiện hành — Cấp 4',
    title: 'HSK 4 — Độc lập học tập & làm việc (Chuẩn 2.0)',
    cefr: 'B2',
    officialWordTarget: 600,
    cumulativeWords: 1200,
    examMinutes: 105,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe 45 câu · Đọc 40 câu · Viết 15 câu · Đạt từ 180/300 điểm',
    focusDescription:
      'Làm chủ 1.200 từ vựng, diễn đạt quan điểm trôi chảy trong công việc, nắm chắc câu bị động 被 và viết đoạn văn ngắn mạch lạc.',
    dailyTasks: [
      { id: 'v4', label: 'Ôn cụm từ công việc & đời sống HSK 4', tab: 'vocab' },
      { id: 'g4', label: 'Phân biệt cặp liên từ 只要...就 & 只有...才', tab: 'grammar' },
      { id: 'r4', label: 'Đọc hiểu văn bản dài không cần phiên âm', tab: 'reading' },
      { id: 'w4', label: 'Viết đoạn văn ngắn chuẩn bố cục 方格纸', tab: 'writing' },
    ],
  },
  5: {
    level: 5,
    standard: 'HSK 2.0',
    textbookName: 'HSK 2.0 Chuẩn hiện hành — Cấp 5',
    title: 'HSK 5 — Đọc báo & Viết luận 80 chữ (Chuẩn 2.0)',
    cefr: 'C1',
    officialWordTarget: 1300,
    cumulativeWords: 2500,
    examMinutes: 125,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe 45 câu · Đọc 45 câu · Viết 10 câu (gồm 2 đoạn 80 chữ) · Đạt 180/300',
    focusDescription:
      'Chạm mốc 2.500 từ vựng, phân biệt tinh tế từ gần nghĩa và viết đoạn văn nghị luận 80 chữ thuyết phục từ 5 từ khóa.',
    dailyTasks: [
      { id: 'v5', label: 'Phân tích từ gần nghĩa & thành ngữ HSK 5', tab: 'vocab' },
      { id: 'g5', label: 'Vận dụng cấu trúc văn viết 与其...不如...', tab: 'grammar' },
      { id: 'r5', label: 'Đọc hiểu bài nghị luận và suy luận ẩn ý', tab: 'reading' },
      { id: 'w5', label: 'Viết đoạn 80 chữ từ 5 từ khóa cho trước', tab: 'writing' },
    ],
  },
  6: {
    level: 6,
    standard: 'HSK 2.0',
    textbookName: 'HSK 2.0 Chuẩn hiện hành — Cấp 6',
    title: 'HSK 6 — Tinh thông học thuật & Tóm tắt 缩写 (Chuẩn 2.0)',
    cefr: 'C2',
    officialWordTarget: 2500,
    cumulativeWords: 5000,
    examMinutes: 140,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe 50 câu · Đọc 50 câu · Viết tóm tắt đoạn văn (缩写 400 chữ) · Đạt 180/300',
    focusDescription:
      'Đỉnh cao 5.000 từ vựng: phát hiện câu sai ngữ pháp 语病, đọc sâu văn học và viết bài tóm tắt 缩写 khách quan, cô đọng.',
    dailyTasks: [
      { id: 'v6', label: 'Làm chủ thành ngữ 4 chữ & từ văn viết', tab: 'vocab' },
      { id: 'g6', label: 'Chẩn đoán lỗi ngữ pháp 语病 trong đề đọc', tab: 'grammar' },
      { id: 'r6', label: 'Đọc văn bản học thuật & tra từ nhanh', tab: 'reading' },
      { id: 'w6', label: 'Thực hành viết tóm tắt bài khóa 缩写', tab: 'writing' },
    ],
  },
};

export const LEVEL_META_HSK3: Record<HskLevel, LevelMeta> = {
  1: {
    level: 1,
    standard: 'HSK 3.0',
    textbookName: 'HSK 3.0 Chuẩn mới — 《新HSK教程 1》',
    title: 'HSK 1 — Nhập môn toàn diện (Chuẩn mới 3.0)',
    cefr: 'A1',
    officialWordTarget: 500,
    cumulativeWords: 500,
    examMinutes: 40,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe · Đọc · Viết phiên âm/chữ Hán cơ bản · Đạt từ 180/300 điểm',
    focusDescription:
      'Xây nền tảng vững chắc với 500 từ vựng chuẩn HSK 3.0: phát âm chuẩn 4 thanh điệu, đọc hiểu hội thoại hằng ngày và tập viết chữ Hán cơ bản.',
    dailyTasks: [
      { id: 'v1', label: 'Học 15 từ mới chuẩn HSK 3.0 kèm phát âm', tab: 'vocab' },
      { id: 'g1', label: 'Nắm vững mẫu câu chào hỏi, giờ giấc & mua sắm', tab: 'grammar' },
      { id: 'r1', label: 'Đọc hiểu bài khóa 《新HSK教程 1》', tab: 'reading' },
      { id: 's1', label: 'Nghe và đọc to chuẩn 4 thanh điệu', tab: 'speaking' },
    ],
  },
  2: {
    level: 2,
    standard: 'HSK 3.0',
    textbookName: 'HSK 3.0 Chuẩn mới — 《新HSK教程 2》',
    title: 'HSK 2 — Giao tiếp linh hoạt (Chuẩn mới 3.0)',
    cefr: 'A2',
    officialWordTarget: 772,
    cumulativeWords: 1272,
    examMinutes: 60,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe · Đọc · Viết câu cơ bản · Đạt từ 180/300 điểm',
    focusDescription:
      'Mở rộng vốn từ tích lũy lên 1.272 từ theo 《新HSK教程 2》: thành thạo câu kiêm ngữ, đề xuất lựa chọn và viết câu hoàn chỉnh.',
    dailyTasks: [
      { id: 'v2', label: 'Ôn 20 từ vựng HSK 3.0 Cấp 2 theo từng bài', tab: 'vocab' },
      { id: 'g2', label: 'Luyện câu kiêm ngữ 请/让/叫 và 还是...吧', tab: 'grammar' },
      { id: 'r2', label: 'Đọc hiểu hội thoại đời sống tại Trung Quốc', tab: 'reading' },
      { id: 's2', label: 'Luyện nghe – nhắc lại đoạn hội thoại mẫu', tab: 'speaking' },
    ],
  },
  3: {
    level: 3,
    standard: 'HSK 3.0',
    textbookName: 'HSK 3.0 Chuẩn mới — 《新HSK教程 3》',
    title: 'HSK 3 — Ứng dụng thực tế (Chuẩn mới 3.0)',
    cefr: 'B1',
    officialWordTarget: 973,
    cumulativeWords: 2245,
    examMinutes: 85,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe · Đọc · Viết · Khẩu ngữ · Đạt từ 180/300 điểm',
    focusDescription:
      'Chinh phục 2.245 từ vựng tích lũy với 《新HSK教程 3》: làm chủ bổ ngữ khả năng, câu chữ 把 và kỹ năng nói – viết mạch lạc.',
    dailyTasks: [
      { id: 'v3', label: 'Thuộc 20 từ mới HSK 3.0 Cấp 3 và tập viết', tab: 'vocab' },
      { id: 'g3', label: 'Luyện bổ ngữ khả năng và câu phiếm chỉ 什么...就', tab: 'grammar' },
      { id: 'w3', label: 'Viết đoạn văn ngắn chuẩn bố cục ô vuông', tab: 'writing' },
      { id: 'm3', label: 'Thử sức với đề mô phỏng chuẩn HSK 3.0', tab: 'mock' },
    ],
  },
  4: {
    level: 4,
    standard: 'HSK 3.0',
    textbookName: 'HSK 3.0 Chuẩn mới — 《新HSK教程 4上 & 4下》',
    title: 'HSK 4 — Diễn đạt tự nhiên (Chuẩn mới 3.0)',
    cefr: 'B2',
    officialWordTarget: 1000,
    cumulativeWords: 3245,
    examMinutes: 95,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe · Đọc · Viết đoạn ≥80 chữ · Khẩu ngữ · Đạt từ 180/300 điểm',
    focusDescription:
      'Đạt 3.245 từ tích lũy theo 《新HSK教程 4》: thảo luận lưu loát chủ đề thuê nhà, công việc, thanh toán số và viết đoạn văn ≥80 chữ.',
    dailyTasks: [
      { id: 'v4', label: 'Ôn từ vựng chủ đề đời sống số & công sở', tab: 'vocab' },
      { id: 'g4', label: 'Luyện cấu trúc 一方面...另一方面 & 既然...就', tab: 'grammar' },
      { id: 'r4', label: 'Đọc nhanh bài khóa HSK 4 không cần phiên âm', tab: 'reading' },
      { id: 'w4', label: 'Viết đoạn văn ≥80 chữ trên giấy 方格纸', tab: 'writing' },
    ],
  },
  5: {
    level: 5,
    standard: 'HSK 3.0',
    textbookName: 'HSK 3.0 Chuẩn mới — Cấp 5',
    title: 'HSK 5 — Tư duy phản biện & Nghị luận (Chuẩn mới 3.0)',
    cefr: 'C1',
    officialWordTarget: 1071,
    cumulativeWords: 4316,
    examMinutes: 110,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe · Đọc · Viết luận & ứng dụng · Khẩu ngữ · Đạt từ 180/300 điểm',
    focusDescription:
      'Làm chủ 4.316 từ tích lũy: phân tích sắc thái từ gần nghĩa, viết thư ứng dụng và trình bày bài luận ≥150 chữ thuyết phục.',
    dailyTasks: [
      { id: 'v5', label: 'Phân biệt từ gần nghĩa & thành ngữ HSK 5', tab: 'vocab' },
      { id: 'g5', label: 'Vận dụng cấu trúc lập luận 并非...而是...', tab: 'grammar' },
      { id: 'r5', label: 'Đọc bài báo chuyên sâu và tra từ nhanh', tab: 'reading' },
      { id: 'w5', label: 'Viết bài luận ngắn hoặc thư ứng dụng chuẩn HSK 3.0', tab: 'writing' },
    ],
  },
  6: {
    level: 6,
    standard: 'HSK 3.0',
    textbookName: 'HSK 3.0 Chuẩn mới — Cấp 6',
    title: 'HSK 6 — Thành thạo học thuật & Chuyên môn (Chuẩn mới 3.0)',
    cefr: 'C2',
    officialWordTarget: 1140,
    cumulativeWords: 5456,
    examMinutes: 125,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe · Đọc · Viết nghị luận chuyên sâu ≥200 chữ · Khẩu ngữ · Đạt 180/300',
    focusDescription:
      'Chinh phục 5.456 từ tích lũy chuẩn HSK 3.0: tranh luận hai chiều sắc bén, đọc hiểu văn bản học thuật và viết luận ≥200 chữ.',
    dailyTasks: [
      { id: 'v6', label: 'Tinh thông thành ngữ và từ đồng nghĩa cao cấp', tab: 'vocab' },
      { id: 'g6', label: 'Rèn cấu trúc câu phức & nhận diện lỗi 语病', tab: 'grammar' },
      { id: 'r6', label: 'Đọc hiểu văn bản học thuật & tra từ tức thì', tab: 'reading' },
      { id: 's6', label: 'Thuyết trình quan điểm hai chiều HSKK Cao cấp', tab: 'speaking' },
    ],
  },
};

export const LEVEL_META_BY_STANDARD: Record<CurriculumStandard, Record<HskLevel, LevelMeta>> = {
  'HSK 2.0': LEVEL_META_HSK2,
  'HSK 3.0': LEVEL_META_HSK3,
};

export const LEVEL_META = LEVEL_META_HSK3;

export function getLevelMeta(level: HskLevel, standard: CurriculumStandard = 'HSK 3.0'): LevelMeta {
  return LEVEL_META_BY_STANDARD[standard][level];
}
