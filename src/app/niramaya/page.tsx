'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';

type AppType = 'new' | 'renew';
type PayCat = 'Non-BPL' | 'BPL' | 'Legal Guardianship';

const FEES: Record<AppType, Record<PayCat, number>> = {
  new: { 'Non-BPL': 500, BPL: 250, 'Legal Guardianship': 0 },
  renew: { 'Non-BPL': 250, BPL: 50, 'Legal Guardianship': 0 }
};

export default function NiramayaPage() {
  const { prefs, t } = useA11y();
  const isTa = prefs.lang === 'ta';

  const [appType, setAppType] = useState<AppType>('new');
  const [category, setCategory] = useState<PayCat>('Non-BPL');
  const fee = FEES[appType][category];

  return (
    <>
      <div className="page-header">
        <div className="container">
          <span className="badge badge--success" style={{ marginBottom: '0.5rem' }}>
            {isTa ? 'தேசிய அறக்கட்டளை (இந்திய அரசு)' : 'The National Trust — Govt. of India'}
          </span>
          <h1 id="niramaya-heading" tabIndex={-1}>
            {isTa
              ? 'நிராமயா மருத்துவக் காப்பீட்டுத் திட்டம் (Niramaya Health Insurance)'
              : 'Niramaya Health Insurance Scheme — Enrolment Guide & Fee Calculator'}
          </h1>
          <p>
            {isTa
              ? 'ஆட்டிசம், மூளை முடக்குவாதம், அறிவுசார் மற்றும் பல்வகை மாற்றுத்திறனாளிகளுக்கான அதிகாரப்பூர்வ மருத்துவக் காப்பீட்டுப் பதிவு வழிகாட்டி (thenationaltrust.in/auth/Niramaya/HTML/new4.php).'
              : 'Official bilingual guide for the Niramaya Health Insurance Scheme covering Autism, Cerebral Palsy, Intellectual Disability, and Multiple Disabilities.'}
          </p>
          <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <a
              href="https://thenationaltrust.in/auth/Niramaya/HTML/new4.php"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary"
            >
              {isTa ? 'அதிகாரப்பூர்வ நிராமயா விண்ணப்பப் படிவம்' : 'Open Official Niramaya Enrolment Form'}
              <span className="sr-only"> {t('openExternalNote')}</span>
            </a>
            <a
              href="https://thenationaltrust.in/auth/Niramaya/HTML/consent_guide.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--gold"
            >
              {isTa ? 'UDID Consent வழிகாட்டி (PDF)' : 'UDID Consent Guide (PDF)'}
              <span className="sr-only"> {t('openExternalNote')}</span>
            </a>
            <a
              href="https://swavlambancard.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--secondary"
            >
              {isTa ? 'UDID தளம் (swavlambancard.gov.in)' : 'Open UDID Portal'}
            </a>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Mandatory Consent Notice */}
        <div className="callout callout--warning" role="note">
          <h2>
            {isTa
              ? 'முக்கிய அறிவிப்பு: UDID Data Sharing Consent கட்டாயம்!'
              : 'Important Notice: UDID Data Sharing Consent Required First'}
          </h2>
          <p>
            {isTa
              ? 'விண்ணப்பத்தைத் தொடங்கும் முன் UDID தளத்தில் (swavlambancard.gov.in) உள்நுழைந்து UDID Data Sharing Consent வழங்கவும். அனுமதி வழங்காமல் உங்கள் UDID விவரங்களைச் சரிபார்க்கவோ விண்ணப்பத்தைத் தொடரவோ முடியாது.'
              : 'Before starting your Niramaya application, log in to the UDID Portal and provide your UDID Data Sharing Consent. Without this consent, your UDID details cannot be verified and the application cannot proceed.'}
          </p>
          <p style={{ marginBottom: 0 }}>
            {isTa
              ? 'குறிப்பு: சில நேரங்களில் UDID API பராமரிப்பு (maintenance) பணியில் இருந்தால், சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.'
              : 'Tip: If the National Trust form displays a temporary UDID API maintenance notice, retry later after keeping your UDID Data Sharing Consent enabled.'}
          </p>
        </div>

        {/* Interactive Fee Calculator + Official Fee Table */}
        <div className="grid grid--2" style={{ marginBottom: '1.75rem', alignItems: 'start' }}>
          <section className="card" aria-labelledby="fee-calc-heading">
            <h2 id="fee-calc-heading" className="card__title">
              {isTa ? 'நிராமயா கட்டணக் கணக்கீட்டாளர் (Fee Calculator)' : 'Official Fee Calculator'}
            </h2>
            <div className="form-group" style={{ marginBottom: '0.85rem' }}>
              <label htmlFor="nira-app-type" className="form-label">
                {isTa ? 'பயனாளி வகை (Beneficiary Type)' : 'Beneficiary Type'}
              </label>
              <select
                id="nira-app-type"
                className="form-control"
                value={appType}
                onChange={(e) => setAppType(e.target.value as AppType)}
              >
                <option value="new">{isTa ? 'புதிய பயனாளி (New Beneficiary)' : 'New Beneficiary'}</option>
                <option value="renew">{isTa ? 'தற்போதுள்ள பயனாளி (Renewal / புதுப்பித்தல்)' : 'Existing Beneficiary (Renewal)'}</option>
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label htmlFor="nira-cat" className="form-label">
                {isTa ? 'கட்டணப் பிரிவு (Payment Category)' : 'Payment Category'}
              </label>
              <select
                id="nira-cat"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value as PayCat)}
              >
                <option value="Non-BPL">Non-BPL</option>
                <option value="BPL">BPL (Below Poverty Line)</option>
                <option value="Legal Guardianship">
                  {isTa ? 'சட்டப்பூர்வப் பாதுகாவலர் (இயற்கை பெற்றோர் அல்லாதோர்)' : 'Legal Guardian (Other than Natural Parents)'}
                </option>
              </select>
            </div>
            <div className="callout callout--success" style={{ marginBottom: 0 }} role="status" aria-live="polite">
              <p style={{ margin: 0, fontSize: '1.15rem' }}>
                <strong>{isTa ? 'செலுத்த வேண்டிய கட்டணம்:' : 'Official Fee Amount:'}</strong>{' '}
                <strong style={{ fontSize: '1.5rem' }} lang="en">₹{fee}</strong>
                {fee === 0 ? ` (${isTa ? 'இலவசம்' : 'Free'})` : ''}
              </p>
              {category !== 'Non-BPL' && (
                <p className="field-hint" style={{ marginTop: '0.35rem' }}>
                  {category === 'BPL'
                    ? isTa ? 'BPL சான்றிதழ் பதிவேற்றம் தேவை.' : 'BPL proof document upload required.'
                    : isTa ? 'சட்டப்பூர்வப் பாதுகாவலர் சான்றிதழ் பதிவேற்றம் தேவை.' : 'Legal Guardianship Certificate upload required.'}
                </p>
              )}
            </div>
          </section>

          <section className="card" aria-labelledby="fee-table-heading">
            <h2 id="fee-table-heading" className="card__title">
              {isTa ? 'அதிகாரப்பூர்வ கட்டண அட்டவணை' : 'Official Fee Structure'}
            </h2>
            <div className="table-wrap">
              <table className="data-table" style={{ minWidth: 'unset' }}>
                <thead>
                  <tr>
                    <th scope="col">{isTa ? 'பிரிவு' : 'Category'}</th>
                    <th scope="col">{isTa ? 'புதிய பதிவு' : 'New'}</th>
                    <th scope="col">{isTa ? 'புதுப்பித்தல்' : 'Renewal'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Non-BPL</th>
                    <td lang="en"><strong>₹500</strong></td>
                    <td lang="en"><strong>₹250</strong></td>
                  </tr>
                  <tr>
                    <th scope="row">BPL</th>
                    <td lang="en"><strong>₹250</strong></td>
                    <td lang="en"><strong>₹50</strong></td>
                  </tr>
                  <tr>
                    <th scope="row">{isTa ? 'சட்டப்பூர்வப் பாதுகாவலர்' : 'Legal Guardian'}</th>
                    <td lang="en"><strong>₹0 ({isTa ? 'இலவசம்' : 'Free'})</strong></td>
                    <td lang="en"><strong>₹0 ({isTa ? 'இலவசம்' : 'Free'})</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="field-hint" style={{ marginTop: '0.65rem' }}>
              {isTa
                ? 'உள்ளடக்கப்பட்ட 4 தேசிய அறக்கட்டளை மாற்றுத்திறன்கள்: ஆட்டிசம், மூளை முடக்குவாதம், அறிவுசார் மாற்றுத்திறன், பல்வகை மாற்றுத்திறன்.'
                : 'Covers 4 National Trust disabilities: Autism, Cerebral Palsy, Intellectual Disability (Mental Retardation), and Multiple Disabilities.'}
            </p>
          </section>
        </div>

        {/* Step-by-Step Enrolment Checklist matching new4.php */}
        <section className="section" style={{ paddingTop: 0 }} aria-labelledby="nira-steps-heading">
          <h2 id="nira-steps-heading">
            {isTa ? 'விண்ணப்பிக்கும் படிப்படியான வழிகாட்டி (new4.php படிவம்)' : 'Step-by-Step Enrolment Checklist (Official Form Sections)'}
          </h2>
          <ol className="steps-list">
            <li>
              <div>
                <h3>{isTa ? '1. UDID Data Sharing Consent வழங்கவும்' : '1. Enable UDID Data Sharing Consent'}</h3>
                <p>{isTa ? 'swavlambancard.gov.in தளத்தில் உள்நுழைந்து தரவுப் பகிர்வு அனுமதியை இயக்கவும்.' : 'Log in to swavlambancard.gov.in and enable data sharing consent (required before validation).'}</p>
              </div>
            </li>
            <li>
              <div>
                <h3>{isTa ? '2. பயனாளி வகை & தனிப்பட்ட விவரங்கள்' : '2. Beneficiary Type & UDID Validation'}</h3>
                <p>{isTa ? 'புதிய பயனாளி / புதுப்பித்தல் (Application ID) தேர்வு செய்து UDID எண் மற்றும் பிறந்த தேதியை சரிபார்க்கவும். புகைப்படம், பெயர், தந்தை பெயர், மாற்றுத்திறன் வகை & சதவீதம் தானாக வரும்.' : 'Choose New Beneficiary or Existing Beneficiary (Renewal with Application ID). Enter UDID / Enrolment Number & Date of Birth to auto-fill Photo, Name, Father’s Name, Disability Type, % & Gender.'}</p>
              </div>
            </li>
            <li>
              <div>
                <h3>{isTa ? '3. தொடர்பு முகவரி (தமிழ்நாடு & 38 மாவட்டங்கள்)' : '3. Correspondence Details'}</h3>
                <p>{isTa ? 'முழு முகவரி, மின்னஞ்சல், மாநிலம் (Tamil Nadu), மாவட்டம், PIN குறியீடு மற்றும் அலைபேசி எண்ணை நிரப்பவும்.' : 'Enter Address, Email, State (Tamil Nadu), District, PIN Code, and Mobile Number.'}</p>
              </div>
            </li>
            <li>
              <div>
                <h3>{isTa ? '4. வங்கி விவரங்கள் (சொந்த அல்லது கூட்டுக் கணக்கு மட்டும்)' : '4. Bank Details (Own or Joint Account Only)'}</h3>
                <p>{isTa ? 'வங்கிப் பெயர், கணக்கு எண், IFSC குறியீடு, வங்கி இணைத்த அலைபேசி எண் மற்றும் பாஸ்புக் / காசோலை நகலைப் பதிவேற்றவும்.' : 'Only beneficiary’s own account or joint account is accepted. Provide Bank Name, Account Number, IFSC Code, Bank-linked Mobile No., and upload Passbook / Cheque Copy.'}</p>
              </div>
            </li>
            <li>
              <div>
                <h3>{isTa ? '5. கட்டணம் & WhatsApp e-Card பெறுதல்' : '5. Fee Payment & WhatsApp e-Card'}</h3>
                <p>{isTa ? 'கட்டணப் பிரிவைத் தேர்வு செய்து விண்ணப்பத்தைச் சமர்ப்பிக்கவும். "Get e-Card on WhatsApp" விருப்பம் மூலம் e-Card பெறலாம்.' : 'Select Payment Category, confirm fee amount, verify all details, and opt in to “Get e-Card on WhatsApp”.'}</p>
              </div>
            </li>
          </ol>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1rem' }}>
          <Link href="/schemes" className="btn btn--secondary">{t('navSchemes')}</Link>
          <Link href="/districts" className="btn btn--secondary">{t('navDistricts')}</Link>
          <Link href="/udid-stats" className="btn btn--secondary">{t('navUdidStats')}</Link>
        </div>
      </div>
    </>
  );
}
