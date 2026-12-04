import { useEffect, useState } from 'react';
import type { CurriculumStandard, HskLevel, VocabItem } from '../types';

export const CURRICULUM_STANDARD_BY_LEVEL: Record<HskLevel, CurriculumStandard> = {
  1: 'HSK 3.0',
  2: 'HSK 3.0',
  3: 'HSK 3.0',
  4: 'HSK 3.0',
  5: 'HSK 2.0',
  6: 'HSK 2.0',
};

export const LEVEL_TEXTBOOK_NAMES: Record<HskLevel, string> = {
  1: 'Giáo trình HSK 3.0 — 《新HSK教程 1》',
  2: 'Giáo trình HSK 3.0 — 《新HSK教程 2》',
  3: 'Giáo trình HSK 3.0 — 《新HSK教程 3》',
  4: 'Giáo trình HSK 3.0 — 《新HSK教程 4上 & 4下》',
  5: 'Giáo trình chuẩn HSK 2.0 — HSK 5',
  6: 'Giáo trình chuẩn HSK 2.0 — HSK 6',
};

export const LEVEL_WORD_COUNTS: Record<HskLevel, number> = {
  1: 506,
  2: 750,
  3: 953,
  4: 972,
  5: 1298,
  6: 2500,
};

export const LEVEL_LESSON_COUNTS: Record<HskLevel, number> = {
  1: 15,
  2: 15,
  3: 18,
  4: 20,
  5: 36,
  6: 40,
};

// Backwards-compatible aliases
export const HSK2_LEVEL_COUNTS = LEVEL_WORD_COUNTS;
export const HSK2_LESSON_COUNTS = LEVEL_LESSON_COUNTS;
export const HSK2_TOTAL_WORDS = Object.values(LEVEL_WORD_COUNTS).reduce((a, b) => a + b, 0);

// Exact lesson titles from the HSK 3.0 textbooks (《新HSK教程 1–4》)
export const HSK30_LESSON_TITLES: Partial<Record<HskLevel, Record<number, string>>> = {
  1: {
    1: 'AI 小语，你好！',
    2: '我叫李文',
    3: '我是中国人',
    4: '我有两个孩子',
    5: '今天我休息',
    6: '你的手机号是多少？',
    7: '我晚上六点半下班',
    8: '我爸爸也在医院工作',
    9: '我明天上午在学校学习',
    10: '这儿的苹果真便宜！',
    11: '我读大学呢',
    12: '昨天下雪了',
    13: '请给我一杯茶',
    14: '我看了一个电影',
    15: '大兴机场见！',
  },
  2: {
    1: '她请我们吃了北京烤鸭',
    2: '还是打车去北大吧',
    3: '我想去西安旅游',
    4: '你穿红色的很好看',
    5: '第一次去中国朋友家',
    6: '小雪，生日快乐！',
    7: '他篮球打得很好',
    8: '虽然你忘了，但是我记得',
    9: '我去买杯奶茶',
    10: '就要考试了',
    11: '我最喜欢吃中国菜',
    12: '这里比北京冷多了',
    13: '我们爱上中文课',
    14: '一个人过年多没意思啊',
    15: '我想再去一次中国',
  },
  3: {
    1: '我们去机场接你们',
    2: '你们想吃什么就点什么',
    3: '周末的计划与安排',
    4: '养成良好的学习习惯',
    5: '交通与出行选择',
    6: '手机与日常生活',
    7: '健康饮食与运动',
    8: '节日与传统习俗',
    9: '租房与邻里关系',
    10: '图书馆与阅读体验',
    11: '旅行中的趣事',
    12: '工作面试与准备',
    13: '保护身边的环境',
    14: '沟通与解决误会',
    15: '学习汉语的好办法',
    16: '城市生活的变化',
    17: '文化体验与交流',
    18: '我学会了包饺子',
  },
  4: {
    1: '入学申请与大学生活',
    2: '在公司附近租房',
    3: '网购与扫码支付',
    4: '绿色出行与日常生活',
    5: '中国美食的味道',
    6: '看病与健康管理',
    7: '市场调查与职业发展',
    8: '自然风景与城市节奏',
    9: '友情、耐心与人生选择',
    10: '寒假计划与环保意识',
    11: '阅读与独立思考',
    12: '科技改变生活',
    13: '传统艺术与现代审美',
    14: '地球保护与可持续发展',
    15: '家庭沟通与教育',
    16: '工作效率与时间管理',
    17: '人与自然和谐相处',
    18: '跨文化交流与理解',
    19: '生活中的细节之美',
    20: '面向未来的规划',
  },
};

const cache = new Map<HskLevel, VocabItem[]>();
const inflight = new Map<HskLevel, Promise<VocabItem[]>>();

export async function fetchLevelVocab(level: HskLevel): Promise<VocabItem[]> {
  const hit = cache.get(level);
  if (hit) return hit;

  const existing = inflight.get(level);
  if (existing) return existing;

  const url = `${import.meta.env.BASE_URL}data/hsk-${level}.json`;
  const req = fetch(url)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Không tải được dữ liệu HSK ${level} (mã HTTP ${res.status}).`);
      }
      const data = (await res.json()) as VocabItem[];
      cache.set(level, data);
      inflight.delete(level);
      return data;
    })
    .catch((err) => {
      inflight.delete(level);
      throw err;
    });

  inflight.set(level, req);
  return req;
}

export function getCachedVocabAll(): VocabItem[] {
  const all: VocabItem[] = [];
  for (const list of cache.values()) all.push(...list);
  return all;
}

export function useLevelVocab(level: HskLevel) {
  const [items, setItems] = useState<VocabItem[]>(() => cache.get(level) ?? []);
  const [loading, setLoading] = useState(() => !cache.has(level));
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    const hit = cache.get(level);
    if (hit) {
      setItems(hit);
      setLoading(false);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    fetchLevelVocab(level)
      .then((data) => {
        if (!active) return;
        setItems(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : 'Không tải được dữ liệu từ vựng.';
        setError(msg);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [level, reloadTick]);

  return {
    items,
    loading,
    error,
    retry: () => setReloadTick((n) => n + 1),
  };
}

/** Count how many vocab IDs are mastered for a given level across HSK 3.0 & HSK 2.0 IDs. */
export function countMasteredForLevel(
  vocabMastery: Record<string, string>,
  level: HskLevel
): number {
  const p3 = `hsk3-${level}-`;
  const p2 = `hsk2-${level}-`;
  const pv = `v${level}-`;
  let count = 0;
  for (const [id, status] of Object.entries(vocabMastery)) {
    if (status === 'mastered' && (id.startsWith(p3) || id.startsWith(p2) || id.startsWith(pv))) {
      count += 1;
    }
  }
  return count;
}
