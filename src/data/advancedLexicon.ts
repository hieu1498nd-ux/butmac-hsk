import type { HskLevel } from '../types';

export interface SynonymPair {
  id: string;
  level: Extract<HskLevel, 5 | 6>;
  wordA: string;
  pinyinA: string;
  wordB: string;
  pinyinB: string;
  sharedMeaning: string;
  difference: string;
  exampleA: string;
  exampleB: string;
}

export interface ChengyuEntry {
  id: string;
  level: Extract<HskLevel, 5 | 6>;
  idiom: string;
  pinyin: string;
  hanViet: string;
  meaning: string;
  usageNote: string;
  exampleZh: string;
  exampleVi: string;
}

export const SYNONYM_PAIRS: SynonymPair[] = [
  // HSK 5
  {
    id: 'syn5-1',
    level: 5,
    wordA: '保持',
    pinyinA: 'bǎochí',
    wordB: '维持',
    pinyinB: 'wéichí',
    sharedMeaning: 'Duy trì, giữ nguyên',
    difference: '保持 thường đi với trạng thái tích cực, thói quen, liên lạc (保持冷静, 保持联系). 维持 thường dùng cho trật tự, sinh kế, mức độ tối thiểu.',
    exampleA: '考场上要保持冷静。',
    exampleB: '他靠兼职维持生活。',
  },
  {
    id: 'syn5-2',
    level: 5,
    wordA: '启发',
    pinyinA: 'qǐfā',
    wordB: '鼓励',
    pinyinB: 'gǔlì',
    sharedMeaning: 'Truyền cảm hứng / Khích lệ',
    difference: '启发 nhấn mạnh gợi mở tư duy, giúp người khác tự ngộ ra ý tưởng mới. 鼓励 nhấn mạnh động viên tinh thần để thêm dũng khí.',
    exampleA: '这次讲座给了我很大的启发。',
    exampleB: '老师鼓励我多参加演讲比赛。',
  },
  {
    id: 'syn5-3',
    level: 5,
    wordA: '逐渐',
    pinyinA: 'zhújiàn',
    wordB: '渐渐',
    pinyinB: 'jiànjiàn',
    sharedMeaning: 'Dần dần, từng bước',
    difference: '逐渐 mang sắc thái văn viết, khách quan hơn, hay dùng cho xu hướng xã hội hoặc số liệu. 渐渐 thiên về cảm nhận tự nhiên trong khẩu ngữ.',
    exampleA: '随着练习增加，语速逐渐提高。',
    exampleB: '天色渐渐暗了下来。',
  },
  {
    id: 'syn5-4',
    level: 5,
    wordA: '体会',
    pinyinA: 'tǐhuì',
    wordB: '体验',
    pinyinB: 'tǐyàn',
    sharedMeaning: 'Thấu hiểu / Trải nghiệm',
    difference: '体会 là chiêm nghiệm, thấu hiểu về mặt tinh thần hoặc đạo lý. 体验 là trực tiếp tham gia trải nghiệm thực tế bằng hành động.',
    exampleA: '只有亲身经历，才能体会其中的不易。',
    exampleB: '周末我们去农村体验了农活。',
  },
  {
    id: 'syn5-5',
    level: 5,
    wordA: '克服',
    pinyinA: 'kèfú',
    wordB: '解决',
    pinyinB: 'jiějué',
    sharedMeaning: 'Khắc phục / Giải quyết',
    difference: '克服 đi với khó khăn, khuyết điểm, tâm lý sợ hãi (克服困难, 克服紧张). 解决 đi với vấn đề, mâu thuẫn, tranh chấp (解决问题).',
    exampleA: '她克服了开口说汉语的紧张感。',
    exampleB: '我们必须尽快解决这个技术问题。',
  },
  {
    id: 'syn5-6',
    level: 5,
    wordA: '效率',
    pinyinA: 'xiàolǜ',
    wordB: '效果',
    pinyinB: 'xiàoguǒ',
    sharedMeaning: 'Hiệu suất / Hiệu quả',
    difference: '效率 nhấn mạnh tỷ lệ kết quả trên thời gian/công sức bỏ ra (tốc độ). 效果 nhấn mạnh kết quả cuối cùng tốt hay xấu.',
    exampleA: '关闭手机通知能明显提高学习效率。',
    exampleB: '这种间隔复习法的效果非常好。',
  },

  // HSK 6
  {
    id: 'syn6-1',
    level: 6,
    wordA: '凸显',
    pinyinA: 'tūxiǎn',
    wordB: '体现',
    pinyinB: 'tǐxiàn',
    sharedMeaning: 'Làm nổi bật / Thể hiện',
    difference: '凸显 nhấn mạnh làm lộ rõ rệt một vấn đề hay đặc điểm nổi trội. 体现 mang nghĩa phản ánh, thể hiện ra bên ngoài một phẩm chất/tinh thần.',
    exampleA: '数据对比凸显出节能改革的紧迫性。',
    exampleB: '这处设计体现了以人为本的理念。',
  },
  {
    id: 'syn6-2',
    level: 6,
    wordA: '斟酌',
    pinyinA: 'zhēnzhuó',
    wordB: '权衡',
    pinyinB: 'quánhéng',
    sharedMeaning: 'Cân nhắc kỹ lưỡng',
    difference: '斟酌 thường dùng khi cân nhắc từng câu chữ, chi tiết nhỏ hoặc kế hoạch. 权衡 là cân đo đong đếm lợi hại giữa các phương án lớn (权衡利弊).',
    exampleA: '定稿前应反复斟酌关键动词的用法。',
    exampleB: '做决定前必须权衡各方利弊。',
  },
  {
    id: 'syn6-3',
    level: 6,
    wordA: '阐明',
    pinyinA: 'chǎnmíng',
    wordB: '说明',
    pinyinB: 'shuōmíng',
    sharedMeaning: 'Trình bày rõ, giải thích',
    difference: '阐明 dùng trong văn học thuật/nghị luận để làm sáng tỏ luận điểm, nguyên lý sâu sắc. 说明 mang tính phổ thông giải thích nguyên nhân hoặc hướng dẫn.',
    exampleA: '作者在开篇便阐明了本文的核心观点。',
    exampleB: '请仔细阅读说明书后再使用。',
  },
  {
    id: 'syn6-4',
    level: 6,
    wordA: '统筹',
    pinyinA: 'tǒngchóu',
    wordB: '安排',
    pinyinB: 'ānpái',
    sharedMeaning: 'Điều phối / Sắp xếp',
    difference: '统筹 là điều phối tổng thể ở tầm vĩ mô, nhiều nguồn lực đan xen. 安排 dùng cho lịch trình hoặc công việc hằng ngày.',
    exampleA: '备考六级需要统筹听力、阅读与写作三块时间。',
    exampleB: '我把周末的复习计划安排好了。',
  },
  {
    id: 'syn6-5',
    level: 6,
    wordA: '精炼',
    pinyinA: 'jīngliàn',
    wordB: '简洁',
    pinyinB: 'jiǎnjié',
    sharedMeaning: 'Cô đọng, ngắn gọn',
    difference: '精炼 nhấn mạnh trải qua chắt lọc nên ngôn từ súc tích, giàu sức nặng. 简洁 nhấn mạnh ngắn gọn, rõ ràng, không rườm rà.',
    exampleA: '六级缩写要求保留主干、语言精炼。',
    exampleB: '这份报告的图表设计十分简洁。',
  },
  {
    id: 'syn6-6',
    level: 6,
    wordA: '沉淀',
    pinyinA: 'chéndiàn',
    wordB: '积累',
    pinyinB: 'jīlěi',
    sharedMeaning: 'Tích tụ, lắng đọng',
    difference: '沉淀 nhấn mạnh quá trình lắng lại qua thời gian tạo chiều sâu (文化沉淀). 积累 là tích góp từng chút một về số lượng/kinh nghiệm.',
    exampleA: '经典作品往往经得起时间的沉淀。',
    exampleB: '写作能力需要靠长期阅读来积累。',
  },
];

export const CHENGYU_BANK: ChengyuEntry[] = [
  // HSK 5
  {
    id: 'cy5-1',
    level: 5,
    idiom: '脚踏实地',
    pinyin: 'jiǎo tà shí dì',
    hanViet: 'Cước đạp thực địa',
    meaning: 'Làm việc thực tế, chắc chắn từng bước, không viển vông.',
    usageNote: 'Thường làm trạng ngữ hoặc vị ngữ khen ngợi thái độ học tập/làm việc.',
    exampleZh: '学习语言不能急于求成，必须脚踏实地。',
    exampleVi: 'Học ngôn ngữ không thể nóng vội, phải chắc chắn từng bước.',
  },
  {
    id: 'cy5-2',
    level: 5,
    idiom: '事半功倍',
    pinyin: 'shì bàn gōng bèi',
    hanViet: 'Sự bán công bội',
    meaning: 'Làm một nửa công sức nhưng thu hiệu quả gấp đôi.',
    usageNote: 'Trái nghĩa với 事倍功半 (làm nhiều mà hiệu quả ít).',
    exampleZh: '掌握科学记忆法，背单词往往能事半功倍。',
    exampleVi: 'Nắm vững phương pháp nhớ khoa học, học từ vựng thường đạt hiệu quả gấp đôi.',
  },
  {
    id: 'cy5-3',
    level: 5,
    idiom: '取长补短',
    pinyin: 'qǔ cháng bǔ duǎn',
    hanViet: 'Thủ trường bổ đoản',
    meaning: 'Lấy điểm mạnh của người khác bù đắp cho điểm yếu của mình.',
    usageNote: 'Hay dùng trong chủ đề hợp tác nhóm và giao lưu học hỏi.',
    exampleZh: '大家一起讨论错题，正好可以取长补短。',
    exampleVi: 'Mọi người cùng thảo luận câu sai, vừa hay có thể học hỏi điểm mạnh của nhau.',
  },
  {
    id: 'cy5-4',
    level: 5,
    idiom: '应运而生',
    pinyin: 'yìng yùn ér shēng',
    hanViet: 'Ứng vận nhi sinh',
    meaning: 'Ra đời đúng lúc để đáp ứng nhu cầu của thời đại.',
    usageNote: 'Rất hay gặp trong bài đọc HSK 5 về công nghệ, mô hình mới.',
    exampleZh: '随着远程办公普及，各种协同软件应运而生。',
    exampleVi: 'Cùng với sự phổ biến của làm việc từ xa, nhiều phần mềm cộng tác đã ra đời.',
  },
  {
    id: 'cy5-5',
    level: 5,
    idiom: '急于求成',
    pinyin: 'jí yú qiú chéng',
    hanViet: 'Cấp vu cầu thành',
    meaning: 'Nóng lòng muốn thành công ngay lập tức.',
    usageNote: 'Thường đi sau phủ định (不能 / 切忌急于求成).',
    exampleZh: '备考冲刺阶段切忌急于求成，要稳扎稳打。',
    exampleVi: 'Giai đoạn nước rút ôn thi tối kỵ nóng vội, cần làm chắc từng bước.',
  },
  {
    id: 'cy5-6',
    level: 5,
    idiom: '举一反三',
    pinyin: 'jǔ yī fǎn sān',
    hanViet: 'Cử nhất phản tam',
    meaning: 'Từ một ví dụ suy ra nhiều trường hợp tương tự (học một biết mười).',
    usageNote: 'Dùng miêu tả năng lực tư duy linh hoạt khi học.',
    exampleZh: '吃透核心句型后，要学会举一反三。',
    exampleVi: 'Sau khi hiểu sâu mẫu câu cốt lõi, cần biết suy rộng ra các trường hợp khác.',
  },

  // HSK 6
  {
    id: 'cy6-1',
    level: 6,
    idiom: '循序渐进',
    pinyin: 'xún xù jiàn jìn',
    hanViet: 'Tuần tự tiệm tiến',
    meaning: 'Tuần tự từng bước tiến lên theo quy luật.',
    usageNote: 'Thường dùng cho học thuật, rèn luyện kỹ năng dài hạn.',
    exampleZh: '语言能力的提升贵在循序渐进，切忌三天打鱼两天晒网。',
    exampleVi: 'Nâng cao năng lực ngôn ngữ quý ở sự tuần tự tiến lên.',
  },
  {
    id: 'cy6-2',
    level: 6,
    idiom: '相辅相成',
    pinyin: 'xiāng fǔ xiāng chéng',
    hanViet: 'Tương phụ tương thành',
    meaning: 'Bổ trợ lẫn nhau, thiếu một bên không được.',
    usageNote: 'Cực kỳ đắt giá trong bài nghị luận 2 chiều HSK 6.',
    exampleZh: '大量阅读输入与精准写作输出是相辅相成的。',
    exampleVi: 'Đọc nạp đầu vào và viết xuất đầu ra bổ trợ lẫn nhau.',
  },
  {
    id: 'cy6-3',
    level: 6,
    idiom: '潜移默化',
    pinyin: 'qián yí mò huà',
    hanViet: 'Tiềm di mặc hóa',
    meaning: 'Ảnh hưởng âm thầm, mưa dầm thấm lâu.',
    usageNote: 'Thường làm định ngữ (潜移默化的影响) hoặc trạng ngữ.',
    exampleZh: '良好的阅读氛围对思维习惯有着潜移默化的影响。',
    exampleVi: 'Môi trường đọc tốt có ảnh hưởng âm thầm đến thói quen tư duy.',
  },
  {
    id: 'cy6-4',
    level: 6,
    idiom: '言简意赅',
    pinyin: 'yán jiǎn yì gāi',
    hanViet: 'Ngôn giản ý cai',
    meaning: 'Lời lẽ ngắn gọn mà ý nghĩa đầy đủ, sâu sắc.',
    usageNote: 'Tiêu chuẩn vàng của bài tóm tắt 缩写 HSK 6.',
    exampleZh: '优秀的摘要应当做到言简意赅、脉络清晰。',
    exampleVi: 'Bản tóm tắt xuất sắc phải lời gọn ý đủ, mạch lạc rõ ràng.',
  },
  {
    id: 'cy6-5',
    level: 6,
    idiom: '迥然不同',
    pinyin: 'jiǒng rán bù tóng',
    hanViet: 'Quýnh nhiên bất đồng',
    meaning: 'Khác nhau một trời một vực, hoàn toàn khác biệt.',
    usageNote: 'Hay dùng so sánh quan điểm, phong cách giữa hai đối tượng.',
    exampleZh: '手工制作与流水线生产的节奏迥然不同。',
    exampleVi: 'Nhịp điệu làm thủ công và sản xuất dây chuyền khác nhau hoàn toàn.',
  },
  {
    id: 'cy6-6',
    level: 6,
    idiom: '望门兴叹',
    pinyin: 'wàng mén xīng tàn',
    hanViet: 'Vọng môn hưng thán',
    meaning: 'Đứng nhìn ngoài cửa mà thở dài (muốn vào/làm nhưng lực bất tòng tâm).',
    usageNote: 'Thành ngữ văn viết HSK 6 hay dùng trong bài đọc xã hội.',
    exampleZh: '博物馆推出夜游后，上班族不再望门兴叹。',
    exampleVi: 'Sau khi bảo tàng mở tour đêm, dân văn phòng không còn đành đứng ngoài tiếc nuối.',
  },
];
