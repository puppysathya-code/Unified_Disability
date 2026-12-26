'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useA11y } from '@/context/A11yContext';
import { DISTRICTS } from '@/data/districts';
import { RPWD_DISABILITIES } from '@/data/i18n';
import { AccessibleModal } from '@/components/AccessibleModal';
import {
  STATE_COMMISSIONERATE_CC,
  getPoliceUnitsForDistrict,
  getRoutingMode,
  isDistrictSpOrCopRank,
  resolveAuthorityEmails
} from '@/lib/complaintRouting';

interface PoliceStationOption {
  unitName: string;
  subDivision: string;
  station: string;
  officer: string;
  landline: string;
  mobile: string;
  email: string;
}

interface SeniorOfficerOption {
  unitName: string;
  rank: string;
  officer: string;
  place: string;
  contact: string;
  email: string;
  group: 'sp' | 'dsp';
}

interface FormErrors {
  district?: string;
  station?: string;
  complaintType?: string;
  disabilityType?: string;
  udidNumber?: string;
  incidentDate?: string;
  details?: string;
  name?: string;
  mobile?: string;
  whatsapp?: string;
}

const COMPLAINT_CATEGORIES = [
  { id: 'protection', en: 'Abuse / Violence / Harassment / Neglect (RPwD Sec. 7 & 92)', ta: 'வன்முறை / துன்புறுத்தல் / புறக்கணிப்பு (RPwD பிரிவு 7 & 92)' },
  { id: 'discrimination', en: 'Discrimination / Denial of Rights (RPwD Sec. 3)', ta: 'பாகுபாடு / உரிமை மறுப்பு (RPwD பிரிவு 3)' },
  { id: 'accessibility', en: 'Website / Building / Public Accessibility Barrier', ta: 'இணையதள / கட்டிட / பொது இட அணுகல்தன்மைத் தடை' },
  { id: 'scheme', en: 'Welfare Scheme Delay / Maintenance Grant Issue', ta: 'நலத்திட்டத் தாமதம் / பராமரிப்பு உதவித்தொகை புகார்' },
  { id: 'udid', en: 'UDID Card / Disability Certificate Issue', ta: 'UDID அட்டை / மாற்றுத்திறனாளி சான்றிதழ் புகார்' },
  { id: 'device', en: 'Assistive Device / Mobility Aid Request', ta: 'உதவி உபகரணம் / நடமாட்டக் கருவி கோரிக்கை' },
  { id: 'transport', en: 'Free Bus Travel / Public Transport Issue (G.O. 18)', ta: 'இலவசப் பேருந்து / போக்குவரத்துப் புகார் (அரசாணை 18)' },
  { id: 'legal', en: 'Police Protection / Legal Aid / FIR Request (Sec. 12)', ta: 'காவல் பாதுகாப்பு / சட்ட உதவி / FIR கோரிக்கை (பிரிவு 12)' }
];

export default function GrievancePage() {
  const { prefs, announce } = useA11y();
  const isTa = prefs.lang === 'ta';

  const todayIso = new Date().toISOString().slice(0, 10);

  // Section 1 & 2: District & Police Station + SP/DSP CC
  const [districtId, setDistrictId] = useState('');
  const [stations, setStations] = useState<PoliceStationOption[]>([]);
  const [seniorOfficers, setSeniorOfficers] = useState<SeniorOfficerOption[]>([]);
  const [selectedStateCcEmails, setSelectedStateCcEmails] = useState<string[]>(() =>
    STATE_COMMISSIONERATE_CC.map((c) => c.email)
  );
  const [selectedCcEmails, setSelectedCcEmails] = useState<string[]>([]);
  const [stationsLoading, setStationsLoading] = useState(false);
  const [selectedStationKey, setSelectedStationKey] = useState('');

  // Section 3: Complaint & Disability
  const [complaintType, setComplaintType] = useState('');
  const [disabilityType, setDisabilityType] = useState('');
  const [udidNumber, setUdidNumber] = useState('');

  // Section 4: Incident Details
  const [incidentDate, setIncidentDate] = useState(todayIso);
  const [incidentTime, setIncidentTime] = useState('');
  const [incidentLocation, setIncidentLocation] = useState('');
  const [details, setDetails] = useState('');

  // Section 5: Complainant Details
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [whatsappSameAsMobile, setWhatsappSameAsMobile] = useState(false);
  const [email, setEmail] = useState('');
  const [relationship, setRelationship] = useState('');
  const [address, setAddress] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [previewOpen, setPreviewOpen] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  const summaryRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedDistrict = useMemo(
    () => DISTRICTS.find((d) => d.id === districtId) || null,
    [districtId]
  );

  const selectedStation = useMemo(
    () => stations.find((s) => `${s.unitName}::${s.station}` === selectedStationKey) || null,
    [stations, selectedStationKey]
  );

  // Load cascading police stations AND SP/COP + DSP/ACP senior officers for selected district
  useEffect(() => {
    setSelectedStationKey('');
    setStations([]);
    setSeniorOfficers([]);
    setSelectedCcEmails([]);
    if (!selectedDistrict) return;

    let cancelled = false;
    const loadStationsAndOfficers = async () => {
      setStationsLoading(true);
      try {
        const unitsToQuery = getPoliceUnitsForDistrict(selectedDistrict.id, selectedDistrict.nameEn);

        const [stationResponses, officerResponses] = await Promise.all([
          Promise.all(
            unitsToQuery.map((u) =>
              fetch(`/api/police?tab=stations&unit=${encodeURIComponent(u)}&limit=250`, { cache: 'no-store' })
                .then((r) => (r.ok ? r.json() : null))
                .catch(() => null)
            )
          ),
          Promise.all(
            unitsToQuery.map((u) =>
              fetch(`/api/police?tab=officers&unit=${encodeURIComponent(u)}&onlyEmail=1&limit=100`, { cache: 'no-store' })
                .then((r) => (r.ok ? r.json() : null))
                .catch(() => null)
            )
          )
        ]);

        if (cancelled) return;
        const mergedStations: PoliceStationOption[] = [];
        for (const r of stationResponses) {
          if (r?.rows && Array.isArray(r.rows)) {
            for (const row of r.rows) mergedStations.push(row);
          }
        }
        setStations(mergedStations);

        // Deduplicate & keep district SP / COP officers only
        const seenEmail = new Set<string>();
        const mergedOfficers: SeniorOfficerOption[] = [];
        for (const r of officerResponses) {
          if (!r?.rows || !Array.isArray(r.rows)) continue;
          for (const o of r.rows) {
            const em = String(o.email || '').trim().toLowerCase();
            if (!em || !em.includes('@') || seenEmail.has(em)) continue;
            if (!isDistrictSpOrCopRank(o.rank)) continue;
            seenEmail.add(em);
            mergedOfficers.push({
              unitName: o.unitName,
              rank: o.rank,
              officer: o.officer,
              place: o.place,
              contact: o.contact,
              email: o.email,
              group: 'sp'
            });
          }
        }
        mergedOfficers.sort((a, b) => a.unitName.localeCompare(b.unitName));
        setSeniorOfficers(mergedOfficers);
        // Auto-select all district SP / COP emails by default
        setSelectedCcEmails(mergedOfficers.map((o) => o.email));
      } finally {
        if (!cancelled) setStationsLoading(false);
      }
    };
    loadStationsAndOfficers();
    return () => {
      cancelled = true;
    };
  }, [selectedDistrict]);

  const routingMode = getRoutingMode(complaintType);
  const isPriorityTrigger = routingMode === 'police-4';
  const isWelfareThreeTrigger = routingMode === 'welfare-3';

  const routing = useMemo(
    () =>
      resolveAuthorityEmails({
        district: selectedDistrict,
        stationEmail: selectedStation?.email || null,
        stationUnitName: selectedStation?.unitName || null,
        spOfficers: seniorOfficers,
        complaintType,
        selectedOptionalSpEmails: selectedCcEmails,
        selectedStateCcEmails
      }),
    [selectedDistrict, selectedStation, seniorOfficers, complaintType, selectedCcEmails, selectedStateCcEmails]
  );

  const toRecipientEmails = routing.toRecipients;
  const ccRecipientEmails = routing.ccRecipients;

  const handleComplaintTypeChange = (nextType: string) => {
    setComplaintType(nextType);
    const nextMode = getRoutingMode(nextType);
    if (nextMode === 'police-4') {
      setSelectedCcEmails(seniorOfficers.map((o) => o.email));
      announce(
        isTa
          ? 'முன்னுரிமை புகார் தூண்டப்பட்டது: 4 அதிகாரிகளுக்கும் (காவல் நிலையம், மாவட்ட ஆட்சியர், DDAWO, மாவட்ட SP / COP) நேரடி மின்னஞ்சல் (TO) தானாக அமைக்கப்பட்டது.'
          : 'Priority trigger activated: All 4 district authorities (Police Station, District Collector, DDAWO, and SP / COP) are now automatically mapped as primary TO recipients.'
      );
    } else if (nextMode === 'welfare-3') {
      setSelectedStateCcEmails(STATE_COMMISSIONERATE_CC.map((c) => c.email));
      setSelectedCcEmails([]);
      setErrors((prev) => ({ ...prev, station: undefined }));
      announce(
        isTa
          ? 'நலத்திட்ட புகார் தூண்டப்பட்டது: 3 அதிகாரிகளுக்கும் (DDAWO, மாவட்ட ஆட்சியர், மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம்) நேரடி மின்னஞ்சல் (TO) தானாக அமைக்கப்பட்டது. காவல் நிலையம் தேர்வு இப்போது விருப்பத்தேர்வு.'
          : 'Welfare routing activated: All 3 authorities (DDAWO, District Collector, and State Commissionerate) are now automatically mapped as primary TO recipients. Police Station selection is optional.'
      );
    } else {
      setSelectedStateCcEmails(STATE_COMMISSIONERATE_CC.map((c) => c.email));
      setSelectedCcEmails(seniorOfficers.map((o) => o.email));
    }
  };

  const toggleStateCcEmail = (em: string) => {
    if (isWelfareThreeTrigger) return; // Locked ON during welfare-3 complaints
    setSelectedStateCcEmails((prev) => (prev.includes(em) ? prev.filter((x) => x !== em) : [...prev, em]));
  };

  const toggleCcEmail = (em: string) => {
    if (isPriorityTrigger) return; // Locked ON during Sec. 7/92 or Sec. 12 priority complaints
    setSelectedCcEmails((prev) => (prev.includes(em) ? prev.filter((x) => x !== em) : [...prev, em]));
  };

  const spOfficers = useMemo(() => seniorOfficers.filter((o) => o.group === 'sp'), [seniorOfficers]);

  const totalCcOptionsCount =
    (isWelfareThreeTrigger ? 0 : STATE_COMMISSIONERATE_CC.length) +
    (isPriorityTrigger ? 0 : seniorOfficers.length);

  const buildComplaintText = (refId?: string | null) => {
    const cat = COMPLAINT_CATEGORIES.find((c) => c.id === complaintType);
    const dis = RPWD_DISABILITIES.find((d) => d.en === disabilityType);
    const dispatchLabel = isPriorityTrigger
      ? 'PRIORITY 4-AUTHORITY DISPATCH (RPwD Sec. 7 & 92 / Sec. 12)'
      : isWelfareThreeTrigger
        ? 'WELFARE 3-AUTHORITY DISPATCH (DDAWO, Collector, State Commissionerate)'
        : 'Standard Official Routing';
    const toLabel = isPriorityTrigger
      ? 'All 4 Authorities — Police Station, Collector, DDAWO, SP/COP'
      : isWelfareThreeTrigger
        ? 'All 3 Authorities — DDAWO, District Collector, State Commissionerate'
        : 'Official Emails';
    const ccLabel = isPriorityTrigger
      ? 'State Commissionerate'
      : isWelfareThreeTrigger
        ? 'Optional CC'
        : 'State Commissionerate / SP / COP';
    const lines = [
      `=== ${isTa ? 'மாற்றுத்திறனாளிகள் பாதுகாப்பு புகார்' : 'PwD PROTECTION COMPLAINT'} ===`,
      refId ? `Reference ID: ${refId}` : 'Status: Draft Preview',
      `Dispatch Mode: ${dispatchLabel}`,
      `To (${toLabel}): ${toRecipientEmails.join(', ') || 'Select District'}`,
      `CC (${ccLabel}): ${ccRecipientEmails.join(', ') || 'None selected'}`,
      '',
      `1. District: ${selectedDistrict ? `${selectedDistrict.nameEn} (${selectedDistrict.nameTa})` : '—'}`,
      `2. Police Station: ${selectedStation ? `${selectedStation.station} (${selectedStation.unitName}) ${selectedStation.email ? `| ${selectedStation.email}` : ''}` : '—'}`,
      `3. Complaint Type: ${cat ? `${cat.en} / ${cat.ta}` : '—'}`,
      `   Disability Type (RPwD Act 2016): ${dis ? `${dis.en} / ${dis.ta}` : '—'}`,
      `   UDID Number: ${udidNumber.trim() || 'Not provided'}`,
      `4. Incident Date: ${incidentDate || '—'}`,
      `   Incident Time: ${incidentTime || 'Not provided'}`,
      `   Incident Location: ${incidentLocation.trim() || 'Not provided'}`,
      `   Incident Description:`,
      `   ${details.trim() || '—'}`,
      '',
      `5. Complainant Name: ${name.trim() || '—'}`,
      `   Mobile Number: ${mobile.trim() || '—'}`,
      `   WhatsApp Number: ${(whatsappSameAsMobile ? mobile : whatsapp).trim() || 'Not provided'}`,
      `   Email: ${email.trim() || 'Not provided'}`,
      `   Relationship: ${relationship.trim() || 'Not provided'}`,
      `   Address: ${address.trim() || 'Not provided'}`,
      `   Evidence Files Selected (${files.length}): ${files.map((f) => `${f.name} (${Math.round(f.size / 1024)} KB)`).join(', ') || 'None'}`,
      '',
      '(Note: Attach selected evidence files manually inside your email client before sending.)'
    ];
    return lines.join('\n');
  };

  const buildMailtoHref = (refId?: string | null) => {
    const to = toRecipientEmails.join(',');
    const cc = ccRecipientEmails.join(',');
    const subject = encodeURIComponent(
      `[RPwD Complaint${refId ? ` ${refId}` : ''}] ${selectedDistrict?.nameEn || 'TN'} - ${name.trim() || 'Citizen'}`
    );
    const body = encodeURIComponent(buildComplaintText(refId).slice(0, 1500));
    return `mailto:${to}?${cc ? `cc=${encodeURIComponent(cc)}&` : ''}subject=${subject}&body=${body}`;
  };

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const arr = Array.from(incoming);
    setFiles((prev) => [...prev, ...arr].slice(0, 10));
    announce(isTa ? `${arr.length} கோப்புகள் இணைக்கப்பட்டன.` : `${arr.length} file(s) added.`);
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!districtId) next.district = isTa ? 'மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.' : 'Please select a district.';
    if (!isWelfareThreeTrigger && !selectedStationKey && stations.length > 0) {
      next.station = isTa ? 'காவல் நிலையத்தைத் தேர்ந்தெடுக்கவும்.' : 'Please select a police station.';
    }
    if (!complaintType) next.complaintType = isTa ? 'புகார் வகையைத் தேர்ந்தெடுக்கவும்.' : 'Please select a complaint category.';
    if (!disabilityType) next.disabilityType = isTa ? 'மாற்றுத்திறன் வகையைத் தேர்ந்தெடுக்கவும்.' : 'Please select disability type (RPwD Act 2016).';
    if (udidNumber.trim().replace(/\s+/g, '').length < 8) {
      next.udidNumber = isTa
        ? 'கட்டாயமான UDID அட்டை எண்ணை (குறைந்தது 8 எழுத்து/எண்கள்) உள்ளிடவும்.'
        : 'UDID Card Number is mandatory (enter at least 8 alphanumeric characters).';
    }
    if (!incidentDate) next.incidentDate = isTa ? 'சம்பவம் நடந்த தேதியை உள்ளிடவும்.' : 'Please select the incident date.';
    if (details.trim().length < 15) {
      next.details = isTa ? 'குறைந்தது 15 எழுத்துக்களில் புகார் விவரத்தை எழுதவும்.' : 'Please write at least 15 characters describing the incident.';
    }
    if (name.trim().length < 2) next.name = isTa ? 'புகாரளிப்பவர் பெயரை உள்ளிடவும்.' : 'Please enter your full legal name.';
    if (!/^[+]?[\d\s\-]{10,13}$/.test(mobile.trim())) {
      next.mobile = isTa ? 'செல்லுபடியாகும் 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்.' : 'Please enter a valid 10-digit mobile number.';
    }
    const effectiveWa = (whatsappSameAsMobile ? mobile : whatsapp).trim();
    if (effectiveWa && !/^[+]?[\d\s\-]{10,13}$/.test(effectiveWa)) {
      next.whatsapp = isTa ? 'செல்லுபடியாகும் 10 இலக்க வாட்ஸ்அப் எண்ணை உள்ளிடவும்.' : 'Please enter a valid 10-digit WhatsApp number.';
    }

    setErrors(next);
    const msgs = Object.values(next).filter(Boolean) as string[];
    if (msgs.length > 0) {
      announce((isTa ? 'பிழைகளைச் சரிசெய்யவும்: ' : 'Please fix errors: ') + msgs.join(' '), true);
      window.setTimeout(() => summaryRef.current?.focus(), 20);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    let ref = `TN-PWD-${districtId.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      const resp = await fetch('/api/complaint-dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          districtId,
          stationUnitName: selectedStation?.unitName || '',
          stationName: selectedStation?.station || '',
          complaintType,
          selectedOptionalSpEmails: selectedCcEmails,
          selectedStateCcEmails
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.referenceId) ref = data.referenceId;
      }
    } catch {
      // Fallback to client-generated reference ID if API call is unreachable
    } finally {
      setSubmitting(false);
    }
    setSubmittedRef(ref);
    announce(
      isPriorityTrigger
        ? isTa
          ? `முன்னுரிமை புகார் 4 அதிகாரிகளுக்கும் தயாரிக்கப்பட்டது. குறிப்பு எண்: ${ref}`
          : `Priority complaint prepared for all 4 district authorities. Reference ID: ${ref}`
        : isWelfareThreeTrigger
          ? isTa
            ? `நலத்திட்ட புகார் 3 அதிகாரிகளுக்கும் (DDAWO, மாவட்ட ஆட்சியர், மாநில ஆணையரகம்) தயாரிக்கப்பட்டது. குறிப்பு எண்: ${ref}`
            : `Welfare complaint prepared for all 3 authorities (DDAWO, Collector, State Commissionerate). Reference ID: ${ref}`
          : isTa
            ? `புகார் தயாரிக்கப்பட்டது. குறிப்பு எண்: ${ref}`
            : `Complaint prepared. Reference ID: ${ref}`
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      announce(isTa ? 'புகார் உரை நகலெடுக்கப்பட்டது.' : 'Complaint text copied to clipboard.');
      window.setTimeout(() => setCopiedText(false), 2000);
    } catch {
      announce(isTa ? 'நகலெடுக்க முடியவில்லை.' : 'Copy failed.');
    }
  };

  const handleDownloadTxt = (refId?: string | null) => {
    const blob = new Blob([buildComplaintText(refId)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${refId || 'TN-PWD-Complaint-Draft'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const errorEntries = Object.entries(errors).filter(([, m]) => !!m) as [keyof FormErrors, string][];

  return (
    <div className="container" style={{ paddingBlock: '1.75rem 3rem' }}>
      <div className="complaint-card-wrap">
        <div className="complaint-hero-card">
          <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(255,255,255,0.16)', border: '2px solid #F5B700', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#F5B700" strokeWidth="2.4">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <div style={{ flex: 1, minWidth: 240 }}>
            <h1 id="grievance-heading" tabIndex={-1} style={{ margin: '0 0 0.35rem', fontSize: 'clamp(1.4rem, 2.8vw, 2rem)', color: 'inherit' }}>
              {isTa ? 'மாற்றுத்திறனாளிகள் புகார் பதிவுப் படிவம்' : 'Persons with Disabilities Complaint Registration Form'}
            </h1>
            <p>
              {isTa
                ? 'அனைத்து விவரங்களையும் துல்லியமாக நிரப்பவும். உங்கள் புகார் சம்பந்தப்பட்ட மாவட்ட ஆட்சியர், நல அலுவலர் (DDAWO), காவல் நிலையம் ஆகியோருக்கும், மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம் (scd.tn@nic.in, scdatn@gmail.com) மற்றும் மாவட்ட SP / COP ஆகியோருக்கு மின்னஞ்சல் நகலுடன் (CC) உடனடியாக அனுப்பத் தயாரிக்கப்படும்.'
                : 'Fill in all details accurately. Your complaint is prepared with verified emails for the District Collector, DDAWO Officer, selected Police Station, and CC copy to the State Commissionerate (scd.tn@nic.in, scdatn@gmail.com) and District SP / COP.'}
            </p>
          </div>
          <a href="tel:112" className="btn btn--emergency">
            {isTa ? 'அவசர உதவி 112' : 'Emergency 112'}
          </a>
        </div>

        <div className="complaint-form-body">
          {submittedRef ? (
            <div className="callout callout--success" role="status" aria-live="polite">
              <h2>
                {isPriorityTrigger
                  ? isTa
                    ? 'முன்னுரிமை புகார் 4 அதிகாரிகளுக்கும் அனுப்பத் தயாரானது!'
                    : 'Priority Complaint Ready for All 4 District Authorities!'
                  : isWelfareThreeTrigger
                    ? isTa
                      ? 'புகார் 3 நலத்திட்ட அதிகாரிகளுக்கும் அனுப்பத் தயாரானது!'
                      : 'Complaint Ready for All 3 Welfare Authorities!'
                    : isTa
                      ? 'புகார் சமர்ப்பிப்புக்குத் தயாரானது!'
                      : 'Complaint Ready to Send!'}
              </h2>
              <p>
                <strong>{isTa ? 'குறிப்பு எண்:' : 'Reference ID:'}</strong>{' '}
                <code lang="en" style={{ fontSize: '1.1rem', fontWeight: 700 }}>{submittedRef}</code>
              </p>
              {isPriorityTrigger && (
                <p style={{ fontWeight: 700 }}>
                  {isTa
                    ? 'தூண்டுதல் வகை: RPwD பிரிவு 7 & 92 / பிரிவு 12 — கீழ்க்கண்ட 4 அதிகாரிகளுக்கும் நேரடிப் பெறுநராக (TO) மின்னஞ்சல் இணைக்கப்பட்டுள்ளது:'
                    : 'Priority Dispatch Trigger Active (RPwD Sec. 7 & 92 / Sec. 12) — All 4 authorities mapped as direct TO recipients:'}
                </p>
              )}
              {isWelfareThreeTrigger && (
                <p style={{ fontWeight: 700 }}>
                  {isTa
                    ? 'நலத்திட்ட புகார் தூண்டுதல் — கீழ்க்கண்ட 3 அதிகாரிகளுக்கும் நேரடிப் பெறுநராக (TO) மின்னஞ்சல் இணைக்கப்பட்டுள்ளது:'
                    : 'Welfare Dispatch Trigger Active — All 3 authorities mapped as direct TO recipients:'}
                </p>
              )}
              {isWelfareThreeTrigger ? (
                <ol style={{ margin: '0.4rem 0 0.75rem', paddingLeft: '1.3rem', fontSize: '0.94rem', display: 'grid', gap: '0.2rem' }}>
                  <li>
                    <strong>{isTa ? 'மாவட்ட மாற்றுத்திறனாளிகள் நல அலுவலர் (DDAWO):' : 'District Differently Abled Welfare Officer (DDAWO):'}</strong>{' '}
                    {routing.ddawoEmails.length > 0 ? <span lang="en">{routing.ddawoEmails.join(', ')}</span> : '—'}
                  </li>
                  <li>
                    <strong>{isTa ? 'மாவட்ட ஆட்சியர்:' : 'District Collector:'}</strong>{' '}
                    {routing.collectorEmail ? <span lang="en">{routing.collectorEmail}</span> : '—'}
                  </li>
                  <li>
                    <strong>{isTa ? 'மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம்:' : 'Commissionerate for Welfare of the Differently Abled (State Commissioner):'}</strong>{' '}
                    <span lang="en">{routing.stateCommissionerateEmails.join(', ')}</span>
                  </li>
                </ol>
              ) : (
                <ol style={{ margin: '0.4rem 0 0.75rem', paddingLeft: '1.3rem', fontSize: '0.94rem', display: 'grid', gap: '0.2rem' }}>
                  <li>
                    <strong>{isTa ? 'காவல் நிலையம்:' : 'Police Station:'}</strong>{' '}
                    {routing.policeStationEmails.length > 0 ? <span lang="en">{routing.policeStationEmails.join(', ')}</span> : (isTa ? 'மின்னஞ்சல் இல்லை' : 'Not listed')}
                  </li>
                  <li>
                    <strong>{isTa ? 'மாவட்ட ஆட்சியர்:' : 'District Collector:'}</strong>{' '}
                    {routing.collectorEmail ? <span lang="en">{routing.collectorEmail}</span> : '—'}
                  </li>
                  <li>
                    <strong>{isTa ? 'மாவட்ட நல அலுவலர் (DDAWO):' : 'District Differently Abled Welfare Officer (DDAWO):'}</strong>{' '}
                    {routing.ddawoEmails.length > 0 ? <span lang="en">{routing.ddawoEmails.join(', ')}</span> : '—'}
                  </li>
                  <li>
                    <strong>{isTa ? 'மாவட்ட காவல் கண்காணிப்பாளர் (SP / COP):' : 'Superintendent of Police (SP / COP):'}</strong>{' '}
                    {routing.spEmails.length > 0 ? <span lang="en">{routing.spEmails.join(', ')}</span> : '—'}{' '}
                    <em>({isPriorityTrigger ? (isTa ? 'நேரடி TO' : 'Direct TO') : (isTa ? 'CC' : 'CC')})</em>
                  </li>
                </ol>
              )}
              <p>
                <strong>{isTa ? 'பெறுநர் (TO):' : 'TO (Primary Recipients):'}</strong>{' '}
                <span lang="en">{toRecipientEmails.join(', ')}</span>
              </p>
              {ccRecipientEmails.length > 0 && (
                <p>
                  <strong>
                    {isPriorityTrigger
                      ? isTa
                        ? 'நகல் (CC — மாநில ஆணையரகம்):'
                        : 'CC (State Commissionerate):'
                      : isWelfareThreeTrigger
                        ? isTa
                          ? 'நகல் (CC — விருப்பத்தேர்வு):'
                          : 'CC (Optional):'
                        : isTa
                          ? 'நகல் (CC — மாநில ஆணையரகம் / SP / COP):'
                          : 'CC (State Commissionerate / SP / COP):'}
                  </strong>{' '}
                  <span lang="en">{ccRecipientEmails.join(', ')}</span>
                </p>
              )}
              <p className="field-hint">
                {isTa
                  ? 'குறிப்பு: இது உள்ளூர் Next.js தளம் என்பதால் நேரடி SMTP சேவையகம் இல்லை. கீழே உள்ள பொத்தானை அழுத்தி உங்கள் மின்னஞ்சல் செயலியில் அனுப்பவும் (இணைத்த ஆதாரக் கோப்புகளை மின்னஞ்சலில் மீண்டும் இணைக்கவும்).'
                  : 'Note: This local app does not store or transmit data through an external SMTP server. Use the button below to open your email client pre-addressed to all concerned officers (attach selected evidence files in your email app).'}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1rem' }}>
                <a href={buildMailtoHref(submittedRef)} className="btn btn--submit-blue">
                  {isTa ? 'மின்னஞ்சல் வழியாக அனுப்புக (Send Email)' : 'Open Pre-filled Email (Send)'}
                </a>
                <button type="button" className="btn btn--secondary" onClick={() => handleCopy(buildComplaintText(submittedRef))}>
                  {copiedText ? (isTa ? 'நகலெடுக்கப்பட்டது!' : 'Copied!') : isTa ? 'புகாரை நகலெடு' : 'Copy Complaint Text'}
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => handleDownloadTxt(submittedRef)}>
                  {isTa ? 'புகார் நகலைப் பதிவிறக்கு (.txt)' : 'Download Summary (.txt)'}
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => setSubmittedRef(null)}>
                  {isTa ? 'திருத்த / புதிய புகார்' : 'Edit / New Complaint'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '1.6rem' }}>
              {errorEntries.length > 0 && (
                <div ref={summaryRef} className="callout callout--danger" role="alert" tabIndex={-1}>
                  <h3>{isTa ? 'தயவுசெய்து பின்வரும் பிழைகளைச் சரிசெய்யவும்:' : 'Please correct the following errors:'}</h3>
                  <ul>
                    {errorEntries.map(([field, msg]) => (
                      <li key={field}>{msg}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Section 1 & 2 */}
              <section className="complaint-section" aria-labelledby="sec12-title">
                <h2 id="sec12-title" className="complaint-section__title">
                  {isTa ? '1. மாவட்டம் தேர்வு & 2. காவல் நிலையம் தேர்வு' : '1. Select District & 2. Select Police Station'}
                </h2>
                <div className="complaint-grid">
                  <div className="form-group">
                    <label htmlFor="c-district" className="form-label">
                      {isTa ? 'மாவட்டத்தைத் தேர்ந்தெடுக்கவும் *' : 'Select District *'}
                    </label>
                    <select
                      id="c-district"
                      className="form-control"
                      value={districtId}
                      onChange={(e) => setDistrictId(e.target.value)}
                      aria-invalid={!!errors.district}
                      required
                    >
                      <option value="">{isTa ? '-- மாவட்டத்தைத் தேர்வு செய்க --' : '-- Select District (All 38) --'}</option>
                      {DISTRICTS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {isTa ? `${d.nameTa} (${d.nameEn})` : `${d.nameEn} (${d.nameTa})`}
                        </option>
                      ))}
                    </select>
                    {errors.district && <p className="field-error">{errors.district}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="c-station" className="form-label">
                      {isWelfareThreeTrigger
                        ? isTa
                          ? 'காவல் நிலையத்தைத் தேர்ந்தெடுக்கவும் (விருப்பத்தேர்வு)'
                          : 'Select Police Station (Optional)'
                        : isTa
                          ? 'காவல் நிலையத்தைத் தேர்ந்தெடுக்கவும் *'
                          : 'Select Police Station *'}
                    </label>
                    <select
                      id="c-station"
                      className="form-control"
                      value={selectedStationKey}
                      onChange={(e) => setSelectedStationKey(e.target.value)}
                      disabled={!districtId || stationsLoading}
                      aria-invalid={!!errors.station}
                      required={!isWelfareThreeTrigger}
                    >
                      <option value="">
                        {!districtId
                          ? isTa ? '-- முதலில் மாவட்டத்தைத் தேர்வு செய்க --' : '-- Select a district first --'
                          : stationsLoading
                            ? isTa ? 'காவல் நிலையங்கள் ஏற்றப்படுகின்றன…' : 'Loading police stations…'
                            : isTa ? `-- காவல் நிலையத்தைத் தேர்வு செய்க (${stations.length}) --` : `-- Select Police Station (${stations.length}) --`}
                      </option>
                      {stations.map((s) => (
                        <option key={`${s.unitName}::${s.station}`} value={`${s.unitName}::${s.station}`}>
                          {s.station} ({s.unitName}){s.email ? ` — ${s.email}` : ''}
                        </option>
                      ))}
                    </select>
                    {errors.station && <p className="field-error">{errors.station}</p>}
                  </div>
                </div>

                <div className={isPriorityTrigger || isWelfareThreeTrigger ? 'callout callout--warning' : 'callout callout--success'} style={{ marginTop: '1rem', marginBottom: 0 }}>
                  {isPriorityTrigger && (
                    <p style={{ margin: '0 0 0.65rem', fontWeight: 700, fontSize: '0.94rem' }}>
                      {isTa
                        ? 'முன்னுரிமை புகார் தூண்டுதல் (RPwD பிரிவு 7 & 92 / பிரிவு 12): தேர்ந்தெடுக்கப்பட்ட மாவட்டத்தின் கீழ்க்காணும் 4 அதிகாரிகளுக்கும் ஒரே நேரத்தில் நேரடி மின்னஞ்சல் (TO) தானாக இணைக்கப்பட்டுள்ளது.'
                        : 'Priority Dispatch Trigger Active (RPwD Sec. 7 & 92 / Sec. 12): All 4 authorities below are automatically mapped as direct TO recipients for the selected district.'}
                    </p>
                  )}

                  {isWelfareThreeTrigger && (
                    <p style={{ margin: '0 0 0.65rem', fontWeight: 700, fontSize: '0.94rem' }}>
                      {isTa
                        ? 'நலத்திட்ட புகார் தூண்டுதல் (பாகுபாடு / அணுகல்தன்மை / நலத்திட்டம் / UDID / உதவி உபகரணம்): கீழ்க்காணும் 3 அதிகாரிகளுக்கும் ஒரே நேரத்தில் நேரடி மின்னஞ்சல் (TO) தானாக இணைக்கப்பட்டுள்ளது.'
                        : 'Welfare Dispatch Trigger Active (Discrimination / Accessibility / Scheme / UDID / Assistive Device): All 3 authorities below are automatically mapped as direct TO recipients.'}
                    </p>
                  )}

                  {selectedDistrict && isWelfareThreeTrigger && (
                    <div style={{ fontSize: '0.93rem' }}>
                      <strong>
                        {isTa
                          ? 'நேரடி மின்னஞ்சல் பெறுநர்கள் — 3 அதிகாரிகள் (TO):'
                          : 'Auto-Mapped 3 Official Authorities (Direct TO):'}
                      </strong>
                      <ol style={{ margin: '0.35rem 0 0', paddingLeft: '1.35rem', display: 'grid', gap: '0.25rem' }}>
                        <li>
                          <strong>{isTa ? 'மாவட்ட மாற்றுத்திறனாளிகள் நல அலுவலர் (DDAWO):' : 'District Differently Abled Welfare Officer (DDAWO):'}</strong>{' '}
                          {selectedDistrict.email && (
                            <a href={`mailto:${selectedDistrict.email}`} lang="en">{selectedDistrict.email}</a>
                          )}
                          {(selectedDistrict.additionalOffices || []).map((ext) => (
                            <React.Fragment key={ext.labelEn}>
                              {', '}
                              <span>{isTa ? ext.labelTa : ext.labelEn}: </span>
                              <a href={`mailto:${ext.email}`} lang="en">{ext.email}</a>
                            </React.Fragment>
                          ))}
                        </li>
                        <li>
                          <strong>{isTa ? 'மாவட்ட ஆட்சியர்:' : 'District Collector:'}</strong>{' '}
                          <a href={`mailto:${selectedDistrict.collectorEmail}`} lang="en">{selectedDistrict.collectorEmail}</a>
                        </li>
                        <li>
                          <strong>{isTa ? 'மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம்:' : 'Commissionerate for Welfare of the Differently Abled (State Commissioner):'}</strong>{' '}
                          <span lang="en">{STATE_COMMISSIONERATE_CC.map((c) => c.email).join(', ')}</span>{' '}
                          <strong style={{ fontSize: '0.82rem' }}>
                            [{isTa ? 'நேரடி TO — தானாக இணைப்பு' : 'Auto-included in TO'}]
                          </strong>
                        </li>
                      </ol>
                    </div>
                  )}

                  {selectedDistrict && !isWelfareThreeTrigger && (
                    <div style={{ fontSize: '0.93rem' }}>
                      <strong>
                        {isPriorityTrigger
                          ? isTa
                            ? 'நேரடி மின்னஞ்சல் பெறுநர்கள் — 4 அதிகாரிகள் (TO):'
                            : 'Auto-Mapped 4 Official Authorities (Direct TO):'
                          : isTa
                            ? 'அதிகாரப்பூர்வ மின்னஞ்சல் பெறுநர்கள் (TO) & SP/COP:'
                            : 'Verified 4-Authority District Mapping:'}
                      </strong>
                      <ol style={{ margin: '0.35rem 0 0', paddingLeft: '1.35rem', display: 'grid', gap: '0.25rem' }}>
                        <li>
                          <strong>{isTa ? 'காவல் நிலையம் (உள்ளூர் காவல்):' : 'Police Station (Local Police):'}</strong>{' '}
                          {selectedStation ? (
                            <>
                              {selectedStation.station}{' '}
                              {selectedStation.email ? (
                                <a href={`mailto:${selectedStation.email}`} lang="en">({selectedStation.email})</a>
                              ) : (
                                <span className="field-hint">({isTa ? 'மின்னஞ்சல் பட்டியலில் இல்லை' : 'No email listed'})</span>
                              )}
                            </>
                          ) : (
                            <span className="field-hint">{isTa ? 'மேலே காவல் நிலையத்தைத் தேர்வு செய்க' : 'Select a police station above'}</span>
                          )}
                        </li>
                        <li>
                          <strong>{isTa ? 'மாவட்ட ஆட்சியர்:' : 'District Collector:'}</strong>{' '}
                          <a href={`mailto:${selectedDistrict.collectorEmail}`} lang="en">{selectedDistrict.collectorEmail}</a>
                        </li>
                        <li>
                          <strong>{isTa ? 'மாவட்ட மாற்றுத்திறனாளிகள் நல அலுவலர் (DDAWO):' : 'District Differently Abled Welfare Officer (DDAWO):'}</strong>{' '}
                          {selectedDistrict.email && (
                            <a href={`mailto:${selectedDistrict.email}`} lang="en">{selectedDistrict.email}</a>
                          )}
                          {(selectedDistrict.additionalOffices || []).map((ext) => (
                            <React.Fragment key={ext.labelEn}>
                              {', '}
                              <span>{isTa ? ext.labelTa : ext.labelEn}: </span>
                              <a href={`mailto:${ext.email}`} lang="en">{ext.email}</a>
                            </React.Fragment>
                          ))}
                        </li>
                        <li>
                          <strong>{isTa ? 'மாவட்ட காவல் கண்காணிப்பாளர் (SP / COP):' : 'Superintendent of Police (SP / COP):'}</strong>{' '}
                          {routing.spEmails.length > 0 ? (
                            <>
                              <span lang="en">{routing.spEmails.join(', ')}</span>{' '}
                              <strong style={{ fontSize: '0.82rem' }}>
                                [{isPriorityTrigger ? (isTa ? 'நேரடி TO — தானாக இணைப்பு' : 'Auto-included in TO') : (isTa ? 'CC' : 'CC')}]
                              </strong>
                            </>
                          ) : (
                            <span className="field-hint">{isTa ? 'ஏற்றப்படுகிறது…' : 'Loading…'}</span>
                          )}
                        </li>
                      </ol>
                    </div>
                  )}

                  <div style={selectedDistrict ? { marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' } : {}}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <strong>
                        {isPriorityTrigger
                          ? isTa
                            ? `நகல் பெறுநர்கள் (CC — மாநில ஆணையரகம்: ${ccRecipientEmails.length}/${totalCcOptionsCount})`
                            : `CC Copies (State Commissionerate: ${ccRecipientEmails.length}/${totalCcOptionsCount})`
                          : isWelfareThreeTrigger
                            ? isTa
                              ? `கூடுதல் விருப்ப நகல் (CC — SP / COP: ${ccRecipientEmails.length}/${totalCcOptionsCount})`
                              : `Optional CC (SP / COP — not required for welfare complaints: ${ccRecipientEmails.length}/${totalCcOptionsCount})`
                            : isTa
                              ? `நகல் பெறுநர்கள் (CC — மாநில ஆணையரகம் / SP / COP: ${ccRecipientEmails.length}/${totalCcOptionsCount})`
                              : `CC Copies (State Commissionerate / SP / COP: ${ccRecipientEmails.length}/${totalCcOptionsCount})`}
                      </strong>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          style={{ minHeight: '30px', padding: '0.1rem 0.55rem', fontSize: '0.8rem' }}
                          onClick={() => {
                            setSelectedStateCcEmails(STATE_COMMISSIONERATE_CC.map((c) => c.email));
                            setSelectedCcEmails(seniorOfficers.map((o) => o.email));
                          }}
                        >
                          {isTa ? 'அனைத்தும் தேர்வு' : 'Select All'}
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          style={{ minHeight: '30px', padding: '0.1rem 0.55rem', fontSize: '0.8rem' }}
                          onClick={() => {
                            if (!isWelfareThreeTrigger) setSelectedStateCcEmails([]);
                            if (!isPriorityTrigger) setSelectedCcEmails([]);
                          }}
                        >
                          {isTa ? 'நீக்கு' : 'Clear'}
                        </button>
                      </div>
                    </div>

                    <div style={{ marginBottom: spOfficers.length > 0 ? '0.65rem' : 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.25rem' }}>
                        {isWelfareThreeTrigger
                          ? isTa
                            ? 'மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம் (நேரடி TO பெறுநராகப் பூட்டப்பட்டுள்ளது):'
                            : 'State Commissionerate (Welfare Trigger — locked as direct TO recipient):'
                          : isTa
                            ? 'மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம்:'
                            : 'State Commissionerate for Welfare of the Differently Abled:'}
                      </div>
                      <div style={{ display: 'grid', gap: '0.25rem' }}>
                        {STATE_COMMISSIONERATE_CC.map((c) => (
                          <label key={c.email} className="switch-row" style={{ minHeight: '28px', fontSize: '0.88rem' }}>
                            <input
                              type="checkbox"
                              checked={isWelfareThreeTrigger || selectedStateCcEmails.includes(c.email)}
                              disabled={isWelfareThreeTrigger}
                              onChange={() => toggleStateCcEmail(c.email)}
                            />
                            <span>
                              <strong>{isTa ? c.labelTa : c.labelEn}</strong> (<a href={`mailto:${c.email}`} lang="en">{c.email}</a>)
                              {isWelfareThreeTrigger && (
                                <span style={{ marginLeft: '0.4rem', fontWeight: 700, fontSize: '0.78rem' }}>
                                  ({isTa ? 'TO — கட்டாயம்' : 'TO — Required'})
                                </span>
                              )}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {spOfficers.length > 0 && (
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: '0.25rem' }}>
                          {isPriorityTrigger
                            ? isTa
                              ? 'SP / COP (முன்னுரிமை புகார் — நேரடி TO பெறுநராகப் பூட்டப்பட்டுள்ளது):'
                              : 'SP / COP (Priority Trigger — locked as direct TO recipient):'
                            : isTa
                              ? 'SP / COP (மாவட்ட காவல் கண்காணிப்பாளர் / ஆணையர்):'
                              : 'SP / COP (Superintendent / Commissioner of Police):'}
                        </div>
                        <div style={{ display: 'grid', gap: '0.25rem' }}>
                          {spOfficers.map((o) => (
                            <label key={o.email} className="switch-row" style={{ minHeight: '28px', fontSize: '0.88rem' }}>
                              <input
                                type="checkbox"
                                checked={isPriorityTrigger || selectedCcEmails.includes(o.email)}
                                disabled={isPriorityTrigger}
                                onChange={() => toggleCcEmail(o.email)}
                              />
                              <span>
                                <strong>{o.unitName}</strong> — {o.officer} (<span lang="en">{o.email}</span>)
                                {isPriorityTrigger && (
                                  <span style={{ marginLeft: '0.4rem', fontWeight: 700, fontSize: '0.78rem' }}>
                                    ({isTa ? 'TO — கட்டாயம்' : 'TO — Required'})
                                  </span>
                                )}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Section 3 */}
              <section className="complaint-section" aria-labelledby="sec3-title">
                <h2 id="sec3-title" className="complaint-section__title">
                  {isTa ? '3. புகார் மற்றும் ஊன வகை' : '3. Complaint & Disability Category'}
                </h2>
                <div className="complaint-grid">
                  <div className="form-group">
                    <label htmlFor="c-type" className="form-label">{isTa ? 'புகார் வகை *' : 'Complaint Type *'}</label>
                    <select
                      id="c-type"
                      className="form-control"
                      value={complaintType}
                      onChange={(e) => handleComplaintTypeChange(e.target.value)}
                      aria-invalid={!!errors.complaintType}
                      required
                    >
                      <option value="">{isTa ? '-- புகார் வகையைத் தேர்வு செய்க --' : '-- Select Complaint Type --'}</option>
                      {COMPLAINT_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>{isTa ? c.ta : c.en}</option>
                      ))}
                    </select>
                    <p className="field-hint">
                      {isTa
                        ? '• வன்முறை/துன்புறுத்தல் (பிரிவு 7 & 92) & காவல் பாதுகாப்பு/FIR (பிரிவு 12): 4 அதிகாரிகளுக்கும் (காவல் நிலையம், ஆட்சியர், DDAWO, SP/COP) நேரடி TO. • பாகுபாடு, அணுகல்தன்மை, நலத்திட்டம், UDID, உதவி உபகரணம்: 3 அதிகாரிகளுக்கும் (DDAWO, ஆட்சியர், மாநில ஆணையரகம்) நேரடி TO.'
                        : '• Sec. 7 & 92 / Sec. 12: direct TO to 4 authorities (Police Station, Collector, DDAWO, SP/COP). • Discrimination, Accessibility, Scheme, UDID, Assistive Device: direct TO to 3 authorities (DDAWO, Collector, State Commissionerate).'}
                    </p>
                    {isPriorityTrigger && (
                      <div className="callout callout--warning" role="status" style={{ marginTop: '0.5rem', marginBottom: 0, padding: '0.55rem 0.85rem', fontSize: '0.88rem' }}>
                        <strong>
                          {isTa
                            ? '✓ தானியங்கி 4-அதிகாரி மின்னஞ்சல் தூண்டுதல் செயலில் உள்ளது (காவல் நிலையம் + மாவட்ட ஆட்சியர் + DDAWO + SP/COP).'
                            : '✓ Auto-dispatch trigger active for all 4 authorities (Police Station + Collector + DDAWO + SP/COP).'}
                        </strong>
                      </div>
                    )}
                    {isWelfareThreeTrigger && (
                      <div className="callout callout--warning" role="status" style={{ marginTop: '0.5rem', marginBottom: 0, padding: '0.55rem 0.85rem', fontSize: '0.88rem' }}>
                        <strong>
                          {isTa
                            ? '✓ தானியங்கி 3-அதிகாரி மின்னஞ்சல் தூண்டுதல் செயலில் உள்ளது (DDAWO + மாவட்ட ஆட்சியர் + மாநில மாற்றுத்திறனாளிகள் நல ஆணையரகம்).'
                            : '✓ Auto-dispatch trigger active for all 3 authorities (DDAWO + District Collector + State Commissionerate).'}
                        </strong>
                      </div>
                    )}
                    {errors.complaintType && <p className="field-error">{errors.complaintType}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="c-disability" className="form-label">
                      {isTa ? 'மாற்றுத்திறன் வகை (RPwD ACT 2016) *' : 'Disability Type (RPwD Act 2016) *'}
                    </label>
                    <select
                      id="c-disability"
                      className="form-control"
                      value={disabilityType}
                      onChange={(e) => setDisabilityType(e.target.value)}
                      aria-invalid={!!errors.disabilityType}
                      required
                    >
                      <option value="">{isTa ? '-- மாற்றுத்திறன் வகையைத் தேர்வு செய்க --' : '-- Select Disability Type (21) --'}</option>
                      {RPWD_DISABILITIES.map((d) => (
                        <option key={d.en} value={d.en}>
                          {isTa ? `${d.ta} (${d.en})` : `${d.en} (${d.ta})`}
                        </option>
                      ))}
                    </select>
                    {errors.disabilityType && <p className="field-error">{errors.disabilityType}</p>}
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                  <label htmlFor="c-udid" className="form-label">
                    {isTa ? 'UDID அட்டை எண் / UNIQUE DISABILITY ID CARD NUMBER * (கட்டாயம்)' : 'UDID Card Number * (Mandatory)'}
                  </label>
                  <input
                    id="c-udid"
                    type="text"
                    className="form-control"
                    value={udidNumber}
                    onChange={(e) => setUdidNumber(e.target.value)}
                    placeholder={isTa ? 'எ.கா. TN2610120260012345' : 'e.g. TN2610120260012345'}
                    aria-invalid={!!errors.udidNumber}
                    required
                  />
                  {errors.udidNumber && <p className="field-error">{errors.udidNumber}</p>}
                  <p className="field-hint">
                    * Mandatory — Swavlamban Unique Disability ID (UDID) Card issued by Government of India / மத்திய அரசால் வழங்கப்பட்ட மாற்றுத்திறனாளி அடையாள அட்டை எண் கட்டாயம்.{' '}
                    <a href="https://www.swavlambancard.gov.in/" target="_blank" rel="noopener noreferrer">
                      swavlambancard.gov.in ↗
                    </a>
                  </p>
                </div>
              </section>

              {/* Section 4 */}
              <section className="complaint-section" aria-labelledby="sec4-title">
                <h2 id="sec4-title" className="complaint-section__title">
                  {isTa ? '4. சம்பவ விவரங்கள்' : '4. Incident Details'}
                </h2>
                <div className="complaint-grid">
                  <div className="form-group">
                    <label htmlFor="c-date" className="form-label">{isTa ? 'சம்பவம் நடந்த தேதி *' : 'Incident Date *'}</label>
                    <input
                      id="c-date"
                      type="date"
                      className="form-control"
                      value={incidentDate}
                      onChange={(e) => setIncidentDate(e.target.value)}
                      aria-invalid={!!errors.incidentDate}
                      required
                    />
                    {errors.incidentDate && <p className="field-error">{errors.incidentDate}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="c-time" className="form-label">
                      {isTa ? 'சம்பவம் நடந்த நேரம் (விருப்பத்தேர்வு)' : 'Incident Time (Optional)'}
                    </label>
                    <input
                      id="c-time"
                      type="time"
                      className="form-control"
                      value={incidentTime}
                      onChange={(e) => setIncidentTime(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                  <label htmlFor="c-location" className="form-label">
                    {isTa ? 'சம்பவம் நடந்த இடம் (விருப்பத்தேர்வு)' : 'Incident Location (Optional)'}
                  </label>
                  <input
                    id="c-location"
                    type="text"
                    className="form-control"
                    value={incidentLocation}
                    onChange={(e) => setIncidentLocation(e.target.value)}
                    placeholder="e.g. Bus Stand Road, Thanjavur Town"
                  />
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                  <label htmlFor="c-details" className="form-label">
                    {isTa ? 'புகார் விவரம் (விரிவாக எழுதவும்) *' : 'Detailed Complaint Description *'}
                  </label>
                  <textarea
                    id="c-details"
                    className="form-control"
                    rows={5}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Write detailed incident description here..."
                    aria-invalid={!!errors.details}
                    required
                  />
                  {errors.details && <p className="field-error">{errors.details}</p>}
                </div>
              </section>

              {/* Section 5 */}
              <section className="complaint-section" aria-labelledby="sec5-title">
                <h2 id="sec5-title" className="complaint-section__title">
                  {isTa ? '5. புகாரளிப்பவர் விவரங்கள்' : '5. Complainant Details'}
                </h2>
                <div className="complaint-grid">
                  <div className="form-group">
                    <label htmlFor="c-name" className="form-label">{isTa ? 'புகாரளிப்பவர் பெயர் *' : 'Complainant Full Name *'}</label>
                    <input
                      id="c-name"
                      type="text"
                      className="form-control"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Legal Name"
                      aria-invalid={!!errors.name}
                      required
                    />
                    {errors.name && <p className="field-error">{errors.name}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="c-mobile" className="form-label">{isTa ? 'கைபேசி எண் *' : 'Mobile Number *'}</label>
                    <input
                      id="c-mobile"
                      type="tel"
                      className="form-control"
                      autoComplete="tel"
                      value={mobile}
                      onChange={(e) => {
                        setMobile(e.target.value);
                        if (whatsappSameAsMobile) setWhatsapp(e.target.value);
                      }}
                      placeholder="10-digit Mobile Number"
                      aria-invalid={!!errors.mobile}
                      required
                    />
                    {errors.mobile && <p className="field-error">{errors.mobile}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="c-whatsapp" className="form-label">
                      {isTa ? 'வாட்ஸ்அப் எண் / WhatsApp Number (விருப்பத்தேர்வு)' : 'WhatsApp Number (Optional)'}
                    </label>
                    <input
                      id="c-whatsapp"
                      type="tel"
                      className="form-control"
                      value={whatsappSameAsMobile ? mobile : whatsapp}
                      disabled={whatsappSameAsMobile}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder={isTa ? '10 இலக்க வாட்ஸ்அப் எண்' : '10-digit WhatsApp Number'}
                      aria-invalid={!!errors.whatsapp}
                    />
                    <label className="switch-row" style={{ minHeight: '28px', fontSize: '0.84rem', marginTop: '0.35rem' }}>
                      <input
                        type="checkbox"
                        checked={whatsappSameAsMobile}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setWhatsappSameAsMobile(checked);
                          if (checked) setWhatsapp(mobile);
                        }}
                      />
                      <span>{isTa ? 'கைபேசி எண்ணே எனது வாட்ஸ்அப் எண்' : 'Same as Mobile Number'}</span>
                    </label>
                    {errors.whatsapp && <p className="field-error">{errors.whatsapp}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="c-email" className="form-label">
                      {isTa ? 'மின்னஞ்சல் முகவரி (விருப்பத்தேர்வு)' : 'Email Address (Optional)'}
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      className="form-control"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="c-rel" className="form-label">
                      {isTa ? 'பாதிக்கப்பட்டவருடனான உறவு (விருப்பத்தேர்வு)' : 'Relationship to Victim (Optional)'}
                    </label>
                    <input
                      id="c-rel"
                      type="text"
                      className="form-control"
                      value={relationship}
                      onChange={(e) => setRelationship(e.target.value)}
                      placeholder="Self / Parent / Guardian / Advocate"
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                  <label htmlFor="c-addr" className="form-label">{isTa ? 'முகவரி (விருப்பத்தேர்வு)' : 'Address (Optional)'}</label>
                  <input
                    id="c-addr"
                    type="text"
                    className="form-control"
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Door No, Street Name, Village/City, Pincode"
                  />
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                  <label htmlFor="c-files" className="form-label">
                    {isTa
                      ? 'ஆவணங்கள் / புகைப்படங்கள் / ஆடியோ / வீடியோ பதிவேற்றம் (விருப்பத்தேர்வு)'
                      : 'Upload Supporting Documents / Photos / Audio / Video (Optional)'}
                  </label>
                  <div
                    className={`upload-dropzone${dragOver ? ' is-dragover' : ''}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInputRef.current?.click(); } }}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      addFiles(e.dataTransfer.files);
                    }}
                  >
                    <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <strong>
                      {isTa
                        ? 'ஆதார ஆவணங்களைப் பதிவேற்ற இங்கே கிளிக் செய்யவும் அல்லது இழுத்து விடவும்'
                        : 'Click here or drag & drop supporting evidence files'}
                    </strong>
                    <span className="field-hint">
                      {isTa
                        ? 'புகைப்படங்கள், ஆடியோ பதிவுகள், வீடியோக்கள் மற்றும் PDF ஆவணங்கள் ஆதரிக்கப்படுகின்றன'
                        : 'Supports Images, Audio recordings, Videos, and PDF documents (max 10 files)'}
                    </span>
                    <input
                      ref={fileInputRef}
                      id="c-files"
                      type="file"
                      multiple
                      accept="image/*,audio/*,video/*,application/pdf"
                      className="sr-only"
                      onChange={(e) => addFiles(e.target.files)}
                    />
                  </div>
                  {files.length > 0 && (
                    <ul className="file-chip-list">
                      {files.map((f, idx) => (
                        <li key={`${f.name}-${idx}`} className="file-chip">
                          <span>{f.name} ({Math.max(1, Math.round(f.size / 1024))} KB)</span>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            style={{ minHeight: '30px', padding: '0.1rem 0.55rem' }}
                            onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                          >
                            {isTa ? 'நீக்கு' : 'Remove'}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>

              {/* Big Action Buttons matching Screenshots 4 & 5 */}
              <div className="complaint-actions">
                <button
                  type="button"
                  className="btn btn--dark-preview"
                  onClick={() => setPreviewOpen(true)}
                >
                  {isTa ? 'புகாரை முன்னோட்டம் காண்க (View Complaint)' : 'View Complaint Preview'}
                </button>
                <button type="submit" className="btn btn--submit-blue" disabled={submitting}>
                  {submitting
                    ? isTa
                      ? 'தயாரிக்கப்படுகிறது…'
                      : 'Preparing Dispatch…'
                    : isTa
                      ? 'புகாரைச் சமர்ப்பிக்க / Submit Complaint'
                      : 'Submit Complaint'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* 24x7 Emergency & Quick Directory Cards */}
      <div className="grid grid--2" style={{ marginTop: '1.75rem' }}>
        <section className="card" aria-labelledby="emg-card-heading">
          <h2 id="emg-card-heading" className="card__title">
            {isTa ? '24×7 அவசர உதவி எண்கள்' : '24×7 Emergency Helplines'}
          </h2>
          <dl className="dl-grid" style={{ gap: '0.55rem' }}>
            <div className="dl-row" style={{ justifyContent: 'space-between' }}>
              <dt>{isTa ? 'காவல்துறை அவசர உதவி:' : 'Police Emergency:'}</dt>
              <dd><a href="tel:112" style={{ color: 'var(--danger)', fontWeight: 700 }} lang="en">112 / 100</a></dd>
            </div>
            <div className="dl-row" style={{ justifyContent: 'space-between' }}>
              <dt>{isTa ? 'மருத்துவ உதவி எண்:' : 'Medical Helpline:'}</dt>
              <dd><a href="tel:104" style={{ fontWeight: 700 }} lang="en">104</a></dd>
            </div>
            <div className="dl-row" style={{ justifyContent: 'space-between' }}>
              <dt>{isTa ? 'குழந்தைகள் உதவி எண்:' : 'Childline:'}</dt>
              <dd><a href="tel:1098" style={{ color: 'var(--success)', fontWeight: 700 }} lang="en">1098</a></dd>
            </div>
            <div className="dl-row" style={{ justifyContent: 'space-between' }}>
              <dt>{isTa ? 'மாற்றுத்திறனாளி நல உதவி:' : 'State Disability Helpline:'}</dt>
              <dd><a href="tel:18004250111" style={{ fontWeight: 700 }} lang="en">1800-425-0111</a></dd>
            </div>
            <div className="dl-row" style={{ justifyContent: 'space-between' }}>
              <dt>{isTa ? 'வீடியோ / சைகை மொழி உதவி:' : 'Video / Sign Language:'}</dt>
              <dd><a href="tel:9700799993" style={{ fontWeight: 700 }} lang="en">97007-99993</a></dd>
            </div>
            <div className="dl-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.35rem' }}>
              <dt>{isTa ? 'மாநில ஆணையரகம் மின்னஞ்சல்:' : 'State Commissionerate Email:'}</dt>
              <dd style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.15rem' }}>
                <a href="mailto:scd.tn@nic.in" style={{ fontWeight: 700 }} lang="en">scd.tn@nic.in</a>
                <a href="mailto:scdatn@gmail.com" style={{ fontWeight: 700 }} lang="en">scdatn@gmail.com</a>
              </dd>
            </div>
          </dl>
        </section>

        <section className="card" aria-labelledby="quick-law-heading">
          <h2 id="quick-law-heading" className="card__title">
            {isTa ? 'விரைவு இணைப்புகள் & சட்டம்' : 'Quick Links & RPwD Act 2016'}
          </h2>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.45rem' }}>
            <li><Link href="/rights">{isTa ? 'RPwD சட்டம் 2016 பிரிவுகள் 3, 4, 7, 12 & 92' : 'RPwD Act 2016 Sections 3, 4, 7, 12 & 92'}</Link></li>
            <li><Link href="/districts">{isTa ? 'மாவட்ட அடைவு (38 மாவட்டங்கள் & ஆட்சியர்/அலுவலர் மின்னஞ்சல்)' : 'District Directory (38 Collector & DDAWO Emails)'}</Link></li>
            <li><Link href="/police">{isTa ? 'காவல் நிலைய மின்னஞ்சல் பட்டியல் (1,807 நிலையங்கள்)' : 'Police Station Email Directory (1,807 Stations)'}</Link></li>
            <li><Link href="/udid-stats">{isTa ? 'UDID புள்ளிவிவரம் (3,755 பதிவுகள்)' : 'UDID Live Statistics (3,755 Rows)'}</Link></li>
          </ul>
        </section>
      </div>

      {/* Preview Modal */}
      <AccessibleModal
        open={previewOpen}
        title={isTa ? 'புகார் முன்னோட்டம் (Complaint Preview)' : 'Complaint Preview'}
        onClose={() => setPreviewOpen(false)}
      >
        <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'inherit', fontSize: '0.94rem', background: 'var(--surface-alt)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
          {buildComplaintText(submittedRef)}
        </pre>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1rem' }}>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => handleCopy(buildComplaintText(submittedRef))}>
            {copiedText ? (isTa ? 'நகலானது!' : 'Copied!') : isTa ? 'புகாரை நகலெடு' : 'Copy Text'}
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => handleDownloadTxt(submittedRef)}>
            {isTa ? '.txt பதிவிறக்கு' : 'Download .txt'}
          </button>
          {toRecipientEmails.length > 0 && (
            <a href={buildMailtoHref(submittedRef)} className="btn btn--gold btn--sm">
              {isTa ? 'மின்னஞ்சல் திற (mailto)' : 'Open in Email App'}
            </a>
          )}
        </div>
      </AccessibleModal>
    </div>
  );
}
