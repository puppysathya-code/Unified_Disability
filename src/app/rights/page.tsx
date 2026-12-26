'use client';

import React from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { FAQS, RPWD_DISABILITIES } from '@/data/i18n';

export default function RightsPage() {
  const { prefs, t, bi } = useA11y();
  const isTa = prefs.lang === 'ta';

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h1 id="rights-heading" tabIndex={-1}>{t('rightsTitle')}</h1>
          <p>{t('rightsLead')}</p>
          <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <a href="https://www.swavlambancard.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn--primary">
              {isTa ? 'Swavlamban UDID தளம் (வெளி இணைப்பு)' : 'Open Swavlamban UDID Portal'}
              <span className="sr-only">{t('openExternalNote')}</span>
            </a>
            <Link href="/districts" className="btn btn--secondary">{t('heroCtaDistricts')}</Link>
            <Link href="/orders" className="btn btn--secondary">{t('navOrders')}</Link>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="callout callout--success" style={{ marginTop: '1.25rem' }}>
          <h3>{isTa ? '2026 முக்கியப் பதவி உயர்வு & TN-RIGHTS அரசாணைகள்' : 'Key 2026 Promotion & TN-RIGHTS Orders'}</h3>
          <ul>
            <li>
              <a href="https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_12_2026.pdf" target="_blank" rel="noopener noreferrer">
                <strong lang="en">G.O. (Ms) No.12 (14-03-2026)</strong>
              </a>{' '}
              — {isTa
                ? 'நேரடி நியமனத்திற்கு அடையாளம் காணப்பட்ட பணியிடங்கள் பதவி உயர்விற்கும் தகுதியானவை.'
                : 'Posts identified for Direct Recruitment deemed fit for Promotion to Persons with Benchmark Disabilities.'}
            </li>
            <li>
              <a href="https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_10_2026.pdf" target="_blank" rel="noopener noreferrer">
                <strong lang="en">G.O. (Ms) No.10 (13-03-2026)</strong>
              </a>{' '}
              — {isTa
                ? 'TN-RIGHTS பல்துறைச் சட்டக (MSF) ஆவண ஒப்புதல்.'
                : 'TN-RIGHTS Multi Sectoral Framework (MSF) document approved for state-wide action on disability.'}
            </li>
            <li>
              <a href="https://cms.tn.gov.in/cms_migrated/document/GO/wda_e_03_2026.pdf" target="_blank" rel="noopener noreferrer">
                <strong lang="en">G.O. (Ms) No.03 (28-01-2026)</strong>
              </a>{' '}
              — {isTa
                ? 'RPwD சட்டம் பிரிவு 33(i)-ன் கீழ் தலைமைச் செயலகப் பதவி உயர்வுப் பணியிடங்கள்.'
                : 'Suitable promotional posts identified in Secretariat Service under Section 33(i) of RPwD Act 2016.'}
            </li>
          </ul>
        </div>
        <section className="section" style={{ paddingTop: 0 }} aria-labelledby="rpwd-key-sections-heading">
          <h2 id="rpwd-key-sections-heading">
            {isTa ? 'RPwD சட்டம் 2016 — முக்கியப் பாதுகாப்புப் பிரிவுகள் (3, 4, 7, 12 & 92)' : 'RPwD Act 2016 — Key Protection Sections (3, 4, 7, 12 & 92)'}
          </h2>
          <div className="grid grid--3">
            <article className="card">
              <h3 className="card__title">{isTa ? 'பிரிவு 3 — சமத்துவம் & பாகுபாடின்மை' : 'Section 3 — Equality & Non-Discrimination'}</h3>
              <p className="card__body">{isTa ? 'மாற்றுத்திறன் காரணமாக எந்தவொரு பாகுபாடும் காட்டக்கூடாது; அனைவருக்கும் சம உரிமையும் கண்ணியமும்.' : 'Guarantees right to equality, dignity, and protection against discrimination on grounds of disability.'}</p>
            </article>
            <article className="card">
              <h3 className="card__title">{isTa ? 'பிரிவு 4 — பெண்கள் & குழந்தைகள்' : 'Section 4 — Women & Children with Disabilities'}</h3>
              <p className="card__body">{isTa ? 'மாற்றுத்திறன் கொண்ட பெண்கள் மற்றும் குழந்தைகளுக்கு சம உரிமைகள் மற்றும் சிறப்புப் பாதுகாப்பு.' : 'Ensures women and children with disabilities enjoy rights equally with others.'}</p>
            </article>
            <article className="card">
              <h3 className="card__title">{isTa ? 'பிரிவு 7 — வன்முறை & சுரண்டலிலிருந்து பாதுகாப்பு' : 'Section 7 — Protection from Abuse & Violence'}</h3>
              <p className="card__body">{isTa ? 'எவ்வித துன்புறுத்தல், வன்முறை மற்றும் சுரண்டலிலிருந்தும் பாதுகாக்க அரசு மற்றும் காவல்துறை நடவடிக்கை.' : 'Mandates government and police action to prevent abuse, violence, and exploitation.'}</p>
            </article>
            <article className="card">
              <h3 className="card__title">{isTa ? 'பிரிவு 12 — நீதி அணுகல்' : 'Section 12 — Access to Justice'}</h3>
              <p className="card__body">{isTa ? 'நீதிமன்றம், காவல் நிலையம் மற்றும் சட்ட உதவிகளைத் தடையின்றி அணுகும் உரிமை.' : 'Right to barrier-free access to courts, police stations, legal aid, and tribunals.'}</p>
            </article>
            <article className="card">
              <h3 className="card__title">{isTa ? 'பிரிவு 92 — குற்றங்களுக்கான தண்டனை' : 'Section 92 — Punishment for Offences'}</h3>
              <p className="card__body">{isTa ? 'மாற்றுத்திறனாளிகளை அவமதித்தல், தாக்குதல் அல்லது சுரண்டுதலுக்கு சிறைத்தண்டனை மற்றும் அபராதம்.' : 'Penalizes intentional insult, assault, intimidation, and exploitation with imprisonment and fines.'}</p>
            </article>
            <article className="card">
              <h3 className="card__title">{isTa ? 'புகார் பதிவு செய்க' : 'Register a Complaint'}</h3>
              <p className="card__body">{isTa ? 'மாவட்ட ஆட்சியர், DDAWO மற்றும் காவல் நிலையத்திற்கு உடனடியாகப் புகார் தயாரிக்கவும்.' : 'Prepare a complaint directly addressed to the District Collector, DDAWO & Police Station.'}</p>
              <div className="card__actions">
                <Link href="/grievance" className="btn btn--primary btn--sm">{isTa ? 'புகார் படிவம்' : 'Open Complaint Form'}</Link>
              </div>
            </article>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }} aria-labelledby="udid-steps-heading">
          <h2 id="udid-steps-heading">{t('udidStepsTitle')}</h2>
          <ol className="steps-list">
            <li><div><h3>{t('udidStep1Title')}</h3><p>{t('udidStep1Desc')}</p></div></li>
            <li><div><h3>{t('udidStep2Title')}</h3><p>{t('udidStep2Desc')}</p></div></li>
            <li><div><h3>{t('udidStep3Title')}</h3><p>{t('udidStep3Desc')}</p></div></li>
            <li><div><h3>{t('udidStep4Title')}</h3><p>{t('udidStep4Desc')}</p></div></li>
          </ol>
        </section>

        <section className="section" aria-labelledby="rpwd-heading">
          <h2 id="rpwd-heading">{t('rpwdTitle')}</h2>
          <p>{t('rpwdDesc')}</p>
          <div className="table-wrap">
            <table className="data-table">
              <caption>{t('rpwdTitle')}</caption>
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">{isTa ? 'பிரிவு' : 'Group'}</th>
                  <th scope="col">{isTa ? 'மாற்றுத்திறன் வகை (தமிழ்)' : 'Disability Name (English)'}</th>
                  <th scope="col">{isTa ? 'English' : 'தமிழ் பெயர்'}</th>
                </tr>
              </thead>
              <tbody>
                {RPWD_DISABILITIES.map((d, i) => (
                  <tr key={d.en}>
                    <td>{i + 1}</td>
                    <td>{bi(d.groupEn, d.groupTa)}</td>
                    <td><strong>{isTa ? d.ta : d.en}</strong></td>
                    <td lang={isTa ? 'en' : 'ta'}>{isTa ? d.en : d.ta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section" aria-labelledby="faq-heading">
          <h2 id="faq-heading">{t('faqTitle')}</h2>
          <div className="accordion">
            {FAQS.map((f) => (
              <details key={f.qEn}>
                <summary>{bi(f.qEn, f.qTa)}</summary>
                <div className="accordion__content"><p>{bi(f.aEn, f.aTa)}</p></div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
