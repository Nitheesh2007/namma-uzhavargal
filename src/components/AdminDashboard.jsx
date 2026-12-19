import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpenCheck,
  Bug,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  CloudSun,
  Database,
  Download,
  Inbox,
  Landmark,
  Languages,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  ShieldCheck,
  Sprout,
  Sun,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AGRI_EASE, AnimatedCounter } from '../utils/motion';
import AdminContactMessages from './AdminContactMessages';
import AdminEmailSender from './AdminEmailSender';
import AdminFarmerServices from './AdminFarmerServices';
import AdminGenericCrud from './AdminGenericCrud';
import AdminMarketPrices from './AdminMarketPrices';
import AdminModules from './AdminModules';
import AdminVerifiedCenter from './AdminVerifiedCenter';

const SIDEBAR_GROUPS = [
  {
    groupEn: 'Overview',
    groupTa: 'மேலோட்டம்',
    items: [
      { id: 'overview', en: 'Dashboard Analytics', ta: 'டாஷ்போர்டு பகுப்பாய்வு', icon: LayoutDashboard },
      { id: 'registrations', en: 'Farmer Registrations', ta: 'உழவர் பதிவுகள்', icon: Users },
    ],
  },
  {
    groupEn: 'Verified AgriTech Info',
    groupTa: 'அதிகாரப்பூர்வ தகவல்கள்',
    items: [
      { id: 'weather', en: 'Weather Info (IMD)', ta: 'வானிலை (IMD)', icon: CloudSun },
      { id: 'prices', en: 'District Crop Prices', ta: '38 மாவட்ட விலைகள்', icon: TrendingUp },
      { id: 'crop_loans', en: 'Crop Loan Info', ta: 'பயிர்க் கடன் தகவல்', icon: Landmark },
      { id: 'crop_calendar', en: 'Crop Calendar', ta: 'பயிர் கால அட்டவணை', icon: CalendarRange },
      { id: 'pest_alerts', en: 'Pest & Disease Alerts', ta: 'பூச்சி எச்சரிக்கை', icon: Bug },
      { id: 'farmer_services', en: 'Farmer Services (8)', ta: 'உழவர் சேவைகள் (8)', icon: Sprout },
      { id: 'advisories', en: 'Farming Advisories', ta: 'வேளாண் ஆலோசனைகள்', icon: BookOpenCheck },
      { id: 'verified_schemes', en: 'Verified Schemes', ta: 'அங்கீகரித்த திட்டங்கள்', icon: Award },
      { id: 'agri_news', en: 'Agriculture News', ta: 'வேளாண் செய்திகள்', icon: Newspaper },
    ],
  },
  {
    groupEn: 'Community & Outreach',
    groupTa: 'சமூகம் & தொடர்பு',
    items: [
      { id: 'updates', en: 'Agriculture Updates', ta: 'வேளாண்மைத் தகவல்கள்', icon: Sprout },
      { id: 'schemes', en: 'Community Schemes', ta: 'அரசு நலத்திட்டங்கள்', icon: Landmark },
      { id: 'events', en: 'Events & Activities', ta: 'நிகழ்வுகள் & செயல்பாடு', icon: CalendarDays },
      { id: 'community_posts', en: 'Stories & Discussions', ta: 'கதைகள் & கலந்துரையாடல்', icon: BookOpenCheck },
      { id: 'contact_messages', en: 'Contact Messages', ta: 'தொடர்புச் செய்திகள்', icon: Inbox },
      { id: 'messages', en: 'Bulk Email Sender', ta: 'மின்னஞ்சல் அனுப்பி', icon: Mail },
    ],
  },
  {
    groupEn: 'Sources & Logs',
    groupTa: 'ஆதாரங்கள் & பதிவுகள்',
    items: [
      { id: 'sources', en: 'Information Sources', ta: 'தகவல் ஆதாரங்கள்', icon: Database },
      { id: 'sync_logs', en: 'Synchronization History', ta: 'ஒத்திசைவு வரலாறு', icon: Activity },
    ],
  },
];

export default function AdminDashboard({ lang, setLang, theme, setTheme, onRegistrationDeleted }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(isSupabaseConfigured);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [regError, setRegError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [stats, setStats] = useState(null);
  const [toasts, setToasts] = useState([]);

  function notify(type, message) {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }

  async function loadOverviewStats() {
    if (!supabase) return;
    const queries = [
      supabase.from('farmer_registrations').select('*', { count: 'exact', head: true }),
      supabase.from('district_crop_prices').select('*', { count: 'exact', head: true }),
      supabase.from('crop_loan_information').select('*', { count: 'exact', head: true }),
      supabase.from('crop_calendar').select('*', { count: 'exact', head: true }),
      supabase.from('pest_disease_alerts').select('*', { count: 'exact', head: true }),
      supabase.from('farming_advisories').select('*', { count: 'exact', head: true }),
      supabase.from('verified_agriculture_schemes').select('*', { count: 'exact', head: true }),
      supabase.from('agriculture_news').select('*', { count: 'exact', head: true }),
      supabase.from('agriculture_updates').select('*', { count: 'exact', head: true }),
      supabase.from('community_events').select('*', { count: 'exact', head: true }),
      supabase.from('contact_messages').select('*', { count: 'exact', head: true }),
      supabase.from('information_sources').select('*', { count: 'exact', head: true }),
      supabase.from('information_sync_logs').select('*', { count: 'exact', head: true }),
    ];
    const results = await Promise.all(queries);
    setStats({
      registrations: results[0].count ?? 0,
      prices: results[1].count ?? 0,
      cropLoans: results[2].count ?? 0,
      cropCalendar: results[3].count ?? 0,
      pestAlerts: results[4].count ?? 0,
      advisories: results[5].count ?? 0,
      schemes: results[6].count ?? 0,
      news: results[7].count ?? 0,
      updates: results[8].count ?? 0,
      events: results[9].count ?? 0,
      contactMessages: results[10].count ?? 0,
      sources: results[11].count ?? 0,
      syncLogs: results[12].count ?? 0,
    });
  }

  async function loadRows() {
    if (!supabase) return;
    setRegError('');
    try {
      const { data, error } = await supabase
        .from('farmer_registrations')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        setRegError(error.message);
        return;
      }
      setRows(data || []);
    } catch (err) {
      setRegError(err?.message || 'Failed to load registrations.');
    }
  }

  async function refreshAllDashboard() {
    await Promise.all([loadRows(), loadOverviewStats()]);
    notify('success', lang === 'ta' ? 'தரவுகள் புதுப்பிக்கப்பட்டன.' : 'Dashboard data refreshed.');
  }

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthChecking(false);
      return;
    }
    let mounted = true;

    async function initAdminSession() {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!mounted) return;
        if (!sessionData?.session) {
          setSession(null);
          return;
        }

        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (!mounted) return;
        if (userError || !userData?.user) {
          await supabase.auth.signOut();
          if (mounted) {
            setSession(null);
            setRows([]);
          }
          return;
        }

        let activeSession = sessionData.session;
        if (
          userData.user.app_metadata?.role === 'admin' &&
          activeSession.user?.app_metadata?.role !== 'admin'
        ) {
          const { data: refreshed } = await supabase.auth.refreshSession();
          if (refreshed?.session) activeSession = refreshed.session;
        }

        const mergedSession = { ...activeSession, user: userData.user };
        setSession(mergedSession);
        if (userData.user.app_metadata?.role === 'admin') {
          loadRows();
          loadOverviewStats();
        }
      } finally {
        if (mounted) setAuthChecking(false);
      }
    }

    initAdminSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      if (!nextSession) {
        setRows([]);
      } else if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') &&
        nextSession.user?.app_metadata?.role === 'admin'
      ) {
        loadRows();
        loadOverviewStats();
      }
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function formatAuthError(rawMsg) {
    const msg = String(rawMsg || '');
    if (/failed to fetch|networkerror|load failed/i.test(msg)) {
      return lang === 'ta'
        ? 'இணைய இணைப்புப் பிழை: அங்கீகார சேவையகத்தைத் தொடர்பு கொள்ள முடியவில்லை.'
        : 'Network error: Unable to reach the authentication server. Please check your connection and try again.';
    }
    return msg || 'Sign in failed.';
  }

  async function signIn(e) {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setAuthError('Supabase is not configured.');
      return;
    }
    setAuthLoading(true);
    setAuthError('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setAuthLoading(false);
      if (error) {
        setAuthError(formatAuthError(error.message));
        return;
      }
      setSession(data.session);
      if (data.session?.user?.app_metadata?.role === 'admin') {
        await Promise.all([loadRows(), loadOverviewStats()]);
      }
    } catch (err) {
      setAuthLoading(false);
      setAuthError(formatAuthError(err?.message));
    }
  }

  async function logout() {
    if (supabase) await supabase.auth.signOut();
    setSession(null);
    setRows([]);
    setConfirmDeleteId(null);
  }

  const isAdmin = session?.user?.app_metadata?.role === 'admin';

  async function deleteRegistration(row) {
    if (!supabase || !isAdmin || !row?.id) return;
    setDeletingId(row.id);
    setRegError('');
    try {
      const { error } = await supabase.from('farmer_registrations').delete().eq('id', row.id);
      if (error) {
        setRegError(error.message || 'Unable to delete registration.');
        notify('error', error.message);
        return;
      }
      setRows((prev) => prev.filter((item) => item.id !== row.id));
      setConfirmDeleteId(null);
      notify('success', `Deleted registration for ${row.full_name}.`);
      await Promise.all([loadRows(), loadOverviewStats(), onRegistrationDeleted?.()]);
    } finally {
      setDeletingId(null);
    }
  }

  const districts = useMemo(
    () => Array.from(new Set(rows.map((r) => r.district))).sort((a, b) => a.localeCompare(b)),
    [rows]
  );

  const filtered = useMemo(
    () =>
      rows.filter(
        (r) =>
          (districtFilter === 'all' || r.district === districtFilter) &&
          `${r.full_name} ${r.mobile_number} ${r.email || ''} ${r.district} ${r.village}`
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [rows, districtFilter, search]
  );

  const topDistrictBreakdown = useMemo(() => {
    const counts = {};
    rows.forEach((r) => {
      if (!r.district) return;
      counts[r.district] = (counts[r.district] || 0) + 1;
    });
    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7);
    const maxVal = sorted[0]?.[1] || 1;
    return sorted.map(([name, count]) => ({
      name,
      count,
      pct: Math.max(10, Math.round((count / maxVal) * 100)),
    }));
  }, [rows]);

  function exportCsv() {
    const cols = ['full_name', 'mobile_number', 'email', 'district', 'village', 'created_at'];
    const csv = [
      cols.join(','),
      ...filtered.map((r) =>
        cols.map((k) => `"${String(r[k] ?? '').replaceAll('"', '""')}"`).join(',')
      ),
    ].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'namma-uzhavargal-registrations.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  if (authChecking) {
    return (
      <main className="nu-auth-page">
        <div className="nu-auth-card">
          <div className="nu-auth-badge">
            <ShieldCheck size={28} />
          </div>
          <h1>{lang === 'ta' ? 'அமர்வு சரிபார்க்கப்படுகிறது...' : 'Verifying admin session...'}</h1>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="nu-auth-page">
        <motion.div
          className="nu-auth-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: AGRI_EASE }}
        >
          <Link to="/" className="nu-back-link">
            ← {lang === 'ta' ? 'முகப்பிற்குத் திரும்பு' : 'Back to Website'}
          </Link>
          <div className="nu-auth-badge">
            <ShieldCheck size={28} />
          </div>
          <span className="nu-kicker">NAMMA UZHAVARGAL · RESTRICTED</span>
          <h1>{lang === 'ta' ? 'நிர்வாகி உள்நுழைவு' : 'Admin Command Login'}</h1>
          <p>
            {lang === 'ta'
              ? 'அங்கீகரிக்கப்பட்ட நிர்வாகி மின்னஞ்சல் & கடவுச்சொல் மூலம் உள்நுழையவும்.'
              : 'Sign in with your Supabase administrator account to manage AgriTech modules.'}
          </p>
          <form onSubmit={signIn} className="nu-auth-form">
            <label>
              <span>Email address</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label>
              <span>Password</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {authError && <div className="nu-msg-alert error">{authError}</div>}
            <button type="submit" className="nu-btn-primary full" disabled={authLoading}>
              <span>{authLoading ? 'Signing in...' : 'Sign in to Dashboard'}</span>
              <ArrowRight size={17} />
            </button>
          </form>
        </motion.div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="nu-auth-page">
        <div className="nu-auth-card">
          <Link to="/" className="nu-back-link">
            ← Back to website
          </Link>
          <div className="nu-auth-badge">
            <AlertCircle size={28} />
          </div>
          <h1>Administrator access required</h1>
          <p>Your account does not have the admin role in Supabase app_metadata.</p>
          <button type="button" className="nu-btn-outline full" onClick={logout}>
            Sign out
          </button>
        </div>
      </main>
    );
  }

  const allItems = SIDEBAR_GROUPS.flatMap((g) => g.items);
  const activeItem = allItems.find((i) => i.id === activeTab) || allItems[0];

  function renderMainContent() {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="nu-admin-overview">
            <div className="nu-kpi-grid">
              {[
                {
                  label: lang === 'ta' ? 'மொத்த பதிவுகள்' : 'Farmer Registrations',
                  value: stats?.registrations ?? rows.length,
                  icon: Users,
                  tone: 'emerald',
                  tab: 'registrations',
                },
                {
                  label: lang === 'ta' ? 'மாவட்ட விலைகள்' : 'District Crop Prices',
                  value: stats?.prices ?? 38,
                  icon: TrendingUp,
                  tone: 'amber',
                  tab: 'prices',
                },
                {
                  label: lang === 'ta' ? 'பயிர்க் கடன் வழிகாட்டி' : 'Crop Loan Guides',
                  value: stats?.cropLoans ?? 0,
                  icon: Landmark,
                  tone: 'sky',
                  tab: 'crop_loans',
                },
                {
                  label: lang === 'ta' ? 'பூச்சி எச்சரிக்கைகள்' : 'Pest & Disease Alerts',
                  value: stats?.pestAlerts ?? 0,
                  icon: Bug,
                  tone: 'rose',
                  tab: 'pest_alerts',
                },
                {
                  label: lang === 'ta' ? 'பயிர் கால அட்டவணை' : 'Crop Calendar Entries',
                  value: stats?.cropCalendar ?? 0,
                  icon: CalendarRange,
                  tone: 'lime',
                  tab: 'crop_calendar',
                },
                {
                  label: lang === 'ta' ? 'அரசுத் திட்டங்கள்' : 'Verified Schemes',
                  value: stats?.schemes ?? 0,
                  icon: Award,
                  tone: 'indigo',
                  tab: 'verified_schemes',
                },
                {
                  label: lang === 'ta' ? 'தொடர்புச் செய்திகள்' : 'Contact Messages',
                  value: stats?.contactMessages ?? 0,
                  icon: Inbox,
                  tone: 'amber',
                  tab: 'contact_messages',
                },
                {
                  label: lang === 'ta' ? 'தகவல் ஆதாரங்கள்' : 'Official Sources',
                  value: stats?.sources ?? 0,
                  icon: Database,
                  tone: 'emerald',
                  tab: 'sources',
                },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <motion.button
                    key={kpi.label}
                    type="button"
                    className={`nu-kpi-card tone-${kpi.tone}`}
                    whileHover={{ y: -3 }}
                    onClick={() => setActiveTab(kpi.tab)}
                  >
                    <div className="nu-kpi-icon">
                      <Icon size={20} />
                    </div>
                    <div className="nu-kpi-meta">
                      <strong>
                        <AnimatedCounter value={kpi.value} />
                      </strong>
                      <span>{kpi.label}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="nu-overview-split">
              <div className="nu-analytics-card">
                <div className="nu-analytics-head">
                  <BarChart3 size={18} />
                  <div>
                    <h3>
                      {lang === 'ta'
                        ? 'மாவட்ட வாரியான உழவர் பதிவுகள் (உண்மையான தரவு)'
                        : 'Live Registrations by District (Actual Database Records)'}
                    </h3>
                    <small>
                      {lang === 'ta'
                        ? `மொத்தப் பதிவுகள்: ${rows.length} · ${districts.length} மாவட்டங்கள்`
                        : `Computed strictly from ${rows.length} live registrations across ${districts.length} districts`}
                    </small>
                  </div>
                </div>
                {topDistrictBreakdown.length === 0 ? (
                  <div className="nu-empty-box compact">
                    <p>No registration records yet.</p>
                  </div>
                ) : (
                  <div className="nu-dist-bars">
                    {topDistrictBreakdown.map((d) => (
                      <div key={d.name} className="nu-dist-bar-row">
                        <span className="nu-dist-name">{d.name}</span>
                        <div className="nu-dist-track">
                          <motion.div
                            className="nu-dist-fill"
                            initial={{ width: 0 }}
                            animate={{ width: `${d.pct}%` }}
                            transition={{ duration: 0.6, ease: AGRI_EASE }}
                          />
                        </div>
                        <strong className="nu-dist-count">{d.count}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="nu-analytics-card">
                <div className="nu-analytics-head">
                  <Activity size={18} />
                  <div>
                    <h3>
                      {lang === 'ta' ? 'தரவுத்தளப் பிரிவு சுருக்கம்' : 'Live Content Distribution'}
                    </h3>
                    <small>
                      {lang === 'ta'
                        ? 'அனைத்து 15 நிர்வாகப் பிரிவுகளின் நேரடி எண்ணிக்கை'
                        : 'Verified row totals across platform modules'}
                    </small>
                  </div>
                </div>
                <div className="nu-module-summary-list">
                  {[
                    { name: 'Farming Advisories', count: stats?.advisories ?? 0, tab: 'advisories' },
                    { name: 'Agriculture Updates', count: stats?.updates ?? 0, tab: 'updates' },
                    { name: 'Verified Agriculture News', count: stats?.news ?? 0, tab: 'agri_news' },
                    { name: 'Community Events', count: stats?.events ?? 0, tab: 'events' },
                    { name: 'API Sync Logs', count: stats?.syncLogs ?? 0, tab: 'sync_logs' },
                  ].map((m) => (
                    <button
                      key={m.name}
                      type="button"
                      className="nu-summary-row-btn"
                      onClick={() => setActiveTab(m.tab)}
                    >
                      <span>{m.name}</span>
                      <strong>{m.count}</strong>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'registrations':
        return (
          <div className="nu-admin-panel">
            <div className="nu-admin-panel-head">
              <div>
                <h2>{lang === 'ta' ? 'உழவர் பதிவுகள்' : 'Farmer Registrations'}</h2>
                <p>
                  {lang === 'ta'
                    ? 'பதிவுகளைத் தேடலாம், மாவட்ட வாரியாகப் பிரிக்கலாம், CSV ஆகப் பதிவிறக்கலாம் அல்லது நீக்கலாம்.'
                    : 'Search, filter by district, export filtered CSV, or delete individual registrations.'}
                </p>
              </div>
              <div className="nu-admin-panel-actions">
                <button type="button" className="nu-btn-outline" onClick={loadRows}>
                  <RefreshCw size={15} />
                  <span>{lang === 'ta' ? 'புதுப்பி' : 'Refresh'}</span>
                </button>
                <button type="button" className="nu-btn-primary" onClick={exportCsv}>
                  <Download size={15} />
                  <span>Export CSV ({filtered.length})</span>
                </button>
              </div>
            </div>

            <div className="nu-admin-filter-row">
              <label className="nu-admin-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, mobile, email, village..."
                />
              </label>
              <select
                className="nu-admin-select"
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
              >
                <option value="all">All Districts ({rows.length})</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {regError && <div className="nu-msg-alert error">{regError}</div>}

            <div className="nu-admin-table-wrap">
              <table className="nu-admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Mobile</th>
                    <th>Email</th>
                    <th>District</th>
                    <th>Village / Area</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, idx) => (
                    <tr key={r.id}>
                      <td>{idx + 1}</td>
                      <td>
                        <strong>{r.full_name}</strong>
                      </td>
                      <td>{r.mobile_number}</td>
                      <td>{r.email || '—'}</td>
                      <td>{r.district}</td>
                      <td>{r.village}</td>
                      <td>{new Date(r.created_at).toLocaleDateString()}</td>
                      <td>
                        {confirmDeleteId === r.id ? (
                          <div className="nu-confirm-inline">
                            <button
                              type="button"
                              className="nu-btn-danger-xs"
                              disabled={deletingId === r.id}
                              onClick={() => deleteRegistration(r)}
                            >
                              {deletingId === r.id ? '...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              className="nu-btn-cancel-xs"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="nu-icon-btn danger"
                            onClick={() => setConfirmDeleteId(r.id)}
                            aria-label={`Delete ${r.full_name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="nu-empty-box compact">No matching registrations found.</div>
              )}
            </div>
          </div>
        );

      case 'prices':
        return <AdminMarketPrices lang={lang} />;
      case 'crop_loans':
        return <AdminGenericCrud moduleKey="crop_loan_information" lang={lang} onNotify={notify} />;
      case 'crop_calendar':
        return <AdminGenericCrud moduleKey="crop_calendar" lang={lang} onNotify={notify} />;
      case 'pest_alerts':
        return <AdminGenericCrud moduleKey="pest_disease_alerts" lang={lang} onNotify={notify} />;
      case 'farmer_services':
        return <AdminFarmerServices mode="services" lang={lang} onNotify={notify} />;
      case 'community_posts':
        return <AdminFarmerServices mode="community" lang={lang} onNotify={notify} />;
      case 'weather':
        return <AdminVerifiedCenter lang={lang} initialSubTab="weather" />;
      case 'advisories':
        return <AdminVerifiedCenter lang={lang} initialSubTab="advisories" />;
      case 'verified_schemes':
        return <AdminVerifiedCenter lang={lang} initialSubTab="schemes" />;
      case 'agri_news':
        return <AdminVerifiedCenter lang={lang} initialSubTab="news" />;
      case 'sources':
      case 'sync_logs':
        return <AdminVerifiedCenter lang={lang} initialSubTab="sources" />;
      case 'updates':
        return <AdminModules mode="updates" lang={lang} />;
      case 'schemes':
        return <AdminModules mode="schemes" lang={lang} />;
      case 'events':
        return <AdminModules mode="events" lang={lang} />;
      case 'contact_messages':
        return <AdminContactMessages lang={lang} onNotify={notify} />;
      case 'messages':
        return <AdminEmailSender lang={lang} rows={rows} />;
      default:
        return null;
    }
  }

  return (
    <div className={collapsed ? 'nu-saas-admin is-collapsed' : 'nu-saas-admin'}>
      <aside className="nu-admin-sidebar">
        <div className="nu-sidebar-top">
          <Link to="/" className="nu-sidebar-brand">
            <img src="/logo.jpg" alt="நம்ம உழவர்கள்" />
            {!collapsed && (
              <div>
                <strong>நம்ம உழவர்கள்</strong>
                <small>AgriTech SaaS Admin</small>
              </div>
            )}
          </Link>
          <button
            type="button"
            className="nu-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        <nav className="nu-sidebar-nav" aria-label="Admin Modules">
          {SIDEBAR_GROUPS.map((grp) => (
            <div key={grp.groupEn} className="nu-sidebar-group">
              {!collapsed && (
                <div className="nu-sidebar-group-title">
                  {lang === 'ta' ? grp.groupTa : grp.groupEn}
                </div>
              )}
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={active ? 'nu-sidebar-item active' : 'nu-sidebar-item'}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    title={lang === 'ta' ? item.ta : item.en}
                  >
                    <Icon size={17} />
                    {!collapsed && <span>{lang === 'ta' ? item.ta : item.en}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="nu-sidebar-footer">
          <button type="button" className="nu-sidebar-logout" onClick={logout}>
            <LogOut size={16} />
            {!collapsed && <span>{lang === 'ta' ? 'வெளியேறு' : 'Sign Out'}</span>}
          </button>
        </div>
      </aside>

      <div className="nu-admin-main">
        <header className="nu-admin-topbar">
          <div className="nu-topbar-left">
            <button
              type="button"
              className="nu-mobile-sidebar-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={19} />
            </button>
            <div>
              <small className="nu-topbar-kicker">ADMIN COMMAND CENTER</small>
              <h1>{lang === 'ta' ? activeItem.ta : activeItem.en}</h1>
            </div>
          </div>

          <div className="nu-topbar-right">
            <span className="nu-admin-email-chip">{session?.user?.email}</span>
            <button
              type="button"
              className="nu-icon-pill"
              onClick={refreshAllDashboard}
              title="Refresh all stats"
            >
              <RefreshCw size={15} />
            </button>
            <button
              type="button"
              className="nu-icon-pill"
              onClick={() => setTheme((p) => (p === 'dark' ? 'light' : 'dark'))}
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              type="button"
              className="nu-lang-pill"
              onClick={() => setLang((p) => (p === 'ta' ? 'en' : 'ta'))}
            >
              <Languages size={14} />
              <span>{lang === 'ta' ? 'EN' : 'தமிழ்'}</span>
            </button>
            <Link to="/" className="nu-btn-outline-xs">
              ← {lang === 'ta' ? 'இணையதளம்' : 'Public Site'}
            </Link>
          </div>
        </header>

        <div className="nu-admin-content">{renderMainContent()}</div>
      </div>

      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            className="nu-mobile-admin-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="nu-mobile-admin-drawer">
              <div className="nu-mobile-drawer-head">
                <strong>Admin Modules</strong>
                <button
                  type="button"
                  className="nu-icon-btn"
                  onClick={() => setMobileNavOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="nu-sidebar-nav">
                {SIDEBAR_GROUPS.map((grp) => (
                  <div key={grp.groupEn} className="nu-sidebar-group">
                    <div className="nu-sidebar-group-title">
                      {lang === 'ta' ? grp.groupTa : grp.groupEn}
                    </div>
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={
                            activeTab === item.id ? 'nu-sidebar-item active' : 'nu-sidebar-item'
                          }
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileNavOpen(false);
                          }}
                        >
                          <Icon size={16} />
                          <span>{lang === 'ta' ? item.ta : item.en}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="nu-toast-stack" aria-live="polite">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              className={`nu-toast ${toast.type}`}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
            >
              {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              <span>{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
