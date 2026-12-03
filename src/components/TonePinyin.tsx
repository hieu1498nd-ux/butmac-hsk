import { detectPinyinTone } from '../utils/chinese';

interface TonePinyinProps {
  text: string;
  className?: string;
}

/** Render Pinyin with 4-tone color hints while always keeping visible tone diacritics. */
export function TonePinyin({ text, className = '' }: TonePinyinProps) {
  const parts = text.split(/(\s+)/);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (/^\s+$/.test(part)) return part;
        const tone = detectPinyinTone(part);
        return (
          <span key={idx} className={`t${tone}`}>
            {part}
          </span>
        );
      })}
    </span>
  );
}
