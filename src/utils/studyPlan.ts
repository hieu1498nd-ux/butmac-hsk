import { LEVEL_META } from '../data/levels';
import { LEVEL_LESSON_COUNTS, LEVEL_WORD_COUNTS } from '../data/vocabLoader';
import type { HskLevel, ModuleGoal, StudyModuleId } from '../types';

export interface RecommendedStudyPlan {
  intensityLabel: 'Nhẹ nhàng' | 'Cân bằng' | 'Tăng tốc' | 'Chuyên sâu';
  intensityTone: 'jade' | 'slate' | 'ochre' | 'seal';
  headline: string;
  feasibilityNote: string;
  dailyQuota: string;
  weeklyTarget: string;
  phases: {
    stage: string;
    daysRange: string;
    focus: string;
  }[];
  tips: string[];
}

export const MODULE_TITLES: Record<StudyModuleId, { name: string; short: string; intro: string }> = {
  vocab: {
    name: 'Từ vựng & Tập viết chữ Hán',
    short: 'Từ vựng',
    intro: 'Đặt mục tiêu điểm số và số ngày ôn để hệ thống tính số từ mới mỗi ngày và tốc độ hoàn thành bài giáo trình.',
  },
  grammar: {
    name: 'Ngữ pháp & Mẫu câu chuẩn',
    short: 'Ngữ pháp',
    intro: 'Thiết lập mục tiêu để nhận lộ trình học cấu trúc ngữ pháp, nhận diện lỗi sai và luyện bài kiểm tra nhanh.',
  },
  reading: {
    name: 'Đọc hiểu song ngữ & Tốc độ đọc',
    short: 'Đọc hiểu',
    intro: 'Chọn mục tiêu điểm và thời gian để hệ thống gợi ý lịch đọc bật/tắt Pinyin và rèn tốc độ đọc hiểu chuẩn thi.',
  },
  writing: {
    name: 'Luyện viết & Giấy ô vuông 方格纸',
    short: 'Luyện viết',
    intro: 'Đặt mục tiêu điểm viết để nhận kế hoạch ghép câu, viết đoạn từ khóa và căn chỉnh bố cục 20 ô/hàng.',
  },
  speaking: {
    name: 'Nghe hiểu & Luyện nói HSKK',
    short: 'Nghe & Nói',
    intro: 'Thiết lập mục tiêu nghe – nói để nhận lịch luyện phát âm, đọc to thanh điệu và phản xạ hội thoại hằng ngày.',
  },
  mock: {
    name: 'Phòng thi thử HSK 2.0 & HSK 3.0',
    short: 'Thi thử',
    intro: 'Xác định mục tiêu điểm thi và khung thời gian để nhận lịch làm đề mô phỏng HSK 3.0 & HSK 2.0 kèm chu kỳ rà lỗi.',
  },
};

export function defaultGoalForLevel(level: HskLevel): Omit<ModuleGoal, 'confirmedAt'> {
  const meta = LEVEL_META[level];
  const recommendedScore = Math.round(meta.totalScore * 0.8); // 160/200 or 240/300
  const defaultDays = level <= 2 ? 30 : level <= 4 ? 60 : 90;
  const defaultMinutes = level <= 2 ? 30 : level <= 4 ? 45 : 60;
  return {
    targetScore: recommendedScore,
    totalScore: meta.totalScore,
    durationDays: defaultDays,
    dailyMinutes: defaultMinutes,
  };
}

export function generateStudyPlan(
  level: HskLevel,
  moduleId: StudyModuleId,
  targetScore: number,
  durationDays: number,
  dailyMinutes: number
): RecommendedStudyPlan {
  const meta = LEVEL_META[level];
  const safeDays = Math.max(7, Math.min(365, Math.round(durationDays)));
  const safeMins = Math.max(15, Math.min(240, Math.round(dailyMinutes)));
  const scoreRatio = Math.min(1, Math.max(0.5, targetScore / meta.totalScore));
  const totalWords = LEVEL_WORD_COUNTS[level];
  const totalLessons = LEVEL_LESSON_COUNTS[level];

  const totalStudyHours = Math.round((safeDays * safeMins) / 60);
  const wordsPerDay = Math.max(5, Math.ceil((totalWords * (scoreRatio >= 0.85 ? 1 : 0.85)) / Math.max(5, safeDays * 0.75)));
  const lessonsPerWeek = Math.max(1, Number(((totalLessons / (safeDays / 7)) || 1).toFixed(1)));

  let intensityLabel: RecommendedStudyPlan['intensityLabel'] = 'Cân bằng';
  let intensityTone: RecommendedStudyPlan['intensityTone'] = 'jade';
  if (safeMins >= 90 || (scoreRatio >= 0.88 && safeDays <= 30)) {
    intensityLabel = 'Chuyên sâu';
    intensityTone = 'seal';
  } else if (safeMins >= 60 || scoreRatio >= 0.82 || safeDays <= 30) {
    intensityLabel = 'Tăng tốc';
    intensityTone = 'ochre';
  } else if (safeMins <= 25 && safeDays >= 60) {
    intensityLabel = 'Nhẹ nhàng';
    intensityTone = 'slate';
  }

  const minRecommendedHours = level * 15;
  const feasibilityNote =
    totalStudyHours < minRecommendedHours
      ? `Tổng quỹ học ~${totalStudyHours} giờ (${safeDays} ngày × ${safeMins} phút/ngày) khá gấp cho mục tiêu ${targetScore}/${meta.totalScore} điểm HSK ${level}. Khuyên tăng lên tối thiểu ${Math.min(120, safeMins + 15)} phút/ngày hoặc kéo dài thêm thời gian để giữ chất lượng ôn tập.`
      : `Quỹ học ~${totalStudyHours} giờ (${safeDays} ngày × ${safeMins} phút/ngày) hoàn toàn khả thi để chạm mốc ${targetScore}/${meta.totalScore} điểm (${Math.round(scoreRatio * 100)}%) cấp HSK ${level} (${meta.standard}).`;

  const p1End = Math.max(3, Math.round(safeDays * 0.45));
  const p2End = Math.max(p1End + 2, Math.round(safeDays * 0.8));

  let dailyQuota = '';
  let weeklyTarget = '';
  let phases: RecommendedStudyPlan['phases'] = [];
  let tips: string[] = [];

  switch (moduleId) {
    case 'vocab':
      dailyQuota = `${wordsPerDay} từ mới/ngày + ôn lại ${Math.round(wordsPerDay * 0.6)} từ cũ bằng thẻ lật & tập viết 米字格`;
      weeklyTarget = `Hoàn thành khoảng ${lessonsPerWeek} bài trong ${meta.textbookName} (tổng ${totalWords.toLocaleString('vi-VN')} từ / ${totalLessons} bài)`;
      phases = [
        { stage: 'Giai đoạn 1 · Phủ từ cốt lõi', daysRange: `Ngày 1 – ${p1End}`, focus: `Học ${wordsPerDay} từ/ngày theo thứ tự bài giáo trình, kết hợp nghe phát âm và tập viết chữ khó.` },
        { stage: 'Giai đoạn 2 · Củng cố ngữ cảnh', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Chuyển chế độ Thẻ lật (tắt Pinyin), lọc nhóm “Đang ôn” và đặt câu ngắn với từ đồng nghĩa.` },
        { stage: 'Giai đoạn 3 · Tổng ôn phản xạ', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Quét sạch từ “Chưa thuộc”, đạt tối thiểu ${Math.round(scoreRatio * 100)}% từ “Đã thuộc” trước ngày thi.` },
      ];
      tips = [
        `Chia nhỏ ${safeMins} phút thành 2 phiên (sáng học từ mới, tối lật thẻ ôn lại để nhớ lâu).`,
        'Bấm nghe phát âm chuẩn và đọc to theo từng từ kèm âm Hán-Việt để nhớ nhanh nghĩa ghép.',
      ];
      break;
    case 'grammar':
      dailyQuota = `${safeMins >= 45 ? '2' : '1'} mẫu câu/buổi + viết 3 câu tự đặt & làm trắc nghiệm nhanh`;
      weeklyTarget = `Nắm chắc 3–5 điểm ngữ pháp trọng tâm HSK ${level} và sổ tay lỗi sai thường gặp`;
      phases = [
        { stage: 'Giai đoạn 1 · Nắm công thức chuẩn', daysRange: `Ngày 1 – ${p1End}`, focus: `Học công thức, nghe câu ví dụ và ghi nhớ mục “Lỗi hay gặp” của từng mẫu câu.` },
        { stage: 'Giai đoạn 2 · Phân biệt cấu trúc dễ nhầm', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Hoàn thành 100% câu kiểm tra nhanh và tự đổi chủ ngữ/thể phủ định cho câu ví dụ.` },
        { stage: 'Giai đoạn 3 · Ứng dụng vào Đọc & Viết', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Chủ động lồng ghép ít nhất 2 cặp liên từ HSK ${level} vào bài viết luyện tập.` },
      ];
      tips = [
        'Không học thuộc lý thuyết suông: mỗi mẫu ngữ pháp hãy bấm nghe câu mẫu 2 lần rồi đặt 1 câu của riêng bạn.',
        'Đặc biệt chú ý vị trí phó từ (就, 才, 没) và cặp liên từ cố định.',
      ];
      break;
    case 'reading':
      dailyQuota = `${safeMins >= 45 ? '1–2' : '1'} bài đọc/buổi (lượt 1 tắt Pinyin, lượt 2 kiểm tra từ mới & câu hỏi)`;
      weeklyTarget = `Hoàn thành 4–6 lượt đọc hiểu sâu + luyện nghe đuổi theo toàn bài đọc`;
      phases = [
        { stage: 'Giai đoạn 1 · Đọc hiểu chính xác', daysRange: `Ngày 1 – ${p1End}`, focus: `Đọc bật Pinyin màu thanh điệu, ghi chú từ trọng tâm và trả lời toàn bộ câu hỏi đọc hiểu.` },
        { stage: 'Giai đoạn 2 · Tắt Pinyin tăng tốc', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Tắt phiên âm & bản dịch, đọc trơn trực tiếp chữ Hán kết hợp tốc độ nghe 1.0x.` },
        { stage: 'Giai đoạn 3 · Đọc lướt định vị đáp án', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Đọc câu hỏi trước khi đọc bài, rút ngắn thời gian xử lý còn dưới 3 phút/đoạn.` },
      ];
      tips = [
        'Hãy thử tắt Pinyin ngay ở lượt đọc thứ hai để não bộ nhận diện mặt chữ Hán thực sự.',
        'Sử dụng nút “Nghe cả bài” tốc độ 1.0x–1.15x để tăng nhịp đọc thầm.',
      ];
      break;
    case 'writing':
      dailyQuota = `Viết ${level <= 2 ? '3–5 câu' : level <= 4 ? '1 đoạn 60–90 chữ' : '1 bài 100–200 chữ'} mỗi buổi trên giấy 方格纸`;
      weeklyTarget = `Lưu tối thiểu ${safeMins >= 45 ? '4' : '2'} bài viết hoàn chỉnh không lỗi bố cục & đủ từ khóa`;
      phases = [
        { stage: 'Giai đoạn 1 · Chuẩn hóa trật tự câu & dấu câu', daysRange: `Ngày 1 – ${p1End}`, focus: `Luyện ghép câu, kiểm tra tự động lùi 2 ô đầu đoạn và loại bỏ dấu câu nửa góc ASCII.` },
        { stage: 'Giai đoạn 2 · Viết mạch lạc theo từ khóa', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Hoàn thành bài viết đúng số chữ, đủ 100% từ khóa và tự rà soát theo bảng tiêu chí HSK.` },
        { stage: 'Giai đoạn 3 · Bấm giờ như phòng thi', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Bật đồng hồ đếm ngược, tự viết không nhìn bài mẫu rồi đối chiếu nâng cấp từ vựng.` },
      ];
      tips = [
        'Luôn chuyển sang chế độ “Xem giấy ô vuông 方格纸” trước khi lưu bài để rà soát lỗi lùi dòng.',
        'Ưu tiên diễn đạt rõ ràng, đúng ngữ pháp trước khi thêm cấu trúc phức tạp.',
      ];
      break;
    case 'speaking':
      dailyQuota = `Nghe & đọc to ${safeMins >= 45 ? '3–4' : '2'} bài/buổi (${safeMins} phút), đạt độ khớp ≥ ${Math.min(95, Math.round(scoreRatio * 100))}%`;
      weeklyTarget = `Hoàn thành toàn bộ 5 chủ đề nghe – nói HSK ${level} ở tốc độ chuẩn 1.0x`;
      phases = [
        { stage: 'Giai đoạn 1 · Chuẩn hóa thanh điệu & ngắt nhịp', daysRange: `Ngày 1 – ${p1End}`, focus: `Nghe tốc độ 0.75x–0.9x, nhìn câu đọc lớn nổi bật kèm màu thanh điệu và đọc chậm thật chuẩn.` },
        { stage: 'Giai đoạn 2 · Shadowing & thu âm so khớp', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Nghe tốc độ 1.0x, bật micro thu âm và cải thiện độ khớp từng chữ Hán lên trên 85%.` },
        { stage: 'Giai đoạn 3 · Phản xạ trả lời không nhìn mẫu', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Ẩn câu tham khảo, tự trả lời câu hỏi quan điểm đúng khung giây quy định HSKK.` },
      ];
      tips = [
        'Đọc thành tiếng rõ khẩu hình, chú ý phân biệt thanh 2 (lên giọng) và thanh 3 (xuống sâu).',
        'Khi luyện câu trả lời mở, triển khai theo cấu trúc 3 bước: Quan điểm → 2 lý do/ví dụ → Kết luận.',
      ];
      break;
    case 'mock':
      dailyQuota = `Làm ${safeDays <= 21 ? '3 đề/tuần' : '2 đề/tuần'} (luân phiên chuẩn HSK 3.0 và HSK 2.0) + 15 phút phân tích câu sai`;
      weeklyTarget = `Chạm ổn định mốc ${Math.round(scoreRatio * 100)}% trắc nghiệm & đạt 100% chỉ tiêu chữ phần Viết`;
      phases = [
        { stage: 'Giai đoạn 1 · Làm quen cấu trúc 2.0 & 3.0', daysRange: `Ngày 1 – ${p1End}`, focus: `Làm Đề số 1 chuẩn HSK 3.0 và HSK 2.0 để xác định rõ kỹ năng mạnh/yếu (Nghe – Đọc – Viết).` },
        { stage: 'Giai đoạn 2 · Vá lỗ hổng & luyện Đề số 2', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Ôn lại phần điểm thấp hơn 75%, sau đó bấm giờ làm Đề số 2 cả hai chuẩn.` },
        { stage: 'Giai đoạn 3 · Chạy nước rút đạt mục tiêu', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Thi lại toàn bộ đề dưới áp lực đồng hồ, giữ điểm đều từ ${targetScore}/${meta.totalScore} trở lên.` },
      ];
      tips = [
        'Sau mỗi lượt nộp bài, đọc kỹ mục “Nội dung băng” và “Giải thích đáp án” ở mọi câu sai.',
        'Theo dõi biểu đồ xu hướng điểm thi thử trong mục Xếp hạng để kiểm chứng tiến bộ thực tế.',
      ];
      break;
  }

  return {
    intensityLabel,
    intensityTone,
    headline: `Lộ trình ${MODULE_TITLES[moduleId].short} HSK ${level} — Mục tiêu ${targetScore}/${meta.totalScore} điểm trong ${safeDays} ngày`,
    feasibilityNote,
    dailyQuota,
    weeklyTarget,
    phases,
    tips,
  };
}
