import { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, Edit3, RefreshCw, Save, Search, X } from 'lucide-react';
import { TAMIL_NADU_DISTRICTS } from '../data/districts';
import { supabase } from '../lib/supabase';

const COPY = {
  en: {
    heading: 'Daily District Crop Prices Manager',
    sub: 'Update daily prices across all 38 districts of Tamil Nadu for Turmeric, Sugarcane, and Vaalai (Banana). Saving sets Today’s date automatically.',
    markAllToday: 'Mark All Updated Today',
    markingToday: 'Syncing date...',
    refresh: 'Refresh',
    searchPh: 'Filter by district...',
    edit: 'Edit Daily Price',
    save: 'Save Daily Price',
    saving: 'Saving...',
    cancel: 'Cancel',
    savedMsg: 'District daily price updated.',
    markedTodayMsg: 'All district price dates updated to Today.',
    loading: 'Loading district prices...',
    empty: 'No matching districts found.',
    fields: {
      district: 'District',
      date: 'Price Date',
      turmericMin: 'Turmeric Min (₹/qtl)',
      turmericMax: 'Turmeric Max (₹/qtl)',
      turmericMarket: 'Turmeric Market Yard',
      sugarcaneRate: 'Sugarcane Rate (₹/qtl)',
      sugarcaneNote: 'Sugarcane Basis / FRP Note',
      bananaMin: 'Vaalai / Banana Min (₹/qtl)',
      bananaMax: 'Vaalai / Banana Max (₹/qtl)',
      bananaVariety: 'Vaalai Variety',
      bananaMarket: 'Vaalai Market',
    },
  },
  ta: {
    heading: 'தினசரி மாவட்டப் பயிர் விலை மேலாண்மை',
    sub: 'தமிழ்நாட்டின் 38 மாவட்டங்களுக்கும் மஞ்சள், கரும்பு மற்றும் வாழை தினசரி விலைகளைப் புதுப்பிக்கவும்.',
    markAllToday: 'அனைத்தையும் இன்றைய தேதியில் புதுப்பி',
    markingToday: 'புதுப்பிக்கிறது...',
    refresh: 'புதுப்பி',
    searchPh: 'மாவட்டத்தின் பெயரைத் தேடுங்கள்...',
    edit: 'விலையைத் திருத்து',
    save: 'தினசரி விலையைச் சேமி',
    saving: 'சேமிக்கிறது...',
    cancel: 'ரத்து',
    savedMsg: 'மாவட்ட தினசரி விலை புதுப்பிக்கப்பட்டது.',
    markedTodayMsg: 'அனைத்து மாவட்ட விலைத் தேதிகளும் இன்றைய தேதிக்கு மாற்றப்பட்டன.',
    loading: 'விலைப் பட்டியல் ஏற்றுகிறது...',
    empty: 'பொருந்தும் மாவட்டம் இல்லை.',
    fields: {
      district: 'மாவட்டம்',
      date: 'விலைத் தேதி',
      turmericMin: 'மஞ்சள் குறைந்த விலை (₹/குவி.)',
      turmericMax: 'மஞ்சள் அதிக விலை (₹/குவி.)',
      turmericMarket: 'மஞ்சள் சந்தை',
      sugarcaneRate: 'கரும்பு விலை (₹/குவி.)',
      sugarcaneNote: 'கரும்பு விவரம் / FRP குறிப்பு',
      bananaMin: 'வாழை குறைந்த விலை (₹/குவி.)',
      bananaMax: 'வாழை அதிக விலை (₹/குவி.)',
      bananaVariety: 'வாழை ரகம்',
      bananaMarket: 'வாழை சந்தை',
    },
  },
};

const DISTRICT_META = new Map(TAMIL_NADU_DISTRICTS.map((d) => [d.name.toLowerCase(), d]));

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

async function ensureVerifiedAdmin(lang) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !session || !user || user.app_metadata?.role !== 'admin') {
    throw new Error(
      lang === 'ta'
        ? 'அங்கீகரிக்கப்பட்ட நிர்வாகி அமர்வு தேவை.'
        : 'Verified admin session is required.'
    );
  }
}

export default function AdminMarketPrices({ lang = 'ta' }) {
  const t = COPY[lang] || COPY.ta;
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [saving, setSaving] = useState(false);
  const [syncingToday, setSyncingToday] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function loadPrices() {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('district_crop_prices')
        .select('*')
        .order('district', { ascending: true });
      if (error) {
        setFeedback({ type: 'error', text: error.message });
      } else {
        setRows(data || []);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to load district prices.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPrices();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const meta = DISTRICT_META.get(String(r.district || '').toLowerCase());
      return [r.district, meta?.ta || '', r.turmeric_market, r.banana_variety]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [rows, search]);

  function openEdit(row) {
    setFeedback({ type: '', text: '' });
    setEditingRow({
      ...row,
      price_date: todayIso(),
    });
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!supabase || !editingRow) return;
    const tMin = Number(editingRow.turmeric_min);
    const tMax = Number(editingRow.turmeric_max);
    const sRate = Number(editingRow.sugarcane_rate);
    const bMin = Number(editingRow.banana_min);
    const bMax = Number(editingRow.banana_max);

    if (tMin < 0 || tMax < tMin || sRate < 0 || bMin < 0 || bMax < bMin) {
      setFeedback({
        type: 'error',
        text: 'Please ensure max prices are greater than or equal to min prices.',
      });
      return;
    }

    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      await ensureVerifiedAdmin(lang);
      const { error } = await supabase
        .from('district_crop_prices')
        .update({
          price_date: editingRow.price_date || todayIso(),
          turmeric_min: Math.round(tMin),
          turmeric_max: Math.round(tMax),
          turmeric_market: editingRow.turmeric_market.trim(),
          sugarcane_rate: Math.round(sRate),
          sugarcane_note: editingRow.sugarcane_note.trim(),
          banana_min: Math.round(bMin),
          banana_max: Math.round(bMax),
          banana_variety: editingRow.banana_variety.trim(),
          banana_market: editingRow.banana_market.trim(),
        })
        .eq('id', editingRow.id);

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        return;
      }

      setEditingRow(null);
      await loadPrices();
      setFeedback({ type: 'success', text: t.savedMsg });
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleMarkAllToday() {
    if (!supabase || rows.length === 0) return;
    setSyncingToday(true);
    setFeedback({ type: '', text: '' });
    try {
      await ensureVerifiedAdmin(lang);
      const today = todayIso();
      const { error } = await supabase
        .from('district_crop_prices')
        .update({ price_date: today })
        .neq('district', '');
      if (error) {
        setFeedback({ type: 'error', text: error.message });
        return;
      }
      await loadPrices();
      setFeedback({ type: 'success', text: t.markedTodayMsg });
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to sync today date.' });
    } finally {
      setSyncingToday(false);
    }
  }

  return (
    <div className="table-card admin-prices-wrap">
      <div className="table-head">
        <div>
          <h2>{t.heading}</h2>
          <p>{t.sub}</p>
        </div>
        <div className="row-actions">
          <button
            type="button"
            className="button primary"
            onClick={handleMarkAllToday}
            disabled={syncingToday || rows.length === 0}
          >
            <CalendarCheck size={15} />
            {syncingToday ? t.markingToday : t.markAllToday}
          </button>
          <button
            type="button"
            className="button secondary"
            onClick={loadPrices}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
            {t.refresh}
          </button>
        </div>
      </div>

      {feedback.text && (
        <div className={feedback.type === 'error' ? 'form-message error' : 'form-message'}>
          {feedback.text}
        </div>
      )}

      {editingRow && (
        <form onSubmit={handleSaveEdit} className="admin-price-editor">
          <div className="table-head">
            <h3>
              {editingRow.district} — {t.edit}
            </h3>
            <button
              type="button"
              className="button secondary"
              onClick={() => setEditingRow(null)}
            >
              <X size={15} />
              {t.cancel}
            </button>
          </div>

          <div className="admin-two-cols">
            <label>
              {t.fields.date}
              <input
                type="date"
                value={editingRow.price_date}
                onChange={(e) => setEditingRow({ ...editingRow, price_date: e.target.value })}
                required
              />
            </label>
            <label>
              {t.fields.sugarcaneRate}
              <input
                type="number"
                min="0"
                value={editingRow.sugarcane_rate}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, sugarcane_rate: e.target.value })
                }
                required
              />
            </label>
          </div>

          <div className="admin-two-cols">
            <label>
              {t.fields.turmericMin}
              <input
                type="number"
                min="0"
                value={editingRow.turmeric_min}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, turmeric_min: e.target.value })
                }
                required
              />
            </label>
            <label>
              {t.fields.turmericMax}
              <input
                type="number"
                min="0"
                value={editingRow.turmeric_max}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, turmeric_max: e.target.value })
                }
                required
              />
            </label>
          </div>

          <div className="admin-two-cols">
            <label>
              {t.fields.turmericMarket}
              <input
                value={editingRow.turmeric_market}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, turmeric_market: e.target.value })
                }
                required
              />
            </label>
            <label>
              {t.fields.sugarcaneNote}
              <input
                value={editingRow.sugarcane_note}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, sugarcane_note: e.target.value })
                }
                required
              />
            </label>
          </div>

          <div className="admin-two-cols">
            <label>
              {t.fields.bananaMin}
              <input
                type="number"
                min="0"
                value={editingRow.banana_min}
                onChange={(e) => setEditingRow({ ...editingRow, banana_min: e.target.value })}
                required
              />
            </label>
            <label>
              {t.fields.bananaMax}
              <input
                type="number"
                min="0"
                value={editingRow.banana_max}
                onChange={(e) => setEditingRow({ ...editingRow, banana_max: e.target.value })}
                required
              />
            </label>
          </div>

          <div className="admin-two-cols">
            <label>
              {t.fields.bananaVariety}
              <input
                value={editingRow.banana_variety}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, banana_variety: e.target.value })
                }
                required
              />
            </label>
            <label>
              {t.fields.bananaMarket}
              <input
                value={editingRow.banana_market}
                onChange={(e) =>
                  setEditingRow({ ...editingRow, banana_market: e.target.value })
                }
                required
              />
            </label>
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="button primary" disabled={saving}>
              <Save size={15} />
              {saving ? t.saving : t.save}
            </button>
          </div>
        </form>
      )}

      <div className="filters">
        <div className="prices-search-wrap" style={{ flex: 1 }}>
          <Search size={15} className="prices-search-icon" aria-hidden="true" />
          <input
            className="prices-search-input"
            placeholder={t.searchPh}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t.fields.district}</th>
              <th>{t.fields.date}</th>
              <th>{t.fields.turmericMin} / Max</th>
              <th>{t.fields.sugarcaneRate}</th>
              <th>{t.fields.bananaMin} / Max</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => {
              const meta = DISTRICT_META.get(String(row.district || '').toLowerCase());
              const isToday = row.price_date === todayIso();
              return (
                <tr key={row.id}>
                  <td>
                    <strong>
                      {lang === 'ta' && meta?.ta ? `${meta.ta} (${row.district})` : row.district}
                    </strong>
                  </td>
                  <td>
                    <span className={`status-pill ${isToday ? 'published' : 'draft'}`}>
                      <CheckCircle2 size={12} />
                      {row.price_date}
                    </span>
                  </td>
                  <td>
                    ₹{row.turmeric_min.toLocaleString('en-IN')} – ₹
                    {row.turmeric_max.toLocaleString('en-IN')}
                  </td>
                  <td>₹{row.sugarcane_rate.toLocaleString('en-IN')}</td>
                  <td>
                    ₹{row.banana_min.toLocaleString('en-IN')} – ₹
                    {row.banana_max.toLocaleString('en-IN')}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="cancel-mini-btn"
                      onClick={() => openEdit(row)}
                    >
                      <Edit3 size={13} />
                      {t.edit}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && filtered.length === 0 && <div className="empty-state">{t.empty}</div>}
      </div>
    </div>
  );
}
