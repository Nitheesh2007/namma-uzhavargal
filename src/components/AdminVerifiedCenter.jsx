import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  CloudSun,
  Edit3,
  ExternalLink,
  Landmark,
  Loader2,
  Newspaper,
  Plus,
  RefreshCw,
  ShieldCheck,
  Store,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

const COPY = {
  en: {
    heading: 'Verified Information & Source Sync Center',
    sub: 'Review incoming agriculture data, approve or reject advisories/news, validate source URLs and dates before publishing, and monitor official API synchronization.',
    syncWeather: 'Sync Official Weather (IMD + SACHET)',
    syncMarket: 'Sync Official AGMARKNET Prices',
    syncing: 'Syncing...',
    refresh: 'Refresh',
    subTabs: {
      sources: 'Sources & Sync Logs',
      advisories: 'Farming Advisories',
      schemes: 'Verified Schemes',
      news: 'Agriculture News',
      prices: 'AGMARKNET Records',
      weather: 'Weather Observations',
    },
    approve: 'Approve & Verify',
    reject: 'Reject / Unverify',
    publish: 'Publish',
    unpublish: 'Unpublish',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save Changes',
    cancel: 'Cancel',
    addNew: 'Add Verified Entry',
    noRecords: 'No records in this table yet.',
    validationMissingSource:
      'Cannot publish: valid official Source URL (https://) and publication/verification date are required.',
  },
  ta: {
    heading: 'அங்கீகரிக்கப்பட்ட தகவல்கள் & ஒத்திசைவு மையம்',
    sub: 'அதிகாரப்பூர்வ ஆதாரங்கள், வேளாண் ஆலோசனைகள், செய்திகள், திட்டங்கள் மற்றும் நேரடி API ஒத்திசைவைச் சரிபார்த்து வெளியிடவும்.',
    syncWeather: 'வானிலை API ஒத்திசை (IMD + SACHET)',
    syncMarket: 'AGMARKNET விலை ஒத்திசை',
    syncing: 'ஒத்திசைக்கிறது...',
    refresh: 'புதுப்பி',
    subTabs: {
      sources: 'ஆதாரங்கள் & பதிவுகள்',
      advisories: 'வேளாண் ஆலோசனைகள்',
      schemes: 'அரசுத் திட்டங்கள்',
      news: 'வேளாண் செய்திகள்',
      prices: 'AGMARKNET விலைகள்',
      weather: 'வானிலைப் பதிவுகள்',
    },
    approve: 'அங்கீகரி',
    reject: 'நிராகரி',
    publish: 'வெளியிடு',
    unpublish: 'வெளியீட்டை நிறுத்து',
    edit: 'திருத்து',
    delete: 'நீக்கு',
    save: 'சேமி',
    cancel: 'ரத்து',
    addNew: 'புதிய பதிவைச் சேர்',
    noRecords: 'இந்தப் பிரிவில் இன்னும் பதிவுகள் இல்லை.',
    validationMissingSource:
      'வெளியிட இயலாது: சரியான அதிகாரப்பூர்வ இணைப்பு (https://) மற்றும் தேதி கட்டாயம்.',
  },
};

async function requireAdminAuth() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !session || !user || user.app_metadata?.role !== 'admin') {
    throw new Error('Authorized admin session required.');
  }
  return session;
}

export default function AdminVerifiedCenter({ lang = 'ta', initialSubTab = 'sources' }) {
  const t = COPY[lang] || COPY.ta;
  const [subTab, setSubTab] = useState(initialSubTab);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);
  const [loading, setLoading] = useState(false);
  const [syncingType, setSyncingType] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [sources, setSources] = useState([]);
  const [syncLogs, setSyncLogs] = useState([]);
  const [advisories, setAdvisories] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [news, setNews] = useState([]);
  const [prices, setPrices] = useState([]);
  const [weatherObs, setWeatherObs] = useState([]);

  // Quick edit/add modal state for advisories / news / schemes
  const [editingItem, setEditingItem] = useState(null);

  async function loadAll() {
    if (!supabase) return;
    setLoading(true);
    try {
      const [srcRes, logRes, advRes, schRes, newsRes, priceRes, wxRes] = await Promise.all([
        supabase.from('information_sources').select('*').order('id', { ascending: true }),
        supabase
          .from('information_sync_logs')
          .select('*')
          .order('started_at', { ascending: false })
          .limit(20),
        supabase.from('farming_advisories').select('*').order('id', { ascending: false }),
        supabase.from('verified_agriculture_schemes').select('*').order('id', { ascending: true }),
        supabase.from('agriculture_news').select('*').order('id', { ascending: false }),
        supabase
          .from('agriculture_market_prices')
          .select('*')
          .order('arrival_date', { ascending: false })
          .limit(50),
        supabase
          .from('weather_observations')
          .select('*')
          .order('fetched_at', { ascending: false })
          .limit(30),
      ]);

      setSources(srcRes.data || []);
      setSyncLogs(logRes.data || []);
      setAdvisories(advRes.data || []);
      setSchemes(schRes.data || []);
      setNews(newsRes.data || []);
      setPrices(priceRes.data || []);
      setWeatherObs(wxRes.data || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to load verified tables.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function triggerSync(type) {
    setSyncingType(type);
    setFeedback({ type: '', text: '' });
    try {
      const session = await requireAdminAuth();
      const res = await fetch(
        `/api/official-sync?type=${encodeURIComponent(type)}&district=Erode&persist=1`,
        {
          headers: { Authorization: `Bearer ${session.access_token}` },
        }
      );
      const json = await res.json();
      await loadAll();
      if (json.ok) {
        setFeedback({ type: 'success', text: `Official ${type} sync completed cleanly.` });
      } else {
        setFeedback({
          type: 'warning',
          text: `${json.message || 'Source unavailable.'} ${json.apiRequirement || ''}`.trim(),
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Sync error.' });
    } finally {
      setSyncingType('');
    }
  }

  async function toggleSourceActive(src) {
    try {
      await requireAdminAuth();
      const { error } = await supabase
        .from('information_sources')
        .update({ is_active: !src.is_active })
        .eq('id', src.id);
      if (error) throw error;
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Update failed.' });
    }
  }

  async function updateRow(table, id, patch) {
    setFeedback({ type: '', text: '' });
    try {
      await requireAdminAuth();
      const { error } = await supabase.from(table).update(patch).eq('id', id);
      if (error) throw error;
      await loadAll();
      setFeedback({ type: 'success', text: 'Updated successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Update failed.' });
    }
  }

  async function deleteRow(table, id) {
    setFeedback({ type: '', text: '' });
    try {
      await requireAdminAuth();
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      await loadAll();
      setFeedback({ type: 'success', text: 'Removed record.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Delete failed.' });
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingItem) return;
    const { table, row } = editingItem;
    setFeedback({ type: '', text: '' });

    try {
      await requireAdminAuth();
      if (table === 'farming_advisories') {
        if (row.is_published && (!/^https?:\/\//i.test(row.source_article_url || '') || !row.published_date)) {
          throw new Error(t.validationMissingSource);
        }
        const payload = {
          source_id: row.source_id ? Number(row.source_id) : sources[0]?.id || null,
          title: row.title.trim(),
          description: row.description.trim(),
          crop_name: (row.crop_name || '').trim() || null,
          category: (row.category || '').trim() || null,
          district: (row.district || '').trim() || null,
          source_article_url: row.source_article_url.trim(),
          published_date: row.published_date || null,
          is_verified: Boolean(row.is_verified),
          is_published: Boolean(row.is_verified && row.is_published),
          verified_at: row.is_verified ? new Date().toISOString() : null,
        };
        const q = row.id
          ? supabase.from(table).update(payload).eq('id', row.id)
          : supabase.from(table).insert(payload);
        const { error } = await q;
        if (error) throw error;
      } else if (table === 'agriculture_news') {
        if (row.is_published && (!/^https?:\/\//i.test(row.article_url || '') || !row.published_date)) {
          throw new Error(t.validationMissingSource);
        }
        const payload = {
          source_id: row.source_id ? Number(row.source_id) : sources[0]?.id || null,
          title: row.title.trim(),
          summary: row.summary.trim(),
          category: (row.category || '').trim() || null,
          article_url: row.article_url.trim(),
          published_date: row.published_date || null,
          is_verified: Boolean(row.is_verified),
          is_published: Boolean(row.is_verified && row.is_published),
          verified_at: row.is_verified ? new Date().toISOString() : null,
        };
        const q = row.id
          ? supabase.from(table).update(payload).eq('id', row.id)
          : supabase.from(table).insert(payload);
        const { error } = await q;
        if (error) throw error;
      } else if (table === 'verified_agriculture_schemes') {
        if (row.is_published && !/^https?:\/\//i.test(row.source_url || '')) {
          throw new Error(t.validationMissingSource);
        }
        const payload = {
          source_id: row.source_id ? Number(row.source_id) : sources[0]?.id || null,
          scheme_name: row.scheme_name.trim(),
          department: (row.department || '').trim() || null,
          description: row.description.trim(),
          eligibility: (row.eligibility || '').trim() || null,
          benefits: (row.benefits || '').trim() || null,
          required_documents: (row.required_documents || '').trim() || null,
          application_process: (row.application_process || '').trim() || null,
          application_url: (row.application_url || '').trim() || null,
          source_url: row.source_url.trim(),
          scheme_status: row.scheme_status || 'unverified',
          is_published: Boolean(row.is_published && row.scheme_status !== 'unverified'),
          last_verified_at: new Date().toISOString(),
        };
        const q = row.id
          ? supabase.from(table).update(payload).eq('id', row.id)
          : supabase.from(table).insert(payload);
        const { error } = await q;
        if (error) throw error;
      }

      setEditingItem(null);
      await loadAll();
      setFeedback({ type: 'success', text: 'Saved verified entry.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Save failed.' });
    }
  }

  return (
    <div className="table-card admin-verified-wrap">
      <div className="table-head">
        <div>
          <h2>{t.heading}</h2>
          <p>{t.sub}</p>
        </div>
        <div className="row-actions">
          <button
            type="button"
            className="button primary"
            disabled={Boolean(syncingType)}
            onClick={() => triggerSync('weather')}
          >
            <CloudSun size={15} />
            {syncingType === 'weather' ? t.syncing : t.syncWeather}
          </button>
          <button
            type="button"
            className="button secondary"
            disabled={Boolean(syncingType)}
            onClick={() => triggerSync('market')}
          >
            <Store size={15} />
            {syncingType === 'market' ? t.syncing : t.syncMarket}
          </button>
          <button type="button" className="button secondary" onClick={loadAll} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
            {t.refresh}
          </button>
        </div>
      </div>

      {feedback.text && (
        <div
          className={
            feedback.type === 'error'
              ? 'form-message error'
              : feedback.type === 'warning'
                ? 'form-message warning'
                : 'form-message'
          }
        >
          {feedback.text}
        </div>
      )}

      <div className="admin-nav-tabs" style={{ marginTop: 18 }}>
        {[
          { id: 'sources', label: t.subTabs.sources, icon: ShieldCheck },
          { id: 'advisories', label: t.subTabs.advisories, icon: BookOpenCheck },
          { id: 'schemes', label: t.subTabs.schemes, icon: Landmark },
          { id: 'news', label: t.subTabs.news, icon: Newspaper },
          { id: 'prices', label: t.subTabs.prices, icon: Store },
          { id: 'weather', label: t.subTabs.weather, icon: CloudSun },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              className={`module-tab ${subTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setSubTab(tab.id);
                setEditingItem(null);
              }}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {editingItem && (
        <form onSubmit={handleSaveEdit} className="admin-price-editor">
          <div className="table-head">
            <h3>{editingItem.row.id ? t.edit : t.addNew}</h3>
            <button
              type="button"
              className="button secondary"
              onClick={() => setEditingItem(null)}
            >
              <X size={14} /> {t.cancel}
            </button>
          </div>

          {editingItem.table === 'farming_advisories' && (
            <>
              <label>
                Title
                <input
                  value={editingItem.row.title || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      row: { ...editingItem.row, title: e.target.value },
                    })
                  }
                  required
                />
              </label>
              <div className="admin-two-cols">
                <label>
                  Crop
                  <input
                    value={editingItem.row.crop_name || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, crop_name: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  Category
                  <input
                    value={editingItem.row.category || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, category: e.target.value },
                      })
                    }
                  />
                </label>
              </div>
              <div className="admin-two-cols">
                <label>
                  Applicable Region
                  <input
                    value={editingItem.row.district || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, district: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  Published Date
                  <input
                    type="date"
                    value={editingItem.row.published_date || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, published_date: e.target.value },
                      })
                    }
                    required
                  />
                </label>
              </div>
              <label>
                Official Source URL (https://...)
                <input
                  type="url"
                  value={editingItem.row.source_article_url || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      row: { ...editingItem.row, source_article_url: e.target.value },
                    })
                  }
                  required
                />
              </label>
              <label>
                Verified Summary
                <textarea
                  rows={4}
                  value={editingItem.row.description || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      row: { ...editingItem.row, description: e.target.value },
                    })
                  }
                  required
                />
              </label>
            </>
          )}

          {editingItem.table === 'agriculture_news' && (
            <>
              <label>
                Title
                <input
                  value={editingItem.row.title || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      row: { ...editingItem.row, title: e.target.value },
                    })
                  }
                  required
                />
              </label>
              <div className="admin-two-cols">
                <label>
                  Category
                  <input
                    value={editingItem.row.category || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, category: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  Published Date
                  <input
                    type="date"
                    value={editingItem.row.published_date || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, published_date: e.target.value },
                      })
                    }
                    required
                  />
                </label>
              </div>
              <label>
                Original Official Article URL
                <input
                  type="url"
                  value={editingItem.row.article_url || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      row: { ...editingItem.row, article_url: e.target.value },
                    })
                  }
                  required
                />
              </label>
              <label>
                Short Factual Summary
                <textarea
                  rows={3}
                  value={editingItem.row.summary || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      row: { ...editingItem.row, summary: e.target.value },
                    })
                  }
                  required
                />
              </label>
            </>
          )}

          {editingItem.table === 'verified_agriculture_schemes' && (
            <>
              <label>
                Scheme Name
                <input
                  value={editingItem.row.scheme_name || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      row: { ...editingItem.row, scheme_name: e.target.value },
                    })
                  }
                  required
                />
              </label>
              <div className="admin-two-cols">
                <label>
                  Department
                  <input
                    value={editingItem.row.department || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, department: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  Scheme Status
                  <select
                    value={editingItem.row.scheme_status || 'unverified'}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, scheme_status: e.target.value },
                      })
                    }
                  >
                    <option value="active">active</option>
                    <option value="closed">closed</option>
                    <option value="unverified">unverified</option>
                  </select>
                </label>
              </div>
              <label>
                Description
                <textarea
                  rows={2}
                  value={editingItem.row.description || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      row: { ...editingItem.row, description: e.target.value },
                    })
                  }
                  required
                />
              </label>
              <div className="admin-two-cols">
                <label>
                  Official Application URL
                  <input
                    type="url"
                    value={editingItem.row.application_url || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, application_url: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  Verified Source URL
                  <input
                    type="url"
                    value={editingItem.row.source_url || ''}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        row: { ...editingItem.row, source_url: e.target.value },
                      })
                    }
                    required
                  />
                </label>
              </div>
            </>
          )}

          <button type="submit" className="button primary">
            <CheckCircle2 size={15} /> {t.save}
          </button>
        </form>
      )}

      {/* SOURCES & SYNC LOGS */}
      {subTab === 'sources' && (
        <div className="admin-module-grid" style={{ marginTop: 12 }}>
          <div>
            <h3>Official Sources ({sources.length})</h3>
            <div className="admin-records-list">
              {sources.map((s) => (
                <article key={s.id} className="admin-record-card">
                  <div className="admin-record-top">
                    <span className={`status-pill ${s.is_active ? 'published' : 'draft'}`}>
                      {s.source_type}
                    </span>
                    <small className="record-meta">
                      Last checked:{' '}
                      {s.last_checked_at ? new Date(s.last_checked_at).toLocaleString() : 'Never'}
                    </small>
                  </div>
                  <h3>{s.source_name}</h3>
                  <p className="record-desc">{s.description}</p>
                  <a
                    href={s.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="record-link"
                  >
                    <ExternalLink size={12} /> {s.source_url}
                  </a>
                  <div className="admin-record-actions">
                    <button
                      type="button"
                      className="cancel-mini-btn"
                      onClick={() => toggleSourceActive(s)}
                    >
                      {s.is_active ? 'Disable Source' : 'Enable Source'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div>
            <h3>Synchronization Audit Logs ({syncLogs.length})</h3>
            <div className="admin-records-list">
              {syncLogs.length === 0 ? (
                <div className="empty-state">No sync runs logged yet. Click Sync above to test.</div>
              ) : (
                syncLogs.map((log) => (
                  <article key={log.id} className="admin-record-card">
                    <div className="admin-record-top">
                      <span
                        className={`status-pill ${
                          log.sync_status === 'success' ? 'published' : 'draft'
                        }`}
                      >
                        {log.sync_status === 'success' ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <AlertTriangle size={12} />
                        )}
                        {log.module_name} · {log.sync_status}
                      </span>
                      <small className="record-meta">
                        {new Date(log.started_at).toLocaleString()}
                      </small>
                    </div>
                    <p className="record-desc">Records received: {log.records_received}</p>
                    {log.error_message && <small className="field-hint">{log.error_message}</small>}
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* FARMING ADVISORIES */}
      {subTab === 'advisories' && (
        <div>
          <div style={{ marginBottom: 12 }}>
            <button
              type="button"
              className="button primary"
              onClick={() =>
                setEditingItem({
                  table: 'farming_advisories',
                  row: {
                    title: '',
                    description: '',
                    crop_name: '',
                    category: 'Paddy cultivation',
                    district: 'Tamil Nadu',
                    source_article_url: 'https://agritech.tnau.ac.in/',
                    published_date: new Date().toISOString().slice(0, 10),
                    is_verified: true,
                    is_published: false,
                  },
                })
              }
            >
              <Plus size={15} /> {t.addNew}
            </button>
          </div>
          <div className="admin-records-list">
            {advisories.map((adv) => (
              <article key={adv.id} className="admin-record-card">
                <div className="admin-record-top">
                  <span className={`status-pill ${adv.is_verified ? 'published' : 'draft'}`}>
                    {adv.is_verified ? 'Verified' : 'Unverified'}
                  </span>
                  <span className={`status-pill ${adv.is_published ? 'published' : 'draft'}`}>
                    {adv.is_published ? 'Published' : 'Draft'}
                  </span>
                  <small className="record-meta">
                    {adv.category} · {adv.published_date || '—'}
                  </small>
                </div>
                <h3>{adv.title}</h3>
                <p className="record-desc">{adv.description}</p>
                <a
                  href={adv.source_article_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="record-link"
                >
                  <ExternalLink size={12} /> {adv.source_article_url}
                </a>
                <div className="admin-record-actions">
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() =>
                      updateRow('farming_advisories', adv.id, {
                        is_verified: !adv.is_verified,
                        is_published: adv.is_verified ? false : adv.is_published,
                        verified_at: !adv.is_verified ? new Date().toISOString() : null,
                      })
                    }
                  >
                    {adv.is_verified ? (
                      <>
                        <XCircle size={13} /> {t.reject}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={13} /> {t.approve}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() => {
                      if (!adv.is_published && (!/^https?:\/\//i.test(adv.source_article_url || '') || !adv.published_date || !adv.is_verified)) {
                        setFeedback({ type: 'error', text: t.validationMissingSource });
                        return;
                      }
                      updateRow('farming_advisories', adv.id, { is_published: !adv.is_published });
                    }}
                  >
                    {adv.is_published ? t.unpublish : t.publish}
                  </button>
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() => setEditingItem({ table: 'farming_advisories', row: adv })}
                  >
                    <Edit3 size={13} /> {t.edit}
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => deleteRow('farming_advisories', adv.id)}
                  >
                    <Trash2 size={13} /> {t.delete}
                  </button>
                </div>
              </article>
            ))}
            {advisories.length === 0 && <div className="empty-state">{t.noRecords}</div>}
          </div>
        </div>
      )}

      {/* VERIFIED SCHEMES */}
      {subTab === 'schemes' && (
        <div>
          <div style={{ marginBottom: 12 }}>
            <button
              type="button"
              className="button primary"
              onClick={() =>
                setEditingItem({
                  table: 'verified_agriculture_schemes',
                  row: {
                    scheme_name: '',
                    department: '',
                    description: '',
                    application_url: 'https://www.myscheme.gov.in/',
                    source_url: 'https://www.myscheme.gov.in/',
                    scheme_status: 'active',
                    is_published: false,
                  },
                })
              }
            >
              <Plus size={15} /> {t.addNew}
            </button>
          </div>
          <div className="admin-records-list">
            {schemes.map((s) => (
              <article key={s.id} className="admin-record-card">
                <div className="admin-record-top">
                  <span
                    className={`status-pill ${s.scheme_status === 'active' ? 'published' : 'draft'}`}
                  >
                    {s.scheme_status}
                  </span>
                  <span className={`status-pill ${s.is_published ? 'published' : 'draft'}`}>
                    {s.is_published ? 'Published' : 'Hidden'}
                  </span>
                  <small className="record-meta">{s.department}</small>
                </div>
                <h3>{s.scheme_name}</h3>
                <p className="record-desc">{s.description}</p>
                <a
                  href={s.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="record-link"
                >
                  <ExternalLink size={12} /> {s.source_url}
                </a>
                <div className="admin-record-actions">
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() =>
                      updateRow('verified_agriculture_schemes', s.id, {
                        is_published: !s.is_published,
                        last_verified_at: new Date().toISOString(),
                      })
                    }
                  >
                    {s.is_published ? t.unpublish : t.publish}
                  </button>
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() =>
                      setEditingItem({ table: 'verified_agriculture_schemes', row: s })
                    }
                  >
                    <Edit3 size={13} /> {t.edit}
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => deleteRow('verified_agriculture_schemes', s.id)}
                  >
                    <Trash2 size={13} /> {t.delete}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* AGRICULTURE NEWS */}
      {subTab === 'news' && (
        <div>
          <div style={{ marginBottom: 12 }}>
            <button
              type="button"
              className="button primary"
              onClick={() =>
                setEditingItem({
                  table: 'agriculture_news',
                  row: {
                    title: '',
                    summary: '',
                    category: 'Ministry of Agriculture',
                    article_url: 'https://pib.gov.in/',
                    published_date: new Date().toISOString().slice(0, 10),
                    is_verified: true,
                    is_published: false,
                  },
                })
              }
            >
              <Plus size={15} /> {t.addNew}
            </button>
          </div>
          <div className="admin-records-list">
            {news.map((n) => (
              <article key={n.id} className="admin-record-card">
                <div className="admin-record-top">
                  <span className={`status-pill ${n.is_verified ? 'published' : 'draft'}`}>
                    {n.is_verified ? 'Verified' : 'Unverified'}
                  </span>
                  <span className={`status-pill ${n.is_published ? 'published' : 'draft'}`}>
                    {n.is_published ? 'Published' : 'Draft'}
                  </span>
                  <small className="record-meta">{n.published_date || '—'}</small>
                </div>
                <h3>{n.title}</h3>
                <p className="record-desc">{n.summary}</p>
                <a
                  href={n.article_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="record-link"
                >
                  <ExternalLink size={12} /> {n.article_url}
                </a>
                <div className="admin-record-actions">
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() =>
                      updateRow('agriculture_news', n.id, {
                        is_verified: !n.is_verified,
                        is_published: n.is_verified ? false : n.is_published,
                        verified_at: !n.is_verified ? new Date().toISOString() : null,
                      })
                    }
                  >
                    {n.is_verified ? t.reject : t.approve}
                  </button>
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() => {
                      if (!n.is_published && (!/^https?:\/\//i.test(n.article_url || '') || !n.published_date || !n.is_verified)) {
                        setFeedback({ type: 'error', text: t.validationMissingSource });
                        return;
                      }
                      updateRow('agriculture_news', n.id, { is_published: !n.is_published });
                    }}
                  >
                    {n.is_published ? t.unpublish : t.publish}
                  </button>
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() => setEditingItem({ table: 'agriculture_news', row: n })}
                  >
                    <Edit3 size={13} /> {t.edit}
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => deleteRow('agriculture_news', n.id)}
                  >
                    <Trash2 size={13} /> {t.delete}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* AGMARKNET PRICES QUEUE */}
      {subTab === 'prices' && (
        <div className="admin-records-list">
          {prices.length === 0 ? (
            <div className="empty-state">
              No synced AGMARKNET records yet. Configure DATA_GOV_API_KEY and click Sync Official
              AGMARKNET Prices above.
            </div>
          ) : (
            prices.map((p) => (
              <article key={p.id} className="admin-record-card">
                <div className="admin-record-top">
                  <span className={`status-pill ${p.is_published ? 'published' : 'draft'}`}>
                    {p.is_published ? 'Published' : 'Pending Review'}
                  </span>
                  <small className="record-meta">
                    {p.district} · {p.market_name} · Arrival: {p.arrival_date}
                  </small>
                </div>
                <h3>
                  {p.crop_name} — Modal ₹{p.modal_price} ({p.minimum_price}–{p.maximum_price})
                </h3>
                <div className="admin-record-actions">
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() =>
                      updateRow('agriculture_market_prices', p.id, { is_published: !p.is_published })
                    }
                  >
                    {p.is_published ? t.unpublish : t.publish}
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => deleteRow('agriculture_market_prices', p.id)}
                  >
                    <Trash2 size={13} /> {t.delete}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {/* WEATHER OBSERVATIONS QUEUE */}
      {subTab === 'weather' && (
        <div className="admin-records-list">
          {weatherObs.length === 0 ? (
            <div className="empty-state">
              No IMD observations stored yet. Requires IMD_API_KEY + whitelisted static IP and
              clicking Sync Official Weather above.
            </div>
          ) : (
            weatherObs.map((w) => (
              <article key={w.id} className="admin-record-card">
                <div className="admin-record-top">
                  <span className={`status-pill ${w.is_published ? 'published' : 'draft'}`}>
                    {w.data_status} · {w.is_published ? 'Published' : 'Draft'}
                  </span>
                  <small className="record-meta">
                    {w.district} · {w.fetched_at}
                  </small>
                </div>
                <h3>
                  {w.location || w.district} — {w.temperature}°C ({w.weather_condition})
                </h3>
                <div className="admin-record-actions">
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() =>
                      updateRow('weather_observations', w.id, { is_published: !w.is_published })
                    }
                  >
                    {w.is_published ? t.unpublish : t.publish}
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => deleteRow('weather_observations', w.id)}
                  >
                    <Trash2 size={13} /> {t.delete}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
