import type { GrammarPoint } from '../types';

export const GRAMMAR_BANK: GrammarPoint[] = [
  // HSK 1
  {
    id: 'g1-1',
    level: 1,
    pattern: 'Chủ ngữ + 是 + Danh từ',
    title: 'Câu định nghĩa với 是 (shì)',
    explanation: 'Dùng để giới thiệu danh tính, nghề nghiệp hoặc quốc tịch. Không dùng 是 trực tiếp trước tính từ đơn (như 很高兴).',
    examples: [
      { zh: '我是越南学生。', py: 'Wǒ shì Yuènán xuésheng.', vi: 'Tôi là học sinh Việt Nam.' },
      { zh: '他不是医生，他是老师。', py: 'Tā bú shì yīshēng, tā shì lǎoshī.', vi: 'Anh ấy không phải bác sĩ, anh ấy là giáo viên.' },
    ],
    commonMistake: {
      wrong: '今天是很好。',
      right: '今天天气很好。',
      note: 'Trước tính từ dùng phó từ mức độ (很, 非常), không thêm 是.',
    },
    quiz: {
      prompt: 'Chọn câu đúng ngữ pháp HSK 1:',
      options: ['我是很高兴。', '她是我的汉语老师。', '今天是不冷。'],
      answerIndex: 1,
      explanation: '是 nối chủ ngữ với cụm danh từ 我的汉语老师.',
    },
  },
  {
    id: 'g1-2',
    level: 1,
    pattern: 'Chủ ngữ + 在 + Địa điểm + Động từ',
    title: 'Trạng ngữ nơi chốn đặt TRƯỚC động từ',
    explanation: 'Khác tiếng Việt ("đọc sách ở thư viện"), trong tiếng Trung cụm 在 + địa điểm đặt trước hành động.',
    examples: [
      { zh: '我在图书馆看书。', py: 'Wǒ zài túshūguǎn kànshū.', vi: 'Tôi đọc sách ở thư viện.' },
      { zh: '妈妈在厨房做饭。', py: 'Māma zài chúfáng zuòfàn.', vi: 'Mẹ nấu cơm ở trong bếp.' },
    ],
    commonMistake: {
      wrong: '我学习汉语在北京。',
      right: '我在北京学习汉语。',
      note: 'Luôn đưa cụm 在北京 lên trước động từ 学习.',
    },
    quiz: {
      prompt: 'Sắp xếp đúng: 我 / 吃饭 / 在学校',
      options: ['我吃饭在学校。', '我在学校吃饭。', '在学校吃饭我。'],
      answerIndex: 1,
      explanation: 'Trật tự chuẩn: Chủ ngữ + 在 + Địa điểm + Động từ.',
    },
  },
  {
    id: 'g1-3',
    level: 1,
    pattern: 'Câu trần thuật + 吗？ / Từ để hỏi (什么、哪儿、几)',
    title: 'Đặt câu hỏi cơ bản',
    explanation: 'Thêm 吗 cuối câu trần thuật để hỏi Có/Không. Nếu trong câu đã có từ để hỏi như 什么, 谁, 哪儿 thì KHÔNG thêm 吗.',
    examples: [
      { zh: '你喜欢喝茶吗？', py: 'Nǐ xǐhuan hē chá ma?', vi: 'Bạn có thích uống trà không?' },
      { zh: '你叫什么名字？', py: 'Nǐ jiào shénme míngzi?', vi: 'Bạn tên là gì?' },
    ],
    commonMistake: {
      wrong: '你去哪儿吗？',
      right: '你去哪儿？',
      note: 'Đã có từ nghi vấn 哪儿 nên không đặt 吗 ở cuối câu.',
    },
    quiz: {
      prompt: 'Chọn câu hỏi đúng:',
      options: ['你喝什么茶吗？', '你喝什么茶？', '什么你喝茶？'],
      answerIndex: 1,
      explanation: 'Câu dùng đại từ nghi vấn 什么 không đi kèm trợ từ 吗.',
    },
  },

  // HSK 2
  {
    id: 'g2-1',
    level: 2,
    pattern: 'A + 比 + B + Tính từ (+ mức độ cụ thể)',
    title: 'Câu so sánh hơn với 比 (bǐ)',
    explanation: 'Dùng so sánh A hơn B về một đặc điểm. Không dùng 很 hoặc 非常 trước tính từ trong câu 比; thay vào đó dùng 一点儿, 得多 ở sau tính từ.',
    examples: [
      { zh: '今天比昨天冷一点儿。', py: 'Jīntiān bǐ zuótiān lěng yìdiǎnr.', vi: 'Hôm nay lạnh hơn hôm qua một chút.' },
      { zh: '坐地铁比坐公共汽车快得多。', py: 'Zuò dìtiě bǐ zuò gōnggòng qìchē kuài de duō.', vi: 'Đi tàu điện ngầm nhanh hơn đi xe buýt nhiều.' },
    ],
    commonMistake: {
      wrong: '哥哥比我很高。',
      right: '哥哥比我高很多。',
      note: 'Cấm dùng 很 trước tính từ trong câu 比; đưa 很多 hoặc 得多 ra sau tính từ.',
    },
    quiz: {
      prompt: 'Chọn câu so sánh chuẩn HSK 2:',
      options: ['这件衣服比那件很便宜。', '这件衣服比那件便宜得多。', '这件衣服便宜比那件。'],
      answerIndex: 1,
      explanation: 'Mức độ chênh lệch lớn đặt sau tính từ: 便宜得多.',
    },
  },
  {
    id: 'g2-2',
    level: 2,
    pattern: 'Chủ ngữ + 正在 + Động từ (+ Tân ngữ) + 呢',
    title: 'Hành động đang diễn ra với 正在...呢',
    explanation: 'Biểu thị hành động đang xảy ra tại thời điểm nói. Dạng phủ định dùng 没在, không dùng 不正在.',
    examples: [
      { zh: '我正在听中文广播呢。', py: 'Wǒ zhèngzài tīng Zhōngwén guǎngbō ne.', vi: 'Tôi đang nghe đài phát thanh tiếng Trung.' },
      { zh: '外面正在下雨，别忘了带伞。', py: 'Wàimiàn zhèngzài xiàyǔ, bié wàng le dài sǎn.', vi: 'Bên ngoài đang mưa, đừng quên mang ô.' },
    ],
    commonMistake: {
      wrong: '他不正在看电视。',
      right: '他没在看电视。',
      note: 'Phủ định trạng thái đang tiếp diễn dùng 没(有)在.',
    },
    quiz: {
      prompt: 'Phủ định câu “他正在复习生词”:',
      options: ['他不正在复习生词。', '他没在复习生词。', '他正在不复习生词。'],
      answerIndex: 1,
      explanation: 'Dùng 没在 thay cho 正在 khi phủ định.',
    },
  },
  {
    id: 'g2-3',
    level: 2,
    pattern: 'Động từ + 过 + Tân ngữ',
    title: 'Trải nghiệm trong quá khứ với 过 (guo)',
    explanation: 'Nhấn mạnh từng có trải nghiệm nào đó trước đây. Phủ định dùng 没 + Động từ + 过 (giữ nguyên 过).',
    examples: [
      { zh: '我去过两次北京。', py: 'Wǒ qùguo liǎng cì Běijīng.', vi: 'Tôi đã từng đi Bắc Kinh hai lần.' },
      { zh: '我还没吃过北京烤鸭。', py: 'Wǒ hái méi chīguo Běijīng kǎoyā.', vi: 'Tôi vẫn chưa từng ăn vịt quay Bắc Kinh.' },
    ],
    commonMistake: {
      wrong: '我没去北京过。',
      right: '我没去过北京。',
      note: 'Trợ từ 过 bám ngay sau động từ 去, không đặt cuối câu.',
    },
    quiz: {
      prompt: 'Điền dạng đúng cho “Tôi chưa từng xem bộ phim đó”:',
      options: ['我不看过那个电影。', '我没看过那个电影。', '我没看那个电影过。'],
      answerIndex: 1,
      explanation: 'Phủ định trải nghiệm: 没 + Động từ + 过.',
    },
  },

  // HSK 3
  {
    id: 'g3-1',
    level: 3,
    pattern: 'Chủ ngữ + 把 + Tân ngữ xác định + Động từ + Thành phần khác',
    title: 'Câu chữ 把 (bǎ) nhấn mạnh tác động',
    explanation: 'Đưa đối tượng chịu tác động lên trước động từ. Sau động từ BẮT BUỘC có thành phần bổ sung (了, bổ ngữ kết quả, phương hướng, địa điểm...).',
    examples: [
      { zh: '请把生词本放在桌子上。', py: 'Qǐng bǎ shēngcíběn fàng zài zhuōzi shàng.', vi: 'Xin hãy đặt sổ từ mới lên bàn.' },
      { zh: '我已经把作业写完了。', py: 'Wǒ yǐjīng bǎ zuòyè xiěwán le.', vi: 'Tôi đã làm xong bài tập rồi.' },
    ],
    commonMistake: {
      wrong: '我把书看。',
      right: '我把书看完了。',
      note: 'Động từ trong câu chữ 把 không đứng trơ một mình; cần thêm 完, 好, 掉 hoặc cụm kết quả.',
    },
    quiz: {
      prompt: 'Chọn câu chữ 把 đúng:',
      options: ['请把门关。', '请把门关上。', '请关把门上。'],
      answerIndex: 1,
      explanation: 'Động từ 关 đi kèm bổ ngữ kết quả 上 tạo câu chữ 把 hoàn chỉnh.',
    },
  },
  {
    id: 'g3-2',
    level: 3,
    pattern: '越 A 越 B',
    title: 'Càng... càng... (越...越...)',
    explanation: 'Diễn tả mức độ B thay đổi tỷ lệ thuận theo sự biến đổi của A.',
    examples: [
      { zh: '汉语越学越有意思。', py: 'Hànyǔ yuè xué yuè yǒu yìsi.', vi: 'Tiếng Trung càng học càng thấy thú vị.' },
      { zh: '雨越下越大了。', py: 'Yǔ yuè xià yuè dà le.', vi: 'Mưa rơi càng lúc càng to rồi.' },
    ],
    commonMistake: {
      wrong: '越看书越很清楚。',
      right: '越看书越清楚。',
      note: 'Bản thân 越 đã mang nghĩa mức độ nên không thêm 很 hay 非常 sau 越.',
    },
    quiz: {
      prompt: 'Chọn câu dùng 越...越... chuẩn:',
      options: ['他跑得越快越很累。', '汉字越练写得越好看。', '越天气冷越我喜欢喝茶。'],
      answerIndex: 1,
      explanation: 'Chủ ngữ chung 汉字 đứng đầu câu, tiếp theo là 越练...越好看.',
    },
  },
  {
    id: 'g3-3',
    level: 3,
    pattern: '如果...，就...',
    title: 'Câu điều kiện giả thiết 如果...就...',
    explanation: 'Nối mệnh đề giả thiết và kết quả. Nếu hai vế cùng chủ ngữ, chủ ngữ đứng trước hoặc sau 如果; 就 luôn đứng ngay trước động từ vế hai.',
    examples: [
      { zh: '如果明天不下雨，我们就去爬山。', py: 'Rúguǒ míngtiān bú xiàyǔ, wǒmen jiù qù páshān.', vi: 'Nếu ngày mai không mưa, chúng tôi sẽ đi leo núi.' },
      { zh: '如果你有不懂的词，就查词典。', py: 'Rúguǒ nǐ yǒu bù dǒng de cí, jiù chá cídiǎn.', vi: 'Nếu bạn có từ không hiểu thì tra từ điển.' },
    ],
    commonMistake: {
      wrong: '如果我早起，就我跑步。',
      right: '如果我早起，我就去跑步。',
      note: 'Phó từ 就 luôn đặt SAU chủ ngữ vế hai (我就), không đặt trước chủ ngữ.',
    },
    quiz: {
      prompt: 'Chọn vị trí đúng của 就:',
      options: ['如果你努力，就你会通过考试。', '如果你努力，你就会通过考试。', '如果努力你，你会通过就考试。'],
      answerIndex: 1,
      explanation: 'Phó từ 就 phải đặt sau chủ ngữ 你 của vế sau.',
    },
  },

  // HSK 4
  {
    id: 'g4-1',
    level: 4,
    pattern: '不仅...，而且...',
    title: 'Câu tăng tiến 不仅...而且... (Không những... mà còn...)',
    explanation: 'Cùng chủ ngữ: đặt chủ ngữ trước 不仅. Khác chủ ngữ: đặt mỗi chủ ngữ ngay sau 不仅 và 而且.',
    examples: [
      { zh: '这款工具不仅能查生词，而且能检查作文格式。', py: 'Zhè kuǎn gōngjù bùjǐn néng chá shēngcí, érqiě néng jiǎnchá zuòwén géshì.', vi: 'Công cụ này không chỉ tra được từ mới mà còn kiểm tra được bố cục bài viết.' },
      { zh: '不仅学生喜欢这个活动，而且老师也很支持。', py: 'Bùjǐn xuésheng xǐhuan zhège huódòng, érqiě lǎoshī yě hěn zhīchí.', vi: 'Không chỉ học sinh thích hoạt động này mà giáo viên cũng rất ủng hộ.' },
    ],
    commonMistake: {
      wrong: '不仅他会说英语，而且会说汉语。',
      right: '他不仅会说英语，而且会说汉语。',
      note: 'Cùng một chủ ngữ 他 thì phải đưa 他 ra trước 不仅.',
    },
    quiz: {
      prompt: 'Câu nào đúng khi hai vế có CÙNG chủ ngữ?',
      options: ['不仅她字写得漂亮，而且口语很流利。', '她不仅字写得漂亮，而且口语很流利。', '她不仅字写得漂亮，所以口语很流利。'],
      answerIndex: 1,
      explanation: 'Cùng chủ ngữ 她 → đặt 她 trước 不仅.',
    },
  },
  {
    id: 'g4-2',
    level: 4,
    pattern: '只要...，就... vs 只有...，才...',
    title: 'Phân biệt điều kiện đủ (只要...就) và điều kiện duy nhất (只有...才)',
    explanation: '只要...就 nhấn mạnh chỉ cần đáp ứng điều kiện là đủ. 只有...才 nhấn mạnh đây là điều kiện duy nhất bắt buộc.',
    examples: [
      { zh: '只要坚持阅读，语感就会慢慢提高。', py: 'Zhǐyào jiānchí yuèdú, yǔgǎn jiù huì mànmàn tígāo.', vi: 'Chỉ cần kiên trì đọc, cảm giác ngôn ngữ sẽ dần nâng cao.' },
      { zh: '只有通过系统练习，才能写出地道句子。', py: 'Zhǐyǒu tōngguò xìtǒng liànxí, cái néng xiěchū dìdao jùzi.', vi: 'Chỉ có thông qua luyện tập có hệ thống mới viết được câu tự nhiên.' },
    ],
    commonMistake: {
      wrong: '只有努力学习，就会取得好成绩。',
      right: '只有努力学习，才会取得好成绩。',
      note: 'Không ghép chéo 只有 với 就; cặp cố định là 只要...就 và 只有...才.',
    },
    quiz: {
      prompt: 'Điền cặp liên từ đúng: “___多开口说，___能克服紧张。”',
      options: ['只有...就', '只有...才', '只要...才'],
      answerIndex: 1,
      explanation: '只有 luôn đi cùng 才.',
    },
  },
  {
    id: 'g4-3',
    level: 4,
    pattern: '被 / 让 / 叫 + (Tác nhân) + Động từ + Thành phần bổ sung',
    title: 'Câu bị động với 被 (bèi)',
    explanation: 'Biểu thị chủ ngữ chịu tác động. Giống câu 把, sau động từ phải có thành phần bổ sung (了, bổ ngữ kết quả, địa điểm...).',
    examples: [
      { zh: '那篇优秀作文被老师贴在了教室墙上。', py: 'Nà piān yōuxiù zuòwén bèi lǎoshī tiē zài le jiàoshì qiáng shàng.', vi: 'Bài văn xuất sắc đó đã được thầy dán lên tường lớp học.' },
      { zh: '原定计划被突如其来的大雨打乱了。', py: 'Yuándìng jìhuà bèi tūrúqílái de dàyǔ dǎluàn le.', vi: 'Kế hoạch ban đầu bị trận mưa lớn bất ngờ làm xáo trộn.' },
    ],
    commonMistake: {
      wrong: '杯子被他没打破。',
      right: '杯子没被他打破。',
      note: 'Phó từ phủ định 没 hoặc động từ năng nguyện phải đặt TRƯỚC 被.',
    },
    quiz: {
      prompt: 'Chọn vị trí phủ định đúng trong câu bị động:',
      options: ['问题被大家没解决。', '问题没被大家解决。', '问题被没大家解决。'],
      answerIndex: 1,
      explanation: 'Phủ định 没 đặt trước giới từ 被.',
    },
  },

  // HSK 5
  {
    id: 'g5-1',
    level: 5,
    pattern: '与其 A，不如 B',
    title: 'Thà B còn hơn A (与其...不如...)',
    explanation: 'Rất đắt giá trong bài luận HSK 5: so sánh hai phương án, phủ định phương án A và đề xuất phương án B hiệu quả hơn.',
    examples: [
      { zh: '与其死记硬背单词表，不如在阅读语境中积累词汇。', py: 'Yǔqí sǐjì yìngbèi dāncíbiǎo, bùrú zài yuèdú yǔjìng zhōng jīlěi cíhuì.', vi: 'Thay vì học vẹt bảng từ, chi bằng tích lũy từ vựng trong ngữ cảnh đọc.' },
      { zh: '与其抱怨时间不够，不如先关掉手机专注半小时。', py: 'Yǔqí bàoyuàn shíjiān búgòu, bùrú xiān guāndiào shǒujī zhuānzhù bàn xiǎoshí.', vi: 'Thay vì than thiếu thời gian, thà tắt điện thoại tập trung nửa tiếng trước.' },
    ],
    commonMistake: {
      wrong: '与其学习很重要，不如休息也重要。',
      right: '与其盲目熬夜，不如提高白天的效率。',
      note: 'Vế A và vế B phải có quan hệ chọn B bỏ A, không phải hai ý song song.',
    },
    quiz: {
      prompt: 'Chọn câu vận dụng 与其...不如... tự nhiên nhất:',
      options: ['与其我喜欢喝茶，不如他喜欢喝咖啡。', '与其盲目刷题，不如认真分析错题原因。', '与其天气很好，不如我们去公园。'],
      answerIndex: 1,
      explanation: 'Đối lập rõ phương án kém hiệu quả (盲目刷题) và phương án nên chọn (分析错题原因).',
    },
  },
  {
    id: 'g5-2',
    level: 5,
    pattern: '之所以 + Kết quả，是因为 + Nguyên nhân',
    title: 'Đảo nhấn nguyên nhân 之所以...是因为...',
    explanation: 'Đặt kết quả lên trước để tạo điểm nhấn nghị luận, rồi giải thích nguyên nhân phía sau. Rất phù hợp câu chủ đề đoạn văn 80 chữ HSK 5.',
    examples: [
      { zh: '他之所以能高分通过五级，是因为坚持每天精读一篇文章。', py: 'Tā zhīsuǒyǐ néng gāofēn tōngguò wǔjí, shì yīnwèi jiānchí měitiān jīngdú yì piān wénzhāng.', vi: 'Sở dĩ anh ấy đỗ HSK 5 điểm cao là vì kiên trì đọc sâu một bài mỗi ngày.' },
    ],
    commonMistake: {
      wrong: '之所以因为下雨，所以我们推迟了比赛。',
      right: '之所以推迟比赛，是因为突降大雨。',
      note: 'Vế 之所以 chứa KẾT QUẢ, không ghép 之所以 chung với 因为 trong cùng một vế.',
    },
    quiz: {
      prompt: 'Chọn câu đúng cấu trúc 之所以...是因为...:',
      options: ['之所以努力，是因为成功。', '之所以取得进步，是因为方法得当。', '之所以因为太忙，是因为没去。'],
      answerIndex: 1,
      explanation: 'Vế đầu nêu kết quả (取得进步), vế sau nêu nguyên nhân (方法得当).',
    },
  },
  {
    id: 'g5-3',
    level: 5,
    pattern: '随着 + Quá trình biến đổi + ，+ Kết quả tương ứng',
    title: 'Cùng với sự thay đổi... 随着 (suízhe)',
    explanation: 'Mở đầu mạch văn nghị luận tự nhiên cho bài viết HSK 5. Tránh dùng 随着 kèm một mệnh đề có chủ ngữ tách biệt gây lỗi thiếu chủ ngữ câu chính.',
    examples: [
      { zh: '随着生活节奏加快，许多人开始重视情绪管理。', py: 'Suízhe shēnghuó jiézòu jiākuài, xǔduō rén kāishǐ zhòngshì qíngxù guǎnlǐ.', vi: 'Cùng với nhịp sống nhanh hơn, nhiều người bắt đầu coi trọng quản lý cảm xúc.' },
    ],
    commonMistake: {
      wrong: '随着科技的发展，使人们沟通更方便了。',
      right: '随着科技的发展，人们沟通更方便了。',
      note: 'Đã dùng 随着... ở đầu câu thì KHÔNG thêm 使 ở vế sau (gây câu khuyết chủ ngữ — lỗi kinh điển HSK 5–6).',
    },
    quiz: {
      prompt: 'Câu nào KHÔNG mắc lỗi khuyết chủ ngữ?',
      options: ['随着阅读量的增加，让他的写作水平提高了。', '随着阅读量的增加，他的写作水平提高了。', '随着阅读量的增加，使写作水平提高。'],
      answerIndex: 1,
      explanation: 'Bỏ 让/使 để 他的写作水平 làm chủ ngữ rõ ràng.',
    },
  },

  // HSK 6
  {
    id: 'g6-1',
    level: 6,
    pattern: 'Nhận diện 语病: 搭配不当 (Kết hợp từ sai) & 成分残缺 (Khuyết thành phần)',
    title: 'Chẩn đoán lỗi ngữ pháp (语病) HSK 6 phần Đọc 1',
    explanation: 'Hai dạng lỗi phổ biến nhất trong HSK 6: (1) động từ – tân ngữ không tương thích (ví dụ 提高...习惯 sai, phải là 养成...习惯); (2) dùng song song giới từ đầu câu và 使/让 làm câu mất chủ ngữ.',
    examples: [
      { zh: '通过这次调研，我们发现了问题所在。（Đúng）', py: 'Tōngguò zhè cì diàoyán, wǒmen fāxiàn le wèntí suǒzài.', vi: 'Thông qua khảo sát lần này, chúng tôi phát hiện ra mấu chốt vấn đề.' },
      { zh: '大家应该养成节约用水的良好习惯。（Đúng）', py: 'Dàjiā yīnggāi yǎngchéng jiéyuē yòngshuǐ de liánghǎo xíguàn.', vi: 'Mọi người nên hình thành thói quen tốt tiết kiệm nước.' },
    ],
    commonMistake: {
      wrong: '通过这次培训，使我提高了很多学习习惯。',
      right: '通过这次培训，我养成了良好的学习习惯。',
      note: 'Sửa đồng thời hai lỗi: bỏ 使 để khôi phục chủ ngữ 我, và đổi 提高 thành 养成 cho 习惯.',
    },
    quiz: {
      prompt: 'Chọn câu KHÔNG mắc lỗi 语病 (chuẩn HSK 6):',
      options: [
        '经过半年努力，使她的汉语水平大幅提高。',
        '能否坚持每天阅读，是提高写作能力的关键。',
        '阅读不仅能拓宽视野，还能提升语言表达能力。',
      ],
      answerIndex: 2,
      explanation: 'Câu A khuyết chủ ngữ (经过...使); câu B lỗi một mặt – hai mặt (能否 vs 提高); câu C đúng trọn vẹn.',
    },
  },
  {
    id: 'g6-2',
    level: 6,
    pattern: '两面配两面 (Hai mặt tương ứng hai mặt)',
    title: 'Tránh lỗi đối xứng một mặt – hai mặt (一面对两面)',
    explanation: 'Nếu vế trước có 能否, 是否, 好坏, 高低 (hai mặt), vế sau phải có yếu tố hai mặt tương ứng hoặc đổi vế trước thành một mặt khẳng định.',
    examples: [
      { zh: '能否保持专注，直接决定学习效率的高低。', py: 'Néngfǒu bǎochí zhuānzhù, zhíjiē juédìng xuéxí xiàolǜ de gāodī.', vi: 'Có giữ được tập trung hay không quyết định trực tiếp hiệu suất cao hay thấp.' },
    ],
    commonMistake: {
      wrong: '是否认真审题，是写好缩写文章的保证。',
      right: '认真审题，是写好缩写文章的保证。',
      note: 'Vế sau chỉ có mặt tích cực (写好), nên bỏ 是否 ở vế trước.',
    },
    quiz: {
      prompt: 'Câu nào mắc lỗi “một mặt – hai mặt”?',
      options: [
        '勤奋练习是掌握外语的基础。',
        '心态是否平稳，影响着临场发挥的正常。',
        '心态是否平稳，决定着临场发挥的好坏。',
      ],
      answerIndex: 1,
      explanation: '是否平稳 (2 mặt) không khớp với 正常 (1 mặt); cần đổi thành 好坏 hoặc bỏ 是否.',
    },
  },
  {
    id: 'g6-3',
    level: 6,
    pattern: 'Chuyển lời thoại trực tiếp → gián tiếp trong bài 缩写 HSK 6',
    title: 'Kỹ thuật chuyển ngôi và rút gọn đối thoại khi viết 缩写',
    explanation: 'Trong bài tóm tắt HSK 6 (400 chữ), không chép nguyên văn hội thoại dài dòng. Hãy chuyển sang ngôi thứ ba, lược bỏ lời cảm thán và giữ nguyên động cơ – hành động – kết quả.',
    examples: [
      { zh: '原文：母亲笑着对他说：“别灰心，你只要把基本功练扎实，迟早会成功。” → 缩写：母亲鼓励他打牢基本功，不要灰心。', py: 'Mǔqīn gǔlì tā dǎláo jīběngōng, búyào huīxīn.', vi: 'Rút gọn từ 30 chữ xuống 14 chữ mà giữ trọn ý cốt lõi.' },
    ],
    commonMistake: {
      wrong: 'Tôi thấy câu chuyện này rất cảm động và dạy cho chúng ta bài học sâu sắc...',
      right: 'Giữ nguyên giọng kể khách quan của văn bản gốc, không thêm bình luận chủ quan ở cuối bài 缩写.',
      note: 'Quy định HSK 6 缩写: chỉ tóm tắt lại nội dung gốc, không viết bài cảm nghĩ.',
    },
    quiz: {
      prompt: 'Nguyên tắc nào ĐÚNG khi viết bài tóm tắt HSK 6 (缩写)?',
      options: [
        'Viết thêm 1 đoạn cảm nhận cá nhân ở cuối bài.',
        'Đổi tên nhân vật cho dễ nhớ hơn.',
        'Giữ đúng nhân vật, mạch sự kiện chính và chuyển đối thoại dài sang lời kể gián tiếp.',
      ],
      answerIndex: 2,
      explanation: 'HSK 6 缩写 yêu cầu trung thành với nguyên tác, không tự ý bình luận hay sửa nhân vật.',
    },
  },
];
