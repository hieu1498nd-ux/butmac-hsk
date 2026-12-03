import type { WritingPrompt } from '../types';

export const WRITING_PROMPTS: WritingPrompt[] = [
  // HSK 1
  {
    id: 'w1-1',
    level: 1,
    kind: 'order',
    title: 'HSK 1 · Ghép câu giới thiệu bản thân',
    instruction: 'Sắp xếp các từ cho sẵn thành câu đúng ngữ pháp, sau đó tự gõ thêm 1 câu giới thiệu tên hoặc sở thích của bạn.',
    scrambledParts: ['我', '在学校', '每天', '学习', '汉语', '。'],
    keywords: ['学习', '汉语'],
    minChars: 8,
    maxChars: 35,
    suggestedMinutes: 5,
    sampleAnswer: '　　我每天在学校学习汉语。我也很喜欢写汉字。',
    sampleNote: 'Trạng ngữ thời gian (每天) và địa điểm (在学校) luôn đứng trước động từ 学习.',
    rubricChecks: [
      'Đặt đúng thứ tự Chủ ngữ + Thời gian + 在 + Địa điểm + Động từ',
      'Dùng dấu chấm tròn tiếng Trung (。)',
      'Đoạn văn lùi đầu dòng 2 ô đúng chuẩn giấy ô vuông',
    ],
  },
  {
    id: 'w1-2',
    level: 1,
    kind: 'sentence',
    title: 'HSK 1 · Viết lời nhắn ngắn cho bạn',
    instruction: 'Dùng từ khóa bên dưới viết 2–3 câu ngắn rủ bạn cuối tuần uống trà hoặc đọc sách.',
    keywords: ['今天', '喜欢', '朋友'],
    minChars: 12,
    maxChars: 45,
    suggestedMinutes: 6,
    sampleAnswer: '　　你好！今天天气很好。我和朋友都喜欢在书店看书、喝热茶。',
    sampleNote: 'Câu ngắn gọn, dùng đủ 3 từ khóa và ngắt câu rõ ràng.',
    rubricChecks: [
      'Dùng đủ cả 3 từ khóa trong bài',
      'Không viết sai chữ Hán cơ bản',
      'Dùng dấu câu toàn góc tiếng Trung',
    ],
  },

  // HSK 2
  {
    id: 'w2-1',
    level: 2,
    kind: 'order',
    title: 'HSK 2 · Luyện câu so sánh chữ 比',
    instruction: 'Sắp xếp các mảnh từ thành câu đúng rồi viết thêm 1 câu so sánh thời tiết hoặc phương tiện đi lại.',
    scrambledParts: ['坐地铁', '比', '坐公共汽车', '快得多', '。'],
    keywords: ['比', '方便'],
    minChars: 14,
    maxChars: 55,
    suggestedMinutes: 8,
    sampleAnswer: '　　坐地铁比坐公共汽车快得多。现在我家附近有地铁站，上班非常方便。',
    sampleNote: 'Trong câu chữ 比 không thêm 很 trước tính từ; dùng 得多 ở sau tính từ.',
    rubricChecks: [
      'Câu chữ 比 không dùng 很 trước tính từ',
      'Sử dụng đủ từ khóa yêu cầu',
      'Lùi đầu dòng 2 ô chuẩn 方格纸',
    ],
  },
  {
    id: 'w2-2',
    level: 2,
    kind: 'sentence',
    title: 'HSK 2 · Kế hoạch cuối tuần',
    instruction: 'Viết đoạn 25–50 chữ kể dự định cuối tuần của bạn bằng 3 từ khóa cho sẵn.',
    keywords: ['准备', '希望', '休息'],
    minChars: 25,
    maxChars: 60,
    suggestedMinutes: 10,
    sampleAnswer: '　　这周工作很忙，周末我准备在家好好休息。星期天下午，我希望和同学一起复习汉语，准备下个月的考试。',
    sampleNote: 'Mạch thời gian rõ ràng: cuối tuần nghỉ ngơi → chiều Chủ nhật ôn thi.',
    rubricChecks: [
      'Độ dài đạt từ 25 chữ Hán trở lên',
      'Dùng đúng ngữ cảnh cả 3 từ khóa',
      'Dấu câu toàn góc, không để dấu câu đầu dòng',
    ],
  },

  // HSK 3
  {
    id: 'w3-1',
    level: 3,
    kind: 'order',
    title: 'HSK 3 · Sắp xếp câu chữ 把 (连词成句)',
    instruction: 'Sắp xếp chính xác câu chữ 把, sau đó viết tiếp 1–2 câu nói về thói quen ôn bài của bạn.',
    scrambledParts: ['我', '已经', '把', '今天的生词', '复习完了', '。'],
    keywords: ['把', '习惯', '复习'],
    minChars: 25,
    maxChars: 75,
    suggestedMinutes: 10,
    sampleAnswer: '　　我已经把今天的生词复习完了。每天睡前复习二十分钟是我的好习惯，这样汉字记得更清楚。',
    sampleNote: 'Động từ sau 把 phải có bổ ngữ kết quả (复习完了).',
    rubricChecks: [
      'Cấu trúc 把 + tân ngữ xác định + động từ + thành phần bổ sung',
      'Dùng trọn vẹn từ khóa 习惯 và 复习',
      'Bố cục giấy ô vuông không lỗi lùi dòng',
    ],
  },
  {
    id: 'w3-2',
    level: 3,
    kind: 'sentence',
    title: 'HSK 3 · Phương pháp cải thiện tiếng Trung',
    instruction: 'Viết đoạn ngắn 40–70 chữ nêu cách nâng cao kỹ năng đọc hoặc viết của bạn.',
    keywords: ['提高', '办法', '认真'],
    minChars: 40,
    maxChars: 80,
    suggestedMinutes: 12,
    sampleAnswer: '　　想提高汉语水平，找到适合自己的办法很重要。我每天认真读一篇短文，把不懂的句子记在本子上。坚持三个月以后，我发现阅读速度明显快多了。',
    sampleNote: 'Có câu chủ đề, ví dụ hành động cụ thể và kết quả.',
    rubricChecks: [
      'Đạt tối thiểu 40 chữ Hán',
      'Có liên kết giữa câu mở đầu và ví dụ thực tế',
      'Không mắc lỗi dấu câu ASCII',
    ],
  },

  // HSK 4
  {
    id: 'w4-1',
    level: 4,
    kind: 'sentence',
    title: 'HSK 4 · Đặt câu hoàn chỉnh theo cặp từ khóa',
    instruction: 'Kết hợp 3 từ khóa để viết một đoạn hoàn chỉnh 55–90 chữ, có dùng ít nhất 1 liên từ ghép (不仅...而且 hoặc 只要...就).',
    keywords: ['坚持', '积累', '效果'],
    minChars: 55,
    maxChars: 100,
    suggestedMinutes: 15,
    sampleAnswer: '　　学语言没有一步登天的捷径，只要每天坚持阅读和写作，词汇和语感就会慢慢积累起来。我每周把写过的短文重新修改一遍，不仅减少了语法错误，而且表达越来越自然，效果十分明显。',
    sampleNote: 'Vận dụng cả 只要...就 và 不仅...而且 với chủ ngữ nhất quán.',
    rubricChecks: [
      'Có mặt đầy đủ 3 từ khóa 坚持, 积累, 效果',
      'Vận dụng chính xác ít nhất 1 cặp liên từ HSK 4',
      'Đạt 55–100 chữ Hán và lùi 2 ô đầu đoạn',
    ],
  },
  {
    id: 'w4-2',
    level: 4,
    kind: 'order',
    title: 'HSK 4 · Biến đổi câu & quản lý áp lực',
    instruction: 'Sắp xếp câu chủ đề rồi triển khai thêm 2 câu phân tích cách biến áp lực thành động lực.',
    scrambledParts: ['合理安排时间', '不仅能', '减少压力', '，而且能', '提高学习效率', '。'],
    keywords: ['安排', '压力', '态度'],
    minChars: 50,
    maxChars: 95,
    suggestedMinutes: 14,
    sampleAnswer: '　　合理安排时间不仅能减少压力，而且能提高学习效率。面对即将到来的考试，我们应当保持积极的态度，每天按计划复习，这样走进考场时才会从容不迫。',
    sampleNote: 'Dùng chủ ngữ chung 合理安排时间 đặt trước 不仅.',
    rubricChecks: [
      'Đúng trật tự 不仅...而且 cùng chủ ngữ',
      'Đủ 3 từ khóa 安排, 压力, 态度',
      'Không mắc lỗi dấu câu nửa góc',
    ],
  },

  // HSK 5
  {
    id: 'w5-1',
    level: 5,
    kind: 'paragraph',
    title: 'HSK 5 · Viết đoạn văn 80 chữ từ 5 từ khóa (Phần Viết câu 99)',
    instruction: 'Dùng TẤT CẢ 5 từ khóa cho sẵn viết 1 đoạn văn mạch lạc khoảng 80 chữ Hán trên giấy ô vuông 方格纸 (có thể đổi thứ tự từ khóa).',
    keywords: ['平衡', '效率', '启发', '保持', '克服'],
    minChars: 75,
    maxChars: 115,
    suggestedMinutes: 20,
    sampleAnswer: '　　前段时间，我为了备考每天熬夜刷题，结果效率不升反降。一次与老师的交流给了我很大启发：与其盲目加班，不如学会平衡学习与休息。我开始制定清晰的作息表，克服了浮躁心态，每天保持专注学习两小时，成绩很快便稳步提升了。',
    sampleNote: 'Bài 101 chữ Hán, dùng tự nhiên cả 5 từ khóa, có mở – thân – kết và cấu trúc 与其...不如.',
    rubricChecks: [
      'Dùng đủ và chính xác sắc thái cả 5 từ khóa',
      'Độ dài chuẩn quanh 80–105 chữ Hán',
      'Cấu trúc đoạn rõ ràng (vấn đề → chuyển biến → kết quả)',
      'Đầu đoạn lùi đúng 2 ô, dấu câu toàn góc tiếng Trung',
    ],
  },
  {
    id: 'w5-2',
    level: 5,
    kind: 'paragraph',
    title: 'HSK 5 · Nghị luận ngắn 80 chữ về xu hướng tự học',
    instruction: 'Viết một đoạn nghị luận ngắn khoảng 80 chữ sử dụng đầy đủ 5 từ khóa dưới đây.',
    keywords: ['趋势', '充分利用', '独立', '逻辑', '逐渐'],
    minChars: 75,
    maxChars: 115,
    suggestedMinutes: 20,
    sampleAnswer: '　　如今，借助线上资源自主学习已成为明显趋势。不过，真正拉开差距的并非资料多少，而是能否独立思考并充分利用碎片时间。只要在阅读时留意文章逻辑、勤做复盘，我们的汉语表达能力就会逐渐跃上新台阶。',
    sampleNote: 'Giọng văn nghị luận gãy gọn, không thừa chữ, đúng đặc trưng câu 99 HSK 5.',
    rubricChecks: [
      'Đủ cả 5 từ khóa không sai từ loại',
      'Độ dài hợp lý 75–115 chữ',
      'Không lỗi khuyết chủ ngữ khi dùng câu phức',
    ],
  },

  // HSK 6
  {
    id: 'w6-1',
    level: 6,
    kind: 'summary',
    title: 'HSK 6 · Tóm tắt văn bản (缩写) — Người thợ sửa đồng hồ già',
    instruction: 'Đọc kỹ bài khóa dưới đây, ghi nhớ nhân vật và mạch sự kiện chính, sau đó viết lại bản tóm tắt khoảng 160–240 chữ Hán (phiên bản luyện tập rút gọn chuẩn cấu trúc 缩写 HSK 6: tự đặt tiêu đề, giữ khách quan, không thêm bình luận cá nhân).',
    sourceText:
      '老周在老城区一条安静的小巷里开了一家修表铺，一干就是四十多年。随着智能手表和手机普及，来修机械表的人越来越少，整条街的传统铺子陆续换成了奶茶店和便利店，只有老周那块褪色的木匾还挂在门楣上。儿子多次劝他关店养老，说现在没人愿意花钱修旧表了，可老周总笑着摇头，说每一块表里都藏着主人的念想，能修好一块是一块。\n' +
      '去年秋天，一位年轻女孩拿着一块停走多年的老式上海牌手表走进铺子。表壳已经磨花，机芯里还有几枚零件生了锈。女孩说，这是外公年轻时工作攒钱买的，外公去世前留给了她，她跑了三家大商场都没人愿意接。老周戴上放大镜仔细检查了半天，发现最难配的游丝早已停产。他没有立刻回绝，而是翻出自己珍藏了几十年的旧零件铁盒，一连三个晚上在灯下比对尺寸、手工打磨，硬是把一枚相近型号的零件修整吻合。\n' +
      '第五天女孩来取表时，听见表盘重新发出清脆的“滴答”声，眼眶一下子红了。她坚持要多付修表费，老周却只收了最基础的手工钱。女孩把这段经历拍成短视频发到网上，没想到引来许多人的共鸣。不少人从外地寄来长辈留下的老手表，还有两位对机械结构感兴趣的年轻人慕名上门拜师。如今，老周的小铺不再冷清，灯光下多了一张学徒的工作台，滴答声在老巷里继续响着。',
    keywords: ['老周', '修表', '手表', '零件', '短视频'],
    minChars: 150,
    maxChars: 260,
    suggestedMinutes: 25,
    sampleAnswer:
      '　　　　　　老巷里的修表声\n' +
      '　　老周在老城区经营修表铺四十余年。尽管智能设备普及导致生意冷清，儿子也劝他关店养老，老周仍坚持留守，认为每块旧表都寄托着主人的记忆。\n' +
      '　　去年秋天，一名女孩带来外公遗留的老式机械表，此前多家商场均不愿承接。老周检查发现关键零件已停产，便翻出珍藏的旧铁盒，连续三晚手工打磨适配，最终让手表恢复走动，并只收了基础工费。\n' +
      '　　女孩将此事拍成短视频发布后引起广泛共鸣。不仅外地顾客纷纷寄来旧表，还有年轻人慕名拜师学艺，老周的小铺由此重焕生机。',
    sampleNote: 'Có tiêu đề căn giữa, chia 3 đoạn rõ (bối cảnh → cao trào sửa đồng hồ → kết quả lan tỏa), lược bỏ thoại dài, không thêm cảm nghĩ chủ quan.',
    rubricChecks: [
      'Có tiêu đề ngắn gọn căn giữa ở dòng đầu tiên',
      'Giữ đúng nhân vật (老周, 女孩) và 3 chặng sự kiện chính',
      'Chuyển lời thoại sang lời kể gián tiếp ngôi thứ ba',
      'Không thêm đoạn bình luận cảm nghĩ cá nhân ở cuối bài',
      'Mỗi đoạn văn lùi đúng 2 ô trên giấy 方格纸',
    ],
  },
  {
    id: 'w6-2',
    level: 6,
    kind: 'summary',
    title: 'HSK 6 · Tóm tắt văn bản (缩写) — Khu vườn trên sân thượng',
    instruction: 'Đọc văn bản nguồn và viết bài tóm tắt súc tích 140–230 chữ, giữ đúng trình tự nguyên nhân – hành động – kết quả.',
    sourceText:
      '林阿姨退休后搬进一栋老旧小区的顶层，发现面积不小的公共天台常年堆满废纸箱和旧家具，一到夏天既闷热又容易滋生蚊虫，邻居们路过都皱眉头。林阿姨年轻时在农科院工作过，看着荒废的天台觉得十分可惜，便萌生了把这里改造成共享小菜园的想法。\n' +
      '起初，不少住户担心种菜会漏水、招虫或产生异味。林阿姨没有急着动工，而是先请物业一起检查了楼顶防水层，又画了一张分区草图：靠近排水口的位置留作通道，采用底部带蓄水盘的环保种植箱，避免泥土直接接触地面。她在业主群里公开方案，并自费买了第一批菜苗和工具。\n' +
      '几个月后，天台上的番茄、辣椒和薄荷陆续挂果，楼顶温度也比往年降了两三度。原本持观望态度的邻居纷纷加入进来，年轻人帮忙搬土搭架，孩子们周末上来认植物、浇水，收获的青菜大家按需分享。杂乱的天台不仅变成了绿色空间，也拉近了整栋楼邻里之间的距离。',
    keywords: ['林阿姨', '天台', '种植箱', '邻居'],
    minChars: 135,
    maxChars: 240,
    suggestedMinutes: 25,
    sampleAnswer:
      '　　　　　　天台上的共享菜园\n' +
      '　　退休后的林阿姨见小区顶层天台堆满杂物、闷热扰民，便打算凭借在农科院工作的经验将其改造成共享菜园。\n' +
      '　　面对邻居对漏水和卫生的顾虑，她先联合物业排查防水层，设计分区草图，改用带蓄水盘的种植箱，并自费购置首批菜苗，逐步打消了大家的担忧。\n' +
      '　　数月后，菜园硕果累累，楼顶温度也随之降低。邻居们纷纷参与照料与分享，杂乱的天台化作绿色角落，也增进了邻里情谊。',
    sampleNote: 'Cô đọng từ ~450 chữ xuống ~185 chữ mà không sót chi tiết kỹ thuật (防水层, 种植箱) và kết quả.',
    rubricChecks: [
      'Có tiêu đề rõ ý căn giữa',
      'Nêu đủ mâu thuẫn ban đầu (lo ngại thấm nước) và giải pháp cụ thể',
      'Đoạn văn lùi đầu dòng 2 ô, dấu câu chuẩn tiếng Trung',
    ],
  },
];
