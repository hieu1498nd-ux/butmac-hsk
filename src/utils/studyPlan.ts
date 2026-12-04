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
    intro: 'Luyện đề thi thử đủ số lượng câu chuẩn Hanban.',
  },
};

const LEVEL_REALISTIC_HOURS: Record<HskLevel, { min: number; ideal: number; defaultDays: number; defaultMinutes: number; skillFocus: string }> = {
  1: { min: 25, ideal: 45, defaultDays: 35, defaultMinutes: 40, skillFocus: 'Chuẩn hóa 4 thanh điệu, 506 từ HSK 3.0 nền tảng và phản xạ câu trần thuật cơ bản.' },
  2: { min: 45, ideal: 75, defaultDays: 50, defaultMinutes: 45, skillFocus: 'Mở rộng 750 từ giao tiếp, câu chữ 比, trợ từ 了/着/过 và nghe hội thoại 2 lượt.' },
  3: { min: 70, ideal: 110, defaultDays: 75, defaultMinutes: 50, skillFocus: 'Làm chủ 953 từ, câu chữ 把/连...都, bổ ngữ kết quả và bắt đầu viết sắp xếp câu + chữ Hán.' },
  4: { min: 100, ideal: 150, defaultDays: 90, defaultMinutes: 60, skillFocus: 'Phủ 972 từ trung cấp, câu ghép điều kiện/bị động, tốc độ đọc 40 câu và viết 15 câu chuẩn.' },
  5: { min: 140, ideal: 210, defaultDays: 120, defaultMinutes: 60, skillFocus: 'Tích lũy 1.298 từ văn viết, phân biệt từ đồng nghĩa, đọc báo dài và viết đoạn 80 chữ chuẩn Hanban.' },
  6: { min: 200, ideal: 300, defaultDays: 150, defaultMinutes: 75, skillFocus: 'Chinh phục 2.500 từ học thuật & thành ngữ, chẩn đoán 语病 và tóm tắt 缩写 400 chữ khách quan.' },
};

export function defaultGoalForLevel(level: HskLevel): Omit<ModuleGoal, 'confirmedAt'> {
  const meta = LEVEL_META[level];
  const cfg = LEVEL_REALISTIC_HOURS[level];
  const recommendedScore = Math.round(meta.totalScore * 0.8);
  return {
    targetScore: recommendedScore,
    totalScore: meta.totalScore,
    durationDays: cfg.defaultDays,
    dailyMinutes: cfg.defaultMinutes,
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
  const cfg = LEVEL_REALISTIC_HOURS[level];
  const safeDays = Math.max(7, Math.min(365, Math.round(durationDays)));
  const safeMins = Math.max(15, Math.min(240, Math.round(dailyMinutes)));
  const scoreRatio = Math.min(1, Math.max(0.5, targetScore / meta.totalScore));
  const totalWords = LEVEL_WORD_COUNTS[level];
  const totalLessons = LEVEL_LESSON_COUNTS[level];

  const tierLabel =
    scoreRatio >= 0.88
      ? 'Mức Giỏi (88–100%)'
      : scoreRatio >= 0.75
        ? 'Mức Khá (75–87%)'
        : 'Mức Đạt chuẩn (60–74%)';

  const totalStudyHours = Math.round((safeDays * safeMins) / 60);
  const adjustedHoursNeed = Math.round(cfg.min * (scoreRatio >= 0.85 ? 1.35 : scoreRatio >= 0.75 ? 1.1 : 1));
  const activeNewDays = Math.max(5, Math.round(safeDays * 0.72));
  const wordsPerDay = Math.max(5, Math.ceil((totalWords * (scoreRatio >= 0.85 ? 1 : 0.85)) / activeNewDays));
  const lessonsPerWeek = Math.max(1, Number(((totalLessons / (safeDays / 7)) || 1).toFixed(1)));

  let intensityLabel: RecommendedStudyPlan['intensityLabel'] = 'Cân bằng';
  let intensityTone: RecommendedStudyPlan['intensityTone'] = 'jade';
  if (safeMins >= 90 || totalStudyHours < adjustedHoursNeed * 0.75 || wordsPerDay >= 35) {
    intensityLabel = 'Chuyên sâu';
    intensityTone = 'seal';
  } else if (safeMins >= 60 || scoreRatio >= 0.82 || safeDays <= 30) {
    intensityLabel = 'Tăng tốc';
    intensityTone = 'ochre';
  } else if (safeMins <= 30 && safeDays >= cfg.defaultDays) {
    intensityLabel = 'Nhẹ nhàng';
    intensityTone = 'slate';
  }

  const feasibilityNote =
    totalStudyHours < adjustedHoursNeed
      ? `Quỹ học dự kiến ~${totalStudyHours} giờ (${safeDays} ngày × ${safeMins} phút/ngày) đang thiếu khoảng ${adjustedHoursNeed - totalStudyHours} giờ so với ngưỡng thực tế (${adjustedHoursNeed} giờ) cho HSK ${level} ${tierLabel}. Khuyên tăng lên ${Math.min(120, Math.ceil((adjustedHoursNeed * 60) / safeDays))} phút/ngày hoặc giãn thêm số ngày để tránh quá tải.`
      : `Quỹ học ~${totalStudyHours} giờ (${safeDays} ngày × ${safeMins} phút/ngày) phù hợp và bền vững để đạt ${targetScore}/${meta.totalScore} điểm (${tierLabel}) cấp HSK ${level}. Trọng tâm cấp ${level}: ${cfg.skillFocus}`;

  const p1End = Math.max(3, Math.round(safeDays * 0.45));
  const p2End = Math.max(p1End + 2, Math.round(safeDays * 0.8));

  let dailyQuota = '';
  let weeklyTarget = '';
  let phases: RecommendedStudyPlan['phases'] = [];
  let tips: string[] = [];

  switch (moduleId) {
    case 'vocab':
      dailyQuota = `${wordsPerDay} từ mới/ngày + ôn lặp ngắt quãng ${Math.round(wordsPerDay * 0.7)} từ cũ (thẻ lật & tập viết 米字格)`;
      weeklyTarget = `Hoàn thành ~${lessonsPerWeek} bài trong ${meta.textbookName} (đủ ${totalWords.toLocaleString('vi-VN')} từ / ${totalLessons} bài)`;
      phases = [
        { stage: 'Giai đoạn 1 · Xây nền từ vựng theo bài', daysRange: `Ngày 1 – ${p1End}`, focus: `Học ${wordsPerDay} từ/ngày theo thứ tự bài giáo trình, gắn âm Hán-Việt + nghĩa tiếng Việt + nghe phát âm zh-CN.` },
        { stage: 'Giai đoạn 2 · Chuyển từ thụ động sang chủ động', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Lật thẻ tắt Pinyin, lọc nhóm “Đang ôn”, tập viết chữ Hán dễ nhầm trên ô 米字格.` },
        { stage: 'Giai đoạn 3 · Tổng ôn phản xạ đạt điểm mục tiêu', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Quét sạch từ “Chưa thuộc”, đạt tỷ lệ thuộc ≥ ${Math.round(scoreRatio * 100)}% trước khi bước vào luyện đề Hanban.` },
      ];
      tips = [
        `Phân bổ ${safeMins} phút theo nhịp 60/40: 60% nạp từ mới theo bài, 40% ôn thẻ lật các bài đã học cách đó 1–3–7 ngày.`,
        `Tận dụng âm Hán-Việt có sẵn trên từng từ để suy nhanh nghĩa từ ghép HSK ${level}.`,
      ];
      break;
    case 'grammar':
      dailyQuota = `${safeMins >= 45 ? '2' : '1'} mẫu câu trọng tâm/buổi + đặt 3 câu tự tạo & vượt qua bài kiểm tra nhanh`;
      weeklyTarget = `Hoàn tất 3–5 điểm ngữ pháp chuẩn ${meta.textbookName} và tổng hợp sổ lỗi sai (语病)`;
      phases = [
        { stage: 'Giai đoạn 1 · Nắm chắc công thức cốt lõi', daysRange: `Ngày 1 – ${p1End}`, focus: `Học công thức, nghe ví dụ chuẩn và ghi nhớ mục “Lỗi hay gặp” của từng mẫu ngữ pháp HSK ${level}.` },
        { stage: 'Giai đoạn 2 · Phân biệt cặp cấu trúc dễ nhầm', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Hoàn thành 100% câu kiểm tra nhanh, luyện đảo câu phủ định/nghi vấn và phân biệt từ nối gần nghĩa.` },
        { stage: 'Giai đoạn 3 · Vận dụng vào Đọc & Viết thi thật', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Tự kiểm tra lỗi 语病 trong đọc hiểu và đưa ít nhất 2 cấu trúc điểm cao HSK ${level} vào bài viết.` },
      ];
      tips = [
        'Mỗi điểm ngữ pháp hãy tự viết 1 câu áp dụng đúng đời sống của bạn để nhớ lâu hơn gấp đôi.',
        'Đọc kỹ phần đối chiếu “Câu sai → Câu đúng” vì đây là bẫy hay ra nhất trong đề Hanban.',
      ];
      break;
    case 'reading':
      dailyQuota = `${safeMins >= 45 ? '1–2' : '1'} bài đọc phân cấp/buổi (lượt 1 đọc không Pinyin, lượt 2 đối chiếu dịch từng câu)`;
      weeklyTarget = `Hoàn thành toàn bộ bài đọc ${meta.textbookName} kèm luyện nghe đuổi tốc độ 1.0x`;
      phases = [
        { stage: 'Giai đoạn 1 · Đọc hiểu sâu & tích từ ngữ cảnh', daysRange: `Ngày 1 – ${p1End}`, focus: `Bật Pinyin màu thanh điệu, ghi chú cụm từ trọng tâm và làm đúng 100% câu hỏi đọc hiểu.` },
        { stage: 'Giai đoạn 2 · Tắt Pinyin tăng tốc độ đọc', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Tắt phiên âm & bản dịch, luyện đọc trực tiếp mặt chữ Hán kết hợp nghe cả bài tốc độ 1.0x.` },
        { stage: 'Giai đoạn 3 · Kỹ thuật định vị đáp án phòng thi', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Đọc câu hỏi trước khi quét đoạn văn, rèn tốc độ xử lý đạt chuẩn thời gian HSK ${level}.` },
      ];
      tips = [
        'Tắt phiên âm từ lượt đọc thứ hai để tránh phụ thuộc Pinyin khi vào phòng thi thật.',
        'Chú ý các từ nối chuyển ngoặt (但是, 然而, 反而, 固然) vì đáp án thường nằm ngay vế sau.',
      ];
      break;
    case 'writing':
      dailyQuota = `Luyện ${level <= 2 ? '3–5 câu ngắn' : level <= 4 ? '1 bài ghép câu + 1 đoạn 60–90 chữ' : '1 bài chuẩn Hanban 80–200 chữ'} trên giấy 方格纸`;
      weeklyTarget = `Lưu tối thiểu ${safeMins >= 45 ? '4' : '2'} bài viết đạt chuẩn bố cục 20 ô/hàng & đủ từ khóa`;
      phases = [
        { stage: 'Giai đoạn 1 · Trật tự câu & chuẩn bố cục 方格纸', daysRange: `Ngày 1 – ${p1End}`, focus: `Thành thạo trật tự câu HSK ${level}, lùi đúng 2 ô đầu đoạn và chỉ dùng dấu câu toàn góc tiếng Trung.` },
        { stage: 'Giai đoạn 2 · Triển khai mạch lạc theo từ khóa', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Phủ đủ 100% từ khóa đề cho, dùng liên từ hợp cấp độ và rà soát theo bảng tiêu chí Hanban.` },
        { stage: 'Giai đoạn 3 · Bấm giờ thi thật không nhìn bài mẫu', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Tự viết dưới đồng hồ đếm ngược, đối chiếu bài mẫu và chấm lại bằng AI chuẩn Hanban.` },
      ];
      tips = [
        'Luôn kiểm tra ở chế độ “Xem giấy ô vuông 方格纸” để phát hiện lỗi lùi dòng hoặc dấu câu ASCII.',
        level === 6
          ? 'Riêng HSK 6 缩写: tuyệt đối giữ ngôi thứ ba khách quan, không thêm đoạn cảm nghĩ cá nhân ở cuối.'
          : 'Ưu tiên câu đúng ngữ pháp, đúng từ loại từ khóa trước khi tìm cách dùng từ khó.',
      ];
      break;
    case 'speaking':
    default:
      dailyQuota = `Nghe trước đoạn mẫu & đọc to ${safeMins >= 45 ? '3–4' : '2'} bài/buổi (${safeMins} phút), nhắm độ khớp ≥ ${Math.min(95, Math.round(scoreRatio * 100))}%`;
      weeklyTarget = `Hoàn tất toàn bộ chủ đề Nghe & Nói HSK ${level} ở tốc độ chuẩn 1.0x`;
      phases = [
        { stage: 'Giai đoạn 1 · Chuẩn hóa thanh điệu & ngắt nhịp', daysRange: `Ngày 1 – ${p1End}`, focus: `Nghe trước đoạn mẫu ở tốc độ 0.72x–0.9x, đọc theo khung chữ lớn kèm màu thanh điệu.` },
        { stage: 'Giai đoạn 2 · Shadowing & thu âm kiểm tra', daysRange: `Ngày ${p1End + 1} – ${p2End}`, focus: `Nghe 1.0x, bật micro thu âm liên tục để kéo tỷ lệ khớp chữ Hán vượt 85%.` },
        { stage: 'Giai đoạn 3 · Phản xạ nói độc lập đúng khung giây', daysRange: `Ngày ${p2End + 1} – ${safeDays}`, focus: `Ẩn câu gợi ý, tự trả lời câu hỏi quan điểm đủ mở – thân – kết trong thời gian quy định HSKK.` },
      ];
      tips = [
        'Luôn bấm “Nghe trước đoạn văn mẫu” ít nhất 2 lượt rồi mới bật micro để định hình chuẩn ngữ điệu.',
        'Khi luyện câu trả lời mở, triển khai 3 bước: Quan điểm → 2 lý do/ví dụ → Kết luận ngắn.',
      ];
      break;
  }

  return {
    intensityLabel,
    intensityTone,
    headline: `Lộ trình ${MODULE_TITLES[moduleId].short} HSK ${level} — ${tierLabel} (${targetScore}/${meta.totalScore} điểm · ${safeDays} ngày)`,
    feasibilityNote,
    dailyQuota,
    weeklyTarget,
    phases,
    tips,
  };
}
