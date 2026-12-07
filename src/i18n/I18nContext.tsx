import { createContext, useContext, useState, type ReactNode } from 'react';
import type { UiLanguage } from '../types';
import { TRANSLATIONS, type UiDictionary } from './translations';

const LANG_KEY = 'butmac_ui_lang_v1';

interface I18nContextValue {
  lang: UiLanguage;
  setLang: (next: UiLanguage) => void;
  t: UiDictionary;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'vi',
  setLang: () => undefined,
  t: TRANSLATIONS.vi,
});

function readInitialLang(): UiLanguage {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'vi' || saved === 'en' || saved === 'ko' || saved === 'ja') return saved;
  } catch {
    // ignore
  }
  return 'vi';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<UiLanguage>(() => readInitialLang());

  const setLang = (next: UiLanguage) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // ignore
    }
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
