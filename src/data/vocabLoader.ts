import { useEffect, useState } from 'react';
import type { HskLevel, VocabItem } from '../types';

export const HSK2_LEVEL_COUNTS: Record<HskLevel, number> = {
  1: 150,
  2: 147,
  3: 298,
  4: 598,
  5: 1298,
  6: 2500,
};

export const HSK2_LESSON_COUNTS: Record<HskLevel, number> = {
  1: 15,
  2: 15,
  3: 20,
  4: 20,
  5: 36,
  6: 40,
};

export const HSK2_TOTAL_WORDS = Object.values(HSK2_LEVEL_COUNTS).reduce((a, b) => a + b, 0);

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

/** Count how many HSK 2.0 vocab IDs are mastered for a given level without needing the JSON loaded. */
export function countMasteredForLevel(
  vocabMastery: Record<string, string>,
  level: HskLevel
): number {
  const prefix = `hsk2-${level}-`;
  let count = 0;
  for (const [id, status] of Object.entries(vocabMastery)) {
    if (status === 'mastered' && id.startsWith(prefix)) count += 1;
  }
  return count;
}
