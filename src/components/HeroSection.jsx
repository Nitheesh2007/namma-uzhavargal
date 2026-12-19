import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarRange,
  CloudSun,
  Landmark,
  Leaf,
  ShieldCheck,
  Sprout,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AGRI_EASE, AnimatedCounter } from '../utils/motion';

const HERO_COPY = {
  ta: {
    pill: 'நம்பகமான வேளாண் தொழில்நுட்பத் தளம் · 38 மாவட்டங்கள்',
    headlineEn: 'Growing Together, Supporting Every Farmer.',
    headlineTa: 'ஒன்றிணைவோம், உழவர்களை உயர்த்துவோம்.',
    subtitle:
      'அதிகாரப்பூர்வ வானிலை எச்சரிக்கைகள், 38 மாவட்ட சந்தை விலைகள், TNAU பயிர் கால அட்டவணை, பூச்சி மேலாண்மை மற்றும் அரசு பயிர்க் கடன் தகவல்களை ஒரே இடத்தில் பெறும் நவீன வேளாண் தளம்.',
    ctaExplore: 'வேளாண் தகவல்களைக் காண்க',
    ctaJoin: 'சமூகத்தில் இணையுங்கள்',
    statLabel: 'மொத்த உழவர் & ஆதரவாளர் பதிவுகள்',
    statBadge: 'நேரடி எண்ணிக்கை',
    cardTitle: 'விவசாயம் காப்போம்! விவசாயிகளை உயர்த்துவோம்!',
    cardSub: 'அதிகாரப்பூர்வ ஆதார இணைப்புகள்',
    quickLinks: [
      { label: 'வானிலை', href: '#verified-live', icon: CloudSun, tone: 'sky' },
      { label: 'மாவட்ட விலை', href: '#daily-prices', icon: TrendingUp, tone: 'amber' },
      { label: 'பயிர்க் கடன்', href: '#crop-loan', icon: Landmark, tone: 'emerald' },
      { label: 'பயிர் அட்டவணை', href: '#crop-calendar', icon: CalendarRange, tone: 'lime' },
    ],
  },
  en: {
    pill: 'Verified AgriTech Platform · All 38 Tamil Nadu Districts',
    headlineEn: 'Growing Together, Supporting Every Farmer.',
    headlineTa: 'ஒன்றிணைவோம், உழவர்களை உயர்த்துவோம்.',
    subtitle:
      'A modern Tamil Nadu agriculture platform uniting verified weather advisories, 38-district crop prices, TNAU crop calendars, pest warnings, institutional crop loans, and our statewide farmer network.',
    ctaExplore: 'Explore Agriculture',
    ctaJoin: 'Join Our Community',
    statLabel: 'Total Registered Members',
    statBadge: 'Live Counter',
    cardTitle: 'Protect Agriculture! Empower Farmers!',
    cardSub: 'Official Institutional Sources',
    quickLinks: [
      { label: 'Weather', href: '#verified-live', icon: CloudSun, tone: 'sky' },
      { label: 'Crop Prices', href: '#daily-prices', icon: TrendingUp, tone: 'amber' },
      { label: 'Crop Loans', href: '#crop-loan', icon: Landmark, tone: 'emerald' },
      { label: 'Crop Calendar', href: '#crop-calendar', icon: CalendarRange, tone: 'lime' },
    ],
  },
};

export default function HeroSection({ lang, registrationCount }) {
  const t = HERO_COPY[lang] || HERO_COPY.ta;

  return (
    <section className="nu-hero" id="home">
      <div className="nu-hero-bg" aria-hidden="true">
        <img
          src="/images/hero-tamil-agriculture.jpg"
          alt=""
          className="nu-hero-bg-img"
        />
        <div className="nu-hero-bg-overlay" />
      </div>

      <motion.div
        className="nu-hero-orb nu-orb-1"
        aria-hidden="true"
        animate={{ y: [0, -16, 0], x: [0, 10, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="nu-hero-orb nu-orb-2"
        aria-hidden="true"
        animate={{ y: [0, 18, 0], x: [0, -12, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="nu-hero-grid">
        <motion.div
          className="nu-hero-left"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: AGRI_EASE }}
        >
          <span className="nu-hero-pill">
            <Leaf size={14} />
            <span>{t.pill}</span>
          </span>

          <h1 className="nu-hero-title">
            {lang === 'ta' ? (
              <>
                <span className="nu-title-primary">{t.headlineTa}</span>
                <span className="nu-title-secondary">{t.headlineEn}</span>
              </>
            ) : (
              <>
                <span className="nu-title-primary">{t.headlineEn}</span>
                <span className="nu-title-secondary">{t.headlineTa}</span>
              </>
            )}
          </h1>

          <p className="nu-hero-desc">{t.subtitle}</p>

          <div className="nu-hero-ctas">
            <motion.a
              href="#verified-live"
              className="nu-btn-hero-primary"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Sprout size={18} />
              <span>{t.ctaExplore}</span>
              <ArrowRight size={17} />
            </motion.a>
            <motion.a
              href="#join"
              className="nu-btn-hero-secondary"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>{t.ctaJoin}</span>
            </motion.a>
          </div>

          <div className="nu-hero-stat-bar" aria-label={t.statLabel}>
            <div className="nu-hero-stat-icon">
              <Users size={22} />
            </div>
            <div className="nu-hero-stat-meta">
              <div className="nu-hero-stat-num">
                <AnimatedCounter value={registrationCount} />
              </div>
              <div className="nu-hero-stat-text">{t.statLabel}</div>
            </div>
            <span className="nu-live-chip">
              <span className="nu-live-dot" aria-hidden="true" />
              {t.statBadge}
            </span>
          </div>
        </motion.div>

        <motion.div
          className="nu-hero-right"
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: AGRI_EASE }}
        >
          <div className="nu-hero-glass-card">
            <div className="nu-crest-wrap">
              <div className="nu-crest-ring">
                <img
                  src="/logo.jpg"
                  alt="நம்ம உழவர்கள் சின்னம்"
                  className="nu-crest-img"
                />
              </div>
              <div className="nu-crest-info">
                <span className="nu-verified-tag">
                  <ShieldCheck size={13} />
                  <span>{t.cardSub}</span>
                </span>
                <h2>நம்ம உழவர்கள்</h2>
                <p>{t.cardTitle}</p>
              </div>
            </div>

            <div className="nu-source-chips">
              <span>IMD / NDMA SACHET</span>
              <span>AGMARKNET</span>
              <span>TNAU Agritech</span>
              <span>RBI / JanSamarth</span>
            </div>

            <div className="nu-hero-quick-grid">
              {t.quickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    className={`nu-quick-tile tone-${item.tone}`}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="nu-quick-tile-icon">
                      <Icon size={18} />
                    </span>
                    <span className="nu-quick-tile-label">{item.label}</span>
                  </motion.a>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
