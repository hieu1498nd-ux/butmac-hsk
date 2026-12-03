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
};

const LESSON_COUNT_BY_LEVEL = {
  1: 15,
  2: 15,
  3: 20,
  4: 20,
  5: 36,
  6: 40,
};

// Curated Vietnamese meanings for core HSK 1-2 words (merged with our full example bank in src/data/vocab.ts)
const CORE_VI_MEANINGS = {
  // HSK 1 (150 words)
  '爱': 'Yêu, thích',
  '八': 'Số 8 (tám)',
  '爸爸': 'Bố, ba',
  '杯子': 'Cái cốc, cái ly',
  '北京': 'Bắc Kinh',
  '本': 'Quyển, cuốn (lượng từ cho sách)',
  '不客气': 'Đừng khách sáo, không có gì',
  '不': 'Không',
  '菜': 'Rau, món ăn',
  '茶': 'Trà',
  '吃': 'Ăn',
  '出租车': 'Xe taxi',
  '打电话': 'Gọi điện thoại',
  '大': 'Lớn, to',
  '的': 'Của (trợ từ kết cấu)',
  '点': 'Giờ; chút; gọi món',
  '电脑': 'Máy tính',
  '电视': 'Ti vi',
  '电影': 'Phim điện ảnh',
  '东西': 'Đồ đạc, thứ',
  '都': 'Đều',
  '读': 'Đọc',
  '对不起': 'Xin lỗi',
  '多': 'Nhiều; bao nhiêu',
  '多少': 'Bao nhiêu',
  '儿子': 'Con trai',
  '二': 'Số 2 (hai)',
  '饭店': 'Nhà hàng, khách sạn',
  '飞机': 'Máy bay',
  '分钟': 'Phút',
  '高兴': 'Vui mừng',
  '个': 'Cái, người (lượng từ phổ biến)',
  '工作': 'Công việc; làm việc',
  '狗': 'Con chó',
  '汉语': 'Tiếng Hán, tiếng Trung',
  '好': 'Tốt, khỏe, được',
  '号': 'Ngày; số hiệu',
  '喝': 'Uống',
  '和': 'Và, cùng',
  '很': 'Rất',
  '后面': 'Phía sau',
  '回': 'Về, quay lại',
  '会': 'Biết (kỹ năng), sẽ',
  '几': 'Mấy (dưới 10)',
  '家': 'Nhà, gia đình',
  '叫': 'Gọi, tên là',
  '今天': 'Hôm nay',
  '九': 'Số 9 (chín)',
  '开': 'Mở; lái xe',
  '看': 'Xem, nhìn, đọc',
  '看见': 'Nhìn thấy',
  '块': 'Miếng; đồng (tệ)',
  '来': 'Đến, tới',
  '老师': 'Giáo viên, thầy cô',
  '了': 'Rồi (trợ từ hoàn thành/thay đổi)',
  '冷': 'Lạnh',
  '里': 'Bên trong',
  '零': 'Số 0 (không)',
  '六': 'Số 6 (sáu)',
  '妈妈': 'Mẹ, má',
  '吗': 'Không? (trợ từ nghi vấn)',
  '买': 'Mua',
  '猫': 'Con mèo',
  '没关系': 'Không sao đâu',
  '没有': 'Không có',
  '米饭': 'Cơm trắng',
  '明天': 'Ngày mai',
  '名字': 'Tên',
  '哪': 'Nào',
  '哪儿': 'Ở đâu',
  '那': 'Đó, kia',
  '呢': 'Thì sao? (trợ từ ngữ khí)',
  '能': 'Có thể',
  '你': 'Bạn, anh, chị',
  '年': 'Năm',
  '女儿': 'Con gái',
  '朋友': 'Bạn bè',
  '漂亮': 'Xinh đẹp',
  '苹果': 'Quả táo',
  '七': 'Số 7 (bảy)',
  '前面': 'Phía trước',
  '钱': 'Tiền',
  '请': 'Xin mời, vui lòng',
  '去': 'Đi',
  '热': 'Nóng',
  '人': 'Người',
  '认识': 'Quen biết, nhận mặt chữ',
  '三': 'Số 3 (ba)',
  '商店': 'Cửa hàng',
  '上': 'Lên; trên',
  '上午': 'Buổi sáng',
  '少': 'Ít',
  '谁': 'Ai',
  '什么': 'Cái gì',
  '十': 'Số 10 (mười)',
  '时候': 'Lúc, khi',
  '是': 'Là',
  '书': 'Sách',
  '水': 'Nước',
  '水果': 'Hoa quả, trái cây',
  '睡觉': 'Ngủ',
  '说': 'Nói',
  '说话': 'Nói chuyện',
  '四': 'Số 4 (bốn)',
  '岁': 'Tuổi',
  '他': 'Anh ấy, ông ấy',
  '她': 'Cô ấy, bà ấy',
  '太': 'Quá, lắm',
  '天气': 'Thời tiết',
  '听': 'Nghe',
  '同学': 'Bạn học',
  '喂': 'A lô',
  '我': 'Tôi',
  '我们': 'Chúng tôi, chúng ta',
  '五': 'Số 5 (năm)',
  '喜欢': 'Thích',
  '下': 'Xuống; dưới; sau',
  '下午': 'Buổi chiều',
  '下雨': 'Trời mưa',
  '先生': 'Ông, ngài',
  '现在': 'Bây giờ, hiện tại',
  '想': 'Muốn; nghĩ; nhớ',
  '小': 'Nhỏ, bé',
  '小姐': 'Cô, tiểu thư',
  '些': 'Một vài, một ít',
  '写': 'Viết',
  '谢谢': 'Cảm ơn',
  '星期': 'Tuần, thứ',
  '学生': 'Học sinh, sinh viên',
  '学习': 'Học tập',
  '学校': 'Trường học',
  '一': 'Số 1 (một)',
  '衣服': 'Quần áo',
  '医生': 'Bác sĩ',
  '医院': 'Bệnh viện',
  '椅子': 'Cái ghế',
  '一点儿': 'Một chút',
  '有': 'Có',
  '月': 'Tháng; mặt trăng',
  '再见': 'Tạm biệt',
  '在': 'Ở, tại; đang',
  '怎么': 'Như thế nào, sao lại',
  '怎么样': 'Thế nào',
  '这': 'Đây, này',
  '中国': 'Trung Quốc',
  '中午': 'Buổi trưa',
  '住': 'Ở, sinh sống',
  '桌子': 'Cái bàn',
  '字': 'Chữ, chữ Hán',
  '昨天': 'Hôm qua',
  '坐': 'Ngồi; đi (xe)',
  '做': 'Làm',
  // Selected high-frequency HSK 2 Vietnamese meanings
  '吧': 'Nhé, đi (trợ từ ngữ khí)',
  '白': 'Màu trắng',
  '百': 'Trăm',
  '帮助': 'Giúp đỡ',
  '报纸': 'Tờ báo',
  '比': 'So với, hơn',
  '别': 'Đừng; khác',
  '长': 'Dài',
  '唱歌': 'Ca hát',
  '出': 'Ra, xuất hiện',
  '穿': 'Mặc, đi (giày)',
  '次': 'Lần',
  '从': 'Từ',
  '错': 'Sai, nhầm',
  '打篮球': 'Chơi bóng rổ',
  '大家': 'Mọi người',
  '到': 'Đến, tới',
  '得': 'Trợ từ bổ ngữ trình độ',
  '等': 'Đợi, chờ',
  '弟弟': 'Em trai',
  '第一': 'Thứ nhất',
  '懂': 'Hiểu',
  '对': 'Đúng; đối với',
  '房间': 'Căn phòng',
  '非常': 'Vô cùng, rất',
  '服务员': 'Nhân viên phục vụ',
  '高': 'Cao',
  '告诉': 'Nói cho biết',
  '哥哥': 'Anh trai',
  '给': 'Cho, đưa cho',
  '公共汽车': 'Xe buýt',
  '公司': 'Công ty',
  '贵': 'Đắt, quý',
  '过': 'Đã từng; qua',
  '还': 'Vẫn còn',
  '孩子': 'Trẻ con, con cái',
  '好吃': 'Ngon miệng',
  '黑': 'Màu đen',
  '红': 'Màu đỏ',
  '火车站': 'Ga tàu hỏa',
  '机场': 'Sân bay',
  '鸡蛋': 'Trứng gà',
  '件': 'Chiếc, bộ (lượng từ)',
  '教室': 'Phòng học',
  '姐姐': 'Chị gái',
  '介绍': 'Giới thiệu',
  '进': 'Vào',
  '近': 'Gần',
  '就': 'Thì, liền, ngay',
  '觉得': 'Cảm thấy, cho rằng',
  '咖啡': 'Cà phê',
  '开始': 'Bắt đầu',
  '考试': 'Kỳ thi, thi cử',
  '可能': 'Có thể, có lẽ',
  '可以': 'Có thể, được phép',
  '课': 'Tiết học, bài học',
  '快': 'Nhanh',
  '快乐': 'Vui vẻ, hạnh phúc',
  '累': 'Mệt mỏi',
  '离': 'Cách (khoảng cách)',
  '两': 'Hai (dùng trước lượng từ)',
  '路': 'Con đường',
  '旅游': 'Du lịch',
  '卖': 'Bán',
  '慢': 'Chậm',
  '忙': 'Bận rộn',
  '每': 'Mỗi',
  '妹妹': 'Em gái',
  '门': 'Cánh cửa',
  '面条': 'Mì sợi',
  '男': 'Nam giới',
  '您': 'Ông, bà, ngài (kính ngữ)',
  '牛奶': 'Sữa bò',
  '女': 'Nữ giới',
  '旁边': 'Bên cạnh',
  '跑步': 'Chạy bộ',
  '便宜': 'Rẻ',
  '票': 'Vé',
  '妻子': 'Vợ',
  '起床': 'Thức dậy',
  '千': 'Nghìn',
  '铅笔': 'Bút chì',
  '晴': 'Trời nắng, quang đãng',
  '去年': 'Năm ngoái',
  '让': 'Khiến, bảo, nhường',
  '日': 'Ngày, mặt trời',
  '上班': 'Đi làm',
  '身体': 'Cơ thể, sức khỏe',
  '生病': 'Bị ốm',
  '生日': 'Sinh nhật',
  '时间': 'Thời gian',
  '事情': 'Sự việc, công việc',
  '手表': 'Đồng hồ đeo tay',
  '手机': 'Điện thoại di động',
  '说话': 'Nói chuyện',
  '送': 'Tặng, tiễn, giao',
  '虽然': 'Tuy rằng, mặc dù',
  '它': 'Nó (đồ vật, con vật)',
  '踢足球': 'Đá bóng',
  '题': 'Đề bài, câu hỏi',
  '跳舞': 'Nhảy múa',
  '外': 'Bên ngoài',
  '完': 'Xong, hết',
  '玩': 'Chơi',
  '晚上': 'Buổi tối',
  '为什么': 'Tại sao',
  '问': 'Hỏi',
  '问题': 'Câu hỏi, vấn đề',
  '西瓜': 'Dưa hấu',
  '希望': 'Hy vọng',
  '洗': 'Rửa, giặt',
  '小时': 'Tiếng đồng hồ, giờ',
  '笑': 'Cười',
  '新': 'Mới',
  '姓': 'Họ (tên họ)',
  '休息': 'Nghỉ ngơi',
  '雪': 'Tuyết',
  '颜色': 'Màu sắc',
  '眼睛': 'Đôi mắt',
  '羊肉': 'Thịt cừu',
  '药': 'Thuốc',
  '要': 'Muốn, cần, sắp',
  '也': 'Cũng',
  '一起': 'Cùng nhau',
  '一下': 'Một chút, một lát',
  '已经': 'Đã rồi',
  '意思': 'Ý nghĩa, thú vị',
  '因为': 'Bởi vì',
  '所以': 'Cho nên',
  '阴': 'Trời âm u',
  '游泳': 'Bơi lội',
  '右边': 'Bên phải',
  '鱼': 'Cá',
  '远': 'Xa',
  '运动': 'Vận động, thể thao',
  '再': 'Lại, nữa',
  '早上': 'Buổi sáng sớm',
  '丈夫': 'Chồng',
  '找': 'Tìm; trả lại tiền thừa',
  '着': 'Đang (trợ từ trạng thái)',
  '真': 'Thật, quả thật',
  '正在': 'Đang',
  '知道': 'Biết',
  '准备': 'Chuẩn bị',
  '走': 'Đi bộ, rời đi',
  '最': 'Nhất',
  '左边': 'Bên trái',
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
  const exactMap = new Map(); // char|pinyinNum -> hanviet
  const fallbackMap = new Map(); // char -> hanviet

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
    { lv: 1, name: 'HSK%20Standard%20Course%20Vocabulary%20-%20hsk_1.csv' },
    { lv: 2, name: 'HSK%20Standard%20Course%20Vocabulary%20-%20hsk_2.csv' },
    { lv: 3, name: 'HSK%20Standard%20Course%20Vocabulary%20-%20hsk_3.csv' },
    { lv: 4, name: 'HSK%20Standard%20Course%20Vocabulary%20-%20hsk_4a.csv' },
    { lv: 4, name: 'HSK%20Standard%20Course%20Vocabulary%20-%20hsk_4b.csv' },
    { lv: 5, name: 'HSK%20Standard%20Course%20Vocabulary%20-%20hsk_5a.csv' },
    { lv: 5, name: 'HSK%20Standard%20Course%20Vocabulary%20-%20hsk_5b.csv' },
  ];

  const lessonMap = new Map(); // `${lv}|${word}` -> lessonNumber
  for (const f of files) {
    try {
      const csv = await fetchText(`${base}/${f.name}`);
      const rows = parseCsvLines(csv);
      for (let i = 1; i < rows.length; i += 1) {
        const word = (rows[i][1] || '').trim();
        const lessonRaw = (rows[i][5] || '').trim();
        if (!word || !lessonRaw) continue;
        // Lesson format like "1.12" or "4.05" or "12"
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
  // Parse curated Vietnamese meanings & examples directly from src/data/vocab.ts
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
  const pys = (pinyinNumeric || '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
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

function pickBestForm(forms) {
  if (!Array.isArray(forms) || !forms.length) return null;
  // Prefer non-surname entry when multiple pronunciations/entries exist
  const nonSurname = forms.find(
    (f) => Array.isArray(f.m) && f.m.length > 0 && !/^surname\b/i.test(f.m[0])
  );
  return nonSurname || forms[0];
}

function mapPos(posArr) {
  if (!Array.isArray(posArr) || !posArr.length) return 'Từ vựng';
  const labels = [...new Set(posArr.map((p) => POS_VI[p] || p))].slice(0, 2);
  return labels.join(' / ');
}

async function main() {
  console.log('Downloading MIT-licensed Hán-Việt lexicon & HSK Standard Course lesson index...');
  const [hvMaps, lessonMap] = await Promise.all([
    loadHanVietMap(),
    loadStandardCourseLessons(),
  ]);
  const curated = readCuratedExamples();
  console.log(`Loaded ${hvMaps.fallbackMap.size} Hán-Việt chars, ${lessonMap.size} textbook lesson mappings, ${curated.size} curated examples.`);

  const manifest = {
    source: 'HSK 2.0 Standard Curriculum (5,000 words)',
    attribution: {
      vocabulary: 'drkameleon/complete-hsk-vocabulary (MIT) & CC-CEDICT (CC BY-SA 4.0)',
      hanviet: 'ph0ngp/hanviet-pinyin-wordlist (MIT)',
      lessons: 'HSK Standard Course 1-6 chapter index',
    },
    generatedAt: new Date().toISOString(),
    levels: {},
    totalWords: 0,
  };

  for (const level of [1, 2, 3, 4, 5, 6]) {
    const url = `https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/wordlists/exclusive/old/${level}.min.json`;
    const raw = JSON.parse(await fetchText(url));
    const maxLessons = LESSON_COUNT_BY_LEVEL[level];
    const perBucket = Math.ceil(raw.length / maxLessons);

    const entries = raw.map((item, idx) => {
      const form = pickBestForm(item.f);
      const hanzi = item.s;
      const trad = form?.t && form.t !== hanzi ? form.t : undefined;
      const pinyin = form?.i?.y || '';
      const pinyinNum = form?.i?.n || '';
      const meaningsEn = (form?.m || []).slice(0, 3).join('; ');
      const classifiers = (form?.c || []).slice(0, 3);
      const hanViet = toHanViet(hanzi, form?.t, pinyinNum, hvMaps);
      const curatedHit = curated.get(hanzi);
      const meaningVi = curatedHit?.meaningVi || CORE_VI_MEANINGS[hanzi] || '';
      const mappedLesson = lessonMap.get(`${level}|${hanzi}`);
      const lesson =
        mappedLesson && mappedLesson <= maxLessons
          ? mappedLesson
          : Math.min(maxLessons, Math.floor(idx / perBucket) + 1);

      const entry = {
        id: `hsk2-${level}-${idx + 1}`,
        level,
        lesson,
        hanzi,
        pinyin,
        pos: mapPos(item.p),
        radical: item.r || '',
        meaningVi,
        meaningEn: meaningsEn,
        hanViet,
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

    // Sort cleanly by Lesson ascending, then original syllabus order
    entries.sort((a, b) => a.lesson - b.lesson || a.id.localeCompare(b.id, undefined, { numeric: true }));

    const filePath = path.join(outDir, `hsk-${level}.json`);
    fs.writeFileSync(filePath, JSON.stringify(entries), 'utf8');
    const sizeKb = Math.round(fs.statSync(filePath).size / 1024);
    const viCount = entries.filter((e) => e.meaningVi).length;
    const hvCount = entries.filter((e) => e.hanViet).length;

    manifest.levels[level] = {
      count: entries.length,
      lessons: maxLessons,
      withVietnameseMeaning: viCount,
      withHanViet: hvCount,
      sizeKb,
    };
    manifest.totalWords += entries.length;
    console.log(
      `HSK ${level}: ${entries.length} words (${maxLessons} lessons, ${viCount} vi meanings, ${hvCount} Hán-Việt, ${sizeKb} KB)`
    );
  }

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Done! Total HSK 2.0 words built: ${manifest.totalWords}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
