import type { ReadingPassage } from '../types';

export const READING_PASSAGES: ReadingPassage[] = [
  // HSK 1
  {
    id: 'r1-1',
    level: 1,
    titleZh: '我的汉语课',
    titlePy: 'Wǒ de Hànyǔ kè',
    titleVi: 'Lớp học tiếng Trung của tôi',
    topic: 'Học tập',
    sentences: [
      { zh: '我叫小兰，今年二十岁。', py: 'Wǒ jiào Xiǎolán, jīnnián èrshí suì.', vi: 'Tôi tên Tiểu Lan, năm nay hai mươi tuổi.' },
      { zh: '星期一和星期三上午，我有汉语课。', py: 'Xīngqīyī hé xīngqīsān shàngwǔ, wǒ yǒu Hànyǔ kè.', vi: 'Sáng thứ Hai và thứ Tư tôi có giờ tiếng Trung.' },
      { zh: '我们的汉语老师姓陈，他很友好。', py: 'Wǒmen de Hànyǔ lǎoshī xìng Chén, tā hěn yǒuhǎo.', vi: 'Thầy dạy tiếng Trung của chúng tôi họ Trần, thầy rất thân thiện.' },
      { zh: '下课以后，我和朋友在学校喝茶、写汉字。', py: 'Xiàkè yǐhòu, wǒ hé péngyou zài xuéxiào hē chá, xiě Hànzì.', vi: 'Sau giờ học, tôi và bạn uống trà, viết chữ Hán ở trường.' },
    ],
    keyWords: [
      { hanzi: '星期一', pinyin: 'xīngqīyī', meaning: 'Thứ Hai' },
      { hanzi: '下课', pinyin: 'xiàkè', meaning: 'Tan học' },
      { hanzi: '友好', pinyin: 'yǒuhǎo', meaning: 'Thân thiện' },
    ],
    questions: [
      {
        id: 'r1-1-q1',
        promptZh: '小兰什么时候有汉语课？',
        promptVi: 'Tiểu Lan có giờ tiếng Trung vào lúc nào?',
        options: ['星期一和星期三上午', '星期二和星期四下午', '每天晚上'],
        answerIndex: 0,
        explanation: 'Câu 2 nêu rõ: 星期一和星期三上午，我有汉语课。',
      },
      {
        id: 'r1-1-q2',
        promptZh: '下课以后小兰做什么？',
        promptVi: 'Sau giờ học Tiểu Lan làm gì?',
        options: ['回家睡觉', '和朋友喝茶、写汉字', '去医院工作'],
        answerIndex: 1,
        explanation: 'Câu cuối: 下课以后，我和朋友在学校喝茶、写汉字。',
      },
    ],
  },
  {
    id: 'r1-2',
    level: 1,
    titleZh: '周末买水果',
    titlePy: 'Zhōumò mǎi shuǐguǒ',
    titleVi: 'Cuối tuần đi mua trái cây',
    topic: 'Đời sống',
    sentences: [
      { zh: '今天是星期天，天气很暖和。', py: 'Jīntiān shì xīngqītiān, tiānqì hěn nuǎnhuo.', vi: 'Hôm nay là Chủ nhật, thời tiết rất ấm áp.' },
      { zh: '上午九点，我和妈妈去商店买水果。', py: 'Shàngwǔ jiǔ diǎn, wǒ hé māma qù shāngdiàn mǎi shuǐguǒ.', vi: '9 giờ sáng, tôi và mẹ đến cửa hàng mua hoa quả.' },
      { zh: '我们买了苹果、西瓜和三个大梨。', py: 'Wǒmen mǎi le píngguǒ, xīguā hé sān gè dà lí.', vi: 'Chúng tôi mua táo, dưa hấu và ba quả lê lớn.' },
      { zh: '中午回家以后，妈妈做了米饭和青菜。', py: 'Zhōngwǔ huí jiā yǐhòu, māma zuò le mǐfàn hé qīngcài.', vi: 'Buổi trưa về nhà, mẹ nấu cơm và rau xanh.' },
    ],
    keyWords: [
      { hanzi: '商店', pinyin: 'shāngdiàn', meaning: 'Cửa hàng' },
      { hanzi: '西瓜', pinyin: 'xīguā', meaning: 'Dưa hấu' },
      { hanzi: '青菜', pinyin: 'qīngcài', meaning: 'Rau xanh' },
    ],
    questions: [
      {
        id: 'r1-2-q1',
        promptZh: '他们上午几点去商店？',
        promptVi: 'Họ đến cửa hàng lúc mấy giờ sáng?',
        options: ['八点', '九点', '十二点'],
        answerIndex: 1,
        explanation: 'Câu 2: 上午九点，我和妈妈去商店买水果。',
      },
    ],
  },

  // HSK 2
  {
    id: 'r2-1',
    level: 2,
    titleZh: '坐地铁去图书馆',
    titlePy: 'Zuò dìtiě qù túshūguǎn',
    titleVi: 'Đi tàu điện ngầm đến thư viện',
    topic: 'Đi lại',
    sentences: [
      { zh: '以前我每天坐公共汽车去市图书馆，路上要花四十分钟。', py: 'Yǐqián wǒ měitiān zuò gōnggòng qìchē qù shì túshūguǎn, lùshang yào huā sìshí fēnzhōng.', vi: 'Trước đây mỗi ngày tôi đi xe buýt tới thư viện thành phố, trên đường mất 40 phút.' },
      { zh: '这个月家附近开了新的地铁站，方便多了。', py: 'Zhège yuè jiā fùjìn kāi le xīn de dìtiězhàn, fāngbiàn duō le.', vi: 'Tháng này gần nhà mở ga tàu điện ngầm mới, tiện hơn hẳn.' },
      { zh: '坐地铁比坐公共汽车快一半，而且从不堵车。', py: 'Zuò dìtiě bǐ zuò gōnggòng qìchē kuài yíbàn, érqiě cóng bù dǔchē.', vi: 'Đi tàu điện ngầm nhanh hơn xe buýt một nửa, lại chẳng bao giờ tắc đường.' },
      { zh: '现在我每周至少去三次，准备明年的汉语考试。', py: 'Xiànzài wǒ měizhōu zhìshǎo qù sān cì, zhǔnbèi míngnián de Hànyǔ kǎoshì.', vi: 'Hiện nay mỗi tuần tôi đi ít nhất ba lần để chuẩn bị cho kỳ thi tiếng Trung năm sau.' },
    ],
    keyWords: [
      { hanzi: '附近', pinyin: 'fùjìn', meaning: 'Gần đây, lân cận' },
      { hanzi: '堵车', pinyin: 'dǔchē', meaning: 'Tắc đường' },
      { hanzi: '至少', pinyin: 'zhìshǎo', meaning: 'Ít nhất' },
    ],
    questions: [
      {
        id: 'r2-1-q1',
        promptZh: '现在坐地铁去图书馆大约要多久？',
        promptVi: 'Hiện tại đi tàu điện ngầm tới thư viện khoảng bao lâu?',
        options: ['二十分钟左右', '四十分钟', '一个小时'],
        answerIndex: 0,
        explanation: 'Xe buýt mất 40 phút, tàu điện ngầm nhanh hơn một nửa (快一半) → khoảng 20 phút.',
      },
    ],
  },
  {
    id: 'r2-2',
    level: 2,
    titleZh: '每天跑步二十分钟',
    titlePy: 'Měitiān pǎobù èrshí fēnzhōng',
    titleVi: 'Chạy bộ hai mươi phút mỗi ngày',
    topic: 'Sức khỏe',
    sentences: [
      { zh: '去年冬天，我觉得工作太忙，很少运动，身体经常觉得累。', py: 'Qùnián dōngtiān, wǒ juéde gōngzuò tài máng, hěn shǎo yùndòng, shēntǐ jīngcháng juéde lèi.', vi: 'Mùa đông năm ngoái tôi thấy việc quá bận, ít vận động nên cơ thể hay mệt.' },
      { zh: '医生告诉我，每天不需要跑很久，只要坚持二十分钟就够了。', py: 'Yīshēng gàosu wǒ, měitiān bù xūyào pǎo hěn jiǔ, zhǐyào jiānchí èrshí fēnzhōng jiù gòu le.', vi: 'Bác sĩ bảo tôi mỗi ngày không cần chạy quá lâu, chỉ cần duy trì 20 phút là đủ.' },
      { zh: '从今年三月开始，我每天早上六点半去公园慢跑。', py: 'Cóng jīnnián sānyuè kāishǐ, wǒ měitiān zǎoshang liù diǎn bàn qù gōngyuán mànpǎo.', vi: 'Từ tháng 3 năm nay, mỗi sáng 6 giờ rưỡi tôi ra công viên chạy chậm.' },
      { zh: '三个月以后，我睡得比以前香多了，上班也更有精神。', py: 'Sān gè yuè yǐhòu, wǒ shuì de bǐ yǐqián xiāng duō le, shàngbān yě gèng yǒu jīngshén.', vi: 'Sau ba tháng, tôi ngủ ngon hơn trước nhiều và đi làm cũng tỉnh táo hơn.' },
    ],
    keyWords: [
      { hanzi: '慢跑', pinyin: 'mànpǎo', meaning: 'Chạy bộ chậm' },
      { hanzi: '精神', pinyin: 'jīngshén', meaning: 'Tinh thần, tỉnh táo' },
    ],
    questions: [
      {
        id: 'r2-2-q1',
        promptZh: '医生给“我”提了什么建议？',
        promptVi: 'Bác sĩ đưa ra lời khuyên gì cho nhân vật "tôi"?',
        options: ['每天跑步两小时', '每天坚持跑二十分钟', '不要去公园'],
        answerIndex: 1,
        explanation: 'Câu 2: 只要坚持二十分钟就够了.',
      },
    ],
  },

  // HSK 3
  {
    id: 'r3-1',
    level: 3,
    titleZh: '一本旧词典的故事',
    titlePy: 'Yì běn jiù cídiǎn de gùshi',
    titleVi: 'Câu chuyện về cuốn từ điển cũ',
    topic: 'Học tập',
    sentences: [
      { zh: '上大学时，姐姐把她用过的一本汉越词典送给了我。', py: 'Shàng dàxué shí, jiějie bǎ tā yòngguo de yì běn Hàn-Yuè cídiǎn sòng gěi le wǒ.', vi: 'Khi lên đại học, chị gái tặng tôi cuốn từ điển Hán–Việt chị từng dùng.' },
      { zh: '书页虽然有点儿发黄，但上面写满了很多清楚的笔记和例句。', py: 'Shūyè suīrán yǒudiǎnr fāhuáng, dàn shàngmiàn xiěmǎn le hěn duō qīngchu de bǐjì hé lìjù.', vi: 'Trang sách tuy hơi ngả vàng nhưng ghi đầy những ghi chú và ví dụ rõ ràng.' },
      { zh: '现在手机查词非常方便，但我遇到容易搞混的词语时，还是习惯翻开它。', py: 'Xiànzài shǒujī chácí fēicháng fāngbiàn, dàn wǒ yùdào róngyì gǎohùn de cíyǔ shí, háishì xíguàn fānkāi tā.', vi: 'Nay tra từ bằng điện thoại rất tiện, nhưng khi gặp từ dễ nhầm tôi vẫn quen mở cuốn sách ấy.' },
      { zh: '慢慢翻找的过程，反而让我把汉字记得更牢。', py: 'Mànmàn fānzhǎo de guòchéng, fǎnér ràng wǒ bǎ Hànzì jì de gèng láo.', vi: 'Quá trình chậm rãi lật tìm ngược lại giúp tôi nhớ chữ Hán chắc hơn.' },
    ],
    keyWords: [
      { hanzi: '笔记', pinyin: 'bǐjì', meaning: 'Ghi chép' },
      { hanzi: '搞混', pinyin: 'gǎohùn', meaning: 'Nhầm lẫn' },
      { hanzi: '反而', pinyin: 'fǎnér', meaning: 'Ngược lại' },
    ],
    questions: [
      {
        id: 'r3-1-q1',
        promptZh: '作者为什么还喜欢用这本旧词典？',
        promptVi: 'Vì sao tác giả vẫn thích dùng cuốn từ điển cũ này?',
        options: ['因为手机坏了', '因为翻找和看笔记能让汉字记得更牢', '因为它是新买的'],
        answerIndex: 1,
        explanation: 'Hai câu cuối giải thích: sách có ghi chú rõ và quá trình lật tìm giúp nhớ chữ chắc hơn.',
      },
    ],
  },
  {
    id: 'r3-2',
    level: 3,
    titleZh: '把大目标拆成小步骤',
    titlePy: 'Bǎ dà mùbiāo chāi chéng xiǎo bùzhòu',
    titleVi: 'Chia mục tiêu lớn thành các bước nhỏ',
    topic: 'Phương pháp',
    sentences: [
      { zh: '很多同学刚决定考HSK三级时，看到六百个生词表就觉得压力很大。', py: 'Hěn duō tóngxué gāng juédìng kǎo HSK sānjí shí, kàndào liùbǎi gè shēngcíbiǎo jiù juéde yālì hěn dà.', vi: 'Nhiều bạn mới quyết định thi HSK 3 nhìn bảng 600 từ mới liền thấy áp lực lớn.' },
      { zh: '其实，如果我们把大目标拆成每天十五个词，两个月就能复习完一遍。', py: 'Qíshí, rúguǒ wǒmen bǎ dà mùbiāo chāi chéng měitiān shíwǔ gè cí, liǎng gè yuè jiù néng fùxí wán yí biàn.', vi: 'Thực ra nếu ta chia mục tiêu lớn thành 15 từ mỗi ngày, hai tháng đã ôn xong một lượt.' },
      { zh: '每天完成一个小计划，心里就会越来越有信心。', py: 'Měitiān wánchéng yí gè xiǎo jìhuà, xīnlǐ jiù huì yuèláiyuè yǒu xìnxīn.', vi: 'Mỗi ngày hoàn thành một kế hoạch nhỏ, trong lòng sẽ ngày càng tự tin.' },
    ],
    keyWords: [
      { hanzi: '目标', pinyin: 'mùbiāo', meaning: 'Mục tiêu' },
      { hanzi: '步骤', pinyin: 'bùzhòu', meaning: 'Bước tiến hành' },
      { hanzi: '信心', pinyin: 'xìnxīn', meaning: 'Sự tự tin' },
    ],
    questions: [
      {
        id: 'r3-2-q1',
        promptZh: '这篇短文主要想说明什么？',
        promptVi: 'Đoạn văn này chủ yếu muốn nói điều gì?',
        options: ['HSK三级词汇太多学不完', '把大目标分成每天的小任务更容易坚持', '考试前一天复习最有效'],
        answerIndex: 1,
        explanation: 'Toàn bài nhấn mạnh cách chia mục tiêu lớn thành 15 từ mỗi ngày để giảm áp lực và tăng tự tin.',
      },
    ],
  },

  // HSK 4
  {
    id: 'r4-1',
    level: 4,
    titleZh: '慢下来，才能听清自己',
    titlePy: 'Màn xiàlái, cái néng tīngqīng zìjǐ',
    titleVi: 'Chậm lại để lắng nghe chính mình',
    topic: 'Đời sống',
    sentences: [
      { zh: '在节奏飞快的城市里，人们习惯把日程表排得满满当当，生怕浪费一分钟。', py: 'Zài jiézòu fēikuài de chéngshì lǐ, rénmen xíguàn bǎ rìchéngbiǎo pái de mǎnmǎn dāngdāng, shēngpà làngfèi yì fēnzhōng.', vi: 'Trong thành phố nhịp sống hối hả, người ta quen xếp lịch kín đặc vì sợ lãng phí một phút.' },
      { zh: '然而，长期处于紧张状态不仅会降低工作效率，还会让人渐渐失去对生活的热情。', py: 'Ránér, chángqī chǔyú jǐnzhāng zhuàngtài bùjǐn huì jiàngdī gōngzuò xiàolǜ, hái huì ràng rén jiànjiàn shīqù duì shēnghuó de rèqíng.', vi: 'Tuy nhiên, ở trạng thái căng thẳng kéo dài không chỉ giảm hiệu suất mà còn khiến ta dần mất hứng thú sống.' },
      { zh: '每周留出半天不看手机、安静散步或整理笔记的时间，看似放慢了脚步，实际上是在为下一阶段积累能量。', py: 'Měizhōu liúchū bàntiān bú kàn shǒujī, ānjìng sànbù huò zhěnglǐ bǐjì de shíjiān, kànsì fàngmàn le jiǎobù, shíjìshàng shì zài wèi xià yì jiēduàn jīlěi néngliàng.', vi: 'Mỗi tuần dành nửa ngày không xem điện thoại, đi dạo yên tĩnh hoặc sắp xếp ghi chép, tưởng như chậm lại nhưng thực ra đang tích năng lượng cho chặng tới.' },
    ],
    keyWords: [
      { hanzi: '节奏', pinyin: 'jiézòu', meaning: 'Nhịp điệu' },
      { hanzi: '然而', pinyin: 'ránér', meaning: 'Tuy nhiên' },
      { hanzi: '积累能量', pinyin: 'jīlěi néngliàng', meaning: 'Tích lũy năng lượng' },
    ],
    questions: [
      {
        id: 'r4-1-q1',
        promptZh: '作者认为每周留出半天“慢时间”有什么好处？',
        promptVi: 'Tác giả cho rằng dành nửa ngày "chậm lại" mỗi tuần có ích gì?',
        options: ['可以多看手机消息', '能为下一阶段积累能量，避免效率下降', '会浪费很多时间'],
        answerIndex: 1,
        explanation: 'Câu cuối: 实际上是在为下一阶段积累能量.',
      },
    ],
  },
  {
    id: 'r4-2',
    level: 4,
    titleZh: '错题本的价值',
    titlePy: 'Cuòtíběn de jiàzhí',
    titleVi: 'Giá trị của cuốn sổ câu sai',
    topic: 'Phương pháp học',
    sentences: [
      { zh: '许多备考者做完模拟卷后，只关心得了多少分，却很少仔细总结自己为什么做错。', py: 'Xǔduō bèikǎozhě zuòwán mónǐjuàn hòu, zhǐ guānxīn dé le duōshao fēn, què hěn shǎo zǐxì zǒngjié zìjǐ wèishénme zuòcuò.', vi: 'Nhiều thí sinh làm xong đề thi thử chỉ quan tâm được bao nhiêu điểm, hiếm khi tổng kết kỹ vì sao mình sai.' },
      { zh: '事实上，每一道错题都准确指出了知识上的漏洞。', py: 'Shìshíshàng, měi yí dào cuòtí dōu zhǔnquè zhǐchū le zhīshi shàng de lòudòng.', vi: 'Thực tế mỗi câu sai đều chỉ trúng lỗ hổng kiến thức.' },
      { zh: '如果能把错因按“词义混淆”“语序错误”“审题粗心”分类记录，并隔一周回头重做，提分效果往往比盲目刷十套新题更显著。', py: 'Rúguǒ néng bǎ cuòyīn àn "cíyì hùnxiáo", "yǔxù cuòwù", "shěntí cūxīn" fēnlèi jìlù, bìng gé yì zhōu huítóu chóngzuò, tífēn xiàoguǒ wǎngwǎng bǐ mángmù shuā shí tào xīntí gèng xiǎnzhù.', vi: 'Nếu phân loại nguyên nhân sai thành "nhầm nghĩa từ", "sai trật tự từ", "đọc đề ẩu" rồi một tuần sau làm lại, hiệu quả tăng điểm rõ hơn hẳn việc cày mười đề mới một cách mù quáng.' },
    ],
    keyWords: [
      { hanzi: '漏洞', pinyin: 'lòudòng', meaning: 'Lỗ hổng' },
      { hanzi: '审题', pinyin: 'shěntí', meaning: 'Đọc và phân tích đề' },
      { hanzi: '显著', pinyin: 'xiǎnzhù', meaning: 'Rõ rệt' },
    ],
    questions: [
      {
        id: 'r4-2-q1',
        promptZh: '怎样使用错题本效果最好？',
        promptVi: 'Dùng sổ câu sai thế nào cho hiệu quả nhất?',
        options: ['只抄正确答案，不再回头看', '按错因分类记录并隔一段时间重做', '只记录分数最高的试卷'],
        answerIndex: 1,
        explanation: 'Câu cuối: 按错因分类记录，并隔一周回头重做.',
      },
    ],
  },

  // HSK 5
  {
    id: 'r5-1',
    level: 5,
    titleZh: '纸质书与电子阅读的互补',
    titlePy: 'Zhǐzhìshū yǔ diànzǐ yuèdú de hùbǔ',
    titleVi: 'Sự bổ trợ giữa sách giấy và đọc điện tử',
    topic: 'Văn hóa đọc',
    sentences: [
      { zh: '随着数字设备普及，有人担心纸质书终将被电子屏幕完全取代，但近年的阅读调查呈现出另一种趋势。', py: 'Suízhe shùzì shèbèi pǔjí, yǒurén dānxīn zhǐzhìshū zhōng jiāng bèi diànzǐ píngmù wánquán qǔdài, dàn jìnnián de yuèdú diàochá chéngxiàn chū lìng yì zhǒng qūshì.', vi: 'Cùng với sự phổ biến của thiết bị số, có người lo sách giấy sẽ bị màn hình thay thế hoàn toàn, nhưng khảo sát gần đây lại cho thấy xu hướng khác.' },
      { zh: '电子阅读凭借便携和即时检索的优势，适合通勤途中的碎片化获取信息；而需要深度思考、反复标注的经典著作，读者仍偏爱纸质版本。', py: 'Diànzǐ yuèdú píngjiè biànxié hé jíshí jiǎnsuǒ de yōushì, shìhé tōngqín túzhōng de suìpiànhuà huòqǔ xìnxī; ér xūyào shēndù sīkǎo, fǎnfù biāozhù de jīngdiǎn zhùzuò, dúzhě réng piānài zhǐzhì bǎnběn.', vi: 'Đọc điện tử nhờ gọn nhẹ và tra cứu tức thì phù hợp tiếp nhận thông tin mảnh lúc di chuyển; còn tác phẩm kinh điển cần suy ngẫm sâu và ghi chú nhiều, độc giả vẫn chuộng bản giấy.' },
      { zh: '可见，两种媒介并非你死我活的竞争关系，而是依据阅读场景相互平衡、彼此补充。', py: 'Kějiàn, liǎng zhǒng méijiè bìngfēi nǐsǐ wǒhuó de jìngzhēng guānxì, ér shì yījù yuèdú chǎngjǐng xiānghù pínghéng, bǐcǐ bǔchōng.', vi: 'Có thể thấy hai phương tiện không phải quan hệ loại trừ nhau mà cân bằng và bổ sung tùy theo bối cảnh đọc.' },
    ],
    keyWords: [
      { hanzi: '普及', pinyin: 'pǔjí', meaning: 'Phổ cập' },
      { hanzi: '检索', pinyin: 'jiǎnsuǒ', meaning: 'Tra cứu, tìm kiếm' },
      { hanzi: '互补', pinyin: 'hùbǔ', meaning: 'Bổ trợ lẫn nhau' },
    ],
    questions: [
      {
        id: 'r5-1-q1',
        promptZh: '根据本文，纸质书与电子阅读是什么关系？',
        promptVi: 'Theo bài viết, sách giấy và đọc điện tử có quan hệ thế nào?',
        options: ['电子书很快会彻底消灭纸质书', '根据不同阅读场景相互补充、平衡共存', '纸质书只适合老年人阅读'],
        answerIndex: 1,
        explanation: 'Câu kết: 依据阅读场景相互平衡、彼此补充.',
      },
    ],
  },
  {
    id: 'r5-2',
    level: 5,
    titleZh: '为什么“输出”能倒逼“输入”',
    titlePy: 'Wèishénme "shūchū" néng dàobī "shūrù"',
    titleVi: 'Vì sao "đầu ra" thúc đẩy ngược lại "đầu vào"',
    topic: 'Ngôn ngữ học',
    sentences: [
      { zh: '不少中高级学习者听得懂新闻、看得懂文章，可一到动笔写短文或开口表达时，脑海里却突然一片空白。', py: 'Bùshǎo zhōng-gāojí xuéxízhě tīng de dǒng xīnwén, kàn de dǒng wénzhāng, kě yí dào dòngbǐ xiě duǎnwén huò kāikǒu biǎodá shí, nǎohǎi lǐ què tūrán yípiàn kòngbái.', vi: 'Không ít người học trung–cao cấp nghe hiểu tin tức, đọc hiểu bài báo nhưng hễ đặt bút viết hay mở miệng nói thì đầu óc bỗng trống rỗng.' },
      { zh: '这是因为被动识别词汇与主动调用词汇属于两套不同的认知过程。', py: 'Zhè shì yīnwèi bèidòng shíbié cíhuì yǔ zhǔdòng diàoyòng cíhuì shǔyú liǎng tào bùtóng de rènzhī guòchéng.', vi: 'Đó là vì nhận diện từ thụ động và huy động từ chủ động thuộc hai cơ chế nhận thức khác nhau.' },
      { zh: '当你带着“写一段八十字短文”的目标去阅读时，注意力会自动锁定连接词和动词搭配，输入效率反而成倍提升。', py: 'Dāng nǐ dàizhe "xiě yí duàn bāshí zì duǎnwén" de mùbiāo qù yuèdú shí, zhùyìlì huì zìdòng suǒdìng liánjiēcí hé dòngcí dāpèi, shūrù xiàolǜ fǎnér chéngbèi tíshēng.', vi: 'Khi bạn đọc với mục tiêu "viết đoạn văn 80 chữ", sự chú ý sẽ tự động khóa vào từ nối và kết hợp động từ, hiệu suất nạp kiến thức tăng gấp bội.' },
    ],
    keyWords: [
      { hanzi: '调用', pinyin: 'diàoyòng', meaning: 'Huy động, gọi ra dùng' },
      { hanzi: '认知', pinyin: 'rènzhī', meaning: 'Nhận thức' },
      { hanzi: '锁定', pinyin: 'suǒdìng', meaning: 'Khóa mục tiêu vào' },
    ],
    questions: [
      {
        id: 'r5-2-q1',
        promptZh: '为什么很多人“看得懂却写不出”？',
        promptVi: 'Vì sao nhiều người "đọc hiểu nhưng không viết ra được"?',
        options: ['因为汉字笔画太难', '因为被动识别和主动调用属于不同的认知过程', '因为没有背完字典'],
        answerIndex: 1,
        explanation: 'Câu 2 giải thích trực tiếp cơ chế nhận diện thụ động khác với huy động chủ động.',
      },
    ],
  },

  // HSK 6
  {
    id: 'r6-1',
    level: 6,
    titleZh: '修旧如旧：古城保护的尺度',
    titlePy: 'Xiū jiù rú jiù: gǔchéng bǎohù de chǐdù',
    titleVi: 'Tu bổ giữ nguyên nét cổ: Chừng mực trong bảo tồn thành cổ',
    topic: 'Kiến trúc & Văn hóa',
    sentences: [
      { zh: '在城市更新浪潮中，历史街区的改造常常陷入两难：过度商业化会使古建筑沦为千篇一律的旅游布景，而完全封存又难以满足原住民现代生活的实际需求。', py: 'Zài chéngshì gēngxīn làngcháo zhōng, lìshǐ jiēqū de gǎizào chángcháng xiànrù liǎngnán: guòdù shāngyèhuà huì shǐ gǔ jiànzhù lúnwéi qiānpiān yílǜ de lǚyóu bùjǐng, ér wánquán fēngcún yòu nányǐ mǎnzú yuánzhùmín xiàndài shēnghuó de shíjì xūqiú.', vi: 'Trong làn sóng chỉnh trang đô thị, cải tạo khu phố cổ thường rơi vào thế lưỡng nan: thương mại hóa quá mức biến cổ kiến trúc thành phông nền du lịch na ná nhau, còn đóng băng hoàn toàn lại không đáp ứng nhu cầu sống hiện đại của cư dân bản địa.' },
      { zh: '近年来，建筑学者提出“微更新”理念，主张以“修旧如旧”为原则，在保留原有砖木肌理与街巷尺度的前提下，悄然升级排水、采光与消防设施。', py: 'Jìnniánlái, jiànzhù xuézhě tíchū "wēi gēngxīn" lǐniàn, zhǔzhāng yǐ "xiū jiù rú jiù" wéi yuánzé, zài bǎoliú yuányǒu zhuānmù jīlǐ yǔ jiēxiàng chǐdù de qiántí xià, qiǎorán shēngjí páishuǐ, cǎiguāng yǔ xiāofáng shèshī.', vi: 'Những năm gần đây, học giả kiến trúc đề xuất quan niệm "vi chỉnh trang", chủ trương nguyên tắc "tu cũ như cũ", giữ nguyên kết cấu gạch gỗ và tỷ lệ ngõ phố đồng thời âm thầm nâng cấp thoát nước, ánh sáng và phòng cháy.' },
      { zh: '如此一来，古城既未丢失时间沉淀下来的文化温度，又重新焕发出可持续的日常烟火气。', py: 'Rúcǐ yìlái, gǔchéng jì wèi diūshī shíjiān chéndiàn xiàlái de wénhuà wēndù, yòu chóngxīn huànfā chū kě chíxù de rìcháng yānhuǒqì.', vi: 'Nhờ vậy, thành cổ vừa không đánh mất hơi ấm văn hóa lắng đọng theo thời gian, vừa khơi dậy sức sống đời thường bền vững.' },
    ],
    keyWords: [
      { hanzi: '千篇一律', pinyin: 'qiānpiān yílǜ', meaning: 'Nghìn bài như một, rập khuôn' },
      { hanzi: '肌理', pinyin: 'jīlǐ', meaning: 'Kết cấu bề mặt, thớ chất liệu' },
      { hanzi: '烟火气', pinyin: 'yānhuǒqì', meaning: 'Hơi thở sinh hoạt đời thường' },
    ],
    questions: [
      {
        id: 'r6-1-q1',
        promptZh: '文中提到的“微更新”理念核心做法是什么？',
        promptVi: 'Cách làm cốt lõi của quan niệm "vi chỉnh trang" trong bài là gì?',
        options: [
          '拆除老宅，统一建设仿古商业街',
          '禁止居民居住，将街区彻底改成博物馆',
          '保留古建筑原有风貌与街巷尺度，同时改善基础设施',
        ],
        answerIndex: 2,
        explanation: 'Câu 2: 保留原有砖木肌理与街巷尺度的前提下，悄然升级排水、采光与消防设施.',
      },
    ],
  },
  {
    id: 'r6-2',
    level: 6,
    titleZh: '慢工艺与快时代的对话',
    titlePy: 'Màn gōngyì yǔ kuài shídài de duìhuà',
    titleVi: 'Đối thoại giữa nghề thủ công chậm và thời đại nhanh',
    topic: 'Xã hội & Thủ công',
    sentences: [
      { zh: '宣纸的制作往往需历经百余道工序、耗时逾年，这与追求即时交付的工业节奏显得迥然不同。', py: 'Xuānzhǐ de zhìzuò wǎngwǎng xū lìjīng bǎiyú dào gōngxù, hàoshí yú nián, zhè yǔ zhuīqiú jíshí jiāofù de gōngyè jiézòu xiǎnde jiǒngrán bùtóng.', vi: 'Quy trình làm giấy Tuyên thường trải qua hơn trăm công đoạn, tốn hơn một năm, khác hẳn nhịp công nghiệp đòi giao ngay lập tức.' },
      { zh: '正因耗费心血，每张手工纸在吸墨与润色上的细微差异，赋予了书画作品难以复制的生命力。', py: 'Zhèng yīn hàofèi xīnxuè, měi zhāng shǒugōngzhǐ zài xīmò yǔ rùnsè shàng de xìwēi chāyì, fùyǔ le shūhuà zuòpǐn nányǐ fùzhì de shēngmìnglì.', vi: 'Chính nhờ dày công như vậy, sự khác biệt tinh vi về độ thấm mực và nhuận sắc của từng tờ giấy thủ công ban cho thư họa sức sống khó sao chép.' },
      { zh: '当年轻设计师尝试把传统纸艺融入现代文创与书籍装帧时，古老工艺并未被时代淘汰，反而找到了新的表达语境。', py: 'Dāng niánqīng shèjìshī chángshì bǎ chuántǒng zhǐyì róngrù xiàndài wénchuàng yǔ shūjí zhuāngzhēn shí, gǔlǎo gōngyì bìng wèi bèi shídài táotài, fǎnér zhǎodào le xīn de biǎodá yǔjìng.', vi: 'Khi nhà thiết kế trẻ đưa nghệ thuật giấy truyền thống vào văn hóa sáng tạo và đóng sách hiện đại, nghề cổ không bị đào thải mà tìm thấy ngữ cảnh biểu đạt mới.' },
    ],
    keyWords: [
      { hanzi: '工序', pinyin: 'gōngxù', meaning: 'Công đoạn sản xuất' },
      { hanzi: '赋予', pinyin: 'fùyǔ', meaning: 'Ban cho, trao cho' },
      { hanzi: '装帧', pinyin: 'zhuāngzhēn', meaning: 'Thiết kế bìa và đóng sách' },
    ],
    questions: [
      {
        id: 'r6-2-q1',
        promptZh: '最后一段表明传统工艺如何适应现代社会？',
        promptVi: 'Đoạn cuối cho thấy nghề thủ công truyền thống thích ứng với xã hội hiện đại bằng cách nào?',
        options: [
          '彻底改用机器生产以降低成本',
          '与现代设计和书籍装帧结合，拓展新的表达语境',
          '只面向海外收藏家销售',
        ],
        answerIndex: 1,
        explanation: 'Câu cuối: 把传统纸艺融入现代文创与书籍装帧，找到了新的表达语境.',
      },
    ],
  },
];
