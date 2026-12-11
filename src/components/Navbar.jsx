import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Menu, Shield, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar({ onNavigateHome }) {
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId) => {
    setMobileMenuOpen(false);
    if (onNavigateHome) {
      onNavigateHome(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={() => handleLinkClick('home')}
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <BrandLogo />
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          <a
            href="#home"
            onClick={() => handleLinkClick('home')}
            className="text-sm font-semibold text-slate-700 transition-colors hover:text-emerald-800"
          >
            {t.nav.home}
          </a>
          <a
            href="#about"
            onClick={() => handleLinkClick('about')}
            className="text-sm font-semibold text-slate-700 transition-colors hover:text-emerald-800"
          >
            {t.nav.about}
          </a>
          <a
            href="#join-us"
            onClick={() => handleLinkClick('join-us')}
            className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900"
          >
            {t.nav.joinUs}
          </a>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-50"
          >
            <Shield className="h-3.5 w-3.5 text-emerald-700" />
            <span>{t.nav.adminLogin}</span>
          </Link>

          {/* Language Toggle */}
          <div
            className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50/70 p-0.5"
            role="group"
            aria-label={t.nav.languageLabel}
          >
            <span className="pl-2 pr-1 text-emerald-700" aria-hidden="true">
              <Globe className="h-3.5 w-3.5" />
            </span>
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              aria-pressed={language === 'ta'}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                language === 'ta'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-emerald-900 hover:bg-emerald-100/80'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                language === 'en'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-emerald-900 hover:bg-emerald-100/80'
              }`}
            >
              English
            </button>
          </div>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <div
            className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50/70 p-0.5"
            role="group"
            aria-label={t.nav.languageLabel}
          >
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              aria-pressed={language === 'ta'}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                language === 'ta' ? 'bg-emerald-800 text-white' : 'text-emerald-900'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                language === 'en' ? 'bg-emerald-800 text-white' : 'text-emerald-900'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-100 text-emerald-900 transition-colors hover:bg-emerald-50"
            aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-emerald-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <a
              href="#home"
              onClick={() => handleLinkClick('home')}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-900"
            >
              {t.nav.home}
            </a>
            <a
              href="#about"
              onClick={() => handleLinkClick('about')}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-900"
            >
              {t.nav.about}
            </a>
            <a
              href="#join-us"
              onClick={() => handleLinkClick('join-us')}
              className="mt-1 rounded-lg bg-emerald-800 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-900"
            >
              {t.nav.joinUs}
            </a>
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              <Shield className="h-4 w-4 text-emerald-700" />
              <span>{t.nav.adminLogin}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
