import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Languages,
  Menu,
  Moon,
  ShieldCheck,
  Sprout,
  Sun,
  UserPlus,
  X,
} from 'lucide-react';

const NAV_COPY = {
  ta: {
    brandSub: 'AGRI TECH · TAMIL NADU',
    home: 'முகப்பு',
    about: 'எங்களைப் பற்றி',
    updates: 'வேளாண் தகவல்கள்',
    prices: 'சந்தை விலைகள்',
    schemes: 'அரசுத் திட்டங்கள்',
    loans: 'பயிர்க் கடன்',
    advisories: 'ஆலோசனை & செய்தி',
    calendar: 'பயிர் & பூச்சி',
    agriHub: 'வேளாண் மையம்',
    contact: 'தொடர்பு',
    join: 'பதிவு செய்',
    admin: 'நிர்வாகம்',
  },
  en: {
    brandSub: 'AGRI TECH · TAMIL NADU',
    home: 'Home',
    about: 'About Us',
    updates: 'Updates',
    prices: 'Market Prices',
    schemes: 'Schemes',
    loans: 'Crop Loans',
    advisories: 'Verified Info',
    calendar: 'Calendar & Pests',
    agriHub: 'Agri Hub',
    contact: 'Contact',
    join: 'Join Us',
    admin: 'Admin',
  },
};

export default function Navbar({ lang, setLang, theme, setTheme }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = NAV_COPY[lang] || NAV_COPY.ta;

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 14);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function navHref(hash) {
    return pathname === '/' ? `#${hash}` : `/#${hash}`;
  }

  const links = [
    { label: t.home, hash: 'home' },
    { label: t.about, hash: 'about' },
    { label: t.advisories, hash: 'verified-live' },
    { label: t.prices, hash: 'daily-prices' },
    { label: t.loans, hash: 'crop-loan' },
    { label: t.calendar, hash: 'crop-calendar' },
    { label: t.updates, hash: 'updates' },
    { label: t.schemes, hash: 'schemes' },
    { label: t.agriHub, hash: 'modules' },
    { label: t.contact, hash: 'contact' },
  ];

  return (
    <>
      <header className={scrolled ? 'nu-navbar is-scrolled' : 'nu-navbar'}>
        <div className="nu-navbar-inner">
          <Link className="nu-brand" to="/" aria-label="Namma Uzhavargal Home">
            <span className="nu-brand-crest">
              <img src="/logo.jpg" alt="நம்ம உழவர்கள்" />
            </span>
            <span className="nu-brand-text">
              <strong>நம்ம உழவர்கள்</strong>
              <small>{t.brandSub}</small>
            </span>
          </Link>

          <nav className="nu-nav-desktop" aria-label="Primary Navigation">
            {links.map((item) => (
              <a key={item.hash} href={navHref(item.hash)} className="nu-nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nu-nav-actions">
            <button
              type="button"
              className="nu-icon-pill"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              type="button"
              className="nu-lang-pill"
              onClick={() => setLang((prev) => (prev === 'ta' ? 'en' : 'ta'))}
              aria-label="Switch Language"
            >
              <Languages size={14} />
              <span>{lang === 'ta' ? 'EN' : 'தமிழ்'}</span>
            </button>

            <a className="nu-nav-cta" href={navHref('join')}>
              <UserPlus size={15} />
              <span>{t.join}</span>
            </a>

            <Link
              className={pathname === '/admin' ? 'nu-admin-link active' : 'nu-admin-link'}
              to="/admin"
              title={t.admin}
            >
              <ShieldCheck size={15} />
              <span className="hide-compact">{t.admin}</span>
            </Link>

            <button
              type="button"
              className="nu-mobile-toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Toggle Menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="nu-mobile-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
          >
            <div className="nu-mobile-drawer-links">
              {links.map((item) => (
                <a
                  key={item.hash}
                  href={navHref(item.hash)}
                  className="nu-mobile-link"
                  onClick={() => setMenuOpen(false)}
                >
                  <Sprout size={15} />
                  <span>{item.label}</span>
                </a>
              ))}
              <a
                href={navHref('join')}
                className="nu-mobile-cta"
                onClick={() => setMenuOpen(false)}
              >
                <UserPlus size={16} />
                <span>{t.join}</span>
              </a>
              <Link
                to="/admin"
                className="nu-mobile-admin"
                onClick={() => setMenuOpen(false)}
              >
                <ShieldCheck size={16} />
                <span>{t.admin}</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
