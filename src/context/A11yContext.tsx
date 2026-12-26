'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { I18N, Lang } from '@/data/i18n';

export type ThemeId = 'standard' | 'contrast-dark' | 'contrast-light' | 'sepia';

export interface A11yPrefs {
  lang: Lang;
  theme: ThemeId;
  fontScale: number;
  spacing: boolean;
  underline: boolean;
  reduceMotion: boolean;
  strongFocus: boolean;
  ttsRate: number;
}

const STORAGE_KEY = 'tn_inclusive_a11y_prefs_v1';

const DEFAULT_PREFS: A11yPrefs = {
  lang: 'en',
  theme: 'standard',
  fontScale: 100,
  spacing: false,
  underline: false,
  reduceMotion: false,
  strongFocus: false,
  ttsRate: 0.95
};

interface A11yContextValue {
  prefs: A11yPrefs;
  isSpeaking: boolean;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  t: (key: string) => string;
  bi: (en: string, ta: string) => string;
  tpl: (str: string, vars: Record<string, string | number>) => string;
  updatePref: <K extends keyof A11yPrefs>(key: K, value: A11yPrefs[K]) => void;
  setFontScale: (next: number) => number;
  toggleLang: () => void;
  resetAll: () => void;
  announce: (message: string, assertive?: boolean) => void;
  speak: (text: string, lang?: Lang) => void;
  stopSpeech: () => void;
  toggleReadElement: (el: HTMLElement | null) => void;
  politeMsg: string;
  assertiveMsg: string;
}

const A11yContext = createContext<A11yContextValue | null>(null);

export function A11yProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<A11yPrefs>(DEFAULT_PREFS);
  const [hydrated, setHydrated] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [politeMsg, setPoliteMsg] = useState('');
  const [assertiveMsg, setAssertiveMsg] = useState('');
  const timerRef = useRef<number | null>(null);

  // Load saved preferences after hydration
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<A11yPrefs>;
        setPrefs((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  // Apply DOM attributes & persist
  useEffect(() => {
    const html = document.documentElement;
    html.lang = prefs.lang;
    html.setAttribute('data-theme', prefs.theme);
    html.style.fontSize = `${prefs.fontScale}%`;
    html.classList.toggle('a11y-spacing', prefs.spacing);
    html.classList.toggle('a11y-underline', prefs.underline);
    html.classList.toggle('a11y-reduce-motion', prefs.reduceMotion);
    html.classList.toggle('a11y-strong-focus', prefs.strongFocus);

    if (hydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [prefs, hydrated]);

  const announce = useCallback((message: string, assertive = false) => {
    if (!message) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (assertive) {
      setAssertiveMsg('');
      timerRef.current = window.setTimeout(() => setAssertiveMsg(message), 30);
    } else {
      setPoliteMsg('');
      timerRef.current = window.setTimeout(() => setPoliteMsg(message), 30);
    }
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const pickVoice = useCallback((lang: Lang) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    if (lang === 'ta') {
      return (
        voices.find((v) => v.lang.toLowerCase().startsWith('ta-in')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ta')) ||
        null
      );
    }
    return (
      voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
      null
    );
  }, []);

  const speak = useCallback(
    (text: string, lang: Lang = prefs.lang) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        announce(
          lang === 'ta'
            ? 'உங்கள் உலாவியில் ஒலி வாசிப்பு ஆதரவு இல்லை. NVDA அல்லது TalkBack பயன்படுத்தவும்.'
            : 'Speech synthesis is not available in this browser. Please use NVDA, JAWS, TalkBack, or VoiceOver.',
          true
        );
        return;
      }
      const clean = (text || '').replace(/\s+/g, ' ').trim();
      if (!clean) return;
      stopSpeech();

      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
      utter.rate = Number(prefs.ttsRate) || 0.95;
      utter.pitch = 1;
      const voice = pickVoice(lang);
      if (voice) utter.voice = voice;

      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    },
    [announce, pickVoice, prefs.lang, prefs.ttsRate, stopSpeech]
  );

  const toggleReadElement = useCallback(
    (el: HTMLElement | null) => {
      if (isSpeaking) {
        stopSpeech();
        return;
      }
      if (!el) return;
      speak(el.innerText || el.textContent || '', prefs.lang);
    },
    [isSpeaking, prefs.lang, speak, stopSpeech]
  );

  const t = useCallback(
    (key: string) => I18N[prefs.lang]?.[key] ?? I18N.en[key] ?? key,
    [prefs.lang]
  );

  const bi = useCallback(
    (en: string, ta: string) => (prefs.lang === 'ta' ? ta : en),
    [prefs.lang]
  );

  const tpl = useCallback((str: string, vars: Record<string, string | number>) => {
    return str.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : ''));
  }, []);

  const updatePref = useCallback(<K extends keyof A11yPrefs>(key: K, value: A11yPrefs[K]) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  }, []);

  const setFontScale = useCallback((next: number) => {
    const clamped = Math.max(90, Math.min(150, next));
    setPrefs((prev) => ({ ...prev, fontScale: clamped }));
    return clamped;
  }, []);

  const toggleLang = useCallback(() => {
    stopSpeech();
    setPrefs((prev) => {
      const nextLang: Lang = prev.lang === 'en' ? 'ta' : 'en';
      announce(I18N[nextLang].langSwitchedMsg);
      return { ...prev, lang: nextLang };
    });
  }, [announce, stopSpeech]);

  const resetAll = useCallback(() => {
    setPrefs((prev) => ({ ...DEFAULT_PREFS, lang: prev.lang }));
    announce(t('resetAllPrefs'));
  }, [announce, t]);

  return (
    <A11yContext.Provider
      value={{
        prefs,
        isSpeaking,
        panelOpen,
        setPanelOpen,
        t,
        bi,
        tpl,
        updatePref,
        setFontScale,
        toggleLang,
        resetAll,
        announce,
        speak,
        stopSpeech,
        toggleReadElement,
        politeMsg,
        assertiveMsg
      }}
    >
      {children}
    </A11yContext.Provider>
  );
}

export function useA11y() {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error('useA11y must be used within A11yProvider');
  return ctx;
}
