import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  Clock,
  CloudRain,
  CloudSun,
  Droplets,
  ExternalLink,
  FileText,
  Landmark,
  MapPin,
  Newspaper,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  Thermometer,
  Wind,
  XCircle,
} from 'lucide-react';
import { TAMIL_NADU_DISTRICTS } from '../data/districts';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const COPY = {
  en: {
    kicker: 'VERIFIED OFFICIAL SOURCES ONLY',
    title: 'Verified Live Agriculture Information',
    subtitle:
      'Official weather, agricultural advisories, mandi prices, government schemes, and news — strictly sourced with publication dates, last-checked timestamps, and live data status.',
    tabs: {
      weather: 'Live Weather (IMD)',
      advisories: 'Farming Advisories',
      prices: 'AGMARKNET Prices',
      schemes: 'Verified Schemes',
      news: 'Agriculture News',
    },
    statusLabels: {
      current: 'Current',
      outdated: 'Outdated',
      unavailable: 'Unavailable',
    },
    metaSource: 'Source',
    metaOriginalUrl: 'Official Source',
    metaPublished: 'Published / Observed',
    metaChecked: 'Last Checked',
    metaStatus: 'Data Status',
    weatherDistrictLabel: 'Select Tamil Nadu District',
    weatherRefresh: 'Refresh Live Check',
    weatherChecking: 'Checking IMD & SACHET...',
    weatherUnavailableTitle: 'Weather information currently unavailable.',
    weatherUnavailableNote:
      'Live IMD weather telemetry requires authorized IMD API credentials and static server IP whitelisting. No sample or estimated weather values are shown.',
    weatherOpenImd: 'Check District Weather on IMD Portal',
    weatherSachetTitle: 'NDMA SACHET Official Live Alerts (Tamil Nadu)',
    weatherSachetNone: 'No active NDMA/IMD CAP weather alerts for this district right now.',
    tempLabel: 'Temperature',
    humidityLabel: 'Humidity',
    rainfallLabel: 'Rainfall',
    windLabel: 'Wind Speed',
    advisorySearchPh: 'Search verified ICAR / TNAU advisories...',
    allCategories: 'All Categories',
    regionLabel: 'Applicable Region',
    marketCropPh: 'Filter crop...',
    marketDistrictLabel: 'All Districts',
    marketInputPh: 'Filter market...',
    marketUnavailableTitle: 'Live AGMARKNET mandi arrivals unavailable right now.',
    marketUnavailableNote:
      'Live AGMARKNET sync requires DATA_GOV_API_KEY configured on the server, or published validated records from the Admin sync queue. Verify official rates directly below:',
    marketMin: 'Min',
    marketMax: 'Max',
    marketModal: 'Modal',
    schemeFilterAll: 'All Statuses',
    schemeActive: 'Active',
    schemeClosed: 'Closed',
    eligibility: 'Eligibility',
    benefits: 'Benefits',
    documents: 'Required Documents',
    process: 'Application Process',
    applyLink: 'Official Application Link',
    newsEmpty: 'No verified official agriculture news articles published yet.',
    readOriginal: 'Read Original Official Release',
  },
  ta: {
    kicker: 'அதிகாரப்பூர்வ அரசு & ஆராய்ச்சித் தகவல்கள்',
    title: 'அங்கீகரிக்கப்பட்ட நேரடி வேளாண் தகவல் மையம்',
    subtitle:
      'இந்திய வானிலை ஆய்வு மையம் (IMD), TNAU, ICAR, AGMARKNET, myScheme மற்றும் PIB ஆகிய அதிகாரப்பூர்வ ஆதாரங்களிலிருந்து மட்டுமே சரிபார்க்கப்பட்ட தகவல்கள்.',
    tabs: {
      weather: 'நேரடி வானிலை (IMD)',
      advisories: 'வேளாண் ஆலோசனைகள்',
      prices: 'AGMARKNET விலைகள்',
      schemes: 'சரிபார்க்கப்பட்ட திட்டங்கள்',
      news: 'வேளாண் செய்திகள்',
    },
    statusLabels: {
      current: 'நடப்பு (Current)',
      outdated: 'பழையது (Outdated)',
      unavailable: 'கிடைக்கவில்லை (Unavailable)',
    },
    metaSource: 'ஆதாரம்',
    metaOriginalUrl: 'அதிகாரப்பூர்வ இணைப்பு',
    metaPublished: 'வெளியீடு / பதிவு',
    metaChecked: 'கடைசியாகச் சரிபார்த்தது',
    metaStatus: 'தகவல் நிலை',
    weatherDistrictLabel: 'மாவட்டத்தைத் தேர்ந்தெடுக்கவும்',
    weatherRefresh: 'நேரடியாகச் சரிபார்',
    weatherChecking: 'IMD & SACHET சரிபார்க்கிறது...',
    weatherUnavailableTitle: 'Weather information currently unavailable. (தற்போது வானிலை தகவல் கிடைக்கவில்லை.)',
    weatherUnavailableNote:
      'நேரடி IMD வானிலை API பெற அங்கீகரிக்கப்பட்ட API விசை மற்றும் static IP அனுமதி தேவை. மாதிரி அல்லது கணிக்கப்பட்ட வானிலை தரவுகள் இங்கு காட்டப்படாது.',
    weatherOpenImd: 'IMD அதிகாரப்பூர்வ இணையதளத்தில் பார்க்க',
    weatherSachetTitle: 'NDMA SACHET நேரடி எச்சரிக்கைகள் (தமிழ்நாடு)',
    weatherSachetNone: 'இந்த மாவட்டத்திற்கு தற்போது செயலில் உள்ள NDMA/IMD எச்சரிக்கைகள் இல்லை.',
    tempLabel: 'வெப்பநிலை',
    humidityLabel: 'ஈரப்பதம்',
    rainfallLabel: 'மழை அளவு',
    windLabel: 'காற்றின் வேகம்',
    advisorySearchPh: 'TNAU / ICAR ஆலோசனைகளைத் தேடுங்கள்...',
    allCategories: 'அனைத்துப் பிரிவுகளும்',
    regionLabel: 'பொருந்தும் பகுதி',
    marketCropPh: 'பயிர் தேடுக...',
    marketDistrictLabel: 'அனைத்து மாவட்டங்களும்',
    marketInputPh: 'சந்தை தேடுக...',
    marketUnavailableTitle: 'நேரடி AGMARKNET சந்தை விலைத் தரவு தற்போது கிடைக்கவில்லை.',
    marketUnavailableNote:
      'நேரடி AGMARKNET ஒத்திசைவுக்கு சேவையகத்தில் DATA_GOV_API_KEY தேவை. அதுவரை அதிகாரப்பூர்வ தளங்களில் நேரடியாகச் சரிபார்க்கவும்:',
    marketMin: 'குறைந்தபட்சம்',
    marketMax: 'அதிகபட்சம்',
    marketModal: 'மாதிரி விலை',
    schemeFilterAll: 'அனைத்து நிலைகளும்',
    schemeActive: 'செயலில் உள்ளது (Active)',
    schemeClosed: 'நிறைவடைந்தது (Closed)',
    eligibility: 'தகுதி',
    benefits: 'நன்மைகள்',
    documents: 'தேவையான ஆவணங்கள்',
    process: 'விண்ணப்பிக்கும் முறை',
    applyLink: 'அதிகாரப்பூர்வ விண்ணப்ப இணைப்பு',
    newsEmpty: 'சரிபார்க்கப்பட்ட வேளாண் செய்திகள் இன்னும் வெளியிடப்படவில்லை.',
    readOriginal: 'முழு அதிகாரப்பூர்வ அறிவிப்பைப் படிக்க',
  },
};

function formatDateTime(isoStr, lang) {
  if (!isoStr) return '—';
  try {
    return new Date(isoStr).toLocaleString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoStr;
  }
}

function formatDateOnly(dateStr, lang) {
  if (!dateStr) return '—';
  try {
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString(
      lang === 'ta' ? 'ta-IN' : 'en-IN',
      { day: '2-digit', month: 'short', year: 'numeric' }
    );
  } catch {
    return dateStr;
  }
}

function computeFreshnessStatus(dateStr, maxAgeDays = 2) {
  if (!dateStr) return 'unavailable';
  const parsed = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr);
  if (Number.isNaN(parsed.getTime())) return 'unavailable';
  const diffDays = (Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= maxAgeDays ? 'current' : 'outdated';
}

function SourceAttributionBar({ sourceName, sourceUrl, publishedAt, checkedAt, status, t, lang }) {
  const statusTone =
    status === 'current' ? 'current' : status === 'outdated' ? 'outdated' : 'unavailable';

  return (
    <div className="verified-meta-box">
      <div className="verified-meta-row">
        <span>
          <ShieldCheck size={13} />
          <strong>{t.metaSource}:</strong> {sourceName || 'Official Portal'}
        </span>
        <span className={`verified-status-pill ${statusTone}`}>
          {statusTone === 'current' && <CheckCircle2 size={12} />}
          {statusTone === 'outdated' && <AlertTriangle size={12} />}
          {statusTone === 'unavailable' && <XCircle size={12} />}
          {t.statusLabels[statusTone] || statusTone}
        </span>
      </div>
      <div className="verified-meta-dates">
        <span>
          <Calendar size={12} /> {t.metaPublished}: {publishedAt || '—'}
        </span>
        <span>
          <Clock size={12} /> {t.metaChecked}: {formatDateTime(checkedAt, lang)}
        </span>
      </div>
      {sourceUrl && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="verified-source-link"
        >
          {t.metaOriginalUrl}: {sourceUrl}
          <ExternalLink size={12} />
        </a>
      )}
    </div>
  );
}

export default function VerifiedInfoDashboard({ lang = 'ta' }) {
  const t = COPY[lang] || COPY.ta;
  const [activeTab, setActiveTab] = useState('weather');

  // District weather state (default: Erode)
  const [weatherDistrict, setWeatherDistrict] = useState('Erode');
  const [weatherCheck, setWeatherCheck] = useState(null);
  const [weatherDbObs, setWeatherDbObs] = useState(null);
  const [weatherBusy, setWeatherBusy] = useState(false);

  // Supabase verified datasets
  const [advisories, setAdvisories] = useState([]);
  const [advisoryQuery, setAdvisoryQuery] = useState('');
  const [advisoryCat, setAdvisoryCat] = useState('all');

  const [marketPrices, setMarketPrices] = useState([]);
  const [marketLiveCheck, setMarketLiveCheck] = useState(null);
  const [marketCrop, setMarketCrop] = useState('');
  const [marketDistrict, setMarketDistrict] = useState('all');
  const [marketPlace, setMarketPlace] = useState('');

  const [schemes, setSchemes] = useState([]);
  const [schemeStatusFilter, setSchemeStatusFilter] = useState('all');

  const [news, setNews] = useState([]);

  async function loadVerifiedTables() {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const [advRes, priceRes, schRes, newsRes] = await Promise.all([
        supabase
          .from('farming_advisories')
          .select('*, information_sources(source_name, source_url, last_checked_at)')
          .eq('is_verified', true)
          .eq('is_published', true)
          .order('published_date', { ascending: false }),
        supabase
          .from('agriculture_market_prices')
          .select('*, information_sources(source_name, source_url, last_checked_at)')
          .eq('is_published', true)
          .order('arrival_date', { ascending: false }),
        supabase
          .from('verified_agriculture_schemes')
          .select('*, information_sources(source_name, source_url, last_checked_at)')
          .eq('is_published', true)
          .in('scheme_status', ['active', 'closed'])
          .order('id', { ascending: true }),
        supabase
          .from('agriculture_news')
          .select('*, information_sources(source_name, source_url, last_checked_at)')
          .eq('is_verified', true)
          .eq('is_published', true)
          .order('published_date', { ascending: false }),
      ]);

      if (!advRes.error && Array.isArray(advRes.data)) setAdvisories(advRes.data);
      if (!priceRes.error && Array.isArray(priceRes.data)) setMarketPrices(priceRes.data);
      if (!schRes.error && Array.isArray(schRes.data)) setSchemes(schRes.data);
      if (!newsRes.error && Array.isArray(newsRes.data)) setNews(newsRes.data);
    } catch {
      // fail safely without displaying fabricated data
    }
  }

  async function checkWeatherForDistrict(dist) {
    setWeatherBusy(true);
    try {
      const [syncRes, dbRes] = await Promise.all([
        fetch(`/api/official-sync?type=weather&district=${encodeURIComponent(dist)}`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        isSupabaseConfigured && supabase
          ? supabase
              .from('weather_observations')
              .select('*, information_sources(source_name, source_url, last_checked_at)')
              .eq('district', dist)
              .eq('is_published', true)
              .order('fetched_at', { ascending: false })
              .limit(1)
              .maybeSingle()
          : Promise.resolve({ data: null }),
      ]);
      setWeatherCheck(syncRes);
      setWeatherDbObs(dbRes?.data || null);
    } finally {
      setWeatherBusy(false);
    }
  }

  async function checkLiveMarketStatus() {
    try {
      const res = await fetch('/api/official-sync?type=market');
      if (res.ok) {
        const json = await res.json();
        setMarketLiveCheck(json);
      }
    } catch {
      // non-fatal
    }
  }

  useEffect(() => {
    loadVerifiedTables();
    checkLiveMarketStatus();
  }, []);

  useEffect(() => {
    checkWeatherForDistrict(weatherDistrict);
  }, [weatherDistrict]);

  const advisoryCategories = useMemo(
    () => ['all', ...new Set(advisories.map((a) => a.category).filter(Boolean))],
    [advisories]
  );

  const filteredAdvisories = useMemo(() => {
    const q = advisoryQuery.trim().toLowerCase();
    return advisories.filter((a) => {
      const catOk = advisoryCat === 'all' || a.category === advisoryCat;
      const qOk =
        !q ||
        [a.title, a.description, a.crop_name, a.category, a.district]
          .join(' ')
          .toLowerCase()
          .includes(q);
      return catOk && qOk;
    });
  }, [advisories, advisoryQuery, advisoryCat]);

  const mergedPrices = useMemo(() => {
    if (marketPrices.length > 0) return marketPrices;
    if (marketLiveCheck?.marketAvailable && Array.isArray(marketLiveCheck.records)) {
      return marketLiveCheck.records.map((r, i) => ({
        id: `live-${i}`,
        ...r,
        information_sources: {
          source_name: marketLiveCheck.sourceName,
          source_url: marketLiveCheck.sourceUrl,
          last_checked_at: marketLiveCheck.lastCheckedAt,
        },
      }));
    }
    return [];
  }, [marketPrices, marketLiveCheck]);

  const priceDistricts = useMemo(
    () => ['all', ...new Set(mergedPrices.map((p) => p.district).filter(Boolean))].sort(),
    [mergedPrices]
  );

  const filteredPrices = useMemo(() => {
    const c = marketCrop.trim().toLowerCase();
    const m = marketPlace.trim().toLowerCase();
    return mergedPrices.filter((p) => {
      const dOk = marketDistrict === 'all' || p.district === marketDistrict;
      const cOk = !c || String(p.crop_name || '').toLowerCase().includes(c);
      const mOk = !m || String(p.market_name || '').toLowerCase().includes(m);
      return dOk && cOk && mOk;
    });
  }, [mergedPrices, marketDistrict, marketCrop, marketPlace]);

  const filteredSchemes = useMemo(() => {
    if (schemeStatusFilter === 'all') return schemes;
    return schemes.filter((s) => s.scheme_status === schemeStatusFilter);
  }, [schemes, schemeStatusFilter]);

  const liveWeatherObs = weatherCheck?.weatherAvailable
    ? weatherCheck.observation
    : weatherDbObs && computeFreshnessStatus(weatherDbObs.fetched_at, 1) === 'current'
      ? weatherDbObs
      : null;

  return (
    <section className="section verified-hub-section" id="verified-hub">
      <div className="agri-container">
        <div className="community-head">
          <div className="section-kicker">
            <ShieldCheck size={13} />
            {t.kicker}
          </div>
          <h2>{t.title}</h2>
          <p className="section-intro">{t.subtitle}</p>
        </div>

        <div className="module-tabs" role="tablist" aria-label={t.title}>
          {[
            { id: 'weather', icon: CloudSun, label: t.tabs.weather },
            { id: 'advisories', icon: BookOpenCheck, label: t.tabs.advisories },
            { id: 'prices', icon: Store, label: t.tabs.prices },
            { id: 'schemes', icon: Landmark, label: t.tabs.schemes },
            { id: 'news', icon: Newspaper, label: t.tabs.news },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`module-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. LIVE WEATHER (IMD + NDMA SACHET) */}
        {activeTab === 'weather' && (
          <div className="module-panel">
            <div className="verified-weather-bar">
              <label className="verified-district-picker">
                <span>{t.weatherDistrictLabel}</span>
                <select
                  value={weatherDistrict}
                  onChange={(e) => setWeatherDistrict(e.target.value)}
                >
                  {TAMIL_NADU_DISTRICTS.map((d) => (
                    <option key={d.name} value={d.name}>
                      {lang === 'ta' ? `${d.ta} (${d.name})` : `${d.name} (${d.ta})`}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                className="button secondary"
                onClick={() => checkWeatherForDistrict(weatherDistrict)}
                disabled={weatherBusy}
              >
                <RefreshCw size={15} className={weatherBusy ? 'spin' : ''} />
                {weatherBusy ? t.weatherChecking : t.weatherRefresh}
              </button>
            </div>

            {liveWeatherObs ? (
              <div className="verified-weather-card">
                <div className="weather-main-head">
                  <div>
                    <span className="agri-badge">{liveWeatherObs.district}</span>
                    <h3>{liveWeatherObs.location || liveWeatherObs.district}</h3>
                    <p>{liveWeatherObs.weather_condition || '—'}</p>
                  </div>
                  <div className="weather-temp-hero">
                    <Thermometer size={26} />
                    <strong>
                      {liveWeatherObs.temperature !== null ? `${liveWeatherObs.temperature}°C` : '—'}
                    </strong>
                  </div>
                </div>

                <div className="calc-results-grid">
                  <div className="calc-stat">
                    <small>
                      <Thermometer size={12} /> {t.tempLabel}
                    </small>
                    <strong>
                      {liveWeatherObs.temperature !== null ? `${liveWeatherObs.temperature}°C` : '—'}
                    </strong>
                  </div>
                  <div className="calc-stat">
                    <small>
                      <Droplets size={12} /> {t.humidityLabel}
                    </small>
                    <strong>
                      {liveWeatherObs.humidity !== null ? `${liveWeatherObs.humidity}%` : '—'}
                    </strong>
                  </div>
                  <div className="calc-stat">
                    <small>
                      <CloudRain size={12} /> {t.rainfallLabel}
                    </small>
                    <strong>
                      {liveWeatherObs.rainfall !== null ? `${liveWeatherObs.rainfall} mm` : '—'}
                    </strong>
                  </div>
                  <div className="calc-stat">
                    <small>
                      <Wind size={12} /> {t.windLabel}
                    </small>
                    <strong>
                      {liveWeatherObs.wind_speed !== null
                        ? `${liveWeatherObs.wind_speed} km/h`
                        : '—'}
                    </strong>
                  </div>
                </div>

                {liveWeatherObs.alert_description && (
                  <div className="form-message warning">{liveWeatherObs.alert_description}</div>
                )}

                <SourceAttributionBar
                  sourceName={
                    weatherCheck?.sourceName ||
                    liveWeatherObs.information_sources?.source_name ||
                    'India Meteorological Department (IMD)'
                  }
                  sourceUrl={
                    weatherCheck?.sourceUrl ||
                    liveWeatherObs.information_sources?.source_url ||
                    'https://mausam.imd.gov.in/'
                  }
                  publishedAt={formatDateTime(liveWeatherObs.observed_at, lang)}
                  checkedAt={weatherCheck?.lastCheckedAt || liveWeatherObs.fetched_at}
                  status="current"
                  t={t}
                  lang={lang}
                />
              </div>
            ) : (
              <div className="verified-unavailable-card">
                <div className="unavailable-head">
                  <span className="module-empty-icon">
                    <CloudRain size={26} />
                  </span>
                  <div>
                    <h3>{t.weatherUnavailableTitle}</h3>
                    <p>{t.weatherUnavailableNote}</p>
                    {weatherCheck?.apiRequirement && (
                      <small className="api-req-note">{weatherCheck.apiRequirement}</small>
                    )}
                  </div>
                </div>

                <div className="unavailable-actions">
                  <a
                    href="https://mausam.imd.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button primary"
                  >
                    {t.weatherOpenImd}
                    <ExternalLink size={15} />
                  </a>
                  <a
                    href="https://api.imd.gov.in/public/api_reference.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button secondary"
                  >
                    IMD API Docs
                    <ExternalLink size={15} />
                  </a>
                </div>

                <SourceAttributionBar
                  sourceName={weatherCheck?.sourceName || 'India Meteorological Department (IMD)'}
                  sourceUrl={weatherCheck?.sourceUrl || 'https://mausam.imd.gov.in/'}
                  publishedAt="—"
                  checkedAt={weatherCheck?.lastCheckedAt || new Date().toISOString()}
                  status="unavailable"
                  t={t}
                  lang={lang}
                />
              </div>
            )}

            {/* Live NDMA SACHET Official Alerts Check */}
            <div className="sachet-box">
              <div className="sachet-head">
                <AlertTriangle size={16} />
                <strong>{t.weatherSachetTitle}</strong>
                {weatherCheck?.sachet?.checkedAt && (
                  <small>
                    {t.metaChecked}: {formatDateTime(weatherCheck.sachet.checkedAt, lang)}
                  </small>
                )}
              </div>
              {weatherCheck?.sachet?.alerts?.length > 0 ? (
                <div className="sachet-list">
                  {weatherCheck.sachet.alerts.map((al, i) => (
                    <div key={al.identifier || i} className="sachet-alert-item">
                      <span className="status-pill draft">{al.severity || al.disaster_type}</span>
                      <div>
                        <strong>{al.disaster_type}</strong>
                        <p>{al.warning_message}</p>
                        <small>{al.area_description}</small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="sachet-none">{t.weatherSachetNone}</p>
              )}
              <a
                href="https://sachet.ndma.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="verified-source-link"
              >
                {t.metaOriginalUrl}: https://sachet.ndma.gov.in/ <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}

        {/* 2. VERIFIED FARMING ADVISORIES */}
        {activeTab === 'advisories' && (
          <div className="module-panel">
            <div className="crop-toolbar">
              <div className="season-pills">
                {advisoryCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`season-pill ${advisoryCat === cat ? 'active' : ''}`}
                    onClick={() => setAdvisoryCat(cat)}
                  >
                    {cat === 'all' ? t.allCategories : cat}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="module-search"
                placeholder={t.advisorySearchPh}
                value={advisoryQuery}
                onChange={(e) => setAdvisoryQuery(e.target.value)}
              />
            </div>

            {filteredAdvisories.length === 0 ? (
              <div className="module-empty-card">
                <p>No verified advisories matched this filter.</p>
              </div>
            ) : (
              <div className="agri-grid two-cols">
                {filteredAdvisories.map((adv) => (
                  <article key={adv.id} className="agri-card verified-card">
                    <div className="agri-card-top">
                      <span className="agri-badge">{adv.category || adv.crop_name}</span>
                      {adv.crop_name && <span className="agri-duration">{adv.crop_name}</span>}
                    </div>
                    <h3>{adv.title}</h3>
                    <p className="agri-card-desc">{adv.description}</p>
                    {adv.district && (
                      <div className="event-location-line">
                        <MapPin size={14} />
                        <span>
                          {t.regionLabel}: {adv.district}
                        </span>
                      </div>
                    )}
                    <SourceAttributionBar
                      sourceName={adv.information_sources?.source_name || 'ICAR / TNAU'}
                      sourceUrl={adv.source_article_url || adv.information_sources?.source_url}
                      publishedAt={formatDateOnly(adv.published_date, lang)}
                      checkedAt={adv.verified_at || adv.updated_at}
                      status="current"
                      t={t}
                      lang={lang}
                    />
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. LIVE AGMARKNET / e-NAM MARKET PRICES */}
        {activeTab === 'prices' && (
          <div className="module-panel">
            <div className="prices-toolbar">
              <div className="prices-search-wrap">
                <Search size={15} className="prices-search-icon" />
                <input
                  className="module-search prices-search-input"
                  placeholder={t.marketCropPh}
                  value={marketCrop}
                  onChange={(e) => setMarketCrop(e.target.value)}
                />
              </div>
              <select
                className="module-search"
                value={marketDistrict}
                onChange={(e) => setMarketDistrict(e.target.value)}
              >
                <option value="all">{t.marketDistrictLabel}</option>
                {priceDistricts
                  .filter((d) => d !== 'all')
                  .map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
              </select>
              <input
                className="module-search"
                placeholder={t.marketInputPh}
                value={marketPlace}
                onChange={(e) => setMarketPlace(e.target.value)}
              />
            </div>

            {filteredPrices.length === 0 ? (
              <div className="verified-unavailable-card">
                <div className="unavailable-head">
                  <span className="module-empty-icon">
                    <Store size={26} />
                  </span>
                  <div>
                    <h3>{t.marketUnavailableTitle}</h3>
                    <p>{t.marketUnavailableNote}</p>
                    {marketLiveCheck?.apiRequirement && (
                      <small className="api-req-note">{marketLiveCheck.apiRequirement}</small>
                    )}
                  </div>
                </div>
                <div className="unavailable-actions">
                  <a
                    href="https://agmarknet.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button primary"
                  >
                    AGMARKNET Portal <ExternalLink size={15} />
                  </a>
                  <a
                    href="https://www.enam.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button secondary"
                  >
                    e-NAM Portal <ExternalLink size={15} />
                  </a>
                </div>
                <SourceAttributionBar
                  sourceName={marketLiveCheck?.sourceName || 'AGMARKNET / OGD India'}
                  sourceUrl="https://agmarknet.gov.in/"
                  publishedAt="—"
                  checkedAt={marketLiveCheck?.lastCheckedAt || new Date().toISOString()}
                  status="unavailable"
                  t={t}
                  lang={lang}
                />
              </div>
            ) : (
              <div className="agri-grid">
                {filteredPrices.map((row) => {
                  const status = computeFreshnessStatus(row.arrival_date, 2);
                  return (
                    <article key={row.id} className="agri-card verified-card">
                      <div className="agri-card-top">
                        <span className="agri-badge">{row.district}</span>
                        <span className="agri-duration">{row.market_name}</span>
                      </div>
                      <h3>{row.crop_name}</h3>
                      <div className="calc-results-grid three-cols">
                        <div className="calc-stat">
                          <small>{t.marketMin}</small>
                          <strong>
                            {row.minimum_price ? `₹${row.minimum_price}` : '—'}
                          </strong>
                        </div>
                        <div className="calc-stat positive">
                          <small>{t.marketModal}</small>
                          <strong>{row.modal_price ? `₹${row.modal_price}` : '—'}</strong>
                        </div>
                        <div className="calc-stat">
                          <small>{t.marketMax}</small>
                          <strong>
                            {row.maximum_price ? `₹${row.maximum_price}` : '—'}
                          </strong>
                        </div>
                      </div>
                      <small className="field-hint">
                        Unit: ₹ / {row.price_unit || 'Quintal'}
                      </small>
                      <SourceAttributionBar
                        sourceName={row.information_sources?.source_name || 'AGMARKNET / OGD'}
                        sourceUrl={row.source_url || 'https://agmarknet.gov.in/'}
                        publishedAt={formatDateOnly(row.arrival_date, lang)}
                        checkedAt={row.fetched_at}
                        status={status}
                        t={t}
                        lang={lang}
                      />
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 4. VERIFIED GOVERNMENT SCHEMES */}
        {activeTab === 'schemes' && (
          <div className="module-panel">
            <div className="events-filter-bar">
              {[
                { key: 'all', label: t.schemeFilterAll },
                { key: 'active', label: t.schemeActive },
                { key: 'closed', label: t.schemeClosed },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`season-pill ${schemeStatusFilter === opt.key ? 'active' : ''}`}
                  onClick={() => setSchemeStatusFilter(opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="agri-grid two-cols">
              {filteredSchemes.map((s) => (
                <article key={s.id} className="agri-card verified-card">
                  <div className="agri-card-top">
                    <span className="agri-badge">{s.department || 'Government'}</span>
                    <span
                      className={`verified-status-pill ${
                        s.scheme_status === 'active' ? 'current' : 'outdated'
                      }`}
                    >
                      {s.scheme_status === 'active' ? t.schemeActive : t.schemeClosed}
                    </span>
                  </div>
                  <h3>{s.scheme_name}</h3>
                  <p className="agri-card-desc">{s.description}</p>
                  <div className="scheme-details">
                    {s.eligibility && (
                      <div>
                        <strong>{t.eligibility}:</strong> {s.eligibility}
                      </div>
                    )}
                    {s.benefits && (
                      <div>
                        <strong>{t.benefits}:</strong> {s.benefits}
                      </div>
                    )}
                    {s.required_documents && (
                      <div>
                        <strong>{t.documents}:</strong> {s.required_documents}
                      </div>
                    )}
                    {s.application_process && (
                      <div>
                        <strong>{t.process}:</strong> {s.application_process}
                      </div>
                    )}
                  </div>
                  {s.application_url && (
                    <a
                      href={s.application_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button primary scheme-link-btn"
                    >
                      {t.applyLink} <ExternalLink size={15} />
                    </a>
                  )}
                  <SourceAttributionBar
                    sourceName={s.information_sources?.source_name || 'Official Portal'}
                    sourceUrl={s.source_url || s.application_url}
                    publishedAt={formatDateOnly(
                      s.last_verified_at?.slice(0, 10),
                      lang
                    )}
                    checkedAt={s.last_verified_at || s.updated_at}
                    status={s.scheme_status === 'active' ? 'current' : 'outdated'}
                    t={t}
                    lang={lang}
                  />
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 5. VERIFIED AGRICULTURE NEWS */}
        {activeTab === 'news' && (
          <div className="module-panel">
            {news.length === 0 ? (
              <div className="module-empty-card">
                <p>{t.newsEmpty}</p>
              </div>
            ) : (
              <div className="agri-grid">
                {news.map((item) => (
                  <article key={item.id} className="agri-card verified-card">
                    <div className="agri-card-top">
                      <span className="agri-badge">{item.category || 'Official Release'}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p className="agri-card-desc">{item.summary}</p>
                    {item.article_url && (
                      <a
                        href={item.article_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="button secondary scheme-link-btn"
                      >
                        {t.readOriginal} <ExternalLink size={15} />
                      </a>
                    )}
                    <SourceAttributionBar
                      sourceName={item.information_sources?.source_name || 'PIB / Official'}
                      sourceUrl={item.article_url || item.information_sources?.source_url}
                      publishedAt={formatDateOnly(item.published_date, lang)}
                      checkedAt={item.verified_at || item.updated_at}
                      status={computeFreshnessStatus(item.published_date, 365)}
                      t={t}
                      lang={lang}
                    />
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
