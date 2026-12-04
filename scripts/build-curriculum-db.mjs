import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'public', 'data');
fs.mkdirSync(outDir, { recursive: true });

const POS_VI = {
  n: 'Danh từ',
  v: 'Động từ',
  a: 'Tính từ',
  d: 'Phó từ',
  r: 'Đại từ',
  m: 'Số từ',
  q: 'Lượng từ',
  p: 'Giới từ',
  c: 'Liên từ',
  u: 'Trợ từ',
  e: 'Thán từ',
  y: 'Trợ từ ngữ khí',
  t: 'Danh từ thời gian',
  s: 'Danh từ phương vị',
  f: 'Phương vị từ',
  b: 'Từ khu biệt',
  z: 'Từ trạng thái',
  o: 'Từ tượng thanh',
  vn: 'Danh động từ',
  an: 'Danh tính từ',
  ad: 'Phó tính từ',
  vd: 'Phó động từ',
  nr: 'Tên người',
  ns: 'Địa danh',
  nt: 'Tổ chức',
  nz: 'Danh từ riêng',
  l: 'Cụm cố định',
  i: 'Thành ngữ',
  ng: 'Hình vị danh từ',
  vg: 'Hình vị động từ',
  ag: 'Hình vị tính từ',
  qt: 'Lượng từ thời gian',
  qv: 'Động lượng từ',
  cc: 'Liên từ đẳng lập',
  g: 'Hình vị',
};

// HSK 1–4 use HSK 3.0 (《新HSK教程 1–4》 from the user's Google Drive); HSK 5–6 retain full HSK 2.0
const CURRICULUM_BY_LEVEL = {
  1: { standard: 'HSK 3.0', sourceTrack: 'new', lessons: 15, book: '《新HSK教程 1》' },
  2: { standard: 'HSK 3.0', sourceTrack: 'new', lessons: 15, book: '《新HSK教程 2》' },
  3: { standard: 'HSK 3.0', sourceTrack: 'new', lessons: 18, book: '《新HSK教程 3》' },
  4: { standard: 'HSK 3.0', sourceTrack: 'new', lessons: 20, book: '《新HSK教程 4上 & 4下》' },
  5: { standard: 'HSK 2.0', sourceTrack: 'old', lessons: 36, book: 'HSK Standard Course 5' },
  6: { standard: 'HSK 2.0', sourceTrack: 'old', lessons: 40, book: 'HSK Standard Course 6' },
};

// Preferred modern pinyin (tone-marked or numeric prefix) for polyphonic characters so CC-CEDICT never picks archaic readings
const PREFERRED_PINYIN = {
  '读': 'du2',
  '听': 'ting1',
  '看': 'kan4',
  '吗': 'ma5',
  '几': 'ji3',
  '个': 'ge4',
  '那': 'na4',
  '哪': 'na3',
  '上': 'shang4',
  '书': 'shu1',
  '日': 'ri4',
  '和': 'he2',
  '没': 'mei2',
  '家': 'jia1',
  '长': 'chang2',
  '好': 'hao3',
  '还': 'hai2',
  '得': 'de5',
  '着': 'zhe5',
  '都': 'dou1',
  '重': 'zhong4',
  '教': 'jiao1',
  '觉': 'jue2',
  '乐': 'le4',
  '少': 'shao3',
  '为': 'wei4',
  '只': 'zhi3',
  '发': 'fa1',
  '地': 'di4',
  '数': 'shu4',
  '空': 'kong1',
  '间': 'jian1',
  '分': 'fen1',
  '过': 'guo4',
  '要': 'yao4',
  '会': 'hui4',
  '干': 'gan4',
  '种': 'zhong3',
  '差': 'cha4',
  '应': 'ying1',
  '当': 'dang1',
  '正': 'zheng4',
  '相': 'xiang1',
  '量': 'liang4',
  '处': 'chu4',
  '传': 'chuan2',
  '供': 'gong1',
  '难': 'nan2',
  '调': 'diao4',
  '假': 'jia3',
  '更': 'geng4',
  '率': 'lv4',
  '称': 'cheng1',
  '落': 'luo4',
  '切': 'qie1',
  '结': 'jie2',
  '系': 'xi4',
  '强': 'qiang2',
  '省': 'sheng3',
  '便': 'bian4',
  '漂': 'piao4',
  '行': 'xing2',
  '觉': 'jue2',
  '给': 'gei3',
  '了': 'le5',
  '呢': 'ne5',
  '吧': 'ba5',
  '啊': 'a5',
  '的': 'de5',
  '把': 'ba3',
  '被': 'bei4',
  '让': 'rang4',
  '从': 'cong2',
  '比': 'bi3',
  '别': 'bie2',
  '参': 'can1',
  '朝': 'chao2',
  '倒': 'dao4',
  '弹': 'tan2',
  '担': 'dan1',
  '度': 'du4',
  '顿': 'dun4',
  '背': 'bei4',
  '奔': 'ben1',
  '薄': 'bao2',
  '藏': 'cang2',
  '曾': 'ceng2',
  '乘': 'cheng2',
  '盛': 'sheng4',
  '臭': 'chou4',
  '单': 'dan1',
  '斗': 'dou4',
  '恶': 'e4',
  '缝': 'feng2',
  '服': 'fu2',
  '盖': 'gai4',
  '冠': 'guan4',
  '划': 'hua2',
  '混': 'hun4',
  '奇': 'qi2',
  '降': 'jiang4',
  '禁': 'jin4',
  '尽': 'jin4',
  '劲': 'jin4',
  '卷': 'juan3',
  '卡': 'ka3',
  '露': 'lu4',
  '埋': 'mai2',
  '模': 'mo2',
  '宁': 'ning4',
  '铺': 'pu1',
  '曲': 'qu3',
  '圈': 'quan1',
  '任': 'ren4',
  '塞': 'sai1',
  '散': 'san4',
  '丧': 'sang4',
  '舍': 'she3',
  '似': 'si4',
  '宿': 'su4',
  '提': 'ti2',
  '挑': 'tiao1',
  '吐': 'tu3',
  '瓦': 'wa3',
  '鲜': 'xian1',
  '血': 'xue4',
  '压': 'ya1',
  '燕': 'yan4',
  '应': 'ying1',
  '载': 'zai4',
  '脏': 'zang1',
  '择': 'ze2',
  '扎': 'zha1',
  '占': 'zhan4',
  '涨': 'zhang3',
  '折': 'zhe2',
  '挣': 'zheng4',
  '中': 'zhong1',
  '转': 'zhuan3',
  '钻': 'zuan1',
};

// Exact lesson mappings extracted from the user's Google Drive 《新HSK教程 1–4》 files
const HSK30_TEXTBOOK_LESSONS = {
  1: {
    // 《新HSK教程 1》 15 lessons
    '你': 1, '好': 1, '你好': 1, '您': 1, '你们': 1, '对不起': 1, '没关系': 1, '再见': 1, '谢谢': 1, '不客气': 1, '不': 1, '老师': 1, '同学': 1, '大家': 1,
    '我': 2, '叫': 2, '什么': 2, '名字': 2, '是': 2, '学生': 2, '朋友': 2, '认识': 2, '高兴': 2, '很': 2, '也': 2, '呢': 2, '吗': 2, '她': 2, '他': 2,
    '中国': 3, '人': 3, '哪': 3, '国': 3, '汉语': 3, '中文': 3, '学习': 3, '学': 3, '汉字': 3, '说': 3, '读': 3, '写': 3, '看': 3, '听': 3, '书': 3, '谁': 3,
    '家': 4, '有': 4, '两': 4, '个': 4, '孩子': 4, '爸爸': 4, '妈妈': 4, '儿子': 4, '女儿': 4, '哥哥': 4, '姐姐': 4, '弟弟': 4, '妹妹': 4, '几': 4, '岁': 4, '多大': 4, '今年': 4, '一': 4, '二': 4, '三': 4, '四': 4, '五': 4, '六': 4, '七': 4, '八': 4, '九': 4, '十': 4, '零': 4, '百': 4,
    '今天': 5, '明天': 5, '昨天': 5, '星期': 5, '星期天': 5, '休息': 5, '去': 5, '回': 5, '来': 5, '月': 5, '号': 5, '日': 5, '年': 5, '时候': 5, '周末': 5,
    '手机': 6, '电话': 6, '号码': 6, '多少': 6, '超市': 6, '买': 6, '东西': 6, '晚饭': 6, '早饭': 6, '午饭': 6, '那边': 6, '这儿': 6, '那儿': 6, '哪儿': 6, '哪里': 6,
    '晚上': 7, '早上': 7, '上午': 7, '中午': 7, '下午': 7, '点': 7, '半': 7, '分': 7, '分钟': 7, '小时': 7, '现在': 7, '上班': 7, '下班': 7, '上课': 7, '下课': 7, '起床': 7, '睡觉': 7, '吃饭': 7,
    '医院': 8, '医生': 8, '工作': 8, '公司': 8, '学校': 8, '商店': 8, '饭店': 8, '饭馆': 8, '在': 8, '住': 8, '做': 8, '忙': 8, '累': 8, '先生': 8, '小姐': 8,
    '教室': 9, '图书馆': 9, '房间': 9, '桌子': 9, '椅子': 9, '电脑': 9, '本': 9, '本子': 9, '笔': 9, '前面': 9, '后面': 9, '里': 9, '里面': 9, '外': 9, '外面': 9, '上': 9, '下': 9, '旁边': 9,
    '苹果': 10, '水果': 10, '便宜': 10, '贵': 10, '真': 10, '太': 10, '钱': 10, '块': 10, '卖': 10, '菜': 10, '鸡蛋': 10, '牛奶': 10, '面包': 10, '西瓜': 10, '好吃': 10, '多': 10, '少': 10,
    '大学': 11, '大学生': 11, '中学': 11, '中学生': 11, '小学': 11, '看书': 11, '电视': 11, '看电视': 11, '唱歌': 11, '跳舞': 11, '好玩儿': 11, '喜欢': 11, '爱': 11, '电影院': 11, '听见': 11, '看见': 11,
    '天气': 12, '冷': 12, '热': 12, '下雨': 12, '下雪': 12, '雨': 12, '雪': 12, '风': 12, '晴': 12, '阴': 12, '衣服': 12, '穿': 12, '漂亮': 12, '大': 12, '小': 12, '了': 12, '问题': 12, '非常': 12,
    '请': 13, '给': 13, '杯': 13, '杯子': 13, '茶': 13, '水': 13, '喝': 13, '吃': 13, '米饭': 13, '面条': 13, '饺子': 13, '包子': 13, '咖啡': 13, '热茶': 13, '一点儿': 13, '想': 13, '要': 13, '能': 13, '会': 13, '可以': 13,
    '电影': 14, '看电影': 14, '男朋友': 14, '女朋友': 14, '一起': 14, '都': 14, '没': 14, '没有': 14, '买东西': 14, '说话': 14, '打电话': 14, '找': 14, '问': 14, '知道': 14, '觉得': 14, '怎么': 14, '怎么样': 14,
    '机场': 15, '飞机': 15, '坐': 15, '出租车': 15, '公共汽车': 15, '地铁': 15, '火车': 15, '火车站': 15, '开车': 15, '开': 15, '走': 15, '到': 15, '北京': 15, '上海': 15, '见': 15, '准备': 15, '希望': 15, '快': 15, '慢': 15,
  },
  2: {
    // 《新HSK教程 2》 15 lessons (from PPT + Listening script PDF!)
    '就': 1, '让': 1, '接': 1, '帮忙': 1, '帮': 1, '介绍': 1, '不好意思': 1, '已经': 1, '聊天儿': 1, '烤鸭': 1, '玩': 1, '店': 1,
    '还是': 2, '打车': 2, '吧': 2, '票': 2, '电影票': 2, '网上': 2, '过来': 2, '事': 2, '远': 2, '近': 2, '早': 2, '晚': 2, '下次': 2,
    '旅游': 3, '洗': 3, '拿': 3, '自己': 3, '送': 3, '为什么': 3, '生病': 3, '别': 3, '懂': 3, '不错': 3, '手': 3, '手里': 3,
    '红': 4, '红色': 4, '黑': 4, '黑色': 4, '白': 4, '白色': 4, '绿': 4, '绿色': 4, '颜色': 4, '裤子': 4, '条': 4, '件': 4, '书包': 4, '因为': 4, '所以': 4, '过': 4, '试': 4, '千': 4, '新': 4,
    '第一': 5, '次': 5, '礼物': 5, '爷爷': 5, '奶奶': 5, '一会儿': 5, '等': 5, '奶茶': 5, '下来': 5, '出去': 5, '进来': 5, '进去': 5,
    '生日': 6, '快乐': 6, '画': 6, '画画': 6, '打开': 6, '床': 6, '舒服': 6, '肉': 6, '长': 6, '短': 6, '张': 6, '跟': 6,
    '篮球': 7, '打篮球': 7, '踢足球': 7, '足球': 7, '游泳': 7, '跑步': 7, '运动': 7, '爱好': 7, '得': 7, '开始': 7, '从': 7, '往': 7,
    '虽然': 8, '但是': 8, '忘': 8, '记得': 8, '点菜': 8, '有意思': 8, '意思': 8, '丈夫': 8, '妻子': 8, '手表': 8, '左边': 8, '右边': 8, '鱼': 8, '比': 8,
    '个子': 9, '高': 9, '矮': 9, '离': 9, '走路': 9, '商场': 9, '男孩儿': 9, '女孩儿': 9, '猫': 9, '狗': 9, '站': 9,
    '就要': 10, '快要': 10, '考试': 10, '考': 10, '门': 10, '名': 10, '睡': 10, '还': 10, '着': 10, '完': 10,
    '最': 11, '头': 11, '疼': 11, '药': 11, '药店': 11, '身体': 11, '经常': 11, '每': 11, '每天': 11, '穿': 11,
    '这里': 12, '那里': 12, '冷': 12, '晴天': 12, '阴天': 12, '酒店': 12, '事情': 12, '大楼': 12, '路': 12, '路上': 12,
    '花': 13, '洗手间': 13, '班': 13, '新年': 13, '回国': 13, '上网': 13, '水果店': 13, '近': 13, '一些': 13,
    '过年': 14, '门口': 14, '男生': 14, '女生': 14, '眼睛': 14, '房子': 14, '国外': 14, '跑': 14, '站着': 14,
    '再': 15, '鸟': 15, '只': 15, '姓名': 15, '门票': 15, '高中': 15, '开学': 15, '出国': 15, '机票': 15, '飞': 15,
  },
  4: {
    // 《新HSK教程 4上》 Lessons 1–10 exact warmup + grammar vocabulary from Drive PDF!
    '证件': 1, '博士': 1, '食堂': 1, '材料': 1, '教师': 1, '加油': 1, '任何': 1, '申请': 1, '通知': 1, '压力': 1, '水平': 1, '交流': 1,
    '客厅': 2, '种': 2, '收拾': 2, '毕业': 2, '厨房': 2, '价格': 2, '租': 2, '房东': 2, '毛巾': 2, '理想': 2, '不过': 2, '并': 2, '由于': 2, '入住': 2,
    '法律': 3, '支付': 3, '网购': 3, '快递': 3, '管': 3, '保护': 3, '不仅': 3, '而且': 3, '甚至': 3, '于是': 3, '结账': 3, '密码': 3, '身份证': 3, '凉快': 3,
    '袋子': 4, '感谢': 4, '早餐': 4, '乘客': 4, '鲜花': 4, '电动车': 4, '再说': 4, '既': 4, '来得及': 4, '来不及': 4, '箱子': 4, '搬': 4, '心情': 4, '提': 4, '安全': 4, '房租': 4, '力气': 4,
    '酸': 5, '甜': 5, '咸': 5, '辣': 5, '至少': 5, '够': 5, '各': 5, '午餐': 5, '汤': 5, '敢': 5, '信用卡': 5, '味道': 5, '羊肉': 5,
    '汗': 6, '醒': 6, '护士': 6, '打针': 6, '咳嗽': 6, '大厅': 6, '厉害': 6, '偶尔': 6, '打扫': 6, '排队': 6, '体温': 6, '难受': 6, '肚子': 6, '放心': 6, '陪': 6,
    '市场': 7, '想法': 7, '打扰': 7, '谈': 7, '计划': 7, '出差': 7, '方面': 7, '既然': 7, '使': 7, '调查': 7, '客户': 7, '生意': 7, '能力': 7, '细心': 7, '表现': 7, '发展': 7, '研究': 7, '充电': 7,
    '参观': 8, '加班': 8, '下降': 8, '风景': 8, '乘坐': 8, '帽子': 8, '不管': 8, '否则': 8, '相比': 8, '大自然': 8, '工资': 8, '市区': 8, '景色': 8, '交通': 8, '乱': 8, '伤心': 8,
    '浪漫': 9, '人生': 9, '巧克力': 9, '支持': 9, '耐心': 9, '祝': 9, '尽管': 9, '熟悉': 9, '紧张': 9, '负责': 9, '遇见': 9, '错过': 9, '从来': 9, '精彩': 9, '友情': 9, '生气': 9,
    '寒假': 10, '温度': 10, '误会': 10, '植物': 10, '拒绝': 10, '垃圾': 10, '气温': 10, '热情': 10, '积极': 10, '再次': 10, '行李': 10, '随着': 10, '暖和': 10, '剩': 10, '倒': 10, '浪费': 10, '后悔': 10,
  },
};

// Rich Vietnamese meanings dictionary covering HSK 3.0 Levels 1–4 + core HSK 5–6
const CORE_VI_MEANINGS = {
  // HSK 1–2 core
  '爱': 'Yêu, thích', '爱好': 'Sở thích', '八': 'Số 8 (tám)', '爸': 'Bố, ba', '爸爸': 'Bố, ba',
  '吧': 'Nhé, đi (trợ từ ngữ khí)', '白': 'Màu trắng', '白色': 'Màu trắng', '白天': 'Ban ngày', '百': 'Trăm',
  '班': 'Lớp học; ca làm', '半': 'Một nửa, rưỡi', '半年': 'Nửa năm', '半天': 'Nửa ngày; rất lâu',
  '帮': 'Giúp đỡ', '帮忙': 'Giúp một tay', '帮助': 'Giúp đỡ', '包': 'Túi; gói; bánh bao', '包子': 'Bánh bao',
  '报纸': 'Tờ báo', '杯': 'Cốc, ly', '杯子': 'Cái cốc, cái ly', '北': 'Phía Bắc', '北边': 'Phía Bắc',
  '北京': 'Bắc Kinh', '本': 'Quyển, cuốn (lượng từ cho sách)', '本子': 'Quyển vở, sổ ghi chép',
  '比': 'So với, hơn', '笔': 'Cây bút', '边': 'Bên, phía', '别': 'Đừng; khác', '别的': 'Cái khác, người khác',
  '病人': 'Bệnh nhân', '不': 'Không', '不大': 'Không lớn; không mấy', '不对': 'Không đúng', '不好意思': 'Ngại quá, xin lỗi',
  '不客气': 'Đừng khách sáo, không có gì', '不用': 'Không cần', '菜': 'Rau, món ăn', '茶': 'Trà',
  '差': 'Kém, thiếu', '常': 'Thường', '常常': 'Thường xuyên', '唱': 'Hát', '唱歌': 'Ca hát',
  '车': 'Xe', '车票': 'Vé xe', '车上': 'Trên xe', '车站': 'Bến xe, nhà ga', '吃': 'Ăn', '吃饭': 'Ăn cơm',
  '出': 'Ra, xuất hiện', '出来': 'Đi ra (hướng về người nói)', '出去': 'Đi ra ngoài', '穿': 'Mặc, đi (giày)',
  '床': 'Giường', '次': 'Lần', '从': 'Từ', '错': 'Sai, nhầm', '打': 'Đánh; gọi (điện thoại); bắt (xe)',
  '打车': 'Bắt taxi / gọi xe', '打电话': 'Gọi điện thoại', '打篮球': 'Chơi bóng rổ', '打开': 'Mở ra', '打球': 'Chơi bóng',
  '大': 'Lớn, to', '大家': 'Mọi người', '大楼': 'Tòa nhà lớn', '大学': 'Trường đại học', '大学生': 'Sinh viên đại học',
  '到': 'Đến, tới', '得到': 'Nhận được, đạt được', '地': 'Đất; (trợ từ trạng ngữ)', '的': 'Của (trợ từ kết cấu)',
  '得': 'Trợ từ bổ ngữ trình độ / khả năng', '等': 'Đợi, chờ', '地铁': 'Tàu điện ngầm', '地铁站': 'Ga tàu điện ngầm',
  '弟弟': 'Em trai', '第一': 'Thứ nhất', '点': 'Giờ; chút; gọi món', '点菜': 'Gọi món ăn',
  '电话': 'Điện thoại', '电脑': 'Máy tính', '电视': 'Ti vi', '电视机': 'Máy ti vi', '电影': 'Phim điện ảnh', '电影院': 'Rạp chiếu phim',
  '东': 'Phía Đông', '东边': 'Phía Đông', '东西': 'Đồ đạc, thứ', '动': 'Chuyển động, lay động', '动作': 'Động tác',
  '懂': 'Hiểu', '都': 'Đều', '读': 'Đọc', '读书': 'Đọc sách, đi học', '对': 'Đúng; đối với', '对不起': 'Xin lỗi',
  '多': 'Nhiều; bao nhiêu', '多大': 'Bao nhiêu tuổi; lớn cỡ nào', '多少': 'Bao nhiêu', '饿': 'Đói',
  '儿子': 'Con trai', '二': 'Số 2 (hai)', '饭': 'Cơm, bữa ăn', '饭店': 'Nhà hàng, khách sạn', '饭馆': 'Quán ăn, nhà hàng',
  '房间': 'Căn phòng', '放': 'Đặt, để; thả', '放假': 'Nghỉ lễ, nghỉ học', '放学': 'Tan học',
  '飞': 'Bay', '飞机': 'Máy bay', '非常': 'Vô cùng, rất', '分': 'Phút; điểm; chia', '分钟': 'Phút',
  '风': 'Gió', '服务员': 'Nhân viên phục vụ', '干': 'Làm; khô', '干净': 'Sạch sẽ', '干什么': 'Làm gì',
  '高': 'Cao', '高兴': 'Vui mừng', '高中': 'Trung học phổ thông (cấp 3)', '告诉': 'Nói cho biết',
  '哥': 'Anh trai', '哥哥': 'Anh trai', '歌': 'Bài hát', '个': 'Cái, người (lượng từ phổ biến)', '个子': 'Vóc dáng, chiều cao',
  '给': 'Cho, đưa cho', '跟': 'Cùng, với', '工人': 'Công nhân', '工作': 'Công việc; làm việc',
  '公司': 'Công ty', '公共汽车': 'Xe buýt', '公园': 'Công viên', '狗': 'Con chó', '贵': 'Đắt, quý',
  '国': 'Nước, quốc gia', '国家': 'Quốc gia', '国外': 'Nước ngoài', '过': 'Đã từng; qua; đón (lễ/tết)', '过年': 'Đón Tết',
  '还': 'Vẫn còn', '还是': 'Hay là; vẫn cứ', '还有': 'Còn có', '孩子': 'Trẻ con, con cái', '汉语': 'Tiếng Hán, tiếng Trung', '汉字': 'Chữ Hán',
  '好': 'Tốt, khỏe, được', '好吃': 'Ngon miệng', '好看': 'Đẹp, hay (phim/sách)', '好听': 'Hay (âm thanh/nhạc)', '好玩儿': 'Vui, thú vị',
  '号': 'Ngày; số hiệu', '喝': 'Uống', '和': 'Và, cùng', '很': 'Rất', '红': 'Màu đỏ', '红色': 'Màu đỏ',
  '黑': 'Màu đen', '黑色': 'Màu đen', '后': 'Sau', '后边': 'Phía sau', '后面': 'Phía sau', '后天': 'Ngày kia',
  '花': 'Bông hoa; tiêu (tiền/thời gian)', '话': 'Lời nói', '画': 'Vẽ; bức tranh', '画画': 'Vẽ tranh',
  '坏': 'Hỏng, xấu', '回': 'Về, quay lại', '回答': 'Trả lời', '回到': 'Quay về tới', '回家': 'Về nhà', '回来': 'Quay về', '回去': 'Đi về',
  '会': 'Biết (kỹ năng), sẽ; cuộc họp', '火车': 'Tàu hỏa', '火车站': 'Ga tàu hỏa', '机场': 'Sân bay', '机票': 'Vé máy bay',
  '鸡蛋': 'Trứng gà', '几': 'Mấy (dưới 10)', '记': 'Ghi nhớ', '记得': 'Nhớ', '记住': 'Ghi nhớ kỹ',
  '家': 'Nhà, gia đình', '家人': 'Người nhà', '家里': 'Trong nhà', '间': 'Gian, phòng; khoảng', '见': 'Gặp, thấy', '见面': 'Gặp mặt',
  '件': 'Chiếc, bộ (lượng từ)', '叫': 'Gọi, tên là', '教': 'Dạy', '教学楼': 'Tòa nhà giảng đường', '教室': 'Phòng học',
  '饺子': 'Sủi cảo, bánh chẻo', '接': 'Đón; nhận; tiếp', '姐姐': 'Chị gái', '介绍': 'Giới thiệu',
  '今年': 'Năm nay', '今天': 'Hôm nay', '进': 'Vào', '进来': 'Đi vào (hướng người nói)', '进去': 'Đi vào trong',
  '近': 'Gần', '九': 'Số 9 (chín)', '就': 'Thì, liền, ngay', '就要': 'Sắp sửa', '觉得': 'Cảm thấy, cho rằng',
  '开': 'Mở; lái xe', '开车': 'Lái ô tô', '开会': 'Họp', '开始': 'Bắt đầu', '开学': 'Khai giảng', '开玩笑': 'Nói đùa',
  '看': 'Xem, nhìn, đọc', '看病': 'Khám bệnh', '看到': 'Nhìn thấy', '看见': 'Nhìn thấy', '看书': 'Đọc sách',
  '考': 'Thi, kiểm tra', '考试': 'Kỳ thi, thi cử', '烤鸭': 'Vịt quay', '渴': 'Khát nước', '课': 'Tiết học, bài học', '课本': 'Sách giáo khoa', '课文': 'Bài khóa',
  '可能': 'Có thể, có lẽ', '可以': 'Có thể, được phép', '口': 'Miệng; nhân khẩu', '块': 'Miếng; đồng (tệ)', '快': 'Nhanh; sắp', '快乐': 'Vui vẻ, hạnh phúc',
  '来': 'Đến, tới', '来到': 'Đến nơi', '老': 'Già; cũ; luôn', '老人': 'Người già', '老师': 'Giáo viên, thầy cô',
  '了': 'Rồi (trợ từ hoàn thành/thay đổi)', '累': 'Mệt mỏi', '冷': 'Lạnh', '离': 'Cách (khoảng cách)', '里': 'Bên trong', '里边': 'Bên trong', '里面': 'Bên trong',
  '礼物': 'Quà tặng', '两': 'Hai (dùng trước lượng từ)', '零': 'Số 0 (không)', '六': 'Số 6 (sáu)', '楼': 'Tầng, lầu, tòa nhà', '楼上': 'Trên lầu', '楼下': 'Dưới lầu',
  '路': 'Con đường', '路口': 'Ngã tư, giao lộ', '路上': 'Trên đường', '旅游': 'Du lịch', '绿': 'Màu xanh lá', '绿色': 'Màu xanh lá',
  '妈': 'Mẹ', '妈妈': 'Mẹ, má', '马路': 'Đường cái', '马上': 'Lập tức, ngay bây giờ', '吗': 'Không? (trợ từ nghi vấn)',
  '买': 'Mua', '卖': 'Bán', '慢': 'Chậm', '忙': 'Bận rộn', '猫': 'Con mèo', '毛': 'Hào (tiền); lông',
  '没': 'Không, chưa', '没关系': 'Không sao đâu', '没什么': 'Không có gì', '没事儿': 'Không sao, không có việc gì', '没有': 'Không có',
  '每': 'Mỗi', '每天': 'Mỗi ngày', '妹妹': 'Em gái', '门': 'Cánh cửa', '门口': 'Cổng, cửa ra vào', '门票': 'Vé vào cửa',
  '们': 'Các, những (số nhiều cho người)', '米饭': 'Cơm trắng', '面包': 'Bánh mì', '面条': 'Mì sợi', '面条儿': 'Mì sợi',
  '明白': 'Hiểu rõ', '明年': 'Năm sau', '明天': 'Ngày mai', '名字': 'Tên', '拿': 'Cầm, lấy', '哪': 'Nào', '哪儿': 'Ở đâu', '哪里': 'Ở đâu', '哪些': 'Những nào',
  '那': 'Đó, kia', '那边': 'Bên kia', '那儿': 'Ở kia', '那里': 'Ở kia', '那些': 'Những cái kia', '奶奶': 'Bà nội', '奶茶': 'Trà sữa',
  '男': 'Nam giới', '男孩儿': 'Bé trai, chàng trai', '男朋友': 'Bạn trai', '男人': 'Đàn ông', '男生': 'Nam sinh',
  '南': 'Phía Nam', '南边': 'Phía Nam', '难': 'Khó', '呢': 'Thì sao? (trợ từ ngữ khí)', '能': 'Có thể',
  '你': 'Bạn, anh, chị', '你们': 'Các bạn', '年': 'Năm', '鸟': 'Con chim', '您': 'Ông, bà, ngài (kính ngữ)', '牛奶': 'Sữa bò',
  '女': 'Nữ giới', '女儿': 'Con gái', '女孩儿': 'Bé gái, cô gái', '女朋友': 'Bạn gái', '女人': 'Phụ nữ', '女生': 'Nữ sinh',
  '旁边': 'Bên cạnh', '跑': 'Chạy', '跑步': 'Chạy bộ', '朋友': 'Bạn bè', '便宜': 'Rẻ', '票': 'Vé', '漂亮': 'Xinh đẹp', '苹果': 'Quả táo',
  '七': 'Số 7 (bảy)', '妻子': 'Vợ', '起床': 'Thức dậy', '起来': 'Đứng dậy, thức dậy', '汽车': 'Ô tô', '千': 'Nghìn',
  '前': 'Trước', '前边': 'Phía trước', '前面': 'Phía trước', '前天': 'Hôm kia', '钱': 'Tiền', '钱包': 'Ví tiền',
  '请': 'Xin mời, vui lòng', '请假': 'Xin nghỉ phép', '请进': 'Mời vào', '请问': 'Xin hỏi', '请坐': 'Mời ngồi',
  '球': 'Quả bóng', '去': 'Đi', '去年': 'Năm ngoái', '热': 'Nóng', '人': 'Người', '认识': 'Quen biết, nhận mặt chữ', '认真': 'Nghiêm túc, chăm chỉ',
  '日': 'Ngày, mặt trời', '日期': 'Ngày tháng', '肉': 'Thịt', '三': 'Số 3 (ba)', '山': 'Núi', '商场': 'Trung tâm thương mại', '商店': 'Cửa hàng',
  '上': 'Lên; trên', '上班': 'Đi làm', '上边': 'Phía trên', '上车': 'Lên xe', '上次': 'Lần trước', '上课': 'Lên lớp, đi học', '上面': 'Bên trên', '上午': 'Buổi sáng', '上学': 'Đi học', '上网': 'Lên mạng',
  '少': 'Ít', '谁': 'Ai', '身上': 'Trên người', '身体': 'Cơ thể, sức khỏe', '什么': 'Cái gì', '生病': 'Bị ốm', '生气': 'Tức giận', '生日': 'Sinh nhật',
  '十': 'Số 10 (mười)', '时候': 'Lúc, khi', '时间': 'Thời gian', '事': 'Việc, chuyện', '事情': 'Sự việc, công việc', '试': 'Thử', '是': 'Là', '是不是': 'Có phải không',
  '手': 'Bàn tay', '手表': 'Đồng hồ đeo tay', '手机': 'Điện thoại di động', '书': 'Sách', '书包': 'Cặp sách', '书店': 'Hiệu sách', '树': 'Cây cối',
  '舒服': 'Thoải mái, dễ chịu', '水': 'Nước', '水果': 'Hoa quả, trái cây', '睡觉': 'Ngủ', '说': 'Nói', '说话': 'Nói chuyện',
  '四': 'Số 4 (bốn)', '送': 'Tặng, tiễn, giao', '虽然': 'Tuy rằng, mặc dù', '岁': 'Tuổi', '所以': 'Cho nên',
  '他': 'Anh ấy, ông ấy', '他们': 'Họ, các anh ấy', '她': 'Cô ấy, bà ấy', '她们': 'Các cô ấy', '它': 'Nó',
  '太': 'Quá, lắm', '太阳': 'Mặt trời', '糖': 'Đường, kẹo', '特别': 'Đặc biệt', '疼': 'Đau, nhức', '踢': 'Đá (bóng)', '踢足球': 'Đá bóng',
  '题': 'Đề bài, câu hỏi', '天': 'Trời, ngày', '天气': 'Thời tiết', '条': 'Chiếc, con, dải (lượng từ)', '跳舞': 'Nhảy múa',
  '听': 'Nghe', '听到': 'Nghe thấy', '听见': 'Nghe thấy', '听说': 'Nghe nói', '同学': 'Bạn học', '图书馆': 'Thư viện',
  '外': 'Bên ngoài', '外边': 'Bên ngoài', '外国': 'Nước ngoài', '外面': 'Bên ngoài', '玩': 'Chơi', '玩儿': 'Chơi', '完': 'Xong, hết', '完成': 'Hoàn thành',
  '晚': 'Muộn, tối', '晚饭': 'Bữa tối', '晚上': 'Buổi tối', '网上': 'Trên mạng', '网友': 'Bạn trên mạng', '忘': 'Quên', '忘记': 'Quên mất',
  '往': 'Hướng về, đi về phía', '喂': 'A lô', '位': 'Vị (lượng từ kính trọng)', '为什么': 'Tại sao', '问': 'Hỏi', '问题': 'Câu hỏi, vấn đề',
  '我': 'Tôi', '我们': 'Chúng tôi, chúng ta', '五': 'Số 5 (năm)', '午饭': 'Bữa trưa', '西': 'Phía Tây', '西边': 'Phía Tây', '西瓜': 'Dưa hấu',
  '希望': 'Hy vọng', '洗': 'Rửa, giặt', '洗手间': 'Nhà vệ sinh', '喜欢': 'Thích', '下': 'Xuống; dưới; sau', '下班': 'Tan làm', '下边': 'Phía dưới',
  '下车': 'Xuống xe', '下次': 'Lần sau', '下课': 'Tan học', '下来': 'Đi xuống', '下面': 'Bên dưới', '下去': 'Đi xuống dưới', '下午': 'Buổi chiều', '下雨': 'Trời mưa', '下雪': 'Tuyết rơi',
  '先': 'Trước tiên', '先生': 'Ông, ngài', '现在': 'Bây giờ, hiện tại', '想': 'Muốn; nghĩ; nhớ', '小': 'Nhỏ, bé', '小孩儿': 'Trẻ con', '小姐': 'Cô, tiểu thư', '小朋友': 'Các bạn nhỏ', '小时': 'Tiếng đồng hồ, giờ', '小学': 'Trường tiểu học', '小学生': 'Học sinh tiểu học',
  '笑': 'Cười', '写': 'Viết', '谢谢': 'Cảm ơn', '新': 'Mới', '新年': 'Năm mới', '星期': 'Tuần, thứ', '星期日': 'Chủ nhật', '星期天': 'Chủ nhật',
  '行': 'Được, ổn; đi', '姓': 'Họ (tên họ)', '姓名': 'Họ và tên', '休息': 'Nghỉ ngơi', '学': 'Học', '学生': 'Học sinh, sinh viên', '学习': 'Học tập', '学校': 'Trường học', '学院': 'Học viện', '雪': 'Tuyết',
  '颜色': 'Màu sắc', '眼睛': 'Đôi mắt', '羊肉': 'Thịt cừu', '药': 'Thuốc', '药店': 'Hiệu thuốc', '要': 'Muốn, cần, sắp', '也': 'Cũng', '爷爷': 'Ông nội',
  '一': 'Số 1 (một)', '一半': 'Một nửa', '一边': 'Vừa... vừa...', '一点儿': 'Một chút', '一会儿': 'Một lát', '一起': 'Cùng nhau', '一些': 'Một vài, một ít', '一下': 'Một chút, một lát', '一样': 'Giống nhau', '一直': 'Luôn luôn, đi thẳng',
  '衣服': 'Quần áo', '医生': 'Bác sĩ', '医院': 'Bệnh viện', '椅子': 'Cái ghế', '已经': 'Đã rồi', '以前': 'Trước đây', '以后': 'Sau này', '以为': 'Tưởng rằng',
  '意思': 'Ý nghĩa, thú vị', '因为': 'Bởi vì', '阴': 'Trời âm u', '阴天': 'Trời âm u', '音乐': 'Âm nhạc', '银行': 'Ngân hàng', '应该': 'Nên, phải',
  '用': 'Dùng, sử dụng', '有': 'Có', '有的': 'Có cái, có người', '有名': 'Nổi tiếng', '有时候': 'Có lúc', '有些': 'Một số', '有用': 'Hữu ích', '有意思': 'Thú vị',
  '右': 'Bên phải', '右边': 'Bên phải', '鱼': 'Cá', '雨': 'Mưa', '元': 'Đồng (Nhân dân tệ)', '远': 'Xa', '月': 'Tháng; mặt trăng', '运动': 'Vận động, thể thao', '游泳': 'Bơi lội',
  '再': 'Lại, nữa', '再见': 'Tạm biệt', '在': 'Ở, tại; đang', '早': 'Sớm', '早饭': 'Bữa sáng', '早上': 'Buổi sáng sớm', '怎么': 'Như thế nào, sao lại', '怎么样': 'Thế nào',
  '张': 'Tờ, tấm, chiếc (lượng từ)', '找': 'Tìm; trả lại tiền thừa', '着': 'Đang (trợ từ trạng thái)', '这': 'Đây, này', '这边': 'Bên này', '这儿': 'Ở đây', '这里': 'Ở đây', '这些': 'Những cái này',
  '真': 'Thật, quả thật', '真的': 'Thật sự', '正在': 'Đang', '知道': 'Biết', '知识': 'Kiến thức', '只': 'Chỉ; con (lượng từ)', '中': 'Giữa, trung', '中国': 'Trung Quốc', '中文': 'Tiếng Trung', '中午': 'Buổi trưa', '中学': 'Trường trung học', '中学生': 'Học sinh trung học',
  '重': 'Nặng; quan trọng', '重要': 'Quan trọng', '周末': 'Cuối tuần', '住': 'Ở, sinh sống', '准备': 'Chuẩn bị', '桌子': 'Cái bàn', '字': 'Chữ, chữ Hán', '子': 'Con; hậu tố danh từ', '自己': 'Bản thân, tự mình', '自行车': 'Xe đạp',
  '走': 'Đi bộ, rời đi', '走路': 'Đi bộ', '最': 'Nhất', '最后': 'Cuối cùng', '最近': 'Gần đây', '昨天': 'Hôm qua', '左': 'Bên trái', '左边': 'Bên trái', '坐': 'Ngồi; đi (xe)', '座': 'Chỗ ngồi; tòa', '做': 'Làm', '做饭': 'Nấu cơm', '作业': 'Bài tập về nhà',
  // HSK 3.0 Level 3–4 (《新HSK教程 3–4》 key words)
  '安静': 'Yên tĩnh', '安全': 'An toàn', '安排': 'Sắp xếp, bố trí', '按': 'Ấn; theo', '按照': 'Dựa theo, căn cứ theo',
  '搬': 'Chuyển, dọn, khuân', '办法': 'Cách thức, biện pháp', '办公室': 'Văn phòng', '保护': 'Bảo vệ', '保证': 'Đảm bảo', '报名': 'Đăng ký, ghi danh',
  '比较': 'Tương đối, so sánh', '比赛': 'Cuộc thi, thi đấu', '必须': 'Nhất thiết, bắt buộc', '毕业': 'Tốt nghiệp', '变化': 'Thay đổi, biến hóa',
  '表现': 'Biểu hiện, thể hiện', '表达': 'Biểu đạt, diễn đạt', '并': 'Và, đồng thời; nhấn mạnh phủ định', '并且': 'Hơn nữa, vả lại', '博士': 'Tiến sĩ',
  '不过': 'Tuy nhiên, có điều', '不管': 'Bất kể, cho dù', '不仅': 'Không những', '参观': 'Tham quan', '参加': 'Tham gia', '材料': 'Tài liệu, nguyên liệu',
  '乘客': 'Hành khách', '乘坐': 'Đi (phương tiện giao thông)', '充电': 'Sạc pin, sạc điện', '出差': 'Đi công tác', '厨房': 'Nhà bếp', '处理': 'Xử lý',
  '从来': 'Từ trước tới nay', '错过': 'Bỏ lỡ', '打扰': 'Làm phiền', '打扫': 'Quét dọn', '打针': 'Tiêm thuốc', '大厅': 'Đại sảnh', '大自然': 'Thiên nhiên',
  '袋子': 'Cái túi, bao', '担心': 'Lo lắng', '倒': 'Đổ; ngược lại', '地点': 'Địa điểm', '调查': 'Điều tra, khảo sát', '电动车': 'Xe máy điện / xe điện',
  '肚子': 'Cái bụng', '发展': 'Phát triển', '法律': 'Pháp luật', '方面': 'Phương diện, mặt', '房东': 'Chủ nhà (cho thuê)', '房租': 'Tiền thuê nhà',
  '放心': 'Yên tâm', '否则': 'Nếu không thì', '负责': 'Phụ trách, có trách nhiệm', '风景': 'Phong cảnh', '复杂': 'Phức tạp', '复习': 'Ôn tập',
  '感情': 'Tình cảm', '感谢': 'Cảm ơn, biết ơn', '敢': 'Dám', '工资': 'Tiền lương', '够': 'Đủ', '管': 'Quản lý, lo liệu', '管理': 'Quản lý',
  '关心': 'Quan tâm', '关于': 'Về, liên quan tới', '习惯': 'Thói quen; quen với', '汗': 'Mồ hôi', '寒假': 'Kỳ nghỉ đông', '后悔': 'Hối hận',
  '护士': 'Y tá, điều dưỡng', '环境': 'Môi trường', '积极': 'Tích cực', '计划': 'Kế hoạch', '既然': 'Đã... thì...', '既': 'Vừa... vừa...',
  '加班': 'Làm thêm giờ, tăng ca', '加油': 'Cố lên; đổ xăng', '价格': 'Giá cả', '坚持': 'Kiên trì', '检查': 'Kiểm tra', '简单': 'Đơn giản',
  '健康': 'Sức khỏe, khỏe mạnh', '交通': 'Giao thông', '交流': 'Giao lưu, trao đổi', '教师': 'Giáo viên', '结账': 'Thanh toán, tính tiền',
  '解决': 'Giải quyết', '尽管': 'Mặc dù, cho dù', '紧张': 'Căng thẳng, hồi hộp', '精彩': 'Đặc sắc, tuyệt vời', '经济': 'Kinh tế', '经验': 'Kinh nghiệm',
  '景色': 'Cảnh sắc', '拒绝': 'Từ chối', '决定': 'Quyết định', '客厅': 'Phòng khách', '客户': 'Khách hàng', '咳嗽': 'Ho', '快递': 'Chuyển phát nhanh',
  '垃圾': 'Rác thải', '辣': 'Cay', '来不及': 'Không kịp', '来得及': 'Kịp', '浪费': 'Lãng phí', '浪漫': 'Lãng mạn', '厉害': 'Lợi hại, dữ dội',
  '理想': 'Lý tưởng', '力气': 'Sức lực', '历史': 'Lịch sử', '凉快': 'Mát mẻ', '乱': 'Lộn xộn, bừa bãi', '毛巾': 'Khăn mặt', '帽子': 'Cái mũ',
  '密码': 'Mật khẩu', '耐心': 'Kiên nhẫn', '难受': 'Khó chịu, buồn bã', '能力': 'Năng lực', '暖和': 'Ấm áp', '偶尔': 'Thỉnh thoảng',
  '排队': 'Xếp hàng', '陪': 'Đi cùng, bầu bạn', '气候': 'Khí hậu', '气温': 'Nhiệt độ không khí', '巧克力': 'Sô-cô-la', '清楚': 'Rõ ràng',
  '热情': 'Nhiệt tình', '人生': 'Cuộc đời, nhân sinh', '任何': 'Bất kỳ', '容易': 'Dễ dàng', '入住': 'Nhận phòng, dọn vào ở',
  '伤心': 'Đau lòng, buồn bã', '社会': 'Xã hội', '申请': 'Nộp đơn, đăng ký', '身份证': 'Thẻ căn cước / CMND', '甚至': 'Thậm chí',
  '生意': 'Kinh doanh, buôn bán', '剩': 'Còn thừa, dư lại', '市场': 'Thị trường, chợ', '市区': 'Nội thành, khu vực thành phố', '适应': 'Thích nghi',
  '收拾': 'Thu dọn, sắp xếp', '熟悉': 'Quen thuộc', '酸': 'Chua', '随着': 'Cùng với', '谈': 'Nói chuyện, bàn bạc', '汤': 'Canh, súp',
  '温度': 'Nhiệt độ', '提问': 'Đặt câu hỏi', '提高': 'Nâng cao', '提供': 'Cung cấp', '体温': 'Thân nhiệt', '甜': 'Ngọt', '通知': 'Thông báo',
  '网购': 'Mua sắm trực tuyến', '味道': 'Hương vị, mùi vị', '文化': 'Văn hóa', '误会': 'Hiểu lầm', '下降': 'Giảm xuống', '咸': 'Mặn',
  '鲜花': 'Hoa tươi', '相比': 'So sánh với', '想法': 'Suy nghĩ, ý tưởng', '箱子': 'Cái thùng, va-li', '细心': 'Tỉ mỉ, cẩn thận',
  '心情': 'Tâm trạng', '信用卡': 'Thẻ tín dụng', '醒': 'Tỉnh dậy', '行李': 'Hành lý', '选择': 'Lựa chọn', '压力': 'Áp lực', '研究': 'Nghiên cứu',
  '影响': 'Ảnh hưởng', '友情': 'Tình bạn', '于是': 'Thế là, bèn', '由于': 'Do, bởi vì', '遇见': 'Tình cờ gặp', '再次': 'Một lần nữa',
  '再说': 'Hơn nữa, vả lại', '早餐': 'Bữa sáng', '证件': 'Giấy tờ tùy thân', '植物': 'Thực vật, cây cối', '支付': 'Thanh toán, chi trả',
  '支持': 'Ủng hộ, hỗ trợ', '至少': 'Ít nhất', '种': 'Loại; trồng (cây)', '注意': 'Chú ý', '祝': 'Chúc', '租': 'Thuê', '总结': 'Tổng kết',
};

function parseCsvLines(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows;
}

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return res.text();
}

async function loadHanVietMap() {
  const url = 'https://raw.githubusercontent.com/ph0ngp/hanviet-pinyin-wordlist/main/hanviet.csv';
  const csv = await fetchText(url);
  const rows = parseCsvLines(csv);
  const exactMap = new Map();
  const fallbackMap = new Map();

  for (let i = 1; i < rows.length; i += 1) {
    const [ch, rawList, py] = rows[i];
    if (!ch || !rawList) continue;
    const matches = [...rawList.matchAll(/'([^']+)'/g)].map((m) => m[1]);
    if (!matches.length) continue;
    const hv = matches[0];
    if (py) exactMap.set(`${ch}|${py.toLowerCase()}`, hv);
    if (!fallbackMap.has(ch)) fallbackMap.set(ch, hv);
  }
  return { exactMap, fallbackMap };
}

async function loadStandardCourseLessons() {
  const base = 'https://raw.githubusercontent.com/joelypoley/hsk_standard_course_vocab/main/hsk_vocab';
  const files = [
    { lv: 5, name: 'HSK%20Standard%20Course%20Vocabulary%20-%20hsk_5a.csv' },
    { lv: 5, name: 'HSK%20Standard%20Course%20Vocabulary%20-%20hsk_5b.csv' },
  ];
  const lessonMap = new Map();
  for (const f of files) {
    try {
      const csv = await fetchText(`${base}/${f.name}`);
      const rows = parseCsvLines(csv);
      for (let i = 1; i < rows.length; i += 1) {
        const word = (rows[i][1] || '').trim();
        const lessonRaw = (rows[i][5] || '').trim();
        if (!word || !lessonRaw) continue;
        const m = lessonRaw.match(/(?:\d+\.)?(\d+)/);
        if (!m) continue;
        const lessonNum = Number(m[1]);
        if (lessonNum > 0 && !lessonMap.has(`${f.lv}|${word}`)) {
          lessonMap.set(`${f.lv}|${word}`, lessonNum);
        }
      }
    } catch (err) {
      console.warn(`Skipped optional lesson file ${f.name}:`, err.message);
    }
  }
  return lessonMap;
}

function readCuratedExamples() {
  const srcPath = path.join(rootDir, 'src', 'data', 'vocab.ts');
  const txt = fs.readFileSync(srcPath, 'utf8');
  const map = new Map();
  const re =
    /hanzi:\s*'([^']+)'[\s\S]*?meaning:\s*'([^']+)'[\s\S]*?exampleZh:\s*'([^']+)'[\s\S]*?examplePy:\s*'([^']+)'[\s\S]*?exampleVi:\s*'([^']+)'/g;
  for (const m of txt.matchAll(re)) {
    map.set(m[1], {
      meaningVi: m[2],
      exampleZh: m[3],
      examplePy: m[4],
      exampleVi: m[5],
    });
  }
  return map;
}

function toHanViet(hanzi, tradHanzi, pinyinNumeric, { exactMap, fallbackMap }) {
  const chars = Array.from(hanzi);
  const tradChars = Array.from(tradHanzi || hanzi);
  const pys = (pinyinNumeric || '').toLowerCase().split(/\s+/).filter(Boolean);
  const out = [];
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const tc = tradChars[i] || ch;
    if (!/[\u3400-\u9fff]/.test(ch)) continue;
    const py = pys[i] || '';
    const hv =
      exactMap.get(`${ch}|${py}`) ||
      exactMap.get(`${tc}|${py}`) ||
      fallbackMap.get(ch) ||
      fallbackMap.get(tc);
    if (hv) out.push(hv);
  }
  return out.length === chars.filter((c) => /[\u3400-\u9fff]/.test(c)).length
    ? out.join(' ').toUpperCase()
    : '';
}

function scoreForm(form, hanzi) {
  if (!form || !Array.isArray(form.m) || form.m.length === 0) return -999;
  const firstMeaning = form.m[0] || '';
  const allMeanings = form.m.join(' ');
  const pyNum = (form.i?.n || '').toLowerCase().replace(/\s+/g, '');
  let score = 0;
  const pref = PREFERRED_PINYIN[hanzi];
  if (pref && pyNum === pref) score += 100;
  if (/^surname\b/i.test(firstMeaning)) score -= 50;
  if (/^(?:old |erhua )?variant of\b/i.test(firstMeaning)) score -= 40;
  if (/^abbr\.? for\b/i.test(firstMeaning)) score -= 35;
  if (/^used in\b/i.test(firstMeaning)) score -= 35;
  if (/\(archaic\)|\(old\)|\(dialect\)/i.test(firstMeaning)) score -= 25;
  if (/^see\s+/i.test(firstMeaning)) score -= 20;
  if (form.i?.y && /^[A-Z]/.test(form.i.y) && hanzi.length === 1) score -= 15; // capitalized single char usually surname/proper noun
  if (allMeanings.length > 8) score += 5;
  return score;
}

function pickBestForm(forms, hanzi) {
  if (!Array.isArray(forms) || !forms.length) return null;
  let best = forms[0];
  let bestScore = scoreForm(forms[0], hanzi);
  for (let i = 1; i < forms.length; i += 1) {
    const sc = scoreForm(forms[i], hanzi);
    if (sc > bestScore) {
      bestScore = sc;
      best = forms[i];
    }
  }
  return best;
}

function mapPos(posArr) {
  if (!Array.isArray(posArr) || !posArr.length) return 'Từ vựng';
  const labels = [...new Set(posArr.map((p) => POS_VI[p] || p))].slice(0, 2);
  return labels.join(' / ');
}

async function main() {
  console.log('Building Bút Mặc HSK curriculum DB: HSK 3.0 (Levels 1–4 · 《新HSK教程》) + HSK 2.0 (Levels 5–6)...');
  const [hvMaps, oldLessonMap] = await Promise.all([
    loadHanVietMap(),
    loadStandardCourseLessons(),
  ]);
  const curated = readCuratedExamples();

  const manifest = {
    source: 'HSK 3.0 《新HSK教程 1–4》 (Cấp 1–4) & HSK 2.0 Chuẩn (Cấp 5–6)',
    attribution: {
      hsk30Textbooks: '《新HSK教程 1–4》 (HSK 3.0 Textbook & Workbook Series)',
      vocabulary: 'drkameleon/complete-hsk-vocabulary (MIT · HSK 3.0 & 2.0) & CC-CEDICT (CC BY-SA 4.0)',
      hanviet: 'ph0ngp/hanviet-pinyin-wordlist (MIT)',
    },
    generatedAt: new Date().toISOString(),
    levels: {},
    totalWords: 0,
  };

  for (const level of [1, 2, 3, 4, 5, 6]) {
    const cfg = CURRICULUM_BY_LEVEL[level];
    const url = `https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/wordlists/exclusive/${cfg.sourceTrack}/${level}.min.json`;
    const raw = JSON.parse(await fetchText(url));
    const maxLessons = cfg.lessons;
    const perBucket = Math.ceil(raw.length / maxLessons);
    const idPrefix = cfg.sourceTrack === 'new' ? `hsk3-${level}` : `hsk2-${level}`;
    const tbLessons = HSK30_TEXTBOOK_LESSONS[level] || {};

    const entries = raw.map((item, idx) => {
      const hanzi = item.s;
      const form = pickBestForm(item.f, hanzi);
      const trad = form?.t && form.t !== hanzi ? form.t : undefined;
      const pinyin = form?.i?.y || '';
      const pinyinNum = form?.i?.n || '';
      const meaningsEn = (form?.m || []).slice(0, 3).join('; ');
      const classifiers = (form?.c || []).slice(0, 3);
      const hanViet = toHanViet(hanzi, form?.t, pinyinNum, hvMaps);
      const curatedHit = curated.get(hanzi);
      const meaningVi = curatedHit?.meaningVi || CORE_VI_MEANINGS[hanzi] || '';

      let lesson = tbLessons[hanzi];
      if (!lesson && cfg.sourceTrack === 'old') {
        lesson = oldLessonMap.get(`${level}|${hanzi}`);
      }
      if (!lesson || lesson > maxLessons) {
        lesson = Math.min(maxLessons, Math.floor(idx / perBucket) + 1);
      }

      const entry = {
        id: `${idPrefix}-${idx + 1}`,
        level,
        lesson,
        hanzi,
        pinyin,
        pos: mapPos(item.p),
        radical: item.r || '',
        meaningVi,
        meaningEn: meaningsEn,
        hanViet,
        standard: cfg.standard,
      };
      if (trad) entry.traditional = trad;
      if (classifiers.length) entry.classifiers = classifiers;
      if (curatedHit) {
        entry.exampleZh = curatedHit.exampleZh;
        entry.examplePy = curatedHit.examplePy;
        entry.exampleVi = curatedHit.exampleVi;
      }
      return entry;
    });

    entries.sort((a, b) => a.lesson - b.lesson || a.id.localeCompare(b.id, undefined, { numeric: true }));

    const filePath = path.join(outDir, `hsk-${level}.json`);
    fs.writeFileSync(filePath, JSON.stringify(entries), 'utf8');
    const sizeKb = Math.round(fs.statSync(filePath).size / 1024);
    const viCount = entries.filter((e) => e.meaningVi).length;
    const hvCount = entries.filter((e) => e.hanViet).length;

    manifest.levels[level] = {
      standard: cfg.standard,
      book: cfg.book,
      count: entries.length,
      lessons: maxLessons,
      withVietnameseMeaning: viCount,
      withHanViet: hvCount,
      sizeKb,
    };
    manifest.totalWords += entries.length;
    console.log(
      `HSK ${level} (${cfg.standard} · ${cfg.book}): ${entries.length} words (${maxLessons} lessons, ${viCount} vi meanings, ${hvCount} Hán-Việt, ${sizeKb} KB)`
    );
  }

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Done! Total words built: ${manifest.totalWords}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
