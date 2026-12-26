'use client';

import React from 'react';
import { useA11y } from '@/context/A11yContext';
import { AUDIT_GAPS, COMPLIANCE_MATRIX, KEYBOARD_SHORTCUTS } from '@/data/i18n';

export default function AccessibilityPage() {
  const { prefs, t, bi } = useA11y();
  const isTa = prefs.lang === 'ta';

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="a11y-heading" tabIndex={-1}>{t('a11yPageTitle')}</h1>
          <p>{t('a11yPageLead')}</p>
        </div>
      </div>

      <div className="container">
        <section className="section" style={{ paddingTop: 0 }} aria-labelledby="audit-gaps-heading">
          <h2 id="audit-gaps-heading">{t('auditFindingsTitle')}</h2>
          <div className="grid grid--2">
            {AUDIT_GAPS.map((g) => (
              <article key={g.titleEn} className="card">
                <h3 className="card__title">{bi(g.titleEn, g.titleTa)}</h3>
                <div className="card__body">
                  <p><strong>{isTa ? 'கண்டறிந்த குறைபாடு:' : 'Gap found:'}</strong> {bi(g.issueEn, g.issueTa)}</p>
                  <p><strong>{isTa ? 'செய்யப்பட்ட மேம்பாடு:' : 'Enhancement delivered:'}</strong> {bi(g.fixEn, g.fixTa)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section" aria-labelledby="matrix-heading">
          <h2 id="matrix-heading">{t('complianceTableTitle')}</h2>
          <div className="table-wrap">
            <table className="data-table">
              <caption>{t('complianceTableTitle')}</caption>
              <thead>
                <tr>
                  <th scope="col">{isTa ? 'தரநிலை' : 'Standard'}</th>
                  <th scope="col">{isTa ? 'முக்கியப் பகுதி' : 'Focus Area'}</th>
                  <th scope="col">{isTa ? 'நடைமுறை நிலை' : 'Conformance Status'}</th>
                </tr>
              </thead>
              <tbody>
                {COMPLIANCE_MATRIX.map((row) => (
                  <tr key={row.std}>
                    <th scope="row" lang="en">{row.std}</th>
                    <td>{bi(row.areaEn, row.areaTa)}</td>
                    <td>{bi(row.statusEn, row.statusTa)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section" aria-labelledby="shortcuts-heading">
          <h2 id="shortcuts-heading">{t('shortcutsTitle')}</h2>
          <div className="table-wrap">
            <table className="data-table">
              <caption>{t('shortcutsCaption')}</caption>
              <thead>
                <tr>
                  <th scope="col">{isTa ? 'விசை' : 'Key Combination'}</th>
                  <th scope="col">{isTa ? 'செயல்' : 'Action'}</th>
                </tr>
              </thead>
              <tbody>
                {KEYBOARD_SHORTCUTS.map((sc) => (
                  <tr key={sc.key}>
                    <th scope="row"><kbd lang="en">{sc.key}</kbd></th>
                    <td>{bi(sc.en, sc.ta)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section" aria-labelledby="sr-heading">
          <h2 id="sr-heading">{t('srSupportTitle')}</h2>
          <div className="callout callout--success">
            <p>
              {isTa
                ? 'இத்தளம் NVDA (இலவச Windows திரை வாசிப்பான்), JAWS, Android TalkBack மற்றும் Apple VoiceOver ஆகியவற்றுடன் இணைந்து இயங்கும். கூடுதலாக, மேல் பட்டையில் உள்ள “கேளுங்கள்” பொத்தான் தமிழ் & ஆங்கில ஒலி வாசிப்பை நேரடியாக வழங்குகிறது.'
                : 'Built for seamless compatibility with NVDA (free Windows screen reader), JAWS, Android TalkBack, and Apple VoiceOver. An integrated Listen button also reads any page, scheme, or district card aloud in Tamil or English.'}
            </p>
            <p>
              <a href="https://www.nvaccess.org/" target="_blank" rel="noopener noreferrer">
                {t('linkNvda')} <span className="sr-only">{t('openExternalNote')}</span>
              </a>
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
