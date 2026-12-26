'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useA11y } from '@/context/A11yContext';
import { UtilityBar } from './UtilityBar';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { FloatingAiChat } from './FloatingAiChat';

export function PortalShell({ children }: { children: React.ReactNode }) {
  const { t, tpl, politeMsg, assertiveMsg, toggleLang, toggleReadElement, announce, stopSpeech } = useA11y();
  const router = useRouter();
  const pathname = usePathname();

  // Announce route updates & set document title
  useEffect(() => {
    stopSpeech();
    const map: Record<string, string> = {
      '/': t('siteTitle'),
      '/districts': `${t('navDistricts')} — ${t('siteTitle')}`,
      '/schemes': `${t('navSchemes')} — ${t('siteTitle')}`,
      '/niramaya': `${t('navNiramaya')} — ${t('siteTitle')}`,
      '/orders': `${t('navOrders')} — ${t('siteTitle')}`,
      '/udid-stats': `${t('navUdidStats')} — ${t('siteTitle')}`,
      '/police': `${t('navPolice')} — ${t('siteTitle')}`,
      '/rights': `${t('navRights')} — ${t('siteTitle')}`,
      '/grievance': `${t('navGrievance')} — ${t('siteTitle')}`,
      '/accessibility': `${t('navAccessibility')} — ${t('siteTitle')}`,
      '/opportunities': `${t('navOpportunities')} — ${t('siteTitle')}`,
      '/legal-library': `${t('navLegalLibrary')} — ${t('siteTitle')}`,
      '/dpo-ngo': `${t('navDpoNgo')} — ${t('siteTitle')}`,
      '/assistant': `${t('navAssistant')} — ${t('siteTitle')}`,
      '/admin': `${t('navAdmin')} — ${t('siteTitle')}`,
      '/content-registry': `Content Registry — ${t('siteTitle')}`
    };
    const title = map[pathname] ?? t('siteTitle');
    document.title = title;
    announce(tpl(t('routeChangedTpl'), { title }));
  }, [pathname, t, tpl, announce, stopSpeech]);

  // Global keyboard shortcuts (Alt+H/D/S/L/R)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k === 'h') { e.preventDefault(); router.push('/'); }
      else if (k === 'd') { e.preventDefault(); router.push('/districts'); }
      else if (k === 's') { e.preventDefault(); router.push('/schemes'); }
      else if (k === 'g') { e.preventDefault(); router.push('/orders'); }
      else if (k === 'u') { e.preventDefault(); router.push('/udid-stats'); }
      else if (k === 'p') { e.preventDefault(); router.push('/police'); }
      else if (k === 'l') { e.preventDefault(); toggleLang(); }
      else if (k === 'r') { e.preventDefault(); toggleReadElement(document.getElementById('main-content')); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [router, toggleLang, toggleReadElement]);

  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true">{politeMsg}</div>
      <div className="sr-only" aria-live="assertive" aria-atomic="true">{assertiveMsg}</div>

      <div className="skip-links">
        <a className="skip-link" href="#main-content">{t('skipToMain')}</a>
        <a className="skip-link" href="#primary-nav">{t('skipToNav')}</a>
        <a className="skip-link" href="#a11y-toolbar-toggle">{t('skipToA11y')}</a>
      </div>

      <UtilityBar />
      <SiteHeader />

      <main id="main-content" className="main-content" tabIndex={-1}>
        {children}
      </main>

      <SiteFooter />
      <FloatingAiChat />
    </>
  );
}
