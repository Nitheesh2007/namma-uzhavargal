import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Globe,
  Loader2,
  Lock,
  Mail,
  Shield,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../lib/supabase';

export default function AdminLogin() {
  const { signIn, isConfigured, isSecretKeyMisused } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [resetSentMessage, setResetSentMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setResetSentMessage('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isConfigured) {
      setError(
        isSecretKeyMisused
          ? t.adminLogin.errors.invalidApiKey
          : t.adminLogin.errors.configMissing
      );
      return;
    }

    if (!email.trim() || !password) {
      setError(t.adminLogin.errors.missingFields);
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch (err) {
      if (err?.message === 'UNAUTHORIZED_ADMIN') {
        setError(t.adminLogin.errors.unauthorized);
      } else if (err?.message === 'INVALID_API_KEY') {
        setError(t.adminLogin.errors.invalidApiKey);
      } else if (err?.message === 'SUPABASE_NOT_CONFIGURED') {
        setError(t.adminLogin.errors.configMissing);
      } else if (
        err?.status === 401 ||
        err?.message?.toLowerCase().includes('api key') ||
        err?.message?.toLowerCase().includes('secret')
      ) {
        setError(t.adminLogin.errors.invalidApiKey);
      } else if (
        err?.status === 400 ||
        err?.message?.toLowerCase().includes('invalid login credentials')
      ) {
        setError(t.adminLogin.errors.invalidCredentials);
      } else {
        setError(t.adminLogin.errors.generic);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResetSentMessage('');

    if (!isConfigured || !supabase) {
      setError(
        isSecretKeyMisused
          ? t.adminLogin.errors.invalidApiKey
          : t.adminLogin.errors.configMissing
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError(t.adminLogin.errors.missingEmail);
      return;
    }

    setSubmitting(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });

      if (resetError) {
        if (resetError.status === 429) {
          setError(t.adminLogin.errors.rateLimited);
        } else if (
          resetError.status === 401 ||
          resetError.message?.toLowerCase().includes('api key') ||
          resetError.message?.toLowerCase().includes('secret')
        ) {
          setError(t.adminLogin.errors.invalidApiKey);
        } else {
          setError(t.adminLogin.errors.generic);
        }
        return;
      }

      setResetSentMessage(t.adminLogin.resetEmailSent);
    } catch {
      setError(t.adminLogin.errors.generic);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-emerald-50/50">
      <header className="border-b border-emerald-100 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            to="/"
            className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <BrandLogo />
          </Link>

          <div className="flex items-center gap-3">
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
                aria-pressed={language === 'ta'}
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
                aria-pressed={language === 'en'}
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
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <Shield className="h-6 w-6" />
            </div>
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              {t.adminLogin.badge}
            </span>
            <h1 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {mode === 'login' ? t.adminLogin.title : t.adminLogin.resetTitle}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {mode === 'login' ? t.adminLogin.subtitle : t.adminLogin.resetSubtitle}
            </p>
          </div>

          {!isConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {isSecretKeyMisused
                  ? t.adminLogin.errors.invalidApiKey
                  : t.adminLogin.errors.configMissing}
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {resetSentMessage && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{resetSentMessage}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin_email"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  {t.adminLogin.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin_email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.adminLogin.emailPlaceholder}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="admin_password"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    {t.adminLogin.passwordLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs font-semibold text-emerald-800 hover:text-emerald-950"
                  >
                    {t.adminLogin.forgotPassword}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin_password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.adminLogin.passwordPlaceholder}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? t.adminLogin.loggingIn : t.adminLogin.loginButton}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="reset_email"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  {t.adminLogin.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="reset_email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.adminLogin.emailPlaceholder}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {submitting ? t.adminLogin.sendingResetLink : t.adminLogin.sendResetLink}
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t.adminLogin.backToLogin}</span>
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.adminLogin.backToSite}</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
