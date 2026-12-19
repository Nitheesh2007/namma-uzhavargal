import { useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  Download,
  Instagram,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import AboutSection from './components/AboutSection';
import AdminDashboard from './components/AdminDashboard';
import AgricultureModules from './components/AgricultureModules';
import CommunitySections from './components/CommunitySections';
import ContactSection from './components/ContactSection';
import CropCalendarSection from './components/CropCalendarSection';
import CropLoanSection from './components/CropLoanSection';
import DistrictSelect from './components/DistrictSelect';
import FarmerServicesSection from './components/FarmerServicesSection';
import HeroSection from './components/HeroSection';
import LaunchDetailsSection from './components/LaunchDetailsSection';
import MarketPricesSection from './components/MarketPricesSection';
import Navbar from './components/Navbar';
import PestAlertsSection from './components/PestAlertsSection';
import PlaceSelect from './components/PlaceSelect';
import VerifiedInfoDashboard from './components/VerifiedInfoDashboard';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { generateRegistrationPoster } from './utils/poster';

const ADMIN_CONTACT = {
  name: 'Nitheesh Yuvaraj',
  nameTa: 'நித்தீஷ் யுவராஜ்',
  phone: '9344828072',
  instagramUrl: 'https://www.instagram.com/namma_uzhavargal?dmpr=OWRzeHlxMWttZjlx',
  instagramHandle: '@namma_uzhavargal',
};

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const copy = {
  en: {
    joinKicker: 'JOIN OUR COMMUNITY',
    formTitle: 'Become a part of நம்ம உழவர்கள்',
    formText: 'Register your details to stay connected with our community and download your official supporter poster.',
    liveCountLabel: 'supporters already joined',
    trustNote: 'Your mobile number and email are kept private and never shown on your downloadable poster.',
    name: 'Full name',
    mobile: 'Mobile number',
    email: 'Email ID (Optional)',
    emailHint: 'Optional — share your email if you would like future updates and community details.',
    district: 'District',
    village: 'Village / Town / Constituency',
    namePh: 'Enter your full name',
    mobilePh: '10-digit mobile number',
    emailPh: 'you@example.com (optional)',
    districtPh: 'Type first letter to search district...',
    villagePh: 'Search constituency, town or type your village...',
    submit: 'Submit registration',
    submitting: 'Submitting...',
    privacyNote: 'By submitting, you agree to be contacted regarding நம்ம உழவர்கள் community updates.',
    success: 'Thank you for supporting agriculture!',
    successText:
      'Welcome to நம்ம உழவர்கள்! Your official supporter poster is ready below — download and share it proudly.',
    posterGenerating: 'Generating your personalized poster...',
    downloadPoster: 'Download Poster (PNG)',
    registerAnother: 'Register another person',
    tabRegister: 'New Registration',
    tabPosterLookup: 'Download Poster',
    lookupKicker: 'Already registered? Enter your mobile number or email ID to download your official poster anytime.',
    lookupInputLabel: 'Registered Mobile Number or Email ID',
    lookupInputPh: '10-digit mobile number or email ID',
    lookupInputHint: 'Use the exact mobile number or email ID you provided when registering.',
    lookupSubmit: 'Find & Generate Poster',
    lookupSearching: 'Finding your registration...',
    lookupInvalid: 'Please enter a valid 10-digit mobile number or email address.',
    lookupNotFound: 'No registration found for this mobile number or email ID. Please check or submit a new registration.',
    lookupError: 'Could not retrieve your registration right now. Please try again.',
    posterRetrievedSuccess: 'Your registration poster is ready!',
    posterRetrievedText: 'Here is your official நம்ம உழவர்கள் supporter poster — download and share it proudly.',
    searchAnother: 'Find another poster',
    duplicateLookupCta: 'Download your existing poster →',
    duplicate: 'This mobile number is already registered.',
    invalidEmail: 'Please enter a valid email address or leave the email field empty.',
    required: 'Please complete all required fields correctly.',
    config: 'Website setup is not complete yet. Please connect the Supabase database first.',
    footer: 'Together for farmers. Together for agriculture.',
  },
  ta: {
    joinKicker: 'சமூகத்தில் இணையுங்கள்',
    formTitle: 'நம்ம உழவர்களுடன் இணையுங்கள்',
    formText: 'உங்கள் விவரங்களைப் பதிவு செய்து அதிகாரப்பூர்வ பதிவு போஸ்டரைப் பதிவிறக்கம் செய்யுங்கள்.',
    liveCountLabel: 'பேர் இதுவரை இணைந்துள்ளனர்',
    trustNote: 'உங்கள் கைபேசி எண் மற்றும் மின்னஞ்சல் பாதுகாப்பாக வைக்கப்படும்; போஸ்டரில் வெளியிடப்படாது.',
    name: 'முழுப் பெயர்',
    mobile: 'கைபேசி எண்',
    email: 'மின்னஞ்சல் (விரும்பினால்)',
    emailHint: 'எதிர்கால அறிவிப்புகள் மற்றும் விவரங்களைப் பெற விரும்பினால் மின்னஞ்சலை உள்ளிடலாம்.',
    district: 'மாவட்டம்',
    village: 'கிராமம் / நகரம் / தொகுதி',
    namePh: 'உங்கள் பெயரை உள்ளிடுங்கள்',
    mobilePh: '10 இலக்க கைபேசி எண்',
    emailPh: 'you@example.com (விரும்பினால்)',
    districtPh: 'முதல் எழுத்தைத் தட்டச்சு செய்து தேடவும்...',
    villagePh: 'தொகுதி, நகரம் அல்லது உங்கள் கிராமத்தைத் தேடவும்...',
    submit: 'பதிவுசெய்யவும்',
    submitting: 'பதிவாகிறது...',
    privacyNote: 'சமூக செயல்பாடுகள் மற்றும் அறிவிப்புகள் தொடர்பாக தொடர்பு கொள்ள சம்மதிக்கிறேன்.',
    success: 'விவசாயத்தை ஆதரித்ததற்கு மிக்க நன்றி!',
    successText:
      'நம்ம உழவர்கள் இயக்கத்திற்கு நல்வரவு! உங்கள் தனிப்பட்ட பதிவு போஸ்டர் கீழே தயாராக உள்ளது — பதிவிறக்கிப் பகிரவும்.',
    posterGenerating: 'உங்கள் பதிவு போஸ்டர் உருவாக்கப்படுகிறது...',
    downloadPoster: 'போஸ்டரை பதிவிறக்கவும் (PNG)',
    registerAnother: 'மற்றொருவரைப் பதிவு செய்யவும்',
    tabRegister: 'புதிய பதிவு',
    tabPosterLookup: 'போஸ்டர் பதிவிறக்கம்',
    lookupKicker: 'ஏற்கனவே பதிவு செய்தவரா? உங்கள் கைபேசி எண் அல்லது மின்னஞ்சலை உள்ளிட்டு எப்போது வேண்டுமானாலும் போஸ்டரை பதிவிறக்கலாம்.',
    lookupInputLabel: 'பதிவு செய்த கைபேசி எண் அல்லது மின்னஞ்சல்',
    lookupInputPh: '10 இலக்க கைபேசி எண் அல்லது மின்னஞ்சல்',
    lookupInputHint: 'பதிவு செய்யும் போது நீங்கள் வழங்கிய கைபேசி எண் அல்லது மின்னஞ்சலை உள்ளிடவும்.',
    lookupSubmit: 'போஸ்டரை உருவாக்கு',
    lookupSearching: 'பதிவு விவரம் தேடப்படுகிறது...',
    lookupInvalid: 'சரியான 10 இலக்க கைபேசி எண் அல்லது மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
    lookupNotFound: 'இந்த கைபேசி எண் அல்லது மின்னஞ்சலில் பதிவு எதுவும் கிடைக்கவில்லை. சரிபார்க்கவும் அல்லது புதிய பதிவைச் செய்யவும்.',
    lookupError: 'தற்போது பதிவு விவரங்களைப் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    posterRetrievedSuccess: 'உங்கள் பதிவு போஸ்டர் தயார்!',
    posterRetrievedText: 'உங்கள் அதிகாரப்பூர்வ நம்ம உழவர்கள் பதிவு போஸ்டர் கீழே தயாராக உள்ளது — பதிவிறக்கிப் பகிரவும்.',
    searchAnother: 'மற்றொரு போஸ்டரைத் தேடவும்',
    duplicateLookupCta: 'ஏற்கனவே உள்ள போஸ்டரைப் பதிவிறக்கவும் →',
    duplicate: 'இந்த கைபேசி எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது.',
    invalidEmail: 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும் அல்லது காலியாக விடவும்.',
    required: 'அனைத்து தேவையான விவரங்களையும் சரியாக நிரப்பவும்.',
    config: 'இணையதள அமைப்பு இன்னும் முடிக்கப்படவில்லை. முதலில் Supabase தரவுத்தளத்தை இணைக்கவும்.',
    footer: 'உழவர்களுக்காக ஒன்றிணைவோம். விவசாயத்திற்காக ஒன்றிணைவோம்.',
  },
};

function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function Home({ lang, registrationCount, onRegistrationSuccess }) {
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setShowBackTop(window.scrollY > 520);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <main className="nu-public-main">
      <HeroSection lang={lang} registrationCount={registrationCount} />
      <AboutSection lang={lang} />
      <VerifiedInfoDashboard lang={lang} />
      <MarketPricesSection lang={lang} />
      <CropLoanSection lang={lang} />
      <CropCalendarSection lang={lang} />
      <PestAlertsSection lang={lang} />
      <FarmerServicesSection lang={lang} />
      <CommunitySections lang={lang} />
      <AgricultureModules lang={lang} />

      <section className="join-section section" id="join">
        <Registration
          lang={lang}
          registrationCount={registrationCount}
          onRegistrationSuccess={onRegistrationSuccess}
        />
      </section>

      <ContactSection lang={lang} adminContact={ADMIN_CONTACT} />
      <LaunchDetailsSection lang={lang} />

      <button
        type="button"
        className={showBackTop ? 'back-to-top visible' : 'back-to-top'}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={lang === 'ta' ? 'மேலே செல்லவும்' : 'Back to top'}
        title={lang === 'ta' ? 'மேலே செல்லவும்' : 'Back to top'}
      >
        <ArrowUp size={18} />
      </button>
    </main>
  );
}

function normalizeLookupIdentifier(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return { valid: false, value: '' };
  if (trimmed.includes('@')) {
    const lower = trimmed.toLowerCase();
    if (lower.length > 254 || !EMAIL_REGEX.test(lower)) {
      return { valid: false, value: '' };
    }
    return { valid: true, value: lower };
  }
  let digits = trimmed.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return { valid: false, value: '' };
  }
  return { valid: true, value: digits };
}

function Registration({ lang, registrationCount, onRegistrationSuccess }) {
  const t = copy[lang];
  const [mode, setMode] = useState('register');
  const [form, setForm] = useState({
    full_name: '',
    mobile_number: '',
    email: '',
    district: '',
    village: '',
  });
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [duplicateMobile, setDuplicateMobile] = useState('');
  const [lookupIdentifier, setLookupIdentifier] = useState('');
  const [lookupStatus, setLookupStatus] = useState('idle');
  const [lookupError, setLookupError] = useState('');
  const [posterSource, setPosterSource] = useState('registered');
  const [registeredMember, setRegisteredMember] = useState(null);
  const [posterUrl, setPosterUrl] = useState('');
  const [posterBusy, setPosterBusy] = useState(false);

  const update = (e) => {
    const { name, value } = e.target;
    setDuplicateMobile('');
    let nextVal = value;
    if (name === 'mobile_number') {
      let digits = value.replace(/\D/g, '');
      if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
      else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
      nextVal = digits.slice(0, 10);
    }
    setForm((prev) => ({
      ...prev,
      [name]: nextVal,
    }));
  };

  useEffect(() => {
    if (!registeredMember) return;
    let cancelled = false;
    setPosterBusy(true);
    generateRegistrationPoster({ ...registeredMember, lang })
      .then((url) => {
        if (!cancelled) {
          setPosterUrl(url);
          setPosterBusy(false);
        }
      })
      .catch(() => {
        if (!cancelled) setPosterBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [registeredMember, lang]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setStatus('idle');
    setRegisteredMember(null);
    setPosterUrl('');
    setMessage('');
    setDuplicateMobile('');
    setLookupError('');
    setLookupStatus('idle');
  }

  async function submit(e) {
    e.preventDefault();
    const trimmedEmail = form.email.trim().toLowerCase();
    const clean = {
      full_name: form.full_name.trim(),
      mobile_number: form.mobile_number.replace(/\D/g, ''),
      email: trimmedEmail || null,
      district: form.district.trim(),
      village: form.village.trim(),
    };

    if (
      clean.full_name.length < 2 ||
      clean.full_name.length > 100 ||
      !/^[6-9]\d{9}$/.test(clean.mobile_number) ||
      clean.district.length < 2 ||
      clean.district.length > 80 ||
      clean.village.length < 2 ||
      clean.village.length > 100
    ) {
      setMessage(t.required);
      setStatus('error');
      return;
    }

    if (clean.email && (clean.email.length > 254 || !EMAIL_REGEX.test(clean.email))) {
      setMessage(t.invalidEmail);
      setStatus('error');
      return;
    }

    if (!isSupabaseConfigured) {
      setMessage(t.config);
      setStatus('error');
      return;
    }

    setStatus('loading');
    setMessage('');
    setDuplicateMobile('');
    try {
      const { error } = await supabase.from('farmer_registrations').insert(clean);
      if (error) {
        if (error.code === '23505') {
          setMessage(t.duplicate);
          setDuplicateMobile(clean.mobile_number);
        } else {
          setMessage(error.message || 'Registration failed. Please try again.');
        }
        setStatus('error');
        return;
      }

      const nextCount = await onRegistrationSuccess();
      setPosterSource('registered');
      setRegisteredMember({
        full_name: clean.full_name,
        district: clean.district,
        village: clean.village,
        memberNumber: nextCount,
        createdAt: new Date().toISOString(),
      });
      setStatus('success');
      setForm({ full_name: '', mobile_number: '', email: '', district: '', village: '' });
    } catch (err) {
      setMessage(err?.message || 'Registration failed. Please try again.');
      setStatus('error');
    }
  }

  async function submitLookup(e) {
    e.preventDefault();
    const parsed = normalizeLookupIdentifier(lookupIdentifier);
    if (!parsed.valid) {
      setLookupError(t.lookupInvalid);
      setLookupStatus('error');
      return;
    }
    if (!isSupabaseConfigured) {
      setLookupError(t.config);
      setLookupStatus('error');
      return;
    }

    setLookupStatus('loading');
    setLookupError('');
    try {
      const { data, error: rpcError } = await supabase.rpc('get_registration_for_poster', {
        p_identifier: parsed.value,
      });
      if (rpcError) {
        setLookupError(rpcError.message || t.lookupError);
        setLookupStatus('error');
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      if (!row || !row.full_name) {
        setLookupError(t.lookupNotFound);
        setLookupStatus('error');
        return;
      }

      setPosterSource('retrieved');
      setRegisteredMember({
        full_name: row.full_name,
        district: row.district,
        village: row.village,
        memberNumber: row.member_number,
        createdAt: row.created_at,
      });
      setStatus('success');
      setLookupStatus('idle');
    } catch (err) {
      setLookupError(err?.message || t.lookupError);
      setLookupStatus('error');
    }
  }

  function resetSuccess() {
    setStatus('idle');
    setRegisteredMember(null);
    setPosterUrl('');
  }

  const safeFileSlug = (registeredMember?.full_name || 'member')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return (
    <div className="registration-wrap">
      <div className="registration-copy">
        <div className="section-kicker">{t.joinKicker}</div>
        <h2>{t.formTitle}</h2>
        <p>{t.formText}</p>

        <div className="registration-counter-card">
          <div className="counter-badge-icon">
            <Award size={22} />
          </div>
          <div>
            <strong>
              {registrationCount === null ? '—' : registrationCount.toLocaleString('en-IN')}
            </strong>
            <span>{t.liveCountLabel}</span>
          </div>
        </div>

        <div className="trust-line">
          <ShieldCheck size={19} />
          <span>{t.trustNote}</span>
        </div>
      </div>

      <div className="form-card">
        <div className="form-mode-tabs" role="tablist" aria-label="Registration options">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'form-mode-tab active' : 'form-mode-tab'}
            onClick={() => switchMode('register')}
          >
            <UserPlus size={15} />
            {t.tabRegister}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'lookup'}
            className={mode === 'lookup' ? 'form-mode-tab active' : 'form-mode-tab'}
            onClick={() => switchMode('lookup')}
          >
            <Download size={15} />
            {t.tabPosterLookup}
          </button>
        </div>

        {status === 'success' ? (
          <div className="success-state">
            <div className="success-icon">
              <CheckCircle2 size={34} />
            </div>
            <h3>{posterSource === 'retrieved' ? t.posterRetrievedSuccess : t.success}</h3>
            <p>{posterSource === 'retrieved' ? t.posterRetrievedText : t.successText}</p>

            <div className="poster-preview-wrap">
              {posterBusy || !posterUrl ? (
                <div className="poster-loading">{t.posterGenerating}</div>
              ) : (
                <img
                  src={posterUrl}
                  alt="Namma Uzhavargal Registration Poster"
                  className="poster-preview-img"
                />
              )}
            </div>

            <div className="success-actions">
              {posterUrl && (
                <a
                  href={posterUrl}
                  download={`namma-uzhavargal-${safeFileSlug || 'poster'}.png`}
                  className="button primary"
                >
                  <Download size={18} />
                  {t.downloadPoster}
                </a>
              )}
              <button type="button" className="button secondary" onClick={resetSuccess}>
                {posterSource === 'retrieved' ? t.searchAnother : t.registerAnother}
              </button>
            </div>
          </div>
        ) : mode === 'lookup' ? (
          <form onSubmit={submitLookup} className="lookup-form">
            <p className="lookup-intro">{t.lookupKicker}</p>
            <div className="form-grid">
              <label className="full-span">
                <span className="label-with-icon">
                  <Search size={14} />
                  {t.lookupInputLabel}
                </span>
                <input
                  type="text"
                  name="lookup_identifier"
                  value={lookupIdentifier}
                  onChange={(e) => {
                    setLookupIdentifier(e.target.value);
                    if (lookupError) setLookupError('');
                  }}
                  placeholder={t.lookupInputPh}
                  autoComplete="off"
                  required
                  maxLength={254}
                />
                <small className="field-hint">{t.lookupInputHint}</small>
              </label>
            </div>

            {lookupError && (
              <div className={lookupStatus === 'error' ? 'form-message error' : 'form-message'}>
                {lookupError}
              </div>
            )}

            <button
              type="submit"
              className="button primary submit-button"
              disabled={lookupStatus === 'loading'}
            >
              {lookupStatus === 'loading' ? t.lookupSearching : t.lookupSubmit}
              <Download size={18} />
            </button>
          </form>
        ) : (
          <form onSubmit={submit}>
            <div className="form-grid">
              <label>
                {t.name}
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={update}
                  placeholder={t.namePh}
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                />
              </label>

              <label>
                {t.mobile}
                <input
                  name="mobile_number"
                  value={form.mobile_number}
                  onChange={update}
                  placeholder={t.mobilePh}
                  inputMode="numeric"
                  minLength={10}
                  maxLength={10}
                  required
                />
              </label>

              <label className="full-span">
                <span className="label-with-icon">
                  <Mail size={14} />
                  {t.email}
                </span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={update}
                  placeholder={t.emailPh}
                  autoComplete="email"
                  maxLength={254}
                />
                <small className="field-hint">{t.emailHint}</small>
              </label>

              <div className="field-group full-span">
                <label htmlFor="district-input">{t.district}</label>
                <DistrictSelect
                  id="district-input"
                  value={form.district}
                  onChange={(district) => setForm((prev) => ({ ...prev, district }))}
                  placeholder={t.districtPh}
                  lang={lang}
                  required
                />
              </div>

              <div className="field-group full-span">
                <label htmlFor="place-input">{t.village}</label>
                <PlaceSelect
                  id="place-input"
                  district={form.district}
                  value={form.village}
                  onChange={(village) => setForm((prev) => ({ ...prev, village }))}
                  placeholder={t.villagePh}
                  lang={lang}
                  required
                />
              </div>
            </div>

            {message && (
              <div className={status === 'error' ? 'form-message error' : 'form-message'}>
                <span>{message}</span>
                {duplicateMobile && (
                  <button
                    type="button"
                    className="inline-action-btn"
                    onClick={() => {
                      const mobile = duplicateMobile;
                      switchMode('lookup');
                      setLookupIdentifier(mobile);
                    }}
                  >
                    {t.duplicateLookupCta}
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              className="button primary submit-button"
              disabled={status === 'loading'}
            >
              {status === 'loading' ? t.submitting : t.submit}
              <ArrowRight size={18} />
            </button>
            <p className="privacy-note">{t.privacyNote}</p>
          </form>
        )}
      </div>
    </div>
  );
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('nu_theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage access errors
  }
  return 'light';
}

export default function App() {
  const [lang, setLang] = useState('ta');
  const [theme, setTheme] = useState(getInitialTheme);
  const [registrationCount, setRegistrationCount] = useState(null);
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem('nu_theme', theme);
    } catch {
      // ignore storage access errors
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#08140e' : '#0c3b2e');
    }
  }, [theme]);

  async function fetchRegistrationCount() {
    if (!isSupabaseConfigured || !supabase) return null;
    try {
      const { data, error } = await supabase.rpc('get_registration_count');
      if (!error && data !== null && data !== undefined) {
        const total = Number(data);
        if (Number.isFinite(total)) {
          setRegistrationCount(total);
          return total;
        }
      }
    } catch {
      // ignore transient network failure
    }
    return null;
  }

  useEffect(() => {
    fetchRegistrationCount();
    function handleVisibilityOrFocus() {
      if (document.visibilityState !== 'hidden') {
        fetchRegistrationCount();
      }
    }
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    const intervalId = window.setInterval(fetchRegistrationCount, 30000);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(intervalId);
    };
  }, []);

  async function handleRegistrationSuccess() {
    const fresh = await fetchRegistrationCount();
    if (typeof fresh === 'number') return fresh;
    let next = 1;
    setRegistrationCount((prev) => {
      next = (prev ?? 0) + 1;
      return next;
    });
    return next;
  }

  return (
    <MotionConfig reducedMotion="user">
      <ScrollToHash />
      {!isAdminRoute && (
        <Navbar lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
      )}
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Home
                lang={lang}
                registrationCount={registrationCount}
                onRegistrationSuccess={handleRegistrationSuccess}
              />
              <footer className="nu-footer">
                <div className="nu-container nu-footer-grid">
                  <div className="nu-footer-brand">
                    <img src="/logo.jpg" alt="நம்ம உழவர்கள்" />
                    <div>
                      <strong>நம்ம உழவர்கள் | NAMMA UZHAVARGAL</strong>
                      <p>{copy[lang].footer}</p>
                    </div>
                  </div>

                  <div className="nu-footer-links">
                    <a href="#verified-live">{lang === 'ta' ? 'வானிலை & தகவல்கள்' : 'Live Agri Info'}</a>
                    <a href="#daily-prices">{lang === 'ta' ? 'மாவட்ட விலைகள்' : 'District Prices'}</a>
                    <a href="#crop-loan">{lang === 'ta' ? 'பயிர்க் கடன்' : 'Crop Loans'}</a>
                    <a href="#crop-calendar">{lang === 'ta' ? 'பயிர் அட்டவணை' : 'Crop Calendar'}</a>
                    <a href="#farmer-services">{lang === 'ta' ? 'உழவர் சேவைகள்' : 'Farmer Services'}</a>
                    <a href="#pest-alerts">{lang === 'ta' ? 'பூச்சி எச்சரிக்கை' : 'Pest Alerts'}</a>
                    <a href="#join">{lang === 'ta' ? 'உறுப்பினராக' : 'Join Community'}</a>
                  </div>

                  <div className="nu-footer-meta">
                    <div className="nu-footer-contact-row">
                      <span>{lang === 'ta' ? ADMIN_CONTACT.nameTa : ADMIN_CONTACT.name}</span>
                      <a href={`tel:+91${ADMIN_CONTACT.phone}`}>
                        <Phone size={13} /> +91 {ADMIN_CONTACT.phone}
                      </a>
                      <a
                        href={ADMIN_CONTACT.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Instagram size={13} /> {ADMIN_CONTACT.instagramHandle}
                      </a>
                    </div>
                    <div className="nu-footer-copy">
                      © {new Date().getFullYear()} Namma Uzhavargal · Tamil Nadu AgriTech Community Platform
                    </div>
                  </div>
                </div>
              </footer>
            </>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminDashboard
              lang={lang}
              setLang={setLang}
              theme={theme}
              setTheme={setTheme}
              onRegistrationDeleted={fetchRegistrationCount}
            />
          }
        />
        <Route
          path="*"
          element={
            <main className="nu-auth-page">
              <div className="nu-auth-card">
                <h1>Page not found</h1>
                <Link to="/" className="nu-btn-primary">
                  Return home
                </Link>
              </div>
            </main>
          }
        />
      </Routes>
    </MotionConfig>
  );
}
