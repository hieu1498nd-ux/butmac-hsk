import type { HskLevel, LevelMeta } from '../types';

export const HSK_LEVELS: HskLevel[] = [1, 2, 3, 4, 5, 6];

export const LEVEL_META: Record<HskLevel, LevelMeta> = {
  1: {
    level: 1,
    title: 'HSK 1 — Sơ cấp nhập môn',
    cefr: 'A1',
    officialWordTarget: 150,
    cumulativeWords: 150,
    examMinutes: 40,
    passingScore: 120,
    totalScore: 200,
    sectionsSummary: 'Nghe 20 câu (15 phút) · Đọc 20 câu (17 phút) · Không bắt buộc viết đoạn',
    focusDescription:
      'Làm chủ phiên âm Pinyin, 4 thanh điệu, câu trần thuật cơ bản và giao tiếp chào hỏi, số đếm, thời gian, gia đình.',
    dailyTasks: [
      { id: 'v1', label: 'Ôn 10 từ vựng HSK 1 kèm nghe phát âm chuẩn', tab: 'vocab' },
      { id: 'g1', label: 'Nắm 1 mẫu câu cơ bản (是 / 有 / 在)', tab: 'grammar' },
      { id: 'r1', label: 'Đọc 1 bài hội thoại ngắn bật phiên âm màu', tab: 'reading' },
      { id: 'w1', label: 'Tập viết 3 chữ Hán trên ô Mễ tự cách và ghép câu', tab: 'writing' },
    ],
  },
  2: {
    level: 2,
    title: 'HSK 2 — Sơ cấp giao tiếp',
    cefr: 'A2',
    officialWordTarget: 150,
    cumulativeWords: 300,
    examMinutes: 55,
    passingScore: 120,
    totalScore: 200,
    sectionsSummary: 'Nghe 35 câu (25 phút) · Đọc 25 câu (22 phút)',
    focusDescription:
      'Mở rộng câu so sánh (比), hành động đang diễn ra (正在), hoàn thành (了) và xử lý các tình huống mua sắm, đi lại, sinh hoạt.',
    dailyTasks: [
      { id: 'v2', label: 'Ôn thẻ lật từ vựng HSK 2 theo chủ đề sinh hoạt', tab: 'vocab' },
      { id: 'g2', label: 'Làm bài tập ngắn về câu chữ 比 và trợ từ 了', tab: 'grammar' },
      { id: 'r2', label: 'Đọc 1 đoạn văn HSK 2 rồi thử tắt phiên âm đọc lại', tab: 'reading' },
      { id: 's2', label: 'Nghe và nhắc lại 2 câu mẫu tiếng Trung', tab: 'speaking' },
    ],
  },
  3: {
    level: 3,
    title: 'HSK 3 — Trung sơ cấp',
    cefr: 'B1',
    officialWordTarget: 300,
    cumulativeWords: 600,
    examMinutes: 90,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe 40 câu (35 phút) · Đọc 30 câu (30 phút) · Viết 10 câu (15 phút)',
    focusDescription:
      'Bắt đầu phần thi Viết chính thức: sắp xếp từ thành câu (连词成句), điền chữ Hán theo Pinyin, dùng câu chữ 把 và câu liên động.',
    dailyTasks: [
      { id: 'v3', label: 'Thuộc 12 từ vựng HSK 3 và tự gõ lại chữ Hán', tab: 'vocab' },
      { id: 'g3', label: 'Luyện cấu trúc câu chữ 把 và bổ ngữ kết quả', tab: 'grammar' },
      { id: 'w3', label: 'Hoàn thành bài sắp xếp từ và viết câu ngắn', tab: 'writing' },
      { id: 'm3', label: 'Làm 1 đề thi thử ngắn kiểm tra tốc độ đọc', tab: 'mock' },
    ],
  },
  4: {
    level: 4,
    title: 'HSK 4 — Trung cấp độc lập',
    cefr: 'B2',
    officialWordTarget: 600,
    cumulativeWords: 1200,
    examMinutes: 105,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe 45 câu (30 phút) · Đọc 40 câu (40 phút) · Viết 15 câu (25 phút)',
    focusDescription:
      'Diễn đạt quan điểm học tập, công việc và đời sống; nắm vững câu ghép điều kiện, câu bị động (被) và đặt câu chính xác từ từ khóa.',
    dailyTasks: [
      { id: 'v4', label: 'Ôn từ vựng HSK 4 theo cặp từ dễ nhầm lẫn', tab: 'vocab' },
      { id: 'r4', label: 'Đọc hiểu 1 bài HSK 4 không bật phiên âm trước khi dịch', tab: 'reading' },
      { id: 'w4', label: 'Viết câu hoàn chỉnh trên giấy ô vuông và kiểm tra bố cục', tab: 'writing' },
      { id: 's4', label: 'Luyện thuật lại và trả lời câu hỏi HSKK Trung cấp', tab: 'speaking' },
    ],
  },
  5: {
    level: 5,
    title: 'HSK 5 — Trung cao cấp',
    cefr: 'C1',
    officialWordTarget: 1300,
    cumulativeWords: 2500,
    examMinutes: 125,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe 45 câu (30 phút) · Đọc 45 câu (45 phút) · Viết 10 câu gồm 2 đoạn 80 chữ (40 phút)',
    focusDescription:
      'Đọc báo chí, hiểu sắc thái từ vựng viết và viết đoạn văn mạch lạc khoảng 80 chữ từ 5 từ khóa cho trước đúng quy chuẩn ô vuông.',
    dailyTasks: [
      { id: 'v5', label: 'Phân biệt từ đồng nghĩa và kết hợp từ (搭配) HSK 5', tab: 'vocab' },
      { id: 'r5', label: 'Đọc 1 bài nghị luận ngắn và trả lời câu hỏi suy luận', tab: 'reading' },
      { id: 'w5', label: 'Viết 1 đoạn 80 chữ từ 5 từ khóa trên giấy 方格纸', tab: 'writing' },
      { id: 'm5', label: 'Luyện 1 đề thi thử HSK 5 bấm giờ phòng thi', tab: 'mock' },
    ],
  },
  6: {
    level: 6,
    title: 'HSK 6 — Cao cấp học thuật',
    cefr: 'C2',
    officialWordTarget: 2500,
    cumulativeWords: 5000,
    examMinutes: 140,
    passingScore: 180,
    totalScore: 300,
    sectionsSummary: 'Nghe 50 câu (35 phút) · Đọc 50 câu (50 phút) · Viết tóm tắt 400 chữ (45 phút)',
    focusDescription:
      'Nhận diện câu sai ngữ pháp (语病), đọc hiểu văn bản học thuật – văn học và viết bài tóm tắt (缩写) giữ nguyên mạch sự kiện, khách quan, đúng chuẩn ô vuông.',
    dailyTasks: [
      { id: 'v6', label: 'Ôn thành ngữ 4 chữ và từ ngữ văn viết HSK 6', tab: 'vocab' },
      { id: 'g6', label: 'Luyện nhận diện lỗi ngữ pháp (语病) và câu phức', tab: 'grammar' },
      { id: 'w6', label: 'Đọc nhanh bài khóa và viết bài tóm tắt (缩写) đúng bố cục', tab: 'writing' },
      { id: 's6', label: 'Luyện nói HSKK Cao cấp: đọc diễn cảm & trình bày quan điểm', tab: 'speaking' },
    ],
  },
};
