import { Link } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-emerald-900/10 bg-emerald-950 text-emerald-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3 md:items-center">
          <div>
            <BrandLogo darkText={false} />
            <p className="mt-3 text-sm font-medium text-emerald-200">
              {t.footer.motto}
            </p>
          </div>

          <div className="space-y-2 md:text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-300 uppercase">
              {t.footer.quickLinks}
            </p>
            <div className="flex flex-wrap gap-5 text-sm font-medium md:justify-center">
              <a href="#home" className="text-emerald-100 transition-colors hover:text-white">
                {t.nav.home}
              </a>
              <a href="#about" className="text-emerald-100 transition-colors hover:text-white">
                {t.nav.about}
              </a>
              <a href="#join-us" className="text-emerald-100 transition-colors hover:text-white">
                {t.nav.joinUs}
              </a>
              <Link to="/admin" className="text-emerald-100 transition-colors hover:text-white">
                {t.nav.adminLogin}
              </Link>
            </div>
          </div>

          <div className="md:text-right">
            <p className="text-xs font-bold tracking-widest text-emerald-300 uppercase">
              {t.footer.followUs}
            </p>
            <a
              href="https://www.instagram.com/namma_uzhavargal/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-2 rounded-lg border border-emerald-800 bg-emerald-900/60 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <Instagram className="h-4 w-4 text-emerald-300" />
              <span>@namma_uzhavargal</span>
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-emerald-900 pt-6 text-center text-xs text-emerald-200/80">
          {t.footer.copyright}
        </div>
      </div>
    </footer>
  );
}
