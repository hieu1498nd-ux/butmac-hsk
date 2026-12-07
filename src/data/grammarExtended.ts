import type { GrammarPoint } from '../types';

/**
 * Extended textbook-aligned grammar points covering 《新HSK教程 1–4》 (HSK 3.0)
 * and HSK Standard Course 5–6 (HSK 2.0).
 */
export const EXTENDED_GRAMMAR_BANK: GrammarPoint[] = [
  // HSK 1 (《新HSK教程 1》 Bài 5–15)
  {
    id: 'g1-6',
    level: 1,
    pattern: 'Chủ ngữ + 有 / 没有 + Danh từ',
    title: '《新HSK教程 1 · Bài 5》 Biểu thị sở hữu & tồn tại với 有 / 没有',
    explanation: 'Phủ định của 有 luôn là 没有 (KHÔNG dùng 不有). Khi phủ định với 没有 không kèm số lượng từ trước danh từ.',
    examples: [
      { zh: '我有一本汉语词典。', py: 'Wǒ yǒu yì běn Hànyǔ cídiǎn.', vi: 'Tôi có một cuốn từ điển tiếng Hán.' },
      { zh: '今天下午我没有课。', py: 'Jīntiān xiàwǔ wǒ méiyǒu kè.', vi: 'Chiều hôm nay tôi không có tiết học.' },
    ],
    commonMistake: {
      wrong: '我不有哥哥。',
      right: '我没有哥哥。',
      note: 'Động từ 有 luôn phủ định bằng 没(有), không bao giờ dùng 不.',
    },
    quiz: {
      prompt: 'Chọn câu phủ định đúng cho “Tôi không có thời gian”:',
      options: ['我不有时间。', '我没有时间。', '我没一时间。'],
      answerIndex: 1,
      explanation: 'Dùng 没有 + danh từ (không dùng 不有).',
    },
  },
  {
    id: 'g1-7',
    level: 1,
    pattern: 'Chủ ngữ + 会 / 能 / 想 + Động từ',
    title: '《新HSK教程 1 · Bài 8》 Phân biệt động từ năng nguyện 会, 能, 想',
    explanation: '会 chỉ kỹ năng học được (biết nói tiếng Trung); 能 chỉ năng lực hoặc điều kiện khách quan cho phép; 想 chỉ mong muốn.',
    examples: [
      { zh: '我会写三百个汉字。', py: 'Wǒ huì xiě sānbǎi gè Hànzì.', vi: 'Tôi biết viết ba trăm chữ Hán.' },
      { zh: '明天晚上你能来参加聚会吗？', py: 'Míngtiān wǎnshang nǐ néng lái cānjiā jùhuì ma?', vi: 'Tối mai bạn có thể đến dự tiệc không?' },
    ],
    commonMistake: {
      wrong: '我能说一点儿汉字。',
      right: '我会说一点儿汉语。',
      note: 'Kỹ năng ngôn ngữ dùng 会说汉语 (không nói 说汉字).',
    },
    quiz: {
      prompt: 'Điền động từ đúng cho kỹ năng học được: “她___做中国菜。”',
      options: ['会', '是', '在'],
      answerIndex: 0,
      explanation: 'Nấu món Trung Quốc là kỹ năng học được → dùng 会.',
    },
  },
  {
    id: 'g1-8',
    level: 1,
    pattern: '几 + Lượng từ + Danh từ vs 多少 + (Lượng từ) + Danh từ',
    title: '《新HSK教程 1 · Bài 10》 Hỏi số lượng với 几 và 多少',
    explanation: '几 dùng cho số nhỏ (thường <10) và bắt buộc có lượng từ; 多少 dùng cho số lớn hơn 10 hoặc chưa đoán được, có thể lược lượng từ.',
    examples: [
      { zh: '你们班有多少学生？', py: 'Nǐmen bān yǒu duōshao xuésheng?', vi: 'Lớp các bạn có bao nhiêu học sinh?' },
      { zh: '你家有几口人？', py: 'Nǐ jiā yǒu jǐ kǒu rén?', vi: 'Nhà bạn có mấy người?' },
    ],
    commonMistake: {
      wrong: '你买几苹果？',
      right: '你买几个苹果？',
      note: 'Sau 几 bắt buộc có lượng từ (个, 本, 口...).',
    },
    quiz: {
      prompt: 'Chọn câu hỏi số lượng đúng:',
      options: ['你有几书？', '你有几本书？', '你有本几书？'],
      answerIndex: 1,
      explanation: '几 + lượng từ 本 + danh từ 书.',
    },
  },
  {
    id: 'g1-9',
    level: 1,
    pattern: 'Động từ + 了 / Cuối câu + 了',
    title: '《新HSK教程 1 · Bài 12》 Trợ từ động thái 了 (hoàn thành & biến đổi)',
    explanation: 'Đặt 了 sau động từ biểu thị hành động đã xảy ra; đặt 了 cuối câu biểu thị tình huống mới xuất hiện (như 下雨了). Phủ định quá khứ dùng 没(有) và bỏ 了.',
    examples: [
      { zh: '昨天我买了一本新教材。', py: 'Zuótiān wǒ mǎi le yì běn xīn jiàocái.', vi: 'Hôm qua tôi đã mua một cuốn giáo trình mới.' },
      { zh: '天气变冷了，多穿点儿衣服。', py: 'Tiānqì biàn lěng le, duō chuān diǎnr yīfu.', vi: 'Trời trở lạnh rồi, mặc thêm áo vào.' },
    ],
    commonMistake: {
      wrong: '昨天我没买了书。',
      right: '昨天我没买书。',
      note: 'Đã phủ định quá khứ bằng 没 thì KHÔNG giữ 了 sau động từ.',
    },
    quiz: {
      prompt: 'Phủ định đúng của câu “我昨天看了电影”:',
      options: ['我昨天不看了电影。', '我昨天没看了电影。', '我昨天没看电影。'],
      answerIndex: 2,
      explanation: 'Phủ định hành động quá khứ: 没 + Động từ (bỏ 了).',
    },
  },

  // HSK 2 (《新HSK教程 2》 Bài 4–15)
  {
    id: 'g2-6',
    level: 2,
    pattern: 'Động từ + 着 (+ Tân ngữ)',
    title: '《新HSK教程 2 · Bài 4》 Trạng thái duy trì với 着 (zhe)',
    explanation: 'Biểu thị trạng thái đang giữ nguyên (穿 + 着 = đang mặc, 开 + 着 = đang mở). Phủ định dùng 没 + Động từ + 着.',
    examples: [
      { zh: '教室的门开着，你可以进去。', py: 'Jiàoshì de mén kāizhe, nǐ kěyǐ jìnqù.', vi: 'Cửa lớp học đang mở, bạn có thể vào.' },
      { zh: '他穿着一件白色衬衫。', py: 'Tā chuānzhe yí jiàn báisè chènshān.', vi: 'Anh ấy đang mặc một chiếc áo sơ mi trắng.' },
    ],
    commonMistake: {
      wrong: '窗户不关着。',
      right: '窗户没关着。',
      note: 'Phủ định trạng thái duy trì dùng 没, không dùng 不.',
    },
    quiz: {
      prompt: 'Chọn câu diễn tả “Trên tường đang treo một bức tranh”:',
      options: ['墙上挂着一幅画。', '墙上挂了一幅画着。', '墙上着挂一幅画。'],
      answerIndex: 0,
      explanation: 'Địa điểm + Động từ + 着 + Tân ngữ chưa xác định.',
    },
  },
  {
    id: 'g2-7',
    level: 2,
    pattern: 'Động từ + 得 + (Phó từ mức độ) + Tính từ',
    title: '《新HSK教程 2 · Bài 7》 Bổ ngữ trình độ với 得 (de)',
    explanation: 'Đánh giá mức độ thực hiện hành động. Nếu động từ có tân ngữ (như 说汉语), cần lặp lại động từ hoặc đưa tân ngữ lên trước: 说汉语说得很流利 hoặc 汉语说得很流利.',
    examples: [
      { zh: '他写汉字写得很工整。', py: 'Tā xiě Hànzì xiě de hěn gōngzhěng.', vi: 'Anh ấy viết chữ Hán rất ngay ngắn.' },
      { zh: '她唱中文歌唱得非常好听。', py: 'Tā chàng Zhōngwén gē chàng de fēicháng hǎotīng.', vi: 'Cô ấy hát nhạc Hoa rất hay.' },
    ],
    commonMistake: {
      wrong: '他说汉语得很好。',
      right: '他说汉语说得很好。',
      note: '得 luôn dính trực tiếp sau động từ, không đặt sau tân ngữ.',
    },
    quiz: {
      prompt: 'Chọn câu dùng bổ ngữ trình độ 得 đúng:',
      options: ['我跑得很快。', '我跑步得很快。', '我很快跑得。'],
      answerIndex: 0,
      explanation: '跑步 là động từ ly hợp, nếu không lặp động từ thì dùng 跑得很快 hoặc 跑步跑得很快.',
    },
  },
  {
    id: 'g2-8',
    level: 2,
    pattern: '因为...，所以... / 虽然...，但是...',
    title: '《新HSK教程 2 · Bài 11》 Câu ghép nhân quả và chuyển ngoặt',
    explanation: 'Nối mệnh đề nguyên nhân–kết quả (因为...所以) hoặc nhượng bộ–tương phản (虽然...但是). Trong tiếng Trung chuẩn, dùng cả cặp để mạch câu rõ ràng.',
    examples: [
      { zh: '因为提前复习了两周，所以他考得很顺利。', py: 'Yīnwèi tíqián fùxí le liǎng zhōu, suǒyǐ tā kǎo de hěn shùnlì.', vi: 'Vì ôn trước hai tuần nên anh ấy thi rất suôn sẻ.' },
      { zh: '虽然语法有点儿难，但是多造句就能掌握。', py: 'Suīrán yǔfǎ yǒudiǎnr nán, dànshì duō zàojù jiù néng zhǎngwò.', vi: 'Tuy ngữ pháp hơi khó nhưng đặt nhiều câu sẽ nắm được.' },
    ],
    commonMistake: {
      wrong: '虽然下雨了，所以我们不去。',
      right: '因为下雨了，所以我们不去。',
      note: 'Không ghép chéo 虽然 (nhượng bộ) với 所以 (kết quả).',
    },
    quiz: {
      prompt: 'Điền cặp liên từ đúng: “___天气很冷，___他还是坚持跑步。”',
      options: ['因为...所以', '虽然...但是', '如果...就'],
      answerIndex: 1,
      explanation: 'Hai vế đối lập (trời lạnh ↔ vẫn chạy bộ) → dùng 虽然...但是.',
    },
  },
  {
    id: 'g2-9',
    level: 2,
    pattern: 'A + 离 + B + 很近 / 很远 / (Khoảng cách)',
    title: '《新HSK教程 2 · Bài 13》 Diễn tả khoảng cách với 离 (lí)',
    explanation: 'Dùng giới từ 离 để nói khoảng cách địa lý hoặc thời gian từ mốc A đến mốc B. Không dùng 很近 trực tiếp với 在.',
    examples: [
      { zh: '地铁站离我家只有五百米。', py: 'Dìtiězhàn lí wǒ jiā zhǐyǒu wǔbǎi mǐ.', vi: 'Ga tàu điện ngầm cách nhà tôi chỉ 500 mét.' },
      { zh: '离HSK考试还有三十天。', py: 'Lí HSK kǎoshì hái yǒu sānshí tiān.', vi: 'Cách ngày thi HSK vẫn còn ba mươi ngày.' },
    ],
    commonMistake: {
      wrong: '学校在我家很远。',
      right: '学校离我家很远。',
      note: 'Nói khoảng cách phải dùng 离, không dùng 在.',
    },
    quiz: {
      prompt: 'Chọn câu hỏi khoảng cách chuẩn:',
      options: ['图书馆离这儿远吗？', '图书馆在这儿远吗？', '图书馆远离这儿吗？'],
      answerIndex: 0,
      explanation: 'Mẫu chuẩn: A + 离 + B + 远吗？',
    },
  },

  // HSK 3 (《新HSK教程 3》 Bài 4–18)
  {
    id: 'g3-6',
    level: 3,
    pattern: '除了 A 以外，(都 / 还 / 也) B',
    title: '《新HSK教程 3 · Bài 5》 Cấu trúc 除了...以外 (Bao gồm & Loại trừ)',
    explanation: 'Đi với 还/也 mang nghĩa bao gồm (“ngoài A ra còn có B”); đi với 都 mang nghĩa loại trừ (“trừ A ra tất cả đều B”).',
    examples: [
      { zh: '除了汉语以外，他还会说英语和日语。', py: 'Chúle Hànyǔ yǐwài, tā hái huì shuō Yīngyǔ hé Rìyǔ.', vi: 'Ngoài tiếng Trung ra, anh ấy còn biết nói tiếng Anh và tiếng Nhật.' },
      { zh: '除了星期天以外，我每天都要上班。', py: 'Chúle xīngqītiān yǐwài, wǒ měitiān dōu yào shàngbān.', vi: 'Trừ Chủ nhật ra, ngày nào tôi cũng phải đi làm.' },
    ],
    commonMistake: {
      wrong: '除了苹果，我还都喜欢香蕉。',
      right: '除了苹果以外，我还喜欢香蕉。',
      note: 'Không trộn lẫn 还 (bao gồm) và 都 (loại trừ) trong cùng một vế.',
    },
    quiz: {
      prompt: 'Câu nào mang nghĩa BAO GỒM (“ngoài đọc sách còn thích viết thư pháp”)?',
      options: [
        '除了看书以外，我都喜欢书法。',
        '除了看书以外，我还喜欢书法。',
        '除了看书以外，我不喜欢书法。',
      ],
      answerIndex: 1,
      explanation: 'Dùng 还 để biểu thị ý bổ sung bao gồm cả hai.',
    },
  },
  {
    id: 'g3-7',
    level: 3,
    pattern: '一边 + Động từ 1，一边 + Động từ 2',
    title: '《新HSK教程 3 · Bài 8》 Hai hành động song song 一边...一边...',
    explanation: 'Diễn tả cùng một chủ ngữ thực hiện đồng thời hai hành động. Khác với 又...又... (dùng cho tính chất song song).',
    examples: [
      { zh: '我喜欢一边听播客，一边整理笔记。', py: 'Wǒ xǐhuan yìbiān tīng bōkè, yìbiān zhěnglǐ bǐjì.', vi: 'Tôi thích vừa nghe podcast vừa sắp xếp ghi chép.' },
    ],
    commonMistake: {
      wrong: '这个房间一边大一边亮。',
      right: '这个房间又大又亮。',
      note: 'Hai tính từ đi song song dùng 又...又..., không dùng 一边...一边....',
    },
    quiz: {
      prompt: 'Chọn mẫu đúng cho “Quả táo này vừa to vừa ngọt”:',
      options: ['这个苹果一边大一边甜。', '这个苹果又大又甜。', '这个苹果越大约甜。'],
      answerIndex: 1,
      explanation: 'Hai tính chất song song: 又 + Tính từ 1 + 又 + Tính từ 2.',
    },
  },
  {
    id: 'g3-8',
    level: 3,
    pattern: '连 + Đối tượng + 都 / 也 + Động từ',
    title: '《新HSK教程 3 · Bài 12》 Nhấn mạnh cực độ với 连...都/也...',
    explanation: 'Nhấn mạnh đến cả đối tượng hiển nhiên nhất cũng thế (“ngay cả... cũng...”).',
    examples: [
      { zh: '这道题太简单了，连一年级学生都会做。', py: 'Zhè dào tí tài jiǎndān le, lián yì niánjí xuésheng dōu huì zuò.', vi: 'Câu này dễ quá, ngay cả học sinh lớp một cũng làm được.' },
      { zh: '他忙得连午饭都没时间吃。', py: 'Tā máng de lián wǔfàn dōu méi shíjiān chī.', vi: 'Anh ấy bận đến nỗi ngay cả bữa trưa cũng không có thời gian ăn.' },
    ],
    commonMistake: {
      wrong: '他连汉语会说。',
      right: '他连汉语都会说。',
      note: 'Sau 连... bắt buộc có phó từ 都 hoặc 也 để hoàn thành cấu trúc nhấn mạnh.',
    },
    quiz: {
      prompt: 'Hoàn thiện câu: “这个字太生僻了，___老师___不认识。”',
      options: ['连...都', '把...了', '比...更'],
      answerIndex: 0,
      explanation: 'Nhấn mạnh đến cả giáo viên cũng không nhận ra → 连...都.',
    },
  },
  {
    id: 'g3-9',
    level: 3,
    pattern: 'Động từ + 得 / 不 + Bổ ngữ kết quả (Bổ ngữ khả năng)',
    title: '《新HSK教程 3 · Bài 15》 Bổ ngữ khả năng (听得懂 / 听不懂)',
    explanation: 'Chèn 得 (có thể đạt kết quả) hoặc 不 (không thể đạt kết quả) giữa động từ và kết quả: 看得清楚 / 看不清楚, 写得完 / 写不完.',
    examples: [
      { zh: '你坐那么远，看得清楚黑板上的字吗？', py: 'Nǐ zuò nàme yuǎn, kàn de qīngchu hēibǎn shàng de zì ma?', vi: 'Bạn ngồi xa vậy có nhìn rõ chữ trên bảng không?' },
      { zh: '时间太紧，十五分钟写不完八百字。', py: 'Shíjiān tài jǐn, shíwǔ fēnzhōng xiě bu wán bābǎi zì.', vi: 'Thời gian gấp quá, 15 phút không viết xong 800 chữ.' },
    ],
    commonMistake: {
      wrong: '我不听得懂。',
      right: '我听不懂。',
      note: 'Phủ định bổ ngữ khả năng thay 得 bằng 不 ở giữa, không đặt 不 ra trước động từ.',
    },
    quiz: {
      prompt: 'Dạng phủ định đúng của “看得懂” (đọc hiểu được):',
      options: ['不看得懂', '看不懂', '看懂不'],
      answerIndex: 1,
      explanation: 'Đổi 得 thành 不 → 看不懂.',
    },
  },

  // HSK 4 (《新HSK教程 4上 & 4下》)
  {
    id: 'g4-6',
    level: 4,
    pattern: '无论 / 不管 + (Nghi vấn / A还是B)，都 / 也...',
    title: '《新HSK教程 4 · Bài 6》 Điều kiện vô điều kiện 无论/不管...都...',
    explanation: 'Trong mọi trường hợp kết quả đều không đổi. Vế sau 无论/不管 phải chứa yếu tố lựa chọn (还是, 多么, 什么, 怎么) — không dùng với câu trần thuật đơn.',
    examples: [
      { zh: '无论遇到什么困难，他都从不轻言放弃。', py: 'Wúlùn yùdào shénme kùnnan, tā dōu cóng bù qīngyán fàngqì.', vi: 'Dù gặp khó khăn gì, anh ấy cũng không bao giờ dễ dàng bỏ cuộc.' },
      { zh: '不管晴天还是雨天，图书馆都按时开放。', py: 'Bùguǎn qíngtiān háishì yǔtiān, túshūguǎn dōu ànshí kāifàng.', vi: 'Bất kể nắng hay mưa, thư viện đều mở cửa đúng giờ.' },
    ],
    commonMistake: {
      wrong: '无论明天冷，我都去。',
      right: '无论明天多冷，我都去。',
      note: 'Vế sau 无论 phải có từ biểu thị phạm vi/lựa chọn (多冷, 冷不冷).',
    },
    quiz: {
      prompt: 'Chọn câu dùng 无论 đúng chuẩn HSK 4:',
      options: [
        '无论工作忙，他都坚持看书。',
        '无论工作多忙，他都坚持看书。',
        '无论工作很忙，所以他看书。',
      ],
      answerIndex: 1,
      explanation: 'Có đại từ mức độ 多 (多忙) + phó từ 都 ở vế sau.',
    },
  },
  {
    id: 'g4-7',
    level: 4,
    pattern: '既然 + Sự thật đã biết，就 + Suy luận / Đề nghị',
    title: '《新HSK教程 4 · Bài 11》 Suy luận từ tiền đề có sẵn 既然...就...',
    explanation: 'Khác với 因为 (giải thích nguyên nhân thuần túy), 既然 nhấn mạnh “đã lỡ/đã xác định điều A rồi thì nên làm B”.',
    examples: [
      { zh: '既然已经报名了四级考试，就好好制定复习计划吧。', py: 'Jìrán yǐjīng bàomíng le sìjí kǎoshì, jiù hǎohǎo zhìdìng fùxí jìhuà ba.', vi: 'Đã đăng ký thi HSK 4 rồi thì hãy lập kế hoạch ôn tập nghiêm túc đi.' },
    ],
    commonMistake: {
      wrong: '既然明天下雨，我就不去。（Khi chưa chắc trời mưa）',
      right: '如果明天下雨，我就不去。',
      note: 'Điều chưa xảy ra/giả thiết dùng 如果; tiền đề đã rõ ràng mới dùng 既然.',
    },
    quiz: {
      prompt: 'Điền liên từ hợp ngữ cảnh đã chắc chắn: “___你对书法感兴趣，___每周来练习两次吧。”',
      options: ['既然...就', '虽然...但是', '即使...也'],
      answerIndex: 0,
      explanation: 'Dựa trên thực tế bạn có hứng thú → đề xuất hành động bằng 既然...就.',
    },
  },
  {
    id: 'g4-8',
    level: 4,
    pattern: '不得不 + Động từ',
    title: '《新HSK教程 4 · Bài 15》 Nhấn mạnh bất đắc dĩ 不得不 (không thể không)',
    explanation: 'Cấu trúc phủ định kép diễn tả buộc phải làm do hoàn cảnh khách quan, sắc thái mạnh và trang trọng hơn 必须.',
    examples: [
      { zh: '由于航班延误，我们不得不改签明天早上的飞机。', py: 'Yóuyú hángbān yánwù, wǒmen bùdébù gǎiqiān míngtiān zǎoshang de fēijī.', vi: 'Do chuyến bay bị hoãn, chúng tôi buộc phải đổi sang chuyến sáng mai.' },
    ],
    commonMistake: {
      wrong: '我不得不不喜欢他。',
      right: '我不得不承认他很有耐心。',
      note: 'Sau 不得不 thường là động từ hành động/nhận thức khẳng định, tránh chồng thêm phủ định gây rối nghĩa.',
    },
    quiz: {
      prompt: 'Nghĩa chính xác của “不得不” là gì?',
      options: ['Không cần phải', 'Đành phải / buộc phải (không thể không)', 'Tuyệt đối không được'],
      answerIndex: 1,
      explanation: 'Phủ định kép 不得不 = buộc phải làm.',
    },
  },
  {
    id: 'g4-9',
    level: 4,
    pattern: '来得及 / 来不及 (+ Động từ)',
    title: '《新HSK教程 4 · Bài 18》 Kịp hay không kịp thời gian 来得及 / 来不及',
    explanation: 'Rất thường gặp trong đề Nghe HSK 4 để hỏi nhân vật có kịp giờ thi/tàu/họp hay không.',
    examples: [
      { zh: '现在出发还来得及赶上八点的火车。', py: 'Xiànzài chūfā hái láidejí gǎnshàng bā diǎn de huǒchē.', vi: 'Bây giờ xuất phát vẫn còn kịp chuyến tàu 8 giờ.' },
      { zh: '只剩两分钟了，重写肯定来不及。', py: 'Zhǐ shèng liǎng fēnzhōng le, chóngxiě kěndìng láibují.', vi: 'Chỉ còn hai phút nữa, viết lại chắc chắn không kịp.' },
    ],
    commonMistake: {
      wrong: '我不来得及吃饭。',
      right: '我来不及吃饭。',
      note: 'Phủ định của 来得及 là 来不及, không thêm 不 ở đầu.',
    },
    quiz: {
      prompt: 'Chọn câu đúng:',
      options: ['时间不够，不来得及检查。', '时间不够，来不及检查。', '时间不够，来没及检查。'],
      answerIndex: 1,
      explanation: 'Dạng phủ định cố định: 来不及.',
    },
  },

  // HSK 5 (HSK Standard Course 5)
  {
    id: 'g5-6',
    level: 5,
    pattern: '即使 + Giả thiết cực đoan，也 + Kết quả không đổi',
    title: 'HSK 5 · Giả thiết nhượng bộ 即使...也... (Cho dù... cũng...)',
    explanation: 'Đặt tình huống giả định (có thể chưa xảy ra) nhưng vẫn giữ nguyên thái độ/kết quả ở vế sau. Rất hiệu quả trong viết đoạn 80 chữ.',
    examples: [
      { zh: '即使工作再忙，她每天也会抽出二十分钟精读文章。', py: 'Jíshǐ gōngzuò zài máng, tā měitiān yě huì chōuchū èrshí fēnzhōng jīngdú wénzhāng.', vi: 'Cho dù công việc bận đến mấy, mỗi ngày cô ấy cũng dành 20 phút đọc sâu.' },
    ],
    commonMistake: {
      wrong: '即使今天下雨了，但我还是来了。',
      right: '虽然今天下雨了，但我还是来了。',
      note: 'Sự việc đã xảy ra thật dùng 虽然...但; tình huống giả định mới dùng 即使...也.',
    },
    quiz: {
      prompt: 'Điền cặp từ phù hợp cho tình huống giả định: “___遇到挫折，我们___不能失去信心。”',
      options: ['即使...也', '因为...所以', '既然...就'],
      answerIndex: 0,
      explanation: 'Giả thiết nhượng bộ luôn dùng 即使...也.',
    },
  },
  {
    id: 'g5-7',
    level: 5,
    pattern: '宁可 A，也不 B',
    title: 'HSK 5 · Lựa chọn dứt khoát 宁可...也不... (Thà A chứ không B)',
    explanation: 'Biểu thị sau khi cân nhắc hai lựa chọn đều có cái giá nhất định, người nói kiên quyết chọn A và từ chối B.',
    examples: [
      { zh: '她宁可多花时间打磨细节，也不愿交出一份敷衍的报告。', py: 'Tā nìngkě duō huā shíjiān dǎmó xìjié, yě búyuàn jiāochū yí fèn fūyǎn de bàogào.', vi: 'Cô ấy thà bỏ thêm thời gian trau chuốt chi tiết chứ không chịu nộp bản báo cáo qua loa.' },
    ],
    commonMistake: {
      wrong: '我宁可看电影，也不吃饭。（Hai việc không có thế chọn bỏ dứt khoát）',
      right: '我宁可步行回家，也不在高峰期挤公交。',
      note: 'Vế A là phương án chịu thiệt nhỏ hơn nhưng được chọn; vế B là điều kiên quyết tránh.',
    },
    quiz: {
      prompt: 'Hoàn thiện câu: “他___慢一点写，___出现错别字。”',
      options: ['宁可...也不愿', '不仅...而且', '既...又'],
      answerIndex: 0,
      explanation: 'Thà viết chậm hơn chút chứ không để sai chữ Hán → 宁可...也不愿.',
    },
  },
  {
    id: 'g5-8',
    level: 5,
    pattern: '对...来说 / 在...看来',
    title: 'HSK 5 · Nêu góc nhìn lập luận 对...来说 & 在...看来',
    explanation: '对...来说 chỉ tác động đối với đối tượng nào đó; 在...看来 chỉ quan điểm chủ quan theo cách nhìn của ai đó.',
    examples: [
      { zh: '对初学者来说，建立稳定的听力习惯至关重要。', py: 'Duì chūxuézhě lái shuō, jiànlì wěndìng de tīnglì xíguàn zhìguān zhòngyào.', vi: 'Đối với người mới học, tạo thói quen nghe ổn định vô cùng quan trọng.' },
      { zh: '在专家看来，纸质书与电子书将会长期并存。', py: 'Zài zhuānjiā kànlái, zhǐzhìshū yǔ diànzǐshū jiāng huì chángqī bìngcún.', vi: 'Theo góc nhìn chuyên gia, sách giấy và sách điện tử sẽ tồn tại song song lâu dài.' },
    ],
    commonMistake: {
      wrong: '在学习汉语看来，词汇很重要。',
      right: '对学习汉语来说，词汇很重要。',
      note: 'Trong 在...看来, phần giữa phải là NGƯỜI/chủ thể có quan điểm (我, 专家, 很多年轻人).',
    },
    quiz: {
      prompt: 'Chọn cấu trúc đúng cho “Theo cách nhìn của tôi”:',
      options: ['在我看来', '对我看来说', '在我来说'],
      answerIndex: 0,
      explanation: 'Cụm cố định: 在我看来 hoặc 对我来说.',
    },
  },

  // HSK 6 (HSK Standard Course 6 & Hanban 语病)
  {
    id: 'g6-6',
    level: 6,
    pattern: '语病 · 句式杂糅 (Trộn lẫn hai khuôn câu)',
    title: 'HSK 6 · Nhận diện lỗi trộn khuôn câu (句式杂糅) chuẩn đề Hanban',
    explanation: 'Lỗi kinh điển trong 10 câu Đọc phần 1 HSK 6: gộp hai mẫu diễn đạt đúng thành một câu sai, ví dụ 原因是...造成的 (đúng: 原因是... hoặc 是由...造成的), 本着...为原则 (đúng: 本着...的原则 hoặc 以...为原则).',
    examples: [
      { zh: '事故的发生是由于操作失误造成的。（Đúng）', py: 'Shìgù de fāshēng shì yóuyú cāozuò shīwù zàochéng de.', vi: 'Sự cố xảy ra là do thao tác sai gây nên.' },
      { zh: '本着互利共赢的原则，双方签署了合作协议。（Đúng）', py: 'Běnzhe hùlì gòngyíng de yuánzé, shuāngfāng qiānshǔ le hézuò xiéyì.', vi: 'Trên tinh thần nguyên tắc đôi bên cùng có lợi, hai bên đã ký thỏa thuận hợp tác.' },
    ],
    commonMistake: {
      wrong: '这次失利的主要原因是由于准备不足导致的。',
      right: '这次失利的主要原因是准备不足。',
      note: 'Đã dùng 原因是... thì bỏ 由于...导致的; tránh chồng hai khuôn nhân quả.',
    },
    quiz: {
      prompt: 'Câu nào KHÔNG mắc lỗi trộn khuôn câu (句式杂糅)?',
      options: [
        '这本书的作者是由一位资深语言学家撰写的。',
        '该方案本着节约成本为原则进行设计。',
        '该项目以“修旧如旧”为原则，保留了街区原有风貌。',
      ],
      answerIndex: 2,
      explanation: 'A trộn 作者是... với 是由...撰写的; B trộn 本着...的原则 với 以...为原则; C chuẩn xác.',
    },
  },
  {
    id: 'g6-7',
    level: 6,
    pattern: '与其说 A，不如说 B',
    title: 'HSK 6 · Tinh chỉnh nhận định 与其说...不如说...',
    explanation: 'Cấu trúc nghị luận sắc bén cấp cao: “thay vì nói là A, chi bằng nói chính xác hơn là B”.',
    examples: [
      { zh: '与其说他在修表，不如说他在修复一段珍贵的家族记忆。', py: 'Yǔqí shuō tā zài xiūbiǎo, bùrú shuō tā zài xiūfù yí duàn zhēnguì de jiāzú jìyì.', vi: 'Thay vì nói ông đang sửa đồng hồ, chi bằng nói ông đang phục hồi ký ức quý giá của một gia đình.' },
    ],
    commonMistake: {
      wrong: '与其说他很聪明，不如说他很高。',
      right: '与其说他天赋异禀，不如说他十年如一日地自律。',
      note: 'Vế B phải đào sâu/chỉnh xác bản chất hơn vế A về cùng một hiện tượng.',
    },
    quiz: {
      prompt: 'Vế nào khớp nhất sau “与其说这是一场考试，”?',
      options: [
        '不如说这是一次检验自学方法的契机。',
        '所以大家都很早就起床了。',
        '虽然题目有点儿长。',
      ],
      answerIndex: 0,
      explanation: 'Cặp cố định 与其说...，不如说... nâng tầm góc nhìn về cùng sự việc.',
    },
  },
  {
    id: 'g6-8',
    level: 6,
    pattern: '鉴于 + Căn cứ / Hoàn cảnh khách quan，+ Quyết định / Biện pháp',
    title: 'HSK 6 · Dẫn căn cứ hành chính – học thuật với 鉴于 (jiànyú)',
    explanation: 'Từ nối văn viết trang trọng nghĩa là “xét thấy / căn cứ vào tình hình...”. Rất thường gặp trong thông báo, xã luận và phần Đọc hiểu HSK 6.',
    examples: [
      { zh: '鉴于近期报名人数持续攀升，考点决定增设两个周末场次。', py: 'Jiànyú jìnqī bàomíng rénshù chíxù pānshēng, kǎodiǎn juédìng zēngshè liǎng gè zhōumò chǎngcì.', vi: 'Xét thấy lượng thí sinh đăng ký gần đây liên tục tăng mạnh, điểm thi quyết định mở thêm hai ca cuối tuần.' },
    ],
    commonMistake: {
      wrong: '鉴于明天下雨，所以我们不去玩儿。（Khẩu ngữ quá đời thường）',
      right: '鉴于极端天气预警，户外比赛将延期举行。',
      note: '鉴于 dùng trong văn viết trang trọng và KHÔNG lặp thêm 所以 ở vế sau.',
    },
    quiz: {
      prompt: 'Chọn câu dùng 鉴于 chuẩn văn viết HSK 6:',
      options: [
        '鉴于以上数据分析，专家组提出了三项改进建议。',
        '鉴于我很饿，所以我现在去吃米饭。',
        '鉴于虽然很难，但是我喜欢。',
      ],
      answerIndex: 0,
      explanation: '鉴于 đi với ngữ cảnh trang trọng và không đi kèm 所以.',
    },
  },
];
