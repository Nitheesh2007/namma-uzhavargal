import { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  HeartHandshake,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AgricultureIllustration from '../components/AgricultureIllustration';
import RegistrationForm from '../components/RegistrationForm';
import SuccessScreen from '../components/SuccessScreen';
import { useLanguage } from '../context/LanguageContext';

const ABOUT_ICONS = [Users, BookOpen, HeartHandshake];

export default function Home() {
  const { t } = useLanguage();
  const [registeredData, setRegisteredData] = useState(null);
  const joinSectionRef = useRef(null);

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRegistrationSuccess = (record) => {
    setRegisteredData(record);
    if (joinSectionRef.current) {
      joinSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleReturnHome = () => {
    setRegisteredData(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar onNavigateHome={scrollToSection} />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="home"
          className="relative overflow-hidden border-b border-emerald-100/80 bg-gradient-to-b from-emerald-50/70 via-white to-white py-14 sm:py-20 lg:py-24"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-900">
                <Sprout className="h-4 w-4 text-emerald-700" />
                <span>{t.hero.badge}</span>
              </div>

              <p className="mt-4 text-sm font-bold text-emerald-700 sm:text-base">
                {t.brand.tagline}
              </p>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.18]">
                {t.hero.title}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {t.hero.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#join-us"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('join-us');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:text-base"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>

                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('about');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-50 sm:text-base"
                >
                  <span>{t.hero.ctaSecondary}</span>
                </a>
              </div>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                {t.hero.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-emerald-100 bg-white/90 px-3.5 py-3 shadow-xs"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{item.label}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <AgricultureIllustration />
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.about.eyebrow}
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {t.about.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {t.about.subtitle}
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {t.about.cards.map((card, idx) => {
                const Icon = ABOUT_ICONS[idx % ABOUT_ICONS.length];
                return (
                  <article
                    key={card.title}
                    className="group rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 transition-colors group-hover:bg-emerald-800 group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-slate-900">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {card.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Registration / Success Section */}
        <section
          id="join-us"
          ref={joinSectionRef}
          className="scroll-mt-20 border-t border-emerald-100 bg-emerald-50/45 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
            {registeredData ? (
              <SuccessScreen
                registration={registeredData}
                onReturnHome={handleReturnHome}
              />
            ) : (
              <RegistrationForm onSuccess={handleRegistrationSuccess} />
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
