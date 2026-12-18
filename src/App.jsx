import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  Download,
  HeartHandshake,
  Instagram,
  Languages,
  Leaf,
  Mail,
  Menu,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  Sprout,
  Sun,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import AdminEmailSender from './components/AdminEmailSender';
import AdminLaunchDetails from './components/AdminLaunchDetails';
import AdminModules from './components/AdminModules';
import AgricultureModules from './components/AgricultureModules';
import CommunitySections from './components/CommunitySections';
import DistrictSelect from './components/DistrictSelect';
import LaunchDetailsSection from './components/LaunchDetailsSection';
import PlaceSelect from './components/PlaceSelect';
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
    navHome: 'Home',
    navAbout: 'About',
    navUpdates: 'Updates',
    navSchemes: 'Schemes',
    navEvents: 'Events',
    navModules: 'Agri Hub',
    navJoin: 'Join Us',
    navContact: 'Contact',
    heroTag: 'Together for Farmers • Unity • Rights • Progress',
    heroTitle: 'Together, let’s strengthen the hands that feed us.',
    heroText:
      'A community movement built to support farmers, share useful agricultural knowledge, and unite people for a stronger farming future.',
    join: 'Join the community',
    learn: 'Our purpose',
    statMembers: 'Total Registrations',
    aboutKicker: 'WHO WE ARE',
    aboutTitle: 'Our purpose',
    aboutText:
      'நம்ம உழவர்கள் brings farmers, supporters, and well-wishers together to encourage agriculture, exchange ideas, and create meaningful opportunities.',
    valuesTitle: 'What brings us together',
    v1: 'Support farmers',
    v1Desc: 'Standing beside farming families with community solidarity and practical guidance.',
    v2: 'Share knowledge',
    v2Desc: 'Exchanging sustainable practices, crop updates, and helpful resources.',
    v3: 'Build connections',
    v3Desc: 'Uniting supporters across every district of Tamil Nadu under one movement.',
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
    contactKicker: 'CONNECT WITH US',
    contactTitle: 'Community Coordinator & Updates',
    contactText:
      'Have questions, ideas, or want to collaborate on farmer welfare initiatives? Reach out directly to our coordinator or follow us on Instagram.',
    coordinatorRole: 'Admin & Community Coordinator',
    callLabel: 'Call / WhatsApp',
    instaLabel: 'Official Instagram',
    followInsta: 'Follow @namma_uzhavargal',
    footer: 'Together for farmers. Together for agriculture.',
    admin: 'Admin',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeToLight: 'Switch to light theme',
    themeToDark: 'Switch to dark theme',
  },
  ta: {
    navHome: 'முகப்பு',
    navAbout: 'எங்களைப் பற்றி',
    navUpdates: 'தகவல்கள்',
    navSchemes: 'திட்டங்கள்',
    navEvents: 'நிகழ்வுகள்',
    navModules: 'வேளாண் மையம்',
    navJoin: 'இணையுங்கள்',
    navContact: 'தொடர்பு',
    heroTag: 'ஒற்றுமை • உரிமை • முன்னேற்றம்',
    heroTitle: 'உழவர்களை உயர்த்த ஒன்றிணைவோம்.',
    heroText:
      'விவசாயிகளுக்கு ஆதரவளிக்கவும், பயனுள்ள தகவல்களைப் பகிரவும், விவசாயத்தின் எதிர்காலத்திற்காக மக்களை ஒன்றிணைக்கவும் உருவாக்கப்பட்ட ஒரு சமூக இயக்கம்.',
    join: 'எங்களுடன் இணையுங்கள்',
    learn: 'மேலும் அறிக',
    statMembers: 'மொத்த பதிவுகள்',
    aboutKicker: 'எங்கள் அடையாளம்',
    aboutTitle: 'எங்கள் நோக்கம்',
    aboutText:
      'நம்ம உழவர்கள் என்பது விவசாயிகள், ஆதரவாளர்கள் மற்றும் நலன் விரும்பிகளை ஒன்றிணைத்து விவசாயத்தை ஊக்குவிக்கவும், கருத்துகளைப் பகிரவும், பயனுள்ள வாய்ப்புகளை உருவாக்கவும் செயல்படும் ஒரு முயற்சி.',
    valuesTitle: 'நம்மை ஒன்றிணைப்பவை',
    v1: 'உழவர்களுக்கு ஆதரவு',
    v1Desc: 'விவசாயக் குடும்பங்களுக்கு சமூக ஒற்றுமையுடன் துணை நிற்றல்.',
    v2: 'அறிவைப் பகிர்தல்',
    v2Desc: 'பயனுள்ள வேளாண் தகவல்கள் மற்றும் அனுபவங்களைப் பரிமாறுதல்.',
    v3: 'ஒற்றுமையை வளர்த்தல்',
    v3Desc: 'தமிழ்நாட்டின் அனைத்து மாவட்டங்களிலும் உழவர் ஆதரவாளர்களை இணைத்தல்.',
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
    contactKicker: 'தொடர்பு கொள்ள',
    contactTitle: 'நிர்வாகி மற்றும் சமூகத் தொடர்பு',
    contactText:
      'சந்தேகங்கள், ஆலோசனைகள் அல்லது விவசாய நலன் சார்ந்த முயற்சிகளில் இணைய எங்கள் ஒருங்கிணைப்பாளரைத் தொடர்பு கொள்ளவும்.',
    coordinatorRole: 'நிர்வாகி & சமூக ஒருங்கிணைப்பாளர்',
    callLabel: 'தொலைபேசி / வாட்ஸ்அப்',
    instaLabel: 'அதிகாரப்பூர்வ இன்ஸ்டாகிராம்',
    followInsta: 'பின்தொடரவும் @namma_uzhavargal',
    footer: 'உழவர்களுக்காக ஒன்றிணைவோம். விவசாயத்திற்காக ஒன்றிணைவோம்.',
    admin: 'நிர்வாகம்',
    themeLight: 'பகல்',
    themeDark: 'இரவு',
    themeToLight: 'வெளிச்ச தீமிற்கு மாறவும்',
    themeToDark: 'இருண்ட தீமிற்கு மாறவும்',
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

function Header({ lang, setLang, theme, setTheme }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const { pathname } = useLocation();
  const t = copy[lang];

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY || 0;
      setScrolled(y > 20);
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollPct(docHeight > 0 ? Math.min(100, Math.round((y / docHeight) * 100)) : 0);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  function goToSection(e, id) {
    setOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      if (window.location.hash !== `#${id}`) {
        window.history.replaceState(null, '', `/#${id}`);
      }
    }
  }

  return (
    <header className={scrolled ? 'header header-scrolled' : 'header'}>
      <div className="scroll-progress-bar" style={{ width: `${scrollPct}%` }} aria-hidden="true" />
      <Link to="/" className="brand" onClick={() => setOpen(false)}>
        <span className="brand-mark">
          <img src="/logo.jpg" alt="நம்ம உழவர்கள்" className="brand-logo" />
        </span>
        <span>
          <b>நம்ம உழவர்கள்</b>
          <small>NAMMA UZHAVARGAL</small>
        </span>
      </Link>
      <button
        type="button"
        className="menu-toggle"
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav className={open ? 'nav nav-open' : 'nav'}>
        <Link to="/#home" onClick={(e) => goToSection(e, 'home')}>
          {t.navHome}
        </Link>
        <Link to="/#about" onClick={(e) => goToSection(e, 'about')}>
          {t.navAbout}
        </Link>
        <Link to="/#updates" onClick={(e) => goToSection(e, 'updates')}>
          {t.navUpdates}
        </Link>
        <Link to="/#schemes" onClick={(e) => goToSection(e, 'schemes')}>
          {t.navSchemes}
        </Link>
        <Link to="/#events" onClick={(e) => goToSection(e, 'events')}>
          {t.navEvents}
        </Link>
        <Link to="/#modules" onClick={(e) => goToSection(e, 'modules')}>
          {t.navModules}
        </Link>
        <Link to="/#contact" onClick={(e) => goToSection(e, 'contact')}>
          {t.navContact}
        </Link>
        <Link to="/#join" className="nav-join" onClick={(e) => goToSection(e, 'join')}>
          {t.navJoin}
        </Link>
        <button
          type="button"
          className="language"
          onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
        >
          <Languages size={16} />
          {lang === 'en' ? 'தமிழ்' : 'English'}
        </button>
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? t.themeToLight : t.themeToDark}
          title={theme === 'dark' ? t.themeToLight : t.themeToDark}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          <span>{theme === 'dark' ? t.themeLight : t.themeDark}</span>
        </button>
        <Link className="admin-link" to="/admin" onClick={() => setOpen(false)}>
          {t.admin}
        </Link>
      </nav>
    </header>
  );
}

function Home({ lang, registrationCount, onRegistrationSuccess }) {
  const t = copy[lang];
  const displayCount =
    registrationCount === null ? '—' : registrationCount.toLocaleString('en-IN');
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    function onScrollTopCheck() {
      setShowBackTop((window.scrollY || 0) > 520);
    }
    onScrollTopCheck();
    window.addEventListener('scroll', onScrollTopCheck, { passive: true });
    return () => window.removeEventListener('scroll', onScrollTopCheck);
  }, []);

  useEffect(() => {
    const selector =
      '.value-card, .community-card, .registration-counter-card, .form-card, .coordinator-card, .launch-card, .module-empty-card';
    const seen = new WeakSet();

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.remove('reveal-pending');
                  entry.target.classList.add('reveal-visible');
                  observer.unobserve(entry.target);
                }
              });
            },
            { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
          )
        : null;

    function scanTargets() {
      document.querySelectorAll(selector).forEach((el, index) => {
        if (seen.has(el)) return;
        seen.add(el);
        const rect = el.getBoundingClientRect();
        if (!observer || rect.top <= window.innerHeight * 0.96) {
          el.classList.add('reveal-visible');
          return;
        }
        el.style.setProperty('--reveal-delay', `${Math.min((index % 3) * 70, 210)}ms`);
        el.classList.add('reveal-pending');
        observer.observe(el);
      });
    }

    scanTargets();
    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => scanTargets())
        : null;
    if (mutationObserver) {
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      if (observer) observer.disconnect();
      if (mutationObserver) mutationObserver.disconnect();
    };
  }, []);

  return (
    <>
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="eyebrow">
            <Leaf size={15} />
            {t.heroTag}
          </span>
          <h1>{t.heroTitle}</h1>
          <p>{t.heroText}</p>
          <div className="hero-actions">
            <a className="button primary" href="#join">
              {t.join}
              <ArrowRight size={18} />
            </a>
            <a className="button secondary" href="#about">
              {t.learn}
            </a>
          </div>
          <div className="hero-stats" aria-label="Total registrations">
            <span className="hero-stat-icon" aria-hidden="true">
              <Users size={20} />
            </span>
            <div className="hero-stat-item">
              <strong>{displayCount}</strong>
              <span>{t.statMembers}</span>
            </div>
          </div>
        </div>

        <div className="hero-showcase">
          <div className="emblem-card">
            <div className="emblem-ring">
              <img
                src="/logo.jpg"
                alt="நம்ம உழவர்கள் அதிகாரப்பூர்வ சின்னம்"
                className="emblem-image"
              />
            </div>
            <div className="emblem-motto">
              <Sprout size={18} />
              <span>விவசாயம் காப்போம்! விவசாயிகளை உயர்த்துவோம்!</span>
            </div>
            <div className="emblem-live-pill">
              <span className="live-dot" aria-hidden="true" />
              <span>
                <strong>{displayCount}</strong> {t.liveCountLabel}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="about section" id="about">
        <div className="section-kicker">{t.aboutKicker}</div>
        <h2>{t.aboutTitle}</h2>
        <p className="section-intro">{t.aboutText}</p>
        <div className="value-grid">
          <article className="value-card">
            <span>
              <Users />
            </span>
            <h3>{t.v1}</h3>
            <p>{t.v1Desc}</p>
          </article>
          <article className="value-card">
            <span>
              <Sprout />
            </span>
            <h3>{t.v2}</h3>
            <p>{t.v2Desc}</p>
          </article>
          <article className="value-card">
            <span>
              <HeartHandshake />
            </span>
            <h3>{t.v3}</h3>
            <p>{t.v3Desc}</p>
          </article>
        </div>
      </section>

      <CommunitySections lang={lang} />

      <AgricultureModules lang={lang} />

      <section className="join-section section" id="join">
        <Registration
          lang={lang}
          registrationCount={registrationCount}
          onRegistrationSuccess={onRegistrationSuccess}
        />
      </section>

      <section className="contact-section section" id="contact">
        <div className="contact-container">
          <div className="contact-intro">
            <div className="section-kicker">{t.contactKicker}</div>
            <h2>{t.contactTitle}</h2>
            <p>{t.contactText}</p>
          </div>
          <div className="coordinator-card">
            <div className="coordinator-head">
              <img src="/logo.jpg" alt="நம்ம உழவர்கள்" className="coordinator-avatar" />
              <div>
                <span className="coordinator-badge">
                  <UserCheck size={14} />
                  {t.coordinatorRole}
                </span>
                <h3>{lang === 'ta' ? ADMIN_CONTACT.nameTa : ADMIN_CONTACT.name}</h3>
              </div>
            </div>
            <div className="coordinator-links">
              <a className="contact-item" href={`tel:+91${ADMIN_CONTACT.phone}`}>
                <span className="contact-icon">
                  <Phone size={18} />
                </span>
                <div>
                  <small>{t.callLabel}</small>
                  <strong>+91 {ADMIN_CONTACT.phone}</strong>
                </div>
              </a>
              <a
                className="contact-item"
                href={ADMIN_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="contact-icon insta">
                  <Instagram size={18} />
                </span>
                <div>
                  <small>{t.instaLabel}</small>
                  <strong>{ADMIN_CONTACT.instagramHandle}</strong>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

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
    </>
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

function Admin({ lang, onRegistrationDeleted }) {
  const [activeTab, setActiveTab] = useState('registrations');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(isSupabaseConfigured);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  async function loadRows() {
    if (!supabase) return;
    setError('');
    try {
      const { data, error } = await supabase
        .from('farmer_registrations')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        setError(error.message);
        return;
      }
      setRows(data || []);
    } catch (err) {
      setError(err?.message || 'Failed to load registrations.');
    }
  }

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthChecking(false);
      return;
    }
    let mounted = true;

    async function initAdminSession() {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!mounted) return;
        if (!sessionData?.session) {
          setSession(null);
          return;
        }

        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (!mounted) return;
        if (userError || !userData?.user) {
          await supabase.auth.signOut();
          if (mounted) {
            setSession(null);
            setRows([]);
          }
          return;
        }

        let activeSession = sessionData.session;
        if (
          userData.user.app_metadata?.role === 'admin' &&
          activeSession.user?.app_metadata?.role !== 'admin'
        ) {
          const { data: refreshed } = await supabase.auth.refreshSession();
          if (refreshed?.session) {
            activeSession = refreshed.session;
          }
        }

        const mergedSession = { ...activeSession, user: userData.user };
        setSession(mergedSession);
        if (userData.user.app_metadata?.role === 'admin') {
          loadRows();
        }
      } finally {
        if (mounted) setAuthChecking(false);
      }
    }

    initAdminSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      if (!nextSession) {
        setRows([]);
      } else if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') &&
        nextSession.user?.app_metadata?.role === 'admin'
      ) {
        loadRows();
      }
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function formatAuthError(rawMsg) {
    const msg = String(rawMsg || '');
    if (/failed to fetch|networkerror|load failed/i.test(msg)) {
      return lang === 'ta'
        ? 'இணைய இணைப்புப் பிழை: அங்கீகார சேவையகத்தைத் தொடர்பு கொள்ள முடியவில்லை. இணையத்தைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.'
        : 'Network error: Unable to reach the authentication server. Please check your connection and try again.';
    }
    return msg || 'Sign in failed.';
  }

  async function signIn(e) {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setLoading(false);
      if (error) {
        setError(formatAuthError(error.message));
        return;
      }
      setSession(data.session);
      if (data.session?.user?.app_metadata?.role === 'admin') {
        await loadRows();
      }
    } catch (err) {
      setLoading(false);
      setError(formatAuthError(err?.message));
    }
  }

  async function logout() {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setRows([]);
    setPassword('');
    setError('');
    setConfirmDeleteId(null);
  }

  async function deleteRegistration(row) {
    if (!supabase || !row?.id) return;
    setDeletingId(row.id);
    setError('');
    try {
      const { data: deletedRows, error } = await supabase
        .from('farmer_registrations')
        .delete()
        .eq('id', row.id)
        .select('id');
      if (error) {
        setError(error.message);
        setDeletingId(null);
        return;
      }
      if (!deletedRows || deletedRows.length === 0) {
        setError('Permission denied or registration was already removed.');
        setDeletingId(null);
        return;
      }
      setRows((prev) => prev.filter((item) => item.id !== row.id));
      setConfirmDeleteId(null);
      setDeletingId(null);
      await loadRows();
      if (onRegistrationDeleted) {
        await onRegistrationDeleted();
      }
    } catch (err) {
      setError(err?.message || 'Failed to delete registration.');
      setDeletingId(null);
    }
  }

  const isAdmin = session?.user?.app_metadata?.role === 'admin';
  const districts = useMemo(() => [...new Set(rows.map((r) => r.district))].sort(), [rows]);
  const filtered = useMemo(
    () =>
      rows.filter(
        (r) =>
          (district === 'all' || r.district === district) &&
          [r.full_name, r.mobile_number, r.email || '', r.district, r.village]
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [rows, district, search]
  );

  function exportCsv() {
    const cols = ['full_name', 'mobile_number', 'email', 'district', 'village', 'created_at'];
    const csv = [
      cols.join(','),
      ...filtered.map((r) =>
        cols.map((k) => `"${String(r[k] ?? '').replaceAll('"', '""')}"`).join(',')
      ),
    ].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'namma-uzhavargal-registrations.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  if (authChecking) {
    return (
      <main className="admin-page">
        <div className="admin-card">
          <div className="admin-logo">
            <ShieldCheck size={28} />
          </div>
          <div className="section-kicker">NAMMA UZHAVARGAL</div>
          <h1>{lang === 'ta' ? 'அமர்வு சரிபார்க்கப்படுகிறது...' : 'Verifying session...'}</h1>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="admin-page">
        <div className="admin-card">
          <Link to="/" className="back-link">
            ← Back to website
          </Link>
          <div className="admin-logo">
            <ShieldCheck size={28} />
          </div>
          <div className="section-kicker">RESTRICTED ACCESS</div>
          <h1>Admin login</h1>
          <p>Sign in with your authorized administrator account.</p>
          <form onSubmit={signIn} className="admin-form">
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {error && <div className="form-message error">{error}</div>}
            <button
              type="submit"
              className="button primary submit-button"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
              <ArrowRight size={18} />
            </button>
          </form>
          <small className="privacy-note">
            Admin accounts must be created in Supabase Auth and assigned the admin role.
          </small>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="admin-page">
        <div className="admin-card">
          <Link to="/" className="back-link">
            ← Back to website
          </Link>
          <div className="admin-logo">
            <ShieldCheck size={28} />
          </div>
          <div className="section-kicker">ACCESS DENIED</div>
          <h1>Administrator access required</h1>
          <p>Your account does not have the admin role assigned in Supabase.</p>
          <button
            type="button"
            className="button secondary submit-button"
            onClick={logout}
          >
            Sign out
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <div className="dashboard-top">
        <div>
          <Link to="/" className="back-link">
            ← Website
          </Link>
          <div className="section-kicker">NAMMA UZHAVARGAL</div>
          <h1>{lang === 'ta' ? 'நிர்வாகப் பலகை' : 'Admin Dashboard'}</h1>
        </div>
        <button type="button" className="button secondary" onClick={logout}>
          {lang === 'ta' ? 'வெளியேறு' : 'Sign out'}
        </button>
      </div>

      <div className="admin-nav-tabs" role="tablist" aria-label="Admin sections">
        {[
          {
            id: 'registrations',
            en: 'Registrations',
            ta: 'பதிவுகள்',
          },
          {
            id: 'messages',
            en: 'Send Email',
            ta: 'மின்னஞ்சல் அனுப்பு',
          },
          {
            id: 'updates',
            en: 'Agriculture Updates',
            ta: 'வேளாண்மைத் தகவல்கள்',
          },
          {
            id: 'schemes',
            en: 'Government Schemes',
            ta: 'அரசு நலத்திட்டங்கள்',
          },
          {
            id: 'events',
            en: 'Events Management',
            ta: 'நிகழ்வுகள் மேலாண்மை',
          },
          {
            id: 'launch',
            en: 'Website Launch Details',
            ta: 'இணையதள தொடக்க விவரங்கள்',
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`module-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {lang === 'ta' ? tab.ta : tab.en}
          </button>
        ))}
      </div>

      {activeTab === 'registrations' ? (
        <>
          {error && <div className="form-message error">{error}</div>}
          <div className="stats-grid">
        <div className="stat-card">
          <span>Total registrations</span>
          <strong>{rows.length}</strong>
        </div>
        <div className="stat-card">
          <span>Today</span>
          <strong>
            {
              rows.filter(
                (r) => new Date(r.created_at).toDateString() === new Date().toDateString()
              ).length
            }
          </strong>
        </div>
        <div className="stat-card">
          <span>Districts</span>
          <strong>{districts.length}</strong>
        </div>
      </div>
      <div className="table-card">
        <div className="table-head">
          <div>
            <h2>Registered members</h2>
            <p>{filtered.length} records shown</p>
          </div>
          <button type="button" className="button primary" onClick={exportCsv}>
            Export CSV
          </button>
        </div>
        <div className="filters">
          <input
            placeholder="Search name, mobile, email or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="all">All districts</option>
            {districts.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <button type="button" className="button secondary" onClick={loadRows}>
            Refresh
          </button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Email</th>
                <th>District</th>
                <th>Village / Town</th>
                <th>Registered</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td>{r.full_name}</td>
                  <td>{r.mobile_number}</td>
                  <td>{r.email || '—'}</td>
                  <td>{r.district}</td>
                  <td>{r.village}</td>
                  <td>{new Date(r.created_at).toLocaleString()}</td>
                  <td>
                    <div className="row-actions">
                      {confirmDeleteId === r.id ? (
                        <>
                          <button
                            type="button"
                            className="danger-confirm-btn"
                            disabled={deletingId === r.id}
                            onClick={() => deleteRegistration(r)}
                          >
                            {deletingId === r.id ? 'Deleting...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            className="cancel-mini-btn"
                            disabled={deletingId === r.id}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="danger-btn"
                          onClick={() => setConfirmDeleteId(r.id)}
                          aria-label={`Delete ${r.full_name}`}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state">No registrations found.</div>}
        </div>
      </div>
        </>
      ) : activeTab === 'messages' ? (
        <AdminEmailSender lang={lang} rows={rows} />
      ) : activeTab === 'launch' ? (
        <AdminLaunchDetails lang={lang} />
      ) : (
        <AdminModules mode={activeTab} lang={lang} />
      )}
    </main>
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
      meta.setAttribute('content', theme === 'dark' ? '#0b1811' : '#123c2d');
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
      // keep existing count on transient network failure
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
    <>
      <ScrollToHash />
      <Header lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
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
              <footer className="footer">
                <div className="footer-inner">
                  <div className="footer-brand">
                    <img src="/logo.jpg" alt="நம்ம உழவர்கள்" className="footer-logo" />
                    <div>
                      <b>நம்ம உழவர்கள்</b>
                      <p>{copy[lang].footer}</p>
                    </div>
                  </div>
                  <div className="footer-meta">
                    <span>
                      {lang === 'ta' ? ADMIN_CONTACT.nameTa : ADMIN_CONTACT.name} ·{' '}
                      <a href={`tel:+91${ADMIN_CONTACT.phone}`}>{ADMIN_CONTACT.phone}</a> ·{' '}
                      <a
                        href={ADMIN_CONTACT.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {ADMIN_CONTACT.instagramHandle}
                      </a>
                    </span>
                    <span className="copyright">
                      © {new Date().getFullYear()} Namma Uzhavargal
                    </span>
                  </div>
                </div>
              </footer>
            </>
          }
        />
        <Route
          path="/admin"
          element={<Admin lang={lang} onRegistrationDeleted={fetchRegistrationCount} />}
        />
        <Route
          path="*"
          element={
            <main className="admin-page">
              <div className="admin-card">
                <h1>Page not found</h1>
                <Link to="/">Return home</Link>
              </div>
            </main>
          }
        />
      </Routes>
    </>
  );
}
