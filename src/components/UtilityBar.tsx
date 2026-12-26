'use client';

import React, { useEffect, useRef } from 'react';
import { ThemeId, useA11y } from '@/context/A11yContext';

const THEMES: { id: ThemeId; key: string }[] = [
  { id: 'standard', key: 'themeStandard' },
  { id: 'contrast-dark', key: 'themeDark' },
  { id: 'contrast-light', key: 'themeLight' },
  { id: 'sepia', key: 'themeSepia' }
];

export function UtilityBar() {
  const {
    prefs,
    isSpeaking,
    panelOpen,
    setPanelOpen,
    t,
    tpl,
    updatePref,
    setFontScale,
    toggleLang,
    resetAll,
    announce,
    toggleReadElement
  } = useA11y();

  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const firstPanelCtrlRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (panelOpen) {
      window.setTimeout(() => firstPanelCtrlRef.current?.focus(), 20);
    }
  }, [panelOpen]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && panelOpen) {
        setPanelOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [panelOpen, setPanelOpen]);

  return (
    <>
      <div className="utility-bar" role="region" aria-label={t('utilityRegionLabel')}>
        <div className="container utility-bar__inner">
          <div className="utility-bar__helplines">
            <a href="tel:18004250111" className="utility-chip">
              <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>{t('tollFreeShort')}</span>
              <strong lang="en">1800-425-0111</strong>
            </a>
            <a href="tel:9700799993" className="utility-chip utility-chip--secondary">
              <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polygon points="23 7 16 12 23 17 23 7" />
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </svg>
              <span>{t('videoHelpShort')}</span>
              <strong lang="en">97007-99993</strong>
            </a>
          </div>

          <div className="utility-bar__controls">
            <div className="text-size-group" role="group" aria-label={t('textSizeGroupLabel')}>
              <button
                type="button"
                className="util-btn"
                aria-label={t('decreaseText')}
                title="A−"
                onClick={() => {
                  const pct = setFontScale(prefs.fontScale - 10);
                  announce(tpl(t('fontSizeTpl'), { pct }));
                }}
              >
                A−
              </button>
              <button
                type="button"
                className="util-btn"
                aria-label={t('resetText')}
                title="A"
                onClick={() => {
                  const pct = setFontScale(100);
                  announce(tpl(t('fontSizeTpl'), { pct }));
                }}
              >
                A
              </button>
              <button
                type="button"
                className="util-btn"
                aria-label={t('increaseText')}
                title="A+"
                onClick={() => {
                  const pct = setFontScale(prefs.fontScale + 10);
                  announce(tpl(t('fontSizeTpl'), { pct }));
                }}
              >
                A+
              </button>
            </div>

            <button
              type="button"
              className="util-btn util-btn--tts"
              aria-pressed={isSpeaking}
              onClick={() => toggleReadElement(document.getElementById('main-content'))}
            >
              <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
              <span>{isSpeaking ? t('stopReading') : t('readAloud')}</span>
            </button>

            <button
              ref={toggleBtnRef}
              type="button"
              id="a11y-toolbar-toggle"
              className="util-btn util-btn--a11y"
              aria-expanded={panelOpen}
              aria-controls="a11y-panel"
              onClick={() => setPanelOpen(!panelOpen)}
            >
              <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="4" r="2" />
                <path d="M5 9l7 2 7-2" />
                <path d="M12 11v5l-3.5 5M12 16l3.5 5" />
              </svg>
              <span>{t('a11ySettings')}</span>
            </button>

            <button
              type="button"
              className="util-btn util-btn--lang"
              aria-label={t('switchLangAria')}
              onClick={toggleLang}
            >
              {prefs.lang === 'en' ? <span lang="ta">தமிழ்</span> : <span lang="en">English</span>}
            </button>
          </div>
        </div>
      </div>

      <section id="a11y-panel" className="a11y-panel" hidden={!panelOpen} aria-label={t('a11yPanelTitle')}>
        <div className="container a11y-panel__inner">
          <div className="a11y-panel__header">
            <h2>{t('a11yPanelTitle')}</h2>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setPanelOpen(false);
                toggleBtnRef.current?.focus();
              }}
            >
              {t('close')}
            </button>
          </div>

          <div className="a11y-panel__grid">
            <fieldset className="a11y-fieldset">
              <legend>{t('contrastThemeLabel')}</legend>
              <div className="chip-grid" role="group">
                {THEMES.map((th, idx) => (
                  <button
                    key={th.id}
                    ref={idx === 0 ? firstPanelCtrlRef : undefined}
                    type="button"
                    className="theme-choice"
                    aria-pressed={prefs.theme === th.id}
                    onClick={() => {
                      updatePref('theme', th.id);
                      announce(tpl(t('themeChangedTpl'), { theme: t(th.key) }));
                    }}
                  >
                    {t(th.key)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="a11y-fieldset">
              <legend>{t('readingAidsLabel')}</legend>
              <div className="toggle-grid">
                <label className="switch-row">
                  <input
                    type="checkbox"
                    checked={prefs.spacing}
                    onChange={(e) => updatePref('spacing', e.target.checked)}
                  />
                  <span>{t('optSpacing')}</span>
                </label>
                <label className="switch-row">
                  <input
                    type="checkbox"
                    checked={prefs.underline}
                    onChange={(e) => updatePref('underline', e.target.checked)}
                  />
                  <span>{t('optUnderline')}</span>
                </label>
                <label className="switch-row">
                  <input
                    type="checkbox"
                    checked={prefs.reduceMotion}
                    onChange={(e) => updatePref('reduceMotion', e.target.checked)}
                  />
                  <span>{t('optMotion')}</span>
                </label>
                <label className="switch-row">
                  <input
                    type="checkbox"
                    checked={prefs.strongFocus}
                    onChange={(e) => updatePref('strongFocus', e.target.checked)}
                  />
                  <span>{t('optFocus')}</span>
                </label>
              </div>
            </fieldset>

            <fieldset className="a11y-fieldset">
              <legend>{t('voiceRateLabel')}</legend>
              <div className="range-row">
                <label htmlFor="tts-rate-slider">{t('speechSpeedLabel')}</label>
                <input
                  type="range"
                  id="tts-rate-slider"
                  min={0.7}
                  max={1.4}
                  step={0.1}
                  value={prefs.ttsRate}
                  onChange={(e) => updatePref('ttsRate', Number(e.target.value))}
                />
                <output htmlFor="tts-rate-slider">{Number(prefs.ttsRate).toFixed(2).replace(/0$/, '')}×</output>
              </div>
              <p className="field-hint">{t('ttsNote')}</p>
            </fieldset>
          </div>

          <div className="a11y-panel__footer">
            <button type="button" className="btn btn--secondary btn--sm" onClick={resetAll}>
              {t('resetAllPrefs')}
            </button>
            <span className="a11y-panel__status" aria-live="polite">
              {prefs.fontScale}%
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
