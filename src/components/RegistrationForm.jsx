import { useState } from 'react';
import { AlertCircle, Loader2, Phone, Sprout, User } from 'lucide-react';
import DistrictAutocomplete from './DistrictAutocomplete';
import { useLanguage } from '../context/LanguageContext';
import { normalizeMobileNumber, validateRegistrationInput } from '../utils/validation';

export default function RegistrationForm({ onSuccess }) {
  const { language, t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [district, setDistrict] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isDuplicateError, setIsDuplicateError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (serverError) {
      setServerError('');
      setIsDuplicateError(false);
    }
  };

  const handleMobileChange = (e) => {
    const cleaned = e.target.value.replace(/\s+/g, '');
    setMobileNumber(cleaned);
    clearFieldError('mobile_number');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setIsDuplicateError(false);

    const validation = validateRegistrationInput({
      full_name: fullName,
      mobile_number: mobileNumber,
      district,
    });

    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(validation.data),
      });

      let payload = {};
      try {
        payload = await response.json();
      } catch {
        payload = {};
      }

      if (response.status === 409 || payload.code === 'DUPLICATE_MOBILE') {
        setIsDuplicateError(true);
        setServerError(t.form.errors.duplicateMobile);
        return;
      }

      if (response.status === 400 && payload.errors) {
        setFieldErrors(payload.errors);
        return;
      }

      if (payload.code === 'SERVER_CONFIG_ERROR') {
        setServerError(t.form.errors.config);
        return;
      }

      if (payload.code === 'TABLE_NOT_FOUND') {
        setServerError(t.form.errors.tableNotFound);
        return;
      }

      if (!response.ok) {
        setServerError(t.form.errors.generic);
        return;
      }

      onSuccess({
        ...validation.data,
        id: payload.registration?.id,
        created_at: payload.registration?.created_at,
      });
    } catch {
      setServerError(t.form.errors.network);
    } finally {
      setSubmitting(false);
    }
  };

  const getFieldErrorMessage = (errorCode) => {
    if (!errorCode) return '';
    return t.form.validation[errorCode] || t.form.validation.required;
  };

  return (
    <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
      <div className="mb-7">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
          <Sprout className="h-3.5 w-3.5" />
          {t.form.eyebrow}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {t.form.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {t.form.subtitle}
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className={`mb-6 flex items-start gap-3 rounded-xl border p-4 text-sm font-medium ${
            isDuplicateError
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Full Name */}
        <div>
          <label
            htmlFor="full_name"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            {t.form.fields.fullName.label} <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="full_name"
              name="full_name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                clearFieldError('full_name');
              }}
              placeholder={t.form.fields.fullName.placeholder}
              className={`w-full rounded-xl border bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                fieldErrors.full_name
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-200 focus:border-emerald-600 focus:ring-emerald-100'
              }`}
            />
          </div>
          {fieldErrors.full_name && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {getFieldErrorMessage(fieldErrors.full_name)}
            </p>
          )}
        </div>

        {/* Mobile Number */}
        <div>
          <label
            htmlFor="mobile_number"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            {t.form.fields.mobileNumber.label} <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="mobile_number"
              name="mobile_number"
              type="tel"
              inputMode="numeric"
              maxLength={14}
              required
              autoComplete="tel-national"
              value={mobileNumber}
              onChange={handleMobileChange}
              onBlur={() => setMobileNumber((prev) => normalizeMobileNumber(prev))}
              placeholder={t.form.fields.mobileNumber.placeholder}
              className={`w-full rounded-xl border bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                fieldErrors.mobile_number
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-200 focus:border-emerald-600 focus:ring-emerald-100'
              }`}
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">{t.form.fields.mobileNumber.hint}</p>
          {fieldErrors.mobile_number && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {getFieldErrorMessage(fieldErrors.mobile_number)}
            </p>
          )}
        </div>

        {/* District Autocomplete */}
        <div>
          <label
            htmlFor="district"
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            {t.form.fields.district.label} <span className="text-red-600">*</span>
          </label>
          <DistrictAutocomplete
            id="district"
            value={district}
            onChange={(val) => {
              setDistrict(val);
              clearFieldError('district');
            }}
            language={language}
            placeholder={t.form.fields.district.placeholder}
            noResultsText={t.form.fields.district.noResults}
            hasError={Boolean(fieldErrors.district)}
          />
          <p className="mt-1 text-xs text-slate-500">{t.form.fields.district.hint}</p>
          {fieldErrors.district && (
            <p className="mt-1 text-xs font-medium text-red-600">
              {getFieldErrorMessage(fieldErrors.district)}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-base font-bold text-white shadow-sm transition-all hover:bg-emerald-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
          <span>{submitting ? t.form.submitting : t.form.submit}</span>
        </button>

        <p className="text-center text-xs leading-relaxed text-slate-500">
          {t.form.privacyNote}
        </p>
      </form>
    </div>
  );
}
