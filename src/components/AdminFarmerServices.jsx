import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { TAMIL_NADU_DISTRICTS } from '../data/districts';
import { FARMER_SERVICE_DEFINITIONS } from '../data/farmerServicesConfig';
import { supabase } from '../lib/supabase';
import { AGRI_EASE } from '../utils/motion';

const COMMUNITY_EXTRA_DEFINITIONS = [
  {
    key: 'community_stories',
    table: 'community_stories',
    titleEn: 'Farmer Success Stories',
    titleTa: 'உழவர் வெற்றிக் கதைகள்',
    descEn: 'Verified stories showcasing innovative Tamil Nadu farmers.',
    descTa: 'தமிழ்நாடு விவசாயிகளின் சரிபார்க்கப்பட்ட வெற்றிக் கதைகள்.',
    primaryField: 'title',
    secondaryField: 'farmer_name',
    badgeField: 'district',
    fields: [
      { key: 'title', label: 'Story Title', type: 'text', required: true },
      { key: 'farmer_name', label: 'Farmer Name', type: 'text', required: true },
      { key: 'district', label: 'District', type: 'district', required: true },
      { key: 'crop_or_practice', label: 'Crop / Practice Focus', type: 'text' },
      { key: 'story_summary', label: 'Story Summary', type: 'textarea', required: true },
      { key: 'image_url', label: 'Verified Photo URL (Optional)', type: 'url' },
      { key: 'published_date', label: 'Published Date', type: 'date', required: true },
    ],
  },
  {
    key: 'community_discussions',
    table: 'community_discussions',
    titleEn: 'Agriculture Discussions & Notices',
    titleTa: 'சமூகக் கலந்துரையாடல் & அறிவிப்புகள்',
    descEn: 'Verified forum announcements and farmer Q&A community notes.',
    descTa: 'அங்கீகரிக்கப்பட்ட விவசாயக் கலந்துரையாடல் மற்றும் பங்கேற்பு அறிவிப்புகள்.',
    primaryField: 'title',
    secondaryField: 'topic_category',
    badgeField: 'district',
    fields: [
      { key: 'title', label: 'Topic / Announcement Title', type: 'text', required: true },
      { key: 'topic_category', label: 'Category', type: 'text', required: true },
      { key: 'district', label: 'District (or Statewide)', type: 'district', required: true },
      { key: 'content', label: 'Discussion / Guidance Content', type: 'textarea', required: true },
    ],
  },
];

export default function AdminFarmerServices({
  lang = 'ta',
  mode = 'services',
  onNotify,
}) {
  const definitions =
    mode === 'community' ? COMMUNITY_EXTRA_DEFINITIONS : FARMER_SERVICE_DEFINITIONS;
  const [selectedKey, setSelectedKey] = useState(definitions[0].key);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [tableMissing, setTableMissing] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelectedKey(definitions[0].key);
  }, [mode]);

  const activeDef = useMemo(
    () => definitions.find((d) => d.key === selectedKey) || definitions[0],
    [definitions, selectedKey]
  );

  async function ensureAdminSession() {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();
    if (authErr || !session || !user || user.app_metadata?.role !== 'admin') {
      throw new Error('Authorized admin session required.');
    }
  }

  async function loadRows() {
    if (!supabase || !activeDef) return;
    setLoading(true);
    setTableMissing(false);
    setError('');
    try {
      const { data, error: fetchError } = await supabase
        .from(activeDef.table)
        .select('*')
        .order('id', { ascending: false })
        .limit(80);
      if (fetchError) {
        const msg = String(fetchError.message || '');
        if (
          fetchError.code === '42P01' ||
          fetchError.code === 'PGRST205' ||
          /does not exist|schema cache|not found/i.test(msg)
        ) {
          setTableMissing(true);
          setRows([]);
        } else {
          setError(msg);
          setRows([]);
        }
      } else {
        setRows(data || []);
      }
    } catch (err) {
      setError(err?.message || 'Unable to load records.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRows();
  }, [activeDef.table]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      Object.values(r)
        .filter((v) => typeof v === 'string' || typeof v === 'number')
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [rows, search]);

  function openNewModal() {
    const empty = { is_published: true };
    activeDef.fields.forEach((f) => {
      if (f.type === 'date') empty[f.key] = new Date().toISOString().slice(0, 10);
      else if (f.type === 'district') empty[f.key] = 'Erode';
      else empty[f.key] = f.defaultValue ?? '';
    });
    setEditing(empty);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!supabase || !editing) return;
    setSaving(true);
    setError('');
    try {
      await ensureAdminSession();
      const payload = { is_published: Boolean(editing.is_published) };
      activeDef.fields.forEach((f) => {
        const val = editing[f.key];
        payload[f.key] = typeof val === 'string' ? val.trim() || null : val ?? null;
      });
      const { error: opError } = editing.id
        ? await supabase.from(activeDef.table).update(payload).eq('id', editing.id)
        : await supabase.from(activeDef.table).insert([payload]);

      if (opError) {
        setError(opError.message);
        onNotify?.('error', opError.message);
        return;
      }
      setEditing(null);
      onNotify?.('success', 'Saved successfully.');
      await loadRows();
    } catch (err) {
      setError(err?.message || 'Save failed.');
      onNotify?.('error', err?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(row) {
    try {
      await ensureAdminSession();
      const { error: opError } = await supabase
        .from(activeDef.table)
        .update({ is_published: !row.is_published })
        .eq('id', row.id);
      if (opError) {
        onNotify?.('error', opError.message);
        return;
      }
      onNotify?.('success', row.is_published ? 'Moved to draft.' : 'Published.');
      loadRows();
    } catch (err) {
      onNotify?.('error', err?.message);
    }
  }

  async function handleDelete(id) {
    try {
      await ensureAdminSession();
      const { error: opError } = await supabase.from(activeDef.table).delete().eq('id', id);
      setConfirmDeleteId(null);
      if (opError) {
        onNotify?.('error', opError.message);
        return;
      }
      onNotify?.('success', 'Record deleted.');
      loadRows();
    } catch (err) {
      onNotify?.('error', err?.message);
    }
  }

  return (
    <div className="nu-admin-panel">
      <div className="nu-admin-panel-head">
        <div>
          <h2>
            {mode === 'community'
              ? lang === 'ta'
                ? 'உழவர் வெற்றிக் கதைகள் & கலந்துரையாடல்'
                : 'Community Stories & Discussions Manager'
              : lang === 'ta'
                ? 'உழவர் சேவைகள் மேலாண்மை (8 பிரிவுகள்)'
                : 'Farmer Services Directory Manager (8 Services)'}
          </h2>
          <p>{lang === 'ta' ? activeDef.descTa : activeDef.descEn}</p>
        </div>
        <div className="nu-admin-panel-actions">
          <button type="button" className="nu-btn-outline" onClick={loadRows}>
            <RefreshCw size={15} />
            <span>{lang === 'ta' ? 'புதுப்பி' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            className="nu-btn-primary"
            disabled={tableMissing}
            onClick={openNewModal}
          >
            <Plus size={16} />
            <span>{lang === 'ta' ? 'புதிதாகச் சேர்' : 'Add Record'}</span>
          </button>
        </div>
      </div>

      <div className="nu-filter-pills" role="tablist">
        {definitions.map((d) => (
          <button
            key={d.key}
            type="button"
            className={d.key === activeDef.key ? 'nu-filter-pill active' : 'nu-filter-pill'}
            onClick={() => setSelectedKey(d.key)}
          >
            {lang === 'ta' ? d.titleTa : d.titleEn}
          </button>
        ))}
      </div>

      {tableMissing ? (
        <div className="nu-empty-box">
          <AlertTriangle size={28} />
          <strong>
            Table <code>public.{activeDef.table}</code> is prepared on the frontend and awaiting Supabase creation.
          </strong>
          <p style={{ maxWidth: 640, margin: 0 }}>
            Run the corresponding SQL table &amp; RLS migration in Supabase when ready to store{' '}
            {activeDef.titleEn} records. Existing modules and registrations remain unaffected.
          </p>
        </div>
      ) : (
        <>
          <div className="nu-admin-filter-row">
            <label className="nu-admin-search">
              <Search size={15} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'ta' ? 'தேடுக...' : 'Search records...'}
              />
            </label>
            <span className="nu-count-tag">{filtered.length} records</span>
          </div>

          {error && <div className="nu-msg-alert error">{error}</div>}

          {loading ? (
            <div className="nu-admin-skeletons">
              {[1, 2, 3].map((i) => (
                <div key={i} className="nu-skeleton-row" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="nu-empty-box compact">
              <Database size={22} />
              <p>No records in public.{activeDef.table} yet.</p>
            </div>
          ) : (
            <div className="nu-admin-table-wrap">
              <table className="nu-admin-table">
                <thead>
                  <tr>
                    <th>Record</th>
                    <th>District</th>
                    <th>Details</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row[activeDef.primaryField]}</strong>
                        <div className="nu-td-sub">{row[activeDef.secondaryField]}</div>
                      </td>
                      <td>{row.district || '—'}</td>
                      <td>
                        <span className="nu-pill-soft">{row[activeDef.badgeField] || 'Verified'}</span>
                      </td>
                      <td>
                        <span className={row.is_published ? 'nu-status-pill live' : 'nu-status-pill draft'}>
                          {row.is_published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td>
                        <div className="nu-row-btns">
                          <button
                            type="button"
                            className="nu-icon-btn"
                            title={row.is_published ? 'Unpublish' : 'Publish'}
                            onClick={() => togglePublish(row)}
                          >
                            {row.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                          <button
                            type="button"
                            className="nu-icon-btn"
                            title="Edit"
                            onClick={() => setEditing({ ...row })}
                          >
                            <Edit3 size={14} />
                          </button>
                          {confirmDeleteId === row.id ? (
                            <div className="nu-confirm-inline">
                              <button
                                type="button"
                                className="nu-btn-danger-xs"
                                onClick={() => handleDelete(row.id)}
                              >
                                Confirm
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
                              title="Delete"
                              onClick={() => setConfirmDeleteId(row.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {editing && (
          <motion.div
            className="nu-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="nu-modal-dialog"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: AGRI_EASE }}
            >
              <div className="nu-modal-head">
                <h3>{editing.id ? 'Edit Record' : `Add ${activeDef.titleEn}`}</h3>
                <button type="button" className="nu-icon-btn" onClick={() => setEditing(null)}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleSave} className="nu-modal-form">
                <div className="nu-modal-fields">
                  {activeDef.fields.map((f) => (
                    <label key={f.key} className={f.type === 'textarea' ? 'full' : ''}>
                      <span>
                        {f.label} {f.required ? '*' : ''}
                      </span>
                      {f.type === 'district' ? (
                        <select
                          value={editing[f.key] || 'Erode'}
                          onChange={(e) =>
                            setEditing((prev) => ({ ...prev, [f.key]: e.target.value }))
                          }
                        >
                          <option value="Statewide">Statewide (All Districts)</option>
                          {TAMIL_NADU_DISTRICTS.map((d) => (
                            <option key={d.name} value={d.name}>
                              {d.name} ({d.ta})
                            </option>
                          ))}
                        </select>
                      ) : f.type === 'select' ? (
                        <select
                          value={editing[f.key] || ''}
                          onChange={(e) =>
                            setEditing((prev) => ({ ...prev, [f.key]: e.target.value }))
                          }
                        >
                          {f.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : f.type === 'textarea' ? (
                        <textarea
                          rows={2}
                          required={f.required}
                          value={editing[f.key] || ''}
                          onChange={(e) =>
                            setEditing((prev) => ({ ...prev, [f.key]: e.target.value }))
                          }
                        />
                      ) : (
                        <input
                          type={f.type}
                          required={f.required}
                          value={editing[f.key] || ''}
                          onChange={(e) =>
                            setEditing((prev) => ({ ...prev, [f.key]: e.target.value }))
                          }
                        />
                      )}
                    </label>
                  ))}

                  <div className="nu-modal-checks full">
                    <label className="nu-checkbox">
                      <input
                        type="checkbox"
                        checked={Boolean(editing.is_published)}
                        onChange={(e) =>
                          setEditing((prev) => ({ ...prev, is_published: e.target.checked }))
                        }
                      />
                      <span>Publish publicly</span>
                    </label>
                  </div>
                </div>

                <div className="nu-modal-footer">
                  <button
                    type="button"
                    className="nu-btn-outline"
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="nu-btn-primary" disabled={saving}>
                    {saving ? <Loader2 size={15} className="spin" /> : <CheckCircle2 size={15} />}
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
