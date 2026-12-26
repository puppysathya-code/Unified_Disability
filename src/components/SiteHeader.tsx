'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useA11y } from '@/context/A11yContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const NAV_ITEMS = [
  { href: '/', key: 'navHome' },
  { href: '/districts', key: 'navDistricts' },
  { href: '/schemes', key: 'navSchemes' },
  { href: '/niramaya', key: 'navNiramaya' },
  { href: '/orders', key: 'navOrders' },
  { href: '/udid-stats', key: 'navUdidStats' },
  { href: '/police', key: 'navPolice' },
  { href: '/rights', key: 'navRights' },
  { href: '/grievance', key: 'navGrievance' },
  { href: '/accessibility', key: 'navAccessibility' }
];

export function SiteHeader() {
  const { prefs, t, stopSpeech, announce } = useA11y();
  const isTa = prefs.lang === 'ta';
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (installEvent) {
      await installEvent.prompt();
      setInstallEvent(null);
      return;
    }
    announce(
      isTa
        ? 'உங்கள் உலாவியின் மெனுவில் "Add to Home Screen / செயலியை நிறுவு" என்பதைத் தேர்ந்தெடுக்கவும்.'
        : 'Use your browser menu and select "Install App" or "Add to Home Screen".'
    );
  };

  return (
    <header className="site-header" role="banner">
      <div className="container site-header__inner" style={{ flexWrap: 'wrap' }}>
        <Link href="/" className="brand" onClick={() => { stopSpeech(); setMenuOpen(false); }}>
          <svg className="brand__emblem" width="56" height="56" viewBox="0 0 64 64" role="img" aria-labelledby="emblem-title">
            <title id="emblem-title">{t('siteTitle')}</title>
            <rect width="64" height="64" rx="14" fill="#0A3D62" />
            <rect x="4" y="4" width="56" height="56" rx="11" fill="none" stroke="#F5B700" strokeWidth="2" />
            <path d="M18 46h28M22 46V31l10-9 10 9v15" fill="none" stroke="#F5B700" strokeWidth="2.4" strokeLinejoin="round" opacity="0.45" />
            <circle cx="32" cy="18" r="5" fill="#FFFFFF" />
            <path d="M20 27c4 1 8 1.5 12 1.5s8-.5 12-1.5M32 28.5V39m0 0l-8 11m8-11l8 11" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="brand__text">
            <span className="brand__eyebrow">{t('deptSubtitle')}</span>
            <span className="brand__title">{t('siteTitle')}</span>
          </div>
        </Link>

        <div className="header-quick-actions">
          <button type="button" className="btn btn--primary btn--sm" onClick={handleInstall}>
            {isTa ? 'செயலியை நிறுவுக' : 'Install App'}
          </button>
          <a href="tel:112" className="btn btn--emergency btn--sm">
            {isTa ? 'அவசர உதவி 112' : 'Emergency 112'}
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            aria-label={t('menuToggleAria')}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            <span>{t('menuLabel')}</span>
          </button>
        </div>
      </div>

      <nav id="primary-nav" className={`primary-nav${menuOpen ? ' is-open' : ''}`} aria-label={t('mainNavLabel')}>
        <div className="container">
          <ul className="nav-list" role="list">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="nav-link"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      stopSpeech();
                      setMenuOpen(false);
                    }}
                  >
                    {t(item.key)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}
