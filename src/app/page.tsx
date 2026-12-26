'use client';

import React from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { AUDIT_GAPS } from '@/data/i18n';
import { SCHEMES } from '@/data/schemes';
import { LiveOrdersSection } from '@/components/LiveOrdersSection';
import { UdidDashboard } from '@/components/UdidDashboard';

export default function HomePage() {
  const { prefs, t, bi, toggleReadElement } = useA11y();
  const isTa = prefs.lang === 'ta';

  return (
    <>
      <section className="hero" aria-labelledby="home-heading">
        <div className="container hero__grid">
          <div>
            <span className="hero__kicker" lang="en">{t('heroKicker')}</span>
            <h1 id="home-heading" tabIndex={-1}>{t('heroTitle')}</h1>
            <p className="hero__lead">{t('heroLead')}</p>
            <div className="hero__actions">
              <Link href="/districts" className="btn btn--gold">{t('heroCtaDistricts')}</Link>
              <Link href="/schemes" className="btn btn--on-dark">{t('heroCtaSchemes')}</Link>
              <button
                type="button"
                className="btn btn--on-dark"
                onClick={() => toggleReadElement(document.getElementById('main-content'))}
              >
                {t('readAloud')}
              </button>
            </div>
          </div>

          <aside className="hero-panel" aria-labelledby="hero-helplines-heading">
            <h2 id="hero-helplines-heading" className="hero-panel__title">{t('heroHelplineTitle')}</h2>
            <div className="helpline-stack">
              <a href="tel:18004250111" className="helpline-item">
                <span className="helpline-item__num" lang="en">1800-425-0111</span>
                <span>{t('helpline1Desc')}</span>
              </a>
              <a href="tel:9700799993" className="helpline-item">
                <span className="helpline-item__num" lang="en">97007-99993</span>
                <span>{t('helpline2Desc')}</span>
              </a>
              <a href="tel:9499933703" className="helpline-item">
                <span className="helpline-item__num" lang="en">94999-33703</span>
                <span>{t('helpline3Desc')}</span>
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section className="section" aria-label={isTa ? 'முக்கிய புள்ளிவிவரங்கள்' : 'Platform coverage statistics'}>
        <div className="container">
          <div className="grid grid--4">
            <div className="stat-card">
              <span className="stat-card__value">38</span>
              <span className="stat-card__label">{t('statDistricts')}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__value">{SCHEMES.length}</span>
              <span className="stat-card__label">{t('statSchemes')}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__value">21</span>
              <span className="stat-card__label">{t('statDisabilities')}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__value">2</span>
              <span className="stat-card__label">{t('statLanguages')}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="home-udid-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="home-udid-heading">{t('homeUdidTitle')}</h2>
              <p>{t('homeUdidDesc')}</p>
            </div>
            <Link href="/udid-stats" className="btn btn--secondary">{t('navUdidStats')}</Link>
          </div>
          <UdidDashboard compact />
        </div>
      </section>

      <section className="section" aria-labelledby="home-orders-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="home-orders-heading">{t('homeOrdersTitle')}</h2>
              <p>{t('homeOrdersDesc')}</p>
            </div>
            <Link href="/orders" className="btn btn--secondary">{t('navOrders')}</Link>
          </div>
          <LiveOrdersSection compact limit={4} />
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="quick-services-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="quick-services-heading">{t('homeServicesTitle')}</h2>
              <p>{t('homeServicesDesc')}</p>
            </div>
          </div>
          <div className="grid grid--2">
            <article className="card card--interactive">
              <h3 className="card__title">{t('quickCard1Title')}</h3>
              <div className="card__body"><p>{t('quickCard1Desc')}</p></div>
              <div className="card__actions">
                <Link href="/districts" className="btn btn--primary">{t('navDistricts')}</Link>
              </div>
            </article>
            <article className="card card--interactive">
              <h3 className="card__title">{t('quickCard2Title')}</h3>
              <div className="card__body"><p>{t('quickCard2Desc')}</p></div>
              <div className="card__actions">
                <Link href="/schemes" className="btn btn--primary">{t('navSchemes')}</Link>
              </div>
            </article>
            <article className="card card--interactive">
              <h3 className="card__title">{t('quickCard3Title')}</h3>
              <div className="card__body"><p>{t('quickCard3Desc')}</p></div>
              <div className="card__actions">
                <Link href="/rights" className="btn btn--primary">{t('navRights')}</Link>
              </div>
            </article>
            <article className="card card--interactive">
              <h3 className="card__title">{t('quickCard4Title')}</h3>
              <div className="card__body"><p>{t('quickCard4Desc')}</p></div>
              <div className="card__actions">
                <Link href="/grievance" className="btn btn--primary">{t('navGrievance')}</Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="home-audit-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="home-audit-heading">{t('homeAuditTitle')}</h2>
              <p>{t('homeAuditDesc')}</p>
            </div>
            <Link href="/accessibility" className="btn btn--secondary">{t('homeAuditCta')}</Link>
          </div>
          <div className="grid grid--2">
            {AUDIT_GAPS.map((g) => (
              <article className="card" key={g.titleEn}>
                <h3 className="card__title">{bi(g.titleEn, g.titleTa)}</h3>
                <div className="card__body">
                  <p>
                    <strong>{isTa ? 'பழைய நிலை:' : 'Previous gap:'}</strong> {bi(g.issueEn, g.issueTa)}
                  </p>
                  <p>
                    <strong>{isTa ? 'தீர்வு:' : 'Unified enhancement:'}</strong> {bi(g.fixEn, g.fixTa)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
