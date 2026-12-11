import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Globe,
  KeyRound,
  Loader2,
  Lock,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../lib/supabase';

export default function AdminResetPassword() {
  const { session, isAdmin, loading } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError(t.adminReset.errors.minLength);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t.adminReset.errors.mismatch);
      return;
    }

    if (!isAdmin) {
      setError(t.adminReset.errors.unauthorized);
      return;
    }

    if (!supabase) {
      setError(t.adminReset.errors.generic);
      return;
    }

    setSubmitting(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(t.adminReset.errors.generic);
        return;
      }

      setUpdated(true);
    } catch {
      setError(t.adminReset.errors.generic);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-emerald-50/50">
      <header className="border-b border-emerald-100 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600">
            <BrandLogo />
          </Link>

          <div
            className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50/70 p-0.5"
            role="group"
            aria-label={t.nav.languageLabel}
          >
            <span className="hidden pl-2 pr-1 text-emerald-700 sm:inline" aria-hidden="true">
              <Globe className="h-3.5 w-3.5" />
            </span>
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                language === 'ta'
                  ? 'bg-emerald-800 text-white'
                  : 'text-emerald-900 hover:bg-emerald-100/80'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                language === 'en'
                  ? 'bg-emerald-800 text-white'
                  : 'text-emerald-900 hover:bg-emerald-100/80'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <KeyRound className="h-6 w-6" />
            </div>
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              {t.adminReset.badge}
            </span>
            <h1 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {t.adminReset.title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">{t.adminReset.subtitle}</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-7 w-7 animate-spin text-emerald-800" />
            </div>
          ) : updated ? (
            <div className="space-y-5 text-center">
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-left text-sm font-medium text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <span>{t.adminReset.successMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin', { replace: true })}
                className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-900"
              >
                {t.adminReset.goToDashboard}
              </button>
            </div>
          ) : !session ? (
            <div className="space-y-5 text-center">
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm font-medium text-amber-900">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{t.adminReset.invalidLink}</span>
              </div>
              <Link
                to="/admin/login"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t.adminLogin.backToLogin}</span>
              </Link>
            </div>
          ) : !isAdmin ? (
            <div className="space-y-5 text-center">
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-left text-sm font-medium text-red-800">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{t.adminReset.errors.unauthorized}</span>
              </div>
              <Link
                to="/admin/login"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t.adminLogin.backToLogin}</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="new_password"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  {t.adminReset.newPasswordLabel}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="new_password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={t.adminReset.newPasswordPlaceholder}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm_password"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  {t.adminReset.confirmPasswordLabel}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="confirm_password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.adminReset.confirmPasswordPlaceholder}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? t.adminReset.updating : t.adminReset.updateButton}</span>
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
