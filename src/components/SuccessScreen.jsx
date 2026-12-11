import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';

export default function SuccessScreen({ registration, onReturnHome }) {
  const { t } = useLanguage();

  return (
    <div
      className="animate-fade-up rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12"
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
        <CheckCircle2 className="h-9 w-9" />
      </div>

      <span className="inline-block rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold tracking-wide text-emerald-800 uppercase">
        {t.success.badge}
      </span>

      <div className="mt-5 flex justify-center">
        <BrandLogo />
      </div>

      <p className="mx-auto mt-6 max-w-md whitespace-pre-line text-lg font-semibold leading-relaxed text-slate-800 sm:text-xl">
        {t.success.message}
      </p>

      {registration?.mobile_number && (
        <div className="mx-auto mt-6 inline-flex flex-col items-center rounded-xl border border-emerald-100 bg-emerald-50/60 px-5 py-3">
          <span className="text-xs font-medium text-emerald-800">
            {t.success.registeredNumberLabel}
          </span>
          <span className="mt-0.5 text-sm font-bold tracking-wider text-emerald-950">
            {registration.mobile_number}
          </span>
        </div>
      )}

      <div className="mt-8">
        <button
          type="button"
          onClick={onReturnHome}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.success.returnHome}</span>
        </button>
      </div>
    </div>
  );
}
