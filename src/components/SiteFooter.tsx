'use client';

import React from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';

export function SiteFooter() {
  const { prefs, t } = useA11y();
  const isTa = prefs.lang === 'ta';

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container footer-grid">
        <div>
          <h2 className="footer-heading">{isTa ? 'திறன்துணை தமிழ்நாடு' : 'Thiranthunai Tamil Nadu'}</h2>
          <p>{isTa ? 'Rights of Persons with Disabilities Act, 2016 கீழ் செயல்படுகிறது' : 'Operates in alignment with the Rights of Persons with Disabilities Act, 2016'}</p>
          <span className="motto-pill">
            {isTa ? 'உரிமை • பாதுகாப்பு • நீதி' : 'Rights • Protection • Justice'}
          </span>
          <p style={{ marginTop: '0.85rem', fontSize: '0.9rem' }}>{t('footerApexAddress')}</p>
        </div>

        <div>
          <h2 className="footer-heading">{isTa ? '24×7 அவசர உதவி எண்கள்' : '24×7 Emergency Helplines'}</h2>
          <div className="emg-row">
            <span>{isTa ? 'காவல்துறை அவசர உதவி:' : 'Police Emergency:'}</span>
            <a href="tel:112" style={{ color: '#FCA5A5' }} lang="en">112 / 100</a>
          </div>
          <div className="emg-row">
            <span>{isTa ? 'மருத்துவ உதவி எண்:' : 'Medical Helpline:'}</span>
            <a href="tel:104" style={{ color: '#93C5FD' }} lang="en">104</a>
          </div>
          <div className="emg-row">
            <span>{isTa ? 'குழந்தைகள் உதவி எண்:' : 'Childline:'}</span>
            <a href="tel:1098" style={{ color: '#86EFAC' }} lang="en">1098</a>
          </div>
          <div className="emg-row">
            <span>{isTa ? 'மாற்றுத்திறனாளி உதவி:' : 'Disability Toll-Free:'}</span>
            <a href="tel:18004250111" style={{ color: '#FDE047' }} lang="en">1800-425-0111</a>
          </div>
          <div className="emg-row" style={{ borderBottom: 0 }}>
            <span>{isTa ? 'வீடியோ / சைகை மொழி:' : 'Video / Sign Language:'}</span>
            <a href="tel:9700799993" style={{ color: '#FDE047' }} lang="en">97007-99993</a>
          </div>
        </div>

        <div>
          <h2 className="footer-heading">{isTa ? 'விரைவு இணைப்புகள் & சட்டம்' : 'Quick Links & Law'}</h2>
          <ul className="footer-list">
            <li><Link href="/rights">{isTa ? 'RPwD சட்டம் 2016 பிரிவுகள் 3, 4, 7, 12 & 92' : 'RPwD Act 2016 Sections 3, 4, 7, 12 & 92'}</Link></li>
            <li><Link href="/grievance">{isTa ? 'புகார் பதிவு செய்க (38 மாவட்டங்கள்)' : 'Register Complaint (38 Districts)'}</Link></li>
            <li><Link href="/districts#district-email-directory">{isTa ? 'மாவட்ட ஆட்சியர் & அலுவலர் தொடர்புகள்' : 'District Collector & DDAWO Emails'}</Link></li>
            <li><Link href="/police">{isTa ? 'காவல் நிலைய மின்னஞ்சல்கள் (1,807)' : 'Police Station Emails (1,807)'}</Link></li>
            <li><Link href="/udid-stats">{isTa ? 'UDID புள்ளிவிவரம் (3,755)' : 'UDID Live Stats (3,755)'}</Link></li>
            <li><Link href="/niramaya">{isTa ? 'நிராமயா மருத்துவக் காப்பீடு' : 'Niramaya Health Insurance'}</Link></li>
            <li><Link href="/orders">{isTa ? '2026 அரசாணைகள் (நேரலை)' : '2026 Live Government Orders'}</Link></li>
            <li><Link href="/legal-library">{isTa ? 'சட்ட & ஆவண நூலகம் (RTI & தீர்ப்புகள்)' : 'Legal Library (Acts, RTI & Judgments)'}</Link></li>
            <li><Link href="/opportunities">{isTa ? 'கல்வி, வேலைவாய்ப்பு & உபகரணங்கள்' : 'Education, Employment & Devices'}</Link></li>
            <li><Link href="/dpo-ngo">{isTa ? 'DPO / NGO அடைவு & பதிவு' : 'DPO / NGO Directory & Verification'}</Link></li>
            <li><Link href="/assistant">{isTa ? 'சரிபார்க்கப்பட்ட AI உதவியாளர்' : 'AI Assistant (Verified KB)'}</Link></li>
            <li><Link href="/admin">{isTa ? 'நிர்வாகக் கட்டுப்பாட்டுப் பலகை' : 'Admin Dashboard'}</Link></li>
            <li><Link href="/content-registry">{isTa ? 'சரிபார்க்கப்பட்ட தகவல் பதிவேடு (16 புலங்கள்)' : 'Verified Content Registry (16 Fields)'}</Link></li>
            <li><Link href="/accessibility">{isTa ? 'அணுகல்தன்மை & தரநிலைகள்' : 'Accessibility & Standards'}</Link></li>
          </ul>
          <div className="badge-row">
            <span className="std-badge" lang="en">WCAG 2.2 AAA</span>
            <span className="std-badge" lang="en">GIGW 3.0</span>
            <span className="std-badge" lang="en">IS 17802</span>
            <span className="std-badge" lang="en">RPwD 2016</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom__inner">
          <p>{t('footerDisclaimer')}</p>
          <p>{t('footerShortcuts')}</p>
        </div>
      </div>
    </footer>
  );
}
