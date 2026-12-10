import type { GrammarPoint } from '../types';

/**
 * Supplemental textbook-aligned Grammar Points (+6 per level, HSK 1–6)
 * covering core high-frequency exam structures not duplicated in base/extended banks.
 */
export const SUPPLEMENTAL_GRAMMAR_BANK: GrammarPoint[] = [
  // ===================== HSK 1 (g1-sup-1 .. g1-sup-6) =====================
  {
    id: 'g1-sup-1',
    level: 1,
    lessonRef: '《新HSK教程 1 · Bài 6》',
    pattern: '太 + Tính từ + 了！',
    title: 'Cấu trúc cảm thán 太...了 (Quá... rồi!)',
    explanation:
      'Dùng để khen ngợi hoặc cảm thán mức độ cao ("rất, quá"). Lưu ý: tính từ đứng giữa 太 và 了 không kèm theo 很.',
    examples: [
      { zh: '今天天气太好了！', py: 'Jīntiān tiānqì tài hǎo le!', vi: 'Thời tiết hôm nay đẹp quá!' },
      { zh: '这个汉字太难了，我不会写。', py: 'Zhège Hànzì tài nán le, wǒ bú huì xiě.', vi: 'Chữ Hán này khó quá, tôi không biết viết.' },
    ],
    commonMistake: {
      wrong: '今天太很好了。',
      right: '今天太好了！',
      note: 'Không dùng phó từ mức độ 很 sau 太.',
    },
    quiz: {
      prompt: 'Chọn câu cảm thán đúng ngữ pháp khi khen món ăn ngon:',
      options: ['中国菜太好吃了！', '中国菜太很好吃了！', '中国菜很太好吃了！'],
      answerIndex: 0,
      explanation: 'Mẫu chuẩn là 太 + Tính từ + 了, không thêm 很.',
    },
  },
  {
    id: 'g1-sup-2',
    level: 1,
    lessonRef: '《新HSK教程 1 · Bài 7》',
    pattern: '怎么 + Động từ (+ Tân ngữ)？',
    title: 'Hỏi cách thức hành động với 怎么 (Làm thế nào)',
    explanation:
      'Đặt 怎么 ngay trước động từ để hỏi cách làm, phương tiện di chuyển hoặc cách đọc/viết một từ.',
    examples: [
      { zh: '这个字怎么读？', py: 'Zhège zì zěnme dú?', vi: 'Chữ này đọc như thế nào?' },
      { zh: '我们怎么去北京火车站？', py: 'Wǒmen zěnme qù Běijīng huǒchēzhàn?', vi: 'Chúng ta đi ga Bắc Kinh bằng cách nào?' },
    ],
    commonMistake: {
      wrong: '这个字读怎么？',
      right: '这个字怎么读？',
      note: '怎么 đứng TRƯỚC động từ, không đứng sau động từ.',
    },
    quiz: {
      prompt: 'Dịch đúng câu "Tên của bạn viết như thế nào?":',
      options: ['你的名字写怎么？', '你的名字怎么写？', '怎么你的名字写？'],
      answerIndex: 1,
      explanation: 'Trạng ngữ nghi vấn 怎么 đứng ngay trước động từ 写.',
    },
  },
  {
    id: 'g1-sup-3',
    level: 1,
    lessonRef: '《新HSK教程 1 · Bài 4》',
    pattern: 'Danh từ + 呢？ / Mệnh đề + 吧',
    title: 'Trợ từ ngữ khí 呢 (hỏi lại/vị trí) & 吧 (đề nghị/suy đoán)',
    explanation:
      '呢 đặt cuối câu danh từ để hỏi ngược lại ("Còn... thì sao?") hoặc hỏi vị trí ("...đâu rồi?"). 吧 dùng cuối câu để đề nghị nhẹ nhàng hoặc suy đoán.',
    examples: [
      { zh: '我喜欢喝茶，你呢？', py: 'Wǒ xǐhuan hē chá, nǐ ne?', vi: 'Tôi thích uống trà, còn bạn thì sao?' },
      { zh: '我的词典呢？桌子上没有。', py: 'Wǒ de cídiǎn ne? Zhuōzi shàng méiyǒu.', vi: 'Từ điển của tôi đâu rồi? Trên bàn không có.' },
      { zh: '我们一起去吃饭吧！', py: 'Wǒmen yìqǐ qù chīfàn ba!', vi: 'Chúng ta cùng đi ăn cơm đi!' },
    ],
    commonMistake: {
      wrong: '我的手机吗？',
      right: '我的手机呢？',
      note: 'Hỏi tìm đồ vật/người ("...đâu rồi?") phải dùng 呢, không dùng 吗.',
    },
    quiz: {
      prompt: 'Muốn hỏi "Sách tiếng Trung của tôi đâu rồi?", chọn câu đúng:',
      options: ['我的汉语书吗？', '我的汉语书呢？', '我的汉语书吧？'],
      answerIndex: 1,
      explanation: 'Danh từ + 呢？ dùng để hỏi vị trí người hoặc vật không thấy đâu.',
    },
  },
  {
    id: 'g1-sup-4',
    level: 1,
    lessonRef: '《新HSK教程 1 · Bài 3》',
    pattern: 'Định ngữ (Người/Vật/Tính từ) + 的 + Danh từ',
    title: 'Trợ từ kết cấu 的 (Sở hữu & Bổ nghĩa danh từ)',
    explanation:
      'Đứng giữa định ngữ và danh từ trung tâm để chỉ quan hệ sở hữu ("của") hoặc miêu tả đặc điểm. Với người thân/quan hệ gần gũi (我妈妈) có thể lược bỏ 的.',
    examples: [
      { zh: '这是王老师的电脑。', py: 'Zhè shì Wáng lǎoshī de diànnǎo.', vi: 'Đây là máy tính của thầy Vương.' },
      { zh: '我买了一件新衣服。', py: 'Wǒ mǎi le yí jiàn xīn yīfu.', vi: 'Tôi đã mua một chiếc áo mới.' },
    ],
    commonMistake: {
      wrong: '书的我放在桌子上。',
      right: '我的书放在桌子上。',
      note: 'Định ngữ luôn đứng TRƯỚC danh từ trung tâm, ngược với trật tự tiếng Việt.',
    },
    quiz: {
      prompt: 'Chọn cách nói đúng cho "cốc nước của bạn học":',
      options: ['杯子的同学', '同学的杯子', '杯子同学的'],
      answerIndex: 1,
      explanation: 'Chủ sở hữu (同学) đứng trước 的, vật sở hữu (杯子) đứng sau.',
    },
  },
  {
    id: 'g1-sup-5',
    level: 1,
    lessonRef: '《新HSK教程 1 · Bài 9》',
    pattern: 'Năm + 月 + Ngày + Thứ + Buổi + Giờ (+ Động từ)',
    title: 'Trật tự thời gian từ LỚN đến NHỎ',
    explanation:
      'Tiếng Trung xếp mốc thời gian từ đơn vị lớn đến nhỏ (năm → tháng → ngày → buổi → giờ) và đặt trạng ngữ thời gian trước động từ (trước hoặc ngay sau chủ ngữ).',
    examples: [
      { zh: '2026年9月1日上午八点我上课。', py: 'Èr líng èr liù nián jiǔ yuè yī hào shàngwǔ bā diǎn wǒ shàngkè.', vi: '8 giờ sáng ngày 1/9/2026 tôi lên lớp.' },
      { zh: '明天下午三点半我们在图书馆见。', py: 'Míngtiān xiàwǔ sān diǎn bàn wǒmen zài túshūguǎn jiàn.', vi: '3 giờ rưỡi chiều mai chúng ta gặp ở thư viện.' },
    ],
    commonMistake: {
      wrong: '我上午八点今天去学校。',
      right: '我今天上午八点去学校。',
      note: 'Đơn vị lớn (今天) luôn đứng trước đơn vị nhỏ (上午八点).',
    },
    quiz: {
      prompt: 'Sắp xếp đúng "tối thứ Sáu lúc 7 giờ":',
      options: ['七点晚上星期五', '星期五晚上七点', '晚上七点星期五'],
      answerIndex: 1,
      explanation: 'Thứ tự chuẩn: Ngày/Thứ (星期五) → Buổi (晚上) → Giờ (七点).',
    },
  },
  {
    id: 'g1-sup-6',
    level: 1,
    lessonRef: '《新HSK教程 1 · Bài 11》',
    pattern: '不 + Động từ / Tính từ vs 没(有) + Động từ / Danh từ',
    title: 'Phân biệt phủ định 不 và 没(有)',
    explanation:
      '不 phủ định thói quen, ý muốn hiện tại hoặc tương lai, và đi với tính từ/是/在. 没(有) phủ định hành động ĐÃ xảy ra trong quá khứ hoặc sở hữu (没有 + N).',
    examples: [
      { zh: '我今天不想喝咖啡，我想喝茶。', py: 'Wǒ jīntiān bù xiǎng hē kāfēi, wǒ xiǎng hē chá.', vi: 'Hôm nay tôi không muốn uống cà phê, tôi muốn uống trà.' },
      { zh: '昨天我没去商店，我在家学习。', py: 'Zuótiān wǒ méi qù shāngdiàn, wǒ zài jiā xuéxí.', vi: 'Hôm qua tôi không đi cửa hàng, tôi học ở nhà.' },
    ],
    commonMistake: {
      wrong: '昨天他不去北京。',
      right: '昨天他没去北京。',
      note: 'Phủ định hành động đã xảy ra ở mốc quá khứ (昨天) dùng 没, không dùng 不.',
    },
    quiz: {
      prompt: 'Điền từ phủ định đúng: "昨天下午我___看电影。"',
      options: ['不', '没', '不是'],
      answerIndex: 1,
      explanation: 'Có mốc quá khứ 昨天下午, phủ định hành động chưa xảy ra dùng 没.',
    },
  },

  // ===================== HSK 2 (g2-sup-1 .. g2-sup-6) =====================
  {
    id: 'g2-sup-1',
    level: 2,
    lessonRef: '《新HSK教程 2 · Bài 3》',
    pattern: '从 + Điểm đầu + 到 + Điểm cuối',
    title: 'Khoảng cách thời gian & không gian với 从...到...',
    explanation:
      'Biểu thị phạm vi liên tục từ mốc khởi đầu đến mốc kết thúc, dùng được cho cả thời gian (từ thứ Hai đến thứ Sáu) và địa điểm (từ nhà đến trường).',
    examples: [
      { zh: '从我家到公司坐地铁二十分钟。', py: 'Cóng wǒ jiā dào gōngsī zuò dìtiě èrshí fēnzhōng.', vi: 'Từ nhà tôi đến công ty đi tàu điện ngầm mất 20 phút.' },
      { zh: '从星期一到星期五我都很忙。', py: 'Cóng Xīngqīyī dào Xīngqīwǔ wǒ dōu hěn máng.', vi: 'Từ thứ Hai đến thứ Sáu tôi đều rất bận.' },
    ],
    commonMistake: {
      wrong: '我工作从八点到五点。',
      right: '我从八点到五点工作。',
      note: 'Cụm giới từ 从...到... làm trạng ngữ phải đặt TRƯỚC động từ.',
    },
    quiz: {
      prompt: 'Chọn câu diễn đạt đúng "Từ 9 giờ sáng đến 11 giờ chúng tôi có tiết học":',
      options: ['我们从上午九点到十一点有课。', '我们有课从上午九点到十一点。', '到上午九点从十一点我们有课。'],
      answerIndex: 0,
      explanation: 'Cụm 从...到... đặt trước động từ 有课.',
    },
  },
  {
    id: 'g2-sup-2',
    level: 2,
    lessonRef: '《新HSK教程 2 · Bài 5》',
    pattern: 'Động từ + 一下 / V + V (AA) / V + 一 + V',
    title: 'Lặp động từ & V一下 (Làm thử, nhẹ nhàng)',
    explanation:
      'Biểu thị động tác diễn ra nhanh, thử một chút hoặc làm lời mời/nhờ vả trở nên lịch sự, tự nhiên hơn.',
    examples: [
      { zh: '请等一下，我马上出来。', py: 'Qǐng děng yíxià, wǒ mǎshàng chūlái.', vi: 'Xin đợi một lát, tôi ra ngay.' },
      { zh: '你可以看看这本书，很有意思。', py: 'Nǐ kěyǐ kànkan zhè běn shū, hěn yǒu yìsi.', vi: 'Bạn có thể xem thử cuốn sách này, rất thú vị.' },
    ],
    commonMistake: {
      wrong: '你正在看看书吗？',
      right: '你在看书吗？',
      note: 'Động từ lặp (看看 / 看一下) KHÔNG dùng chung với 正在 (đang diễn ra).',
    },
    quiz: {
      prompt: 'Câu nào tự nhiên nhất khi nhờ bạn kiểm tra giúp bài viết?',
      options: ['请你帮我看一下这个句子。', '请你正在看这个句子。', '请你很看这个句子。'],
      answerIndex: 0,
      explanation: 'V + 一下 giúp câu nhờ vả lịch sự, nhẹ nhàng.',
    },
  },
  {
    id: 'g2-sup-3',
    level: 2,
    lessonRef: '《新HSK教程 2 · Bài 6》',
    pattern: '快要 / 就要 / 要 + Động từ/Thời gian + 了',
    title: 'Hành động sắp xảy ra với 快要...了 / 就要...了',
    explanation:
      'Diễn tả sự việc sắp diễn ra trong tương lai gần. Nếu có mốc thời gian cụ thể đứng trước (như 下个月、明天), dùng 就要...了 thay vì 快要...了.',
    examples: [
      { zh: '快要下雨了，我们回家吧。', py: 'Kuàiyào xiàyǔ le, wǒmen huí jiā ba.', vi: 'Sắp mưa rồi, chúng ta về nhà thôi.' },
      { zh: '下个月我姐姐就要结婚了。', py: 'Xià gè yuè wǒ jiějie jiùyào jiéhūn le.', vi: 'Tháng sau chị gái tôi sắp kết hôn rồi.' },
    ],
    commonMistake: {
      wrong: '明天快要考试了。',
      right: '明天就要考试了。',
      note: 'Khi có thời gian cụ thể (明天) ở phía trước, dùng 就要...了, không dùng 快要...了.',
    },
    quiz: {
      prompt: 'Điền từ đúng vào chỗ trống: "还有五分钟，火车___开了。"',
      options: ['已经', '就要', '正在'],
      answerIndex: 1,
      explanation: 'Có mốc thời gian cụ thể (还有五分钟) sắp tới → dùng 就要...了.',
    },
  },
  {
    id: 'g2-sup-4',
    level: 2,
    lessonRef: '《新HSK教程 2 · Bài 8》',
    pattern: '有点儿 + Tính từ/Động từ tâm lý vs (V +) 一点儿 + Danh từ',
    title: 'Phân biệt 有点儿 (hơi...) và 一点儿 (một chút)',
    explanation:
      '有点儿 đứng TRƯỚC tính từ để chê nhẹ hoặc nói điều không như ý ("hơi đắt, hơi mệt"). 一点儿 đứng SAU động từ hoặc tính từ ("uống chút nước, nhanh hơn chút").',
    examples: [
      { zh: '这件衣服有点儿贵，有便宜一点儿的吗？', py: 'Zhè jiàn yīfu yǒudiǎnr guì, yǒu piányi yìdiǎnr de ma?', vi: 'Chiếc áo này hơi đắt, có chiếc nào rẻ hơn chút không?' },
      { zh: '我昨天没睡好，今天有点儿累。', py: 'Wǒ zuótiān méi shuì hǎo, jīntiān yǒudiǎnr lèi.', vi: 'Hôm qua ngủ không ngon, hôm nay tôi hơi mệt.' },
    ],
    commonMistake: {
      wrong: '这件衣服一点儿贵。',
      right: '这件衣服有点儿贵。',
      note: 'Không đặt 一点儿 trước tính từ; trước tính từ phải dùng 有点儿.',
    },
    quiz: {
      prompt: 'Chọn câu đúng ngữ pháp:',
      options: ['今天的考试有点儿难。', '今天的考试一点儿难。', '今天的考试难有点儿。'],
      answerIndex: 0,
      explanation: '有点儿 đứng trước tính từ 难 để biểu thị mức độ hơi khó.',
    },
  },
  {
    id: 'g2-sup-5',
    level: 2,
    lessonRef: '《新HSK教程 2 · Bài 10》',
    pattern: 'A + 跟 / 和 + B + (不)一样 (+ Tính từ)',
    title: 'So sánh ngang bằng với 跟...一样 / 不一样',
    explanation:
      'So sánh sự giống hoặc khác nhau giữa A và B. Có thể thêm tính từ ở cuối để nêu rõ phương diện so sánh (一样大、一样高).',
    examples: [
      { zh: '我的想法跟你的一样。', py: 'Wǒ de xiǎngfǎ gēn nǐ de yíyàng.', vi: 'Suy nghĩ của tôi giống với của bạn.' },
      { zh: '北京的天气跟河内的不一样。', py: 'Běijīng de tiānqì gēn Hénèi de bù yíyàng.', vi: 'Thời tiết Bắc Kinh không giống Hà Nội.' },
    ],
    commonMistake: {
      wrong: '他和哥哥一样高很。',
      right: '他和哥哥一样高。',
      note: 'Sau 一样 chỉ đặt tính từ trần, không thêm 很.',
    },
    quiz: {
      prompt: 'Hoàn thành câu "Chiếc xe này đắt ngang chiếc xe kia": "这辆车___那辆车___贵。"',
      options: ['比 / 一样', '跟 / 一样', '像 / 更'],
      answerIndex: 1,
      explanation: 'Mẫu so sánh ngang bằng là A 跟/和 B 一样 (+ Tính từ).',
    },
  },
  {
    id: 'g2-sup-6',
    level: 2,
    lessonRef: '《新HSK教程 2 · Bài 12》',
    pattern: 'Động từ + 完 / 好 / 懂 / 见 / 到',
    title: 'Bổ ngữ kết quả cơ bản (完, 好, 懂, 见, 到)',
    explanation:
      'Đặt tính từ hoặc động từ đơn âm tiết ngay sau động từ chính để biểu thị kết quả hành động (làm xong, chuẩn bị tốt, nghe hiểu, nhìn thấy). Phủ định dùng 没(有) + V + Bổ ngữ.',
    examples: [
      { zh: '我已经做完今天的作业了。', py: 'Wǒ yǐjīng zuòwán jīntiān de zuòyè le.', vi: 'Tôi đã làm xong bài tập hôm nay rồi.' },
      { zh: '老师说的话你听懂了吗？', py: 'Lǎoshī shuō de huà nǐ tīngdǒng le ma?', vi: 'Lời thầy nói bạn nghe hiểu chưa?' },
    ],
    commonMistake: {
      wrong: '我还没看书完。',
      right: '我还没看完书。',
      note: 'Bổ ngữ kết quả 完 dính liền ngay sau động từ 看, tân ngữ 书 đứng sau.',
    },
    quiz: {
      prompt: 'Chọn câu đúng cho "Tôi chưa chuẩn bị xong bữa tối":',
      options: ['我还没准备晚饭好。', '我还没准备好晚饭。', '我不准备好晚饭。'],
      answerIndex: 1,
      explanation: 'Động từ 准备 + bổ ngữ 好 + tân ngữ 晚饭, phủ định dùng 还没.',
    },
  },

  // ===================== HSK 3 (g3-sup-1 .. g3-sup-6) =====================
  {
    id: 'g3-sup-1',
    level: 3,
    lessonRef: '《新HSK教程 3 · Bài 4》',
    pattern: '越来越 + Tính từ / Động từ tâm lý',
    title: 'Biến đổi tăng tiến theo thời gian với 越来越',
    explanation:
      'Diễn tả mức độ ngày càng thay đổi theo thời gian ("càng ngày càng..."). Không dùng kèm phó từ 很 hay 非常.',
    examples: [
      { zh: '她的汉语说得越来越流利了。', py: 'Tā de Hànyǔ shuō de yuèláiyuè liúlì le.', vi: 'Tiếng Trung của cô ấy nói ngày càng lưu loát rồi.' },
      { zh: '我越来越喜欢在图书馆看书了。', py: 'Wǒ yuèláiyuè xǐhuan zài túshūguǎn kànshū le.', vi: 'Tôi ngày càng thích đọc sách ở thư viện.' },
    ],
    commonMistake: {
      wrong: '天气越来越很热了。',
      right: '天气越来越热了。',
      note: 'Không đặt 很 giữa 越来越 và tính từ.',
    },
    quiz: {
      prompt: 'Chọn câu đúng diễn tả "Thành phố này ngày càng tiện lợi":',
      options: ['这个城市越来越方便了。', '这个城市越越来越很方便。', '这个城市非常越来越方便。'],
      answerIndex: 0,
      explanation: '越来越 đứng trực tiếp trước tính từ 方便, thường có 了 ở cuối câu.',
    },
  },
  {
    id: 'g3-sup-2',
    level: 3,
    lessonRef: '《新HSK教程 3 · Bài 6》',
    pattern: '先 + V1，再 / 然后 + V2，最后 + V3',
    title: 'Trình tự thực hiện các bước (先...再/然后...最后)',
    explanation:
      'Sắp xếp các hành động theo thứ tự trước sau rõ ràng. Lưu ý: 再 dùng cho việc chưa xảy ra (kế hoạch/hướng dẫn), 就 hoặc 然后 linh hoạt hơn trong tường thuật đã xảy ra.',
    examples: [
      { zh: '先洗手，再吃饭，最后洗碗。', py: 'Xiān xǐshǒu, zài chīfàn, zuìhòu xǐwǎn.', vi: 'Trước tiên rửa tay, sau đó ăn cơm, cuối cùng rửa bát.' },
      { zh: '我们先去书店买词典，然后去喝茶。', py: 'Wǒmen xiān qù shūdiàn mǎi cídiǎn, ránhòu qù hē chá.', vi: 'Chúng tôi đi hiệu sách mua từ điển trước, rồi đi uống trà.' },
    ],
    commonMistake: {
      wrong: '昨天我先回家，再做了作业。',
      right: '昨天我先回家，然后做了作业。',
      note: 'Kể lại việc ĐÃ làm trong quá khứ (昨天) dùng 然后 / 就, không dùng 再.',
    },
    quiz: {
      prompt: 'Câu nào đúng khi kể lại trình tự việc đã làm sáng nay?',
      options: ['今天早上我先喝了咖啡，再去了公司。', '今天早上我先喝了咖啡，然后去了公司。', '今天早上我最后喝了咖啡，先去了公司。'],
      answerIndex: 1,
      explanation: 'Việc đã hoàn thành trong quá khứ nối bằng 先...然后....',
    },
  },
  {
    id: 'g3-sup-3',
    level: 3,
    lessonRef: '《新HSK教程 3 · Bài 7》',
    pattern: '又 + Tính từ/Động từ 1 + 又 + Tính từ/Động từ 2',
    title: 'Hai tính chất song hành với 又...又...',
    explanation:
      'Diễn tả hai đặc điểm hoặc hai trạng thái cùng tồn tại đồng thời ở một sự vật/sự việc ("vừa... vừa..."). Hai tính từ thường đồng hướng (cùng tích cực hoặc cùng tiêu cực).',
    examples: [
      { zh: '这个西瓜又大又甜，真好吃！', py: 'Zhège xīguā yòu dà yòu tián, zhēn hǎochī!', vi: 'Quả dưa hấu này vừa to vừa ngọt, ngon thật!' },
      { zh: '高铁又快又舒服，我很喜欢坐。', py: 'Gāotiě yòu kuài yòu shūfu, wǒ hěn xǐhuan zuò.', vi: 'Tàu cao tốc vừa nhanh vừa thoải mái, tôi rất thích đi.' },
    ],
    commonMistake: {
      wrong: '这件衣服又贵又好看。',
      right: '这件衣服虽然贵，但是很好看。',
      note: 'Nếu hai vế trái chiều nhau (đắt vs đẹp), không dùng 又...又... mà dùng 虽然...但是....',
    },
    quiz: {
      prompt: 'Cặp tính từ nào phù hợp nhất với cấu trúc 又...又...?',
      options: ['又便宜又好看', '又便宜又不好看', '又贵又喜欢'],
      answerIndex: 0,
      explanation: '又...又... nối hai tính chất cùng chiều (rẻ & đẹp).',
    },
  },
  {
    id: 'g3-sup-4',
    level: 3,
    lessonRef: '《新HSK教程 3 · Bài 10》',
    pattern: 'Chủ ngữ + 对 + Đối tượng + 感兴趣 / 有帮助 / 很了解',
    title: 'Giới từ 对 biểu thị thái độ, tác động hướng tới đối tượng',
    explanation:
      'Cụm giới từ 对 + Danh từ đặt trước tính từ hoặc động từ tâm lý để chỉ đối tượng tiếp nhận cảm xúc, ảnh hưởng hoặc thái độ.',
    examples: [
      { zh: '我对中国茶文化非常感兴趣。', py: 'Wǒ duì Zhōngguó chá wénhuà fēicháng gǎn xìngqù.', vi: 'Tôi rất có hứng thú với văn hóa trà Trung Quốc.' },
      { zh: '每天跑步对身体健康很有帮助。', py: 'Měitiān pǎobù duì shēntǐ jiànkāng hěn yǒu bāngzhù.', vi: 'Chạy bộ mỗi ngày rất có ích cho sức khỏe.' },
    ],
    commonMistake: {
      wrong: '我感兴趣对中国历史。',
      right: '我对中国历史感兴趣。',
      note: 'Cụm 对 + Đối tượng phải đứng TRƯỚC 感兴趣 / 有帮助.',
    },
    quiz: {
      prompt: 'Hoàn thành câu: "多读中文报纸___提高阅读能力很有帮助。"',
      options: ['把', '被', '对'],
      answerIndex: 2,
      explanation: 'Mẫu chuẩn: A 对 B 有帮助 (A có ích đối với B).',
    },
  },
  {
    id: 'g3-sup-5',
    level: 3,
    lessonRef: '《新HSK教程 3 · Bài 14》',
    pattern: 'Động từ + 出来 / 起来 / 下去',
    title: 'Nghĩa mở rộng của bổ ngữ xu hướng (出来, 起来, 下去)',
    explanation:
      'Ngoài hướng di chuyển vật lý, 出来 chỉ sự nhận ra/lộ ra (认出来), 起来 chỉ bắt đầu và tiếp diễn hoặc nhớ lại (想起来), 下去 chỉ tiếp tục hành động đang làm (坚持下去).',
    examples: [
      { zh: '我突然想起来明天要交作业了！', py: 'Wǒ tūrán xiǎng qǐlái míngtiān yào jiāo zuòyè le!', vi: 'Tôi bỗng nhớ ra ngày mai phải nộp bài tập!' },
      { zh: '只要坚持下去，你一定会进步。', py: 'Zhǐyào jiānchí xiàqù, nǐ yídìng huì jìnbù.', vi: 'Chỉ cần kiên trì tiếp tục, bạn nhất định sẽ tiến bộ.' },
    ],
    commonMistake: {
      wrong: '我刚才看出来他，差点没认下去。',
      right: '我刚才认出他来了。',
      note: '"Nhận ra ai" dùng 认出来; "tiếp tục làm" dùng 下去.',
    },
    quiz: {
      prompt: 'Chọn bổ ngữ phù hợp: "这个计划很不错，我们应该继续做___。"',
      options: ['下去', '出来', '过来'],
      answerIndex: 0,
      explanation: 'V + 下去 diễn tả tiếp tục duy trì hành động về sau.',
    },
  },
  {
    id: 'g3-sup-6',
    level: 3,
    lessonRef: '《新HSK教程 3 · Bài 16》',
    pattern: '刚才 (Danh từ thời gian) vs 刚 (Phó từ)',
    title: 'Phân biệt 刚才 và 刚 ("Vừa mới")',
    explanation:
      '刚才 là danh từ thời gian (vài phút trước), có thể đứng trước chủ ngữ hoặc sau chủ ngữ và dùng được với 没. 刚 là phó từ (vừa mới xong theo cảm nhận người nói), chỉ đứng trước động từ và không đứng trước 没.',
    examples: [
      { zh: '刚才谁给你打电话了？', py: 'Gāngcái shéi gěi nǐ dǎ diànhuà le?', vi: 'Lúc nãy ai gọi điện cho bạn thế?' },
      { zh: '我刚到办公室，还没来得及喝水。', py: 'Wǒ gāng dào bàngōngshì, hái méi láidejí hē shuǐ.', vi: 'Tôi vừa mới tới văn phòng, vẫn chưa kịp uống nước.' },
    ],
    commonMistake: {
      wrong: '刚老师来找你了。',
      right: '刚才老师来找你了。 / 老师刚来找你了。',
      note: 'Phó từ 刚 KHÔNG đứng trước chủ ngữ; trước chủ ngữ chỉ dùng 刚才.',
    },
    quiz: {
      prompt: 'Chọn câu đúng ngữ pháp:',
      options: ['刚我去了超市。', '刚才我没看见他。', '我刚才才刚去。'],
      answerIndex: 1,
      explanation: '刚才 là danh từ thời gian, có thể đứng đầu câu và kết hợp với phủ định 没.',
    },
  },

  // ===================== HSK 4 (g4-sup-1 .. g4-sup-6) =====================
  {
    id: 'g4-sup-1',
    level: 4,
    lessonRef: '《新HSK教程 4 · Bài 4》',
    pattern: '不但不 / 不仅没 + A，反而 + B',
    title: 'Chuyển ý trái ngược bất ngờ với 不但没...反而...',
    explanation:
      'Biểu thị sự việc không những không diễn ra theo hướng A mà trái lại còn đi theo chiều ngược lại B ("chẳng những không... mà ngược lại còn...").',
    examples: [
      { zh: '下雨以后，天气不但没凉快，反而更闷热了。', py: 'Xiàyǔ yǐhòu, tiānqì búdàn méi liángkuai, fǎnér gèng mēnrè le.', vi: 'Sau cơn mưa, thời tiết chẳng những không mát lên mà trái lại còn oi bức hơn.' },
      { zh: '他听了大家的建议，不但不生气，反而非常感谢。', py: 'Tā tīng le dàjiā de jiànyì, búdàn bù shēngqì, fǎnér fēicháng gǎnxiè.', vi: 'Anh ấy nghe góp ý không những không giận mà ngược lại còn rất cảm ơn.' },
    ],
    commonMistake: {
      wrong: '他不但没迟到，而且早到了十分钟。',
      right: '他不但没迟到，反而早到了十分钟。',
      note: 'Khi vế đầu phủ định và vế sau đảo chiều hoàn toàn, dùng 反而 tự nhiên và chính xác hơn 而且.',
    },
    quiz: {
      prompt: 'Điền cặp liên từ đúng: "休息了两天，他的精神___没有变好，___更差了。"',
      options: ['不但 / 反而', '虽然 / 而且', '因为 / 反而'],
      answerIndex: 0,
      explanation: '不但没...反而... nhấn mạnh kết quả ngược hoàn toàn với kỳ vọng.',
    },
  },
  {
    id: 'g4-sup-2',
    level: 4,
    lessonRef: '《新HSK教程 4 · Bài 8》',
    pattern: '按照 / 根据 + Tiêu chuẩn/Quy định，+ Hành động',
    title: 'Làm theo quy định, căn cứ với 按照 & 根据',
    explanation:
      '按照 nhấn mạnh tuân thủ đúng trình tự, kế hoạch hoặc yêu cầu; 根据 nhấn mạnh dựa trên chứng cứ, số liệu hoặc tình hình thực tế để đưa ra phán đoán/quyết định.',
    examples: [
      { zh: '请大家按照考试规定关闭手机。', py: 'Qǐng dàjiā ànzhào kǎoshì guīdìng guānbì shǒujī.', vi: 'Mời mọi người tắt điện thoại theo đúng quy định phòng thi.' },
      { zh: '根据最新调查，线上阅读的用户越来越多。', py: 'Gēnjù zuìxīn diàochá, xiànshàng yuèdú de yònghù yuèláiyuè duō.', vi: 'Căn cứ khảo sát mới nhất, người đọc trực tuyến ngày càng đông.' },
    ],
    commonMistake: {
      wrong: '按照气象台说，明天会下雪。',
      right: '根据气象台的消息，明天会下雪。',
      note: 'Dựa vào nguồn tin hoặc dữ liệu để nhận định dùng 根据, không dùng 按照.',
    },
    quiz: {
      prompt: 'Điền giới từ phù hợp: "请___表格上的顺序填写个人信息。"',
      options: ['既然', '按照', '无论'],
      answerIndex: 1,
      explanation: 'Thực hiện đúng thứ tự/quy trình có sẵn dùng 按照.',
    },
  },
  {
    id: 'g4-sup-3',
    level: 4,
    lessonRef: '《新HSK教程 4 · Bài 10》',
    pattern: '难道 + Mệnh đề + (吗)？',
    title: 'Câu hỏi phản vấn với 难道...吗？ (Chẳng lẽ... sao?)',
    explanation:
      'Dùng để nhấn mạnh thái độ ngạc nhiên hoặc khẳng định điều hiển nhiên (hình thức là câu hỏi nhưng ý là khẳng định ngược lại).',
    examples: [
      { zh: '这么简单的语法，难道你还没记住吗？', py: 'Zhème jiǎndān de yǔfǎ, nándào nǐ hái méi jìzhù ma?', vi: 'Ngữ pháp đơn giản thế này, chẳng lẽ bạn vẫn chưa nhớ sao?' },
      { zh: '难道我们不应该珍惜时间吗？', py: 'Nándào wǒmen bù yīnggāi zhēnxī shíjiān ma?', vi: 'Chẳng lẽ chúng ta không nên trân trọng thời gian hay sao?' },
    ],
    commonMistake: {
      wrong: '难道你不知道什么吗？',
      right: '难道你不知道吗？',
      note: 'Không dùng chung 难道 với các từ để hỏi nội dung như 什么、谁、怎么.',
    },
    quiz: {
      prompt: 'Chọn câu phản vấn đúng ngữ pháp:',
      options: ['难道他没告诉你吗？', '难道他告诉你什么吗？', '难道他为什么不来？'],
      answerIndex: 0,
      explanation: '难道 dùng với câu hỏi đúng-sai kết thúc bằng 吗 (không ghép với 什么/为什么).',
    },
  },
  {
    id: 'g4-sup-4',
    level: 4,
    lessonRef: '《新HSK教程 4 · Bài 13》',
    pattern: 'Mệnh đề 1。另外 / 此外，+ Mệnh đề 2',
    title: 'Bổ sung luận điểm mạch lạc với 另外 & 此外',
    explanation:
      'Dùng trong nói và viết đoạn văn HSK 4 để nối thêm lý do, điều kiện hoặc thông tin bổ sung ngoài ý đã nêu.',
    examples: [
      { zh: '这家公司待遇不错，另外离我家也很近。', py: 'Zhè jiā gōngsī dàiyù búcuò, lìngwài lí wǒ jiā yě hěn jìn.', vi: 'Công ty này đãi ngộ tốt, ngoài ra còn rất gần nhà tôi.' },
      { zh: '我们要打好词汇基础；此外，还要多做阅读练习。', py: 'Wǒmen yào dǎhǎo cíhuì jīchǔ; cǐwài, hái yào duō zuò yuèdú liànxí.', vi: 'Chúng ta cần xây nền từ vựng vững; ngoài ra còn phải luyện đọc nhiều.' },
    ],
    commonMistake: {
      wrong: '我买了苹果，另外还香蕉。',
      right: '我买了苹果，另外还买了香蕉。',
      note: 'Khi nối mệnh đề, sau 另外 cần có động từ hoặc dùng 另外 + Số lượng + Danh từ.',
    },
    quiz: {
      prompt: 'Từ nào trang trọng và phù hợp nhất trong văn viết đoạn nghị luận ngắn?',
      options: ['此外', '随便', '刚刚'],
      answerIndex: 0,
      explanation: '此外 ("ngoài ra") là từ nối văn viết chuẩn mực trong HSK 4–6.',
    },
  },
  {
    id: 'g4-sup-5',
    level: 4,
    lessonRef: '《新HSK教程 4 · Bài 16》',
    pattern: '到底 / 究竟 + Câu hỏi (có từ để hỏi hoặc A不A)',
    title: 'Truy hỏi rõ ràng đến cùng với 到底 & 究竟',
    explanation:
      'Đặt trước động từ hoặc chủ ngữ trong câu hỏi để thúc giục câu trả lời dứt khoát ("rốt cuộc là..."). Lưu ý: không dùng với câu chỉ có 吗 ở cuối.',
    examples: [
      { zh: '这件事到底是谁负责的？', py: 'Zhè jiàn shì dàodǐ shì shéi fùzé de?', vi: 'Việc này rốt cuộc là do ai phụ trách vậy?' },
      { zh: '你究竟去不去参加面试？', py: 'Nǐ jiūjìng qù bu qù cānjiā miànshì?', vi: 'Rốt cuộc bạn có đi phỏng vấn hay không?' },
    ],
    commonMistake: {
      wrong: '你到底去北京吗？',
      right: '你到底去不去北京？',
      note: '到底/究竟 dùng với câu hỏi chính phản (去不去) hoặc từ để hỏi (谁/怎么), không dùng với 吗.',
    },
    quiz: {
      prompt: 'Chọn câu dùng 到底 đúng chuẩn:',
      options: ['你到底想不想去？', '你到底想去吗？', '你到底去了。'],
      answerIndex: 0,
      explanation: '到底 đi với câu hỏi lựa chọn/chính phản (想不想), không đi với 吗.',
    },
  },
  {
    id: 'g4-sup-6',
    level: 4,
    lessonRef: '《新HSK教程 4 · Bài 19》',
    pattern: '恐怕 (suy đoán lo ngại/lịch sự) vs 大概 (ước lượng)',
    title: 'Phân biệt phó từ suy đoán 恐怕 và 大概',
    explanation:
      '恐怕 dùng khi dự đoán điều không mong muốn ("e rằng") hoặc từ chối khéo; 大概 ước lượng khả năng cao (~80%) về thời gian, số lượng hoặc tình huống trung tính.',
    examples: [
      { zh: '路上这么堵，我们恐怕要迟到了。', py: 'Lùshang zhème dǔ, wǒmen kǒngpà yào chídào le.', vi: 'Đường tắc thế này, e rằng chúng ta sắp muộn mất.' },
      { zh: '从这里坐高铁到上海大概需要四个小时。', py: 'Cóng zhèlǐ zuò gāotiě dào Shànghǎi dàgài xūyào sì gè xiǎoshí.', vi: 'Đi tàu cao tốc từ đây tới Thượng Hải mất khoảng 4 tiếng.' },
    ],
    commonMistake: {
      wrong: '他恐怕有二十岁了。',
      right: '他大概有二十岁了。',
      note: 'Ước lượng tuổi tác, số lượng trung tính dùng 大概 hoặc 左右, không dùng 恐怕.',
    },
    quiz: {
      prompt: 'Khi muốn từ chối khéo: "Chiều nay tôi e rằng không rảnh", chọn từ đúng:',
      options: ['今天下午我大概没空。', '今天下午我恐怕没空。', '今天下午我终于没空。'],
      answerIndex: 1,
      explanation: '恐怕 diễn tả sự e ngại / từ chối lịch sự rất tự nhiên.',
    },
  },

  // ===================== HSK 5 (g5-sup-1 .. g5-sup-6) =====================
  {
    id: 'g5-sup-1',
    level: 5,
    lessonRef: 'HSK Standard Course 5 · Bài 4',
    pattern: 'Nguyên nhân đã biết + ，+ 难怪 + Kết quả',
    title: 'Bày tỏ sự vỡ lẽ với 难怪 (Thảo nào / Chẳng trách)',
    explanation:
      'Đặt ở vế sau khi người nói vừa hiểu ra nguyên nhân của một hiện tượng trước đó, mang nghĩa "thảo nào mà...".',
    examples: [
      { zh: '原来他从小就在北京长大，难怪汉语说得这么地道！', py: 'Yuánlái tā cóngxiǎo jiù zài Běijīng zhǎngdà, nánguài Hànyǔ shuō de zhème dìdào!', vi: 'Hóa ra anh ấy lớn lên ở Bắc Kinh từ nhỏ, thảo nào tiếng Trung nói chuẩn bản xứ vậy!' },
      { zh: '昨晚降温了，难怪今天早上这么冷。', py: 'Zuówǎn jiàngwēn le, nánguài jīntiān zǎoshang zhème lěng.', vi: 'Đêm qua giảm nhiệt độ rồi, thảo nào sáng nay lạnh thế.' },
    ],
    commonMistake: {
      wrong: '难怪你考得不好，因为你没复习。',
      right: '你昨天没复习，难怪今天考得不好。',
      note: 'Thường nêu nguyên nhân (hoặc dùng 原来...) trước, rồi mới kết luận bằng 难怪.',
    },
    quiz: {
      prompt: 'Điền từ thích hợp: "听说他每天只睡五个小时，___最近看起来这么疲惫。"',
      options: ['难怪', '宁可', '万一'],
      answerIndex: 0,
      explanation: '难怪 nối từ nguyên nhân vừa biết sang kết quả hiển nhiên.',
    },
  },
  {
    id: 'g5-sup-2',
    level: 5,
    lessonRef: 'HSK Standard Course 5 · Bài 8',
    pattern: 'Chủ ngữ + 竟然 / 居然 + Động từ',
    title: 'Nhấn mạnh sự bất ngờ ngoài dự đoán với 竟然 / 居然',
    explanation:
      'Diễn tả sự việc xảy ra trái ngược hoàn toàn với lẽ thường hoặc suy nghĩ ban đầu ("vậy mà lại, không ngờ lại...").',
    examples: [
      { zh: '这么多年过去了，他居然一眼就认出了我。', py: 'Zhème duō nián guòqù le, tā jūrán yì yǎn jiù rènchū le wǒ.', vi: 'Bao nhiêu năm trôi qua rồi mà anh ấy lại nhận ra tôi ngay từ cái nhìn đầu tiên.' },
      { zh: '平时很少发言的小王，今天在会上竟然提出了最关键的方案。', py: 'Píngshí hěn shǎo fāyán de Xiǎo Wáng, jīntiān zài huì shàng jìngrán tíchū le zuì guānjiàn de fāngàn.', vi: 'Tiểu Vương bình thường ít phát biểu, hôm nay trong cuộc họp vậy mà lại nêu ra phương án then chốt nhất.' },
    ],
    commonMistake: {
      wrong: '他每天努力复习，这次竟然考上了重点大学。',
      right: '他每天努力复习，这次果然考上了重点大学。',
      note: 'Kết quả đúng như dự đoán dùng 果然; bất ngờ trái dự đoán mới dùng 竟然/居然.',
    },
    quiz: {
      prompt: 'Chọn phó từ đúng cho sự việc trái kỳ vọng: "没想到雨这么大，他___还是按时赶到了。"',
      options: ['果然', '竟然', '难免'],
      answerIndex: 1,
      explanation: 'Mưa lớn tưởng đến muộn mà lại đến đúng giờ → bất ngờ → dùng 竟然.',
    },
  },
  {
    id: 'g5-sup-3',
    level: 5,
    lessonRef: 'HSK Standard Course 5 · Bài 12',
    pattern: 'Mệnh đề 1。至于 + Chủ đề phụ，+ Mệnh đề 2',
    title: 'Chuyển sang khía cạnh khác với 至于 (Còn về phần...)',
    explanation:
      'Dùng sau khi đã bàn xong vấn đề chính để chuyển sang đề cập một khía cạnh hoặc đối tượng khác có liên quan.',
    examples: [
      { zh: '会议的时间已经定好了，至于具体地点，我们下午再通知大家。', py: 'Huìyì de shíjiān yǐjīng dìnghǎo le, zhìyú jùtǐ dìdiǎn, wǒmen xiàwǔ zài tōngzhī dàjiā.', vi: 'Thời gian họp đã chốt xong, còn về địa điểm cụ thể, chiều nay chúng tôi sẽ thông báo sau.' },
      { zh: '他决定去上海发展；至于父母的态度，还需要好好沟通。', py: 'Tā juédìng qù Shànghǎi fāzhǎn; zhìyú fùmǔ de tàidù, hái xūyào hǎohao gōutōng.', vi: 'Anh ấy quyết định tới Thượng Hải phát triển; còn về thái độ của bố mẹ thì cần trao đổi kỹ thêm.' },
    ],
    commonMistake: {
      wrong: '至于我来说，阅读非常重要。',
      right: '对我来说，阅读非常重要。',
      note: 'Nêu quan điểm của ai dùng 对...来说; 至于 chỉ dùng để chuyển sang mục khác.',
    },
    quiz: {
      prompt: 'Điền liên từ đúng: "基本方案已经通过，___预算细节，财务部门明天会提交报告。"',
      options: ['至于', '从而', '难怪'],
      answerIndex: 0,
      explanation: '至于 dùng để chuyển sang bàn tiếp một khía cạnh phụ (chi tiết ngân sách).',
    },
  },
  {
    id: 'g5-sup-4',
    level: 5,
    lessonRef: 'HSK Standard Course 5 · Bài 17',
    pattern: 'Nguyên nhân / Phương pháp + ，从而 + Kết quả / Mục đích đạt được',
    title: 'Nối kết quả tất yếu trong văn viết với 从而 (Từ đó mà...)',
    explanation:
      'Liên từ văn viết HSK 5–6 nối từ biện pháp hoặc nguyên nhân ở vế trước sang kết quả tích cực hoặc thay đổi ở vế sau.',
    examples: [
      { zh: '新系统简化了报名流程，从而大大提高了办事效率。', py: 'Xīn xìtǒng jiǎnhuà le bàomíng liúchéng, cóngér dàdà tígāo le bànshì xiàolǜ.', vi: 'Hệ thống mới đơn giản hóa quy trình đăng ký, từ đó nâng cao đáng kể hiệu suất xử lý.' },
      { zh: '把大目标拆解成每日小任务，从而减少拖延和焦虑。', py: 'Bǎ dà mùbiāo chāijiě chéng měirì xiǎo rènwu, cóngér jiǎnshǎo tuōyán hé jiāolǜ.', vi: 'Chia nhỏ mục tiêu lớn thành nhiệm vụ hằng ngày, từ đó giảm trì hoãn và lo âu.' },
    ],
    commonMistake: {
      wrong: '因为下大雨，从而比赛取消了。',
      right: '由于下大雨，比赛只好取消了。',
      note: '从而 thường nối từ biện pháp/hành động chủ động đến kết quả; không dùng cặp 因为...从而....',
    },
    quiz: {
      prompt: 'Chọn từ nối chuẩn xác trong câu văn nghị luận: "企业优化了供应链，___降低了生产成本。"',
      options: ['从而', '万一', '反正'],
      answerIndex: 0,
      explanation: '从而 ("từ đó") diễn tả kết quả trực tiếp do hành động vế trước mang lại.',
    },
  },
  {
    id: 'g5-sup-5',
    level: 5,
    lessonRef: 'HSK Standard Course 5 · Bài 21',
    pattern: '万一 + Tình huống xấu xác suất nhỏ，+ Cách xử lý',
    title: 'Giả thiết đề phòng rủi ro với 万一 (Nhỡ may / Vạn nhất)',
    explanation:
      'Biểu thị tình huống bất lợi rất ít khả năng xảy ra nhưng vẫn cần phương án dự phòng.',
    examples: [
      { zh: '带上雨伞吧，万一下午突然下雨呢？', py: 'Dài shàng yǔsǎn ba, wànyī xiàwǔ tūrán xiàyǔ ne?', vi: 'Mang theo ô đi, nhỡ đâu chiều nay trời bất chợt mưa thì sao?' },
      { zh: '重要资料一定要备份，万一电脑出故障也不至于丢失。', py: 'Zhòngyào zīliào yídìng yào bèifèn, wànyī diànnǎo chū gùzhàng yě bú zhìyú diūshī.', vi: 'Tài liệu quan trọng nhất định phải sao lưu, nhỡ máy tính gặp sự cố cũng không đến mức mất hết.' },
    ],
    commonMistake: {
      wrong: '万一明天晴天，我们就去爬山。',
      right: '如果明天晴天，我们就去爬山。',
      note: '万一 chỉ dùng cho rủi ro / sự cố không mong muốn; giả thiết tích cực dùng 如果.',
    },
    quiz: {
      prompt: 'Câu nào dùng 万一 đúng ngữ cảnh?',
      options: ['万一明天发奖金，我就请你吃饭。', '把备用钥匙带上，万一门锁住了还能进屋。', '万一我很喜欢这本书。'],
      answerIndex: 1,
      explanation: '万一 dùng để phòng ngừa tình huống bất lợi ngoài ý muốn (cửa bị khóa).',
    },
  },
  {
    id: 'g5-sup-6',
    level: 5,
    lessonRef: 'HSK Standard Course 5 · Bài 26',
    pattern: 'Biện pháp phòng tránh + ，免得 / 以免 + Hậu quả xấu',
    title: 'Tránh hậu quả không muốn với 免得 & 以免 (Để khỏi)',
    explanation:
      'Đứng đầu vế sau nêu hậu quả cần né tránh nhờ hành động phòng bị ở vế trước. 以免 trang trọng hơn 免得 một bậc.',
    examples: [
      { zh: '早点出门吧，免得路上堵车迟到。', py: 'Zǎodiǎn chūmén ba, miǎnde lùshang dǔchē chídào.', vi: 'Ra khỏi nhà sớm chút đi, kẻo tắc đường đến muộn.' },
      { zh: '请仔细核对身份信息，以免影响后续报名。', py: 'Qǐng zǐxì héduì shēnfèn xìnxī, yǐmiǎn yǐngxiǎng hòuxù bàomíng.', vi: 'Vui lòng đối chiếu kỹ thông tin cá nhân để tránh ảnh hưởng việc đăng ký sau này.' },
    ],
    commonMistake: {
      wrong: '多穿点衣服，以免不感冒。',
      right: '多穿点衣服，以免感冒。',
      note: 'Sau 免得/以免 đặt thẳng kết quả xấu (感冒), KHÔNG thêm 不.',
    },
    quiz: {
      prompt: 'Chọn câu đúng ngữ pháp:',
      options: ['写清楚地址，以免快递送错。', '写清楚地址，以免快递不送错。', '写清楚地址，免得快递送对。'],
      answerIndex: 0,
      explanation: 'Sau 以免 nêu trực tiếp tình huống xấu cần tránh (送错), không thêm phủ định 不.',
    },
  },

  // ===================== HSK 6 (g6-sup-1 .. g6-sup-6) =====================
  {
    id: 'g6-sup-1',
    level: 6,
    lessonRef: 'HSK Standard Course 6 · Đọc & Viết',
    pattern: 'Nguyên nhân / Tình trạng + ，以致（于）+ Hậu quả tiêu cực',
    title: 'Hệ quả bất lợi với 以致(于) — Phân biệt với 从而',
    explanation:
      '以致(于) dẫn ra kết quả không mong muốn (thất bại, hiểu lầm, thiệt hại) từ nguyên nhân vế trước; trong khi 从而 dẫn ra kết quả tích cực hoặc tự nhiên.',
    examples: [
      { zh: '他长期熬夜加班，以致身体免疫力大幅下降。', py: 'Tā chángqī áoyè jiābān, yǐzhì shēntǐ miǎnyìlì dàfú xiàjiàng.', vi: 'Anh ấy thức đêm tăng ca dài ngày, đến nỗi sức đề kháng cơ thể giảm sút nghiêm trọng.' },
      { zh: '双方沟通不够充分，以至于在细节上产生了误会。', py: 'Shuāngfāng gōutōng bú gòu chōngfèn, yǐzhìyú zài xìjié shàng chǎnshēng le wùhuì.', vi: 'Hai bên trao đổi chưa đủ kỹ, dẫn tới hiểu lầm ở các chi tiết.' },
    ],
    commonMistake: {
      wrong: '他坚持每天朗读，以致口语水平显著提高。',
      right: '他坚持每天朗读，从而口语水平显著提高。',
      note: 'Kết quả tích cực (tăng trình độ) phải dùng 从而, không dùng 以致.',
    },
    quiz: {
      prompt: 'Chọn từ nối đúng cho kết quả tiêu cực: "项目前期调研不足，___后期不得不多次返工。"',
      options: ['从而', '以致', '以便'],
      answerIndex: 1,
      explanation: 'Hậu quả bất lợi (phải làm lại nhiều lần) dùng 以致.',
    },
  },
  {
    id: 'g6-sup-2',
    level: 6,
    lessonRef: 'HSK Standard Course 6 · Lập luận tăng bậc',
    pattern: 'A + 尚且 + V1，何况 + B (+ 呢)？',
    title: 'Lập luận tăng bậc với 尚且...何况... (Còn thế... huống chi...)',
    explanation:
      'Dùng vế A (trường hợp dễ hơn hoặc ở mức độ lớn hơn đã như vậy) để suy ra vế B tất yếu còn hơn thế nữa.',
    examples: [
      { zh: '母语尚且需要不断积累，何况一门外语呢？', py: 'Mǔyǔ shàngqiě xūyào búduàn jīlěi, hékuàng yì mén wàiyǔ ne?', vi: 'Tiếng mẹ đẻ còn cần tích lũy không ngừng, huống hồ một ngoại ngữ?' },
      { zh: '连经验丰富的专家尚且不敢掉以轻心，何况我们初学者。', py: 'Lián jīngyàn fēngfù de zhuānjiā shàngqiě bù gǎn diàoyǐqīngxīn, hékuàng wǒmen chūxuézhě.', vi: 'Ngay cả chuyên gia giàu kinh nghiệm còn không dám chủ quan, huống chi người mới học như chúng ta.' },
    ],
    commonMistake: {
      wrong: '初学者尚且容易出错，何况专家。',
      right: '专家尚且难免出错，何况初学者。',
      note: 'Vế 尚且 phải đặt đối tượng ở mức cao/khó/ít lỗi hơn để tăng bậc sang vế 何况.',
    },
    quiz: {
      prompt: 'Hoàn thành câu lập luận: "机器___需要定期维护，___人体的精密器官？"',
      options: ['尚且 / 何况', '固然 / 莫过于', '倘若 / 以致'],
      answerIndex: 0,
      explanation: '尚且...何况... tạo phép so sánh tăng bậc chặt chẽ.',
    },
  },
  {
    id: 'g6-sup-3',
    level: 6,
    lessonRef: 'HSK Standard Course 6 · Văn phong trang trọng',
    pattern: 'A + 莫过于 + B',
    title: 'Khẳng định mức độ cao nhất với 莫过于 (Không gì bằng...)',
    explanation:
      'Cấu trúc văn viết dùng để nhấn mạnh B là điều tiêu biểu nhất, lớn nhất hoặc đáng quý nhất trong phạm vi A.',
    examples: [
      { zh: '学习语言最有效的方法，莫过于每天坚持在真实语境中使用它。', py: 'Xuéxí yǔyán zuì yǒuxiào de fāngfǎ, mòguòyú měitiān jiānchí zài zhēnshí yǔjìng zhōng shǐyòng tā.', vi: 'Phương pháp học ngoại ngữ hiệu quả nhất không gì bằng kiên trì dùng nó mỗi ngày trong ngữ cảnh thực.' },
      { zh: '人生最大的欣慰，莫过于努力之后收获的踏实感。', py: 'Rénshēng zuì dà de xīnwèi, mòguòyú nǔlì zhīhòu shōuhuò de tāshigǎn.', vi: 'Niềm an ủi lớn nhất của đời người không gì bằng cảm giác vững tâm sau khi nỗ lực.' },
    ],
    commonMistake: {
      wrong: '莫过于我最喜欢读书。',
      right: '我最大的爱好莫过于读书。',
      note: 'Trước 莫过于 cần một cụm danh từ chỉ cực đại (最大的..., 最重要的...).',
    },
    quiz: {
      prompt: 'Chọn câu đúng ngữ pháp HSK 6:',
      options: ['对研究者而言，最宝贵的品质莫过于保持好奇心。', '最宝贵的品质保持好奇心莫过于。', '莫过于最宝贵的品质。'],
      answerIndex: 0,
      explanation: 'Chủ ngữ cực đại (最宝贵的品质) + 莫过于 + đối tượng tiêu biểu.',
    },
  },
  {
    id: 'g6-sup-4',
    level: 6,
    lessonRef: 'HSK Standard Course 6 · Đọc hiểu phần 1 (语病)',
    pattern: '语病: 语序不当 (Sai trật tự) & 歧义 (Câu đa nghĩa)',
    title: 'Chẩn đoán lỗi 语病: Sai trật tự từ & Câu mơ hồ (HSK 6 Đọc 1)',
    explanation:
      'Đề HSK 6 Đọc 1 hay bẫy 2 lỗi: (1) nhiều định ngữ xếp sai thứ tự hoặc hai liên từ đặt sai vị trí so với chủ ngữ (cùng chủ ngữ → liên từ đặt SAU chủ ngữ); (2) câu chứa từ đa nghĩa/ngắt nhịp mơ hồ như 两个学校的老师.',
    examples: [
      { zh: '【错】他如果再不出发，就会错过末班车。→ 正确：如果他... / 他如果...（主语不同时关联词在主语前）', py: 'Tā rúguǒ zài bù chūfā, jiù huì cuòguò mòbānchē.', vi: 'Cùng 1 chủ ngữ (他): liên từ đặt sau chủ ngữ; khác chủ ngữ: liên từ đặt trước chủ ngữ.' },
      { zh: '【歧义】他昨天借了我两本书。→ rõ hơn: 他昨天从我这儿借走了两本书。', py: 'Tā zuótiān cóng wǒ zhèr jièzǒu le liǎng běn shū.', vi: 'Động từ 借 vừa là mượn vừa là cho mượn, cần bổ ngữ 借走 hoặc 借给 để triệt tiêu đa nghĩa.' },
    ],
    commonMistake: {
      wrong: '不仅小李会说中文，而且还会写书法。',
      right: '小李不仅会说中文，而且还会写书法。',
      note: 'Hai vế cùng một chủ ngữ (小李) → liên từ 不仅 phải đứng SAU chủ ngữ.',
    },
    quiz: {
      prompt: 'Trong 3 câu sau, câu nào KHÔNG mắc lỗi 语病 (trật tự hoặc đa nghĩa)?',
      options: [
        '不仅这家书店环境安静，而且藏书丰富。',
        '这家书店不仅环境安静，而且藏书丰富。',
        '两个医院的医生都来参加了义诊。',
      ],
      answerIndex: 1,
      explanation: 'Cùng chủ ngữ 这家书店 nên 不仅 đứng sau chủ ngữ; câu C mơ hồ giữa "2 bác sĩ của bệnh viện" và "bác sĩ của 2 bệnh viện".',
    },
  },
  {
    id: 'g6-sup-5',
    level: 6,
    lessonRef: 'HSK Standard Course 6 · Văn phong lập luận',
    pattern: '倘若 / 假使 + Giả thiết，则 / 便 + Kết quả',
    title: 'Giả thiết trang trọng văn viết với 倘若 / 假使...则/便...',
    explanation:
      'Biến thể trang trọng của 如果...就..., thường dùng trong văn nghị luận, bình luận xã hội hoặc văn bản học thuật HSK 6.',
    examples: [
      { zh: '倘若只注重速度而忽视质量，产品便难以赢得长期信任。', py: 'Tǎngruò zhǐ zhùzhòng sùdù ér hūshì zhìliàng, chǎnpǐn biàn nányǐ yíngdé chángqī xìnrèn.', vi: 'Nếu chỉ chú trọng tốc độ mà xem nhẹ chất lượng, sản phẩm ắt khó giành được niềm tin lâu dài.' },
      { zh: '假使没有前人长期的积累，则很难出现突破性的成果。', py: 'Jiǎshǐ méiyǒu qiánrén chángqī de jīlěi, zé hěn nán chūxiàn tūpòxìng de chéngguǒ.', vi: 'Giả sử không có sự tích lũy lâu dài của người đi trước thì khó lòng xuất hiện thành quả đột phá.' },
    ],
    commonMistake: {
      wrong: '倘若下雨了的话，我则不去。',
      right: '倘若下雨，我便不去了。',
      note: 'Văn phong 倘若/假使 mang tính cô đọng, tránh pha lẫn khẩu ngữ 的话 vào cuối vế.',
    },
    quiz: {
      prompt: 'Cặp từ nào giữ văn phong trang trọng thống nhất trong văn nghị luận?',
      options: ['倘若...，便...', '倘若...的话，就...', '虽然...，便...'],
      answerIndex: 0,
      explanation: '倘若...便... (hoặc 倘若...则...) giữ trọn vẹn sắc thái trang trọng của HSK 6.',
    },
  },
  {
    id: 'g6-sup-6',
    level: 6,
    lessonRef: 'HSK Standard Course 6 · Nhượng bộ học thuật',
    pattern: '诚然 + Thừa nhận điểm hợp lý，然而 + Chuyển sang mặt cốt lõi',
    title: 'Nhượng bộ sắc bén với 诚然...然而... (Quả thật... nhưng...)',
    explanation:
      'Khẳng định tính khách quan của một khía cạnh trước khi xoay trục lập luận sang vấn đề trọng tâm, giúp bài viết hoặc phát biểu thuyết phục và cân bằng.',
    examples: [
      { zh: '人工智能诚然能提高检索效率，然而深度思考仍需人类自己完成。', py: 'Réngōng zhìnéng chéngrán néng tígāo jiǎnsuǒ xiàolǜ, ránér shēndù sīkǎo réng xū rénlèi zìjǐ wánchéng.', vi: 'Trí tuệ nhân tạo quả thật có thể tăng hiệu quả tra cứu, tuy nhiên tư duy sâu vẫn cần con người tự thực hiện.' },
      { zh: '早期投入诚然不小，然而从长远看却能节省大量维护成本。', py: 'Zǎoqī tóurù chéngrán bù xiǎo, ránér cóng chángyuǎn kàn què néng jiéshěng dàliàng wéihù chéngběn.', vi: 'Chi phí đầu tư ban đầu quả thật không nhỏ, song về dài hạn lại tiết kiệm được lượng lớn chi phí bảo trì.' },
    ],
    commonMistake: {
      wrong: '诚然下雨，我们然而去。',
      right: '诚然天气不佳，然而活动仍如期举行。',
      note: '诚然 thường đi kèm đánh giá/nhận định, đối ứng với 然而 / 但是 ở vế sau.',
    },
    quiz: {
      prompt: 'Chọn cặp từ tương ứng: "碎片化阅读___方便快捷，___难以替代系统性研读。"',
      options: ['诚然 / 然而', '尚且 / 从而', '宁可 / 莫过于'],
      answerIndex: 0,
      explanation: '诚然...然而... thừa nhận ưu điểm (tiện nhanh) rồi chuyển sang hạn chế cốt lõi.',
    },
  },
];
