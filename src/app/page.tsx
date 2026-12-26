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

  const pillars = [
    {
      href: '/districts',
      titleEn: 'All 38 District Offices',
      titleTa: '38 மாவட்ட அலுவலகங்கள்',
      descEn: 'Searchable database with Collectorate, DDAWO, and verified police station emails across all 38 districts.',
      descTa: '38 மாவட்ட ஆட்சியர், நல அலுவலர் (DDAWO) மற்றும் காவல் நிலைய மின்னஞ்சல்கள்.',
      ctaEn: 'Explore 38 Districts',
      ctaTa: 'மாவட்டங்களைக் காண்க'
    },
    {
      href: '/schemes',
      titleEn: 'Welfare Schemes & Eligibility Finder',
      titleTa: 'நலத்திட்டங்கள் & தகுதித் தேடுபொறி',
      descEn: 'Interactive finder across all 21 RPwD disabilities covering allowances, Niramaya, scholarships, loans & devices.',
      descTa: '21 RPwD வகைகளுக்கான நலத்திட்டங்கள், நிராமயா காப்பீடு, உதவித்தொகை & கடன் மானியம்.',
      ctaEn: 'Check Eligibility',
      ctaTa: 'தகுதியைச் சரிபார்க்க'
    },
    {
      href: '/legal-library',
      titleEn: 'Legal & Reference Library',
      titleTa: 'சட்ட & ஆவண நூலகம்',
      descEn: 'Structured access to RPwD Act 2016, National Trust Act, 2026 G.O.s, RTI templates & landmark Supreme Court judgments.',
      descTa: 'RPwD சட்டம் 2016, 2026 அரசாணைகள், RTI மாதிரிப் படிவம் & முக்கிய நீதிமன்றத் தீர்ப்புகள்.',
      ctaEn: 'Open Legal Library',
      ctaTa: 'சட்ட நூலகம் திற'
    },
    {
      href: '/opportunities',
      titleEn: 'Education, Employment & Devices',
      titleTa: 'கல்வி, வேலைவாய்ப்பு & உபகரணங்கள்',
      descEn: 'Dedicated hubs for 2× Reader’s Allowance, VR learning, 4% reservation, exam weightage, AI devices & dwarfism scooters.',
      descTa: 'இரு மடங்கு வாசிப்பாளர் உதவி, VR கற்றல், 4% இடஒதுக்கீடு, AI உபகரணங்கள் & ஸ்கூட்டர்.',
      ctaEn: 'Explore Hubs',
      ctaTa: 'வாய்ப்புகளைக் காண்க'
    },
    {
      href: '/dpo-ngo',
      titleEn: 'DPO / NGO Directory & Verification',
      titleTa: 'DPO / NGO அடைவு & சரிபார்ப்பு',
      descEn: 'Verified national & state disability institutions plus a moderated registration workflow connected to the Admin Dashboard.',
      descTa: 'அதிகாரப்பூர்வ நிறுவனங்கள் மற்றும் நிர்வாகச் சரிபார்ப்புடன் கூடிய DPO / NGO பதிவு வசதி.',
      ctaEn: 'Browse & Register',
      ctaTa: 'அடைவைக் காண்க'
    },
    {
      href: '/assistant',
      titleEn: 'Verified-Knowledge AI Assistant',
      titleTa: 'சரிபார்க்கப்பட்ட AI உதவியாளர்',
      descEn: 'Ask questions in Tamil or English — answered strictly from verified laws, schemes, 2026 G.O.s & 38-district records.',
      descTa: 'தமிழ் அல்லது ஆங்கிலத்தில் கேள்வி கேளுங்கள் — சரிபார்க்கப்பட்ட தரவுகளிலிருந்து உடனடிப் பதில்.',
      ctaEn: 'Ask Assistant',
      ctaTa: 'உதவியாளரிடம் கேளுங்கள்'
    }
  ];

  return (
    <>
      <section className="hero" aria-labelledby="home-heading">
        <div className="container hero__grid">
          <div>
            <span className="hero__kicker">{t('heroKicker')}</span>
            <h1 id="home-heading" tabIndex={-1}>{t('heroTitle')}</h1>
            <p className="hero__lead">{t('heroLead')}</p>
            <div className="hero__actions">
              <Link href="/schemes" className="btn btn--gold">{t('heroCtaSchemes')}</Link>
              <Link href="/districts" className="btn btn--on-dark">{t('heroCtaDistricts')}</Link>
              <Link href="/assistant" className="btn btn--on-dark">{t('navAssistant')}</Link>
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
            <div style={{ marginTop: '0.85rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Link href="/grievance" className="btn btn--gold btn--sm" style={{ flex: 1, justifyContent: 'center' }}>
                {isTa ? 'புகார் பதிவு செய்க' : 'File Complaint'}
              </Link>
              <a href="tel:112" className="btn btn--emergency btn--sm" style={{ justifyContent: 'center' }}>
                112
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section className="section" aria-label={isTa ? 'திறன்துணை தமிழ்நாடு அடையாளச் சித்திரம்' : 'Thiranthunai Tamil Nadu brand visual'} style={{ paddingBottom: 0 }}>
        <div className="container">
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              border: '2px solid var(--border)',
              overflow: 'hidden',
              boxShadow: '0 6px 24px rgba(10, 61, 98, 0.1)'
            }}
          >
            <img
              src="/images/thiranthunai-brand.jpg"
              alt={
                isTa
                  ? 'திறன்துணை தமிழ்நாடு — உள்ளடக்கிய ஆதரவின் மூலம் வாழ்க்கையை மேம்படுத்துதல்: கல்வி, வேலைவாய்ப்பு, மருத்துவம், சமூகத் தொடர்பு மற்றும் நடமாட்ட ஆதரவுடன் கூடிய தமிழ்நாடு வரைபடம்.'
                  : 'Empowering Lives Through Inclusive Support — Tamil Nadu map illustrating Education for All, Employment, Healthcare, Social Interaction, and Mobility support.'
              }
              width={1200}
              height={628}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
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
              <span className="stat-card__value">1,807</span>
              <span className="stat-card__label">{isTa ? 'காவல் நிலையங்கள்' : 'Police Stations Mapped'}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="pillars-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="pillars-heading">
                {isTa ? 'திறன்துணை தமிழ்நாடு — 6 முக்கிய சேவை மையங்கள்' : 'Thiranthunai Tamil Nadu — 6 Core Citizen Hubs'}
              </h2>
              <p>
                {isTa
                  ? 'ஒரே இடத்தில் நலத்திட்டங்கள், சட்டம், கல்வி, வேலைவாய்ப்பு, DPO/NGO மற்றும் AI வழிகாட்டல்.'
                  : 'Unified bilingual pathways designed for clarity, screen-reader navigation, and rapid citizen access.'}
              </p>
            </div>
            <Link href="/content-registry" className="btn btn--secondary btn--sm">
              {isTa ? 'சரிபார்ப்புப் பதிவேடு' : 'Verified Registry'}
            </Link>
          </div>
          <div className="grid grid--3">
            {pillars.map((p) => (
              <article key={p.href} className="card card--interactive">
                <h3 className="card__title">{bi(p.titleEn, p.titleTa)}</h3>
                <div className="card__body"><p>{bi(p.descEn, p.descTa)}</p></div>
                <div className="card__actions">
                  <Link href={p.href} className="btn btn--primary btn--sm">{bi(p.ctaEn, p.ctaTa)}</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="home-udid-heading">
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

      <section className="section section--alt" aria-labelledby="home-orders-heading">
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
