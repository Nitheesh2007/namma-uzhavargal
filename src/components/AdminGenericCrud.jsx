import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { AGRI_EASE } from '../utils/motion';

const MODULE_SCHEMAS = {
  crop_loan_information: {
    table: 'crop_loan_information',
    titleEn: 'Crop Loan Information Centre',
    titleTa: 'பயிர்க் கடன் தகவல் மேலாண்மை',
    subtitleEn:
      'Manage verified KCC, cooperative PACCS, commercial bank, and AIF institutional loan guides.',
    subtitleTa:
      'அதிகாரப்பூர்வ KCC, கூட்டுறவு PACCS மற்றும் வங்கி பயிர்க் கடன் விவரங்களை நிர்வகிக்கவும்.',
    primaryField: 'scheme_title',
    secondaryField: 'lender_name',
    badgeField: 'loan_category',
    hasVerified: false,
    fields: [
      { key: 'scheme_title', label: 'Scheme / Loan Title (EN)', type: 'text', required: true },
      { key: 'scheme_title_ta', label: 'Scheme Title (TA)', type: 'text' },
      { key: 'lender_name', label: 'Lending Institution (EN)', type: 'text', required: true },
      { key: 'lender_name_ta', label: 'Lending Institution (TA)', type: 'text' },
      {
        key: 'loan_category',
        label: 'Category',
        type: 'select',
        options: ['kcc', 'government_credit', 'cooperative_bank', 'commercial_bank', 'infrastructure'],
        defaultValue: 'kcc',
      },
      { key: 'interest_info', label: 'Interest & Subvention Details (EN)', type: 'textarea', required: true },
      { key: 'interest_info_ta', label: 'Interest & Subvention Details (TA)', type: 'textarea' },
      { key: 'eligibility', label: 'Eligibility (EN)', type: 'textarea', required: true },
      { key: 'eligibility_ta', label: 'Eligibility (TA)', type: 'textarea' },
      { key: 'documents', label: 'Required Documents (EN)', type: 'textarea', required: true },
      { key: 'documents_ta', label: 'Required Documents (TA)', type: 'textarea' },
      { key: 'repayment_info', label: 'Repayment Terms (EN)', type: 'textarea', required: true },
      { key: 'repayment_info_ta', label: 'Repayment Terms (TA)', type: 'textarea' },
      { key: 'application_steps', label: 'Application Steps (EN)', type: 'textarea', required: true },
      { key: 'application_steps_ta', label: 'Application Steps (TA)', type: 'textarea' },
      { key: 'official_link', label: 'Official Application URL', type: 'url', required: true },
      { key: 'source_name', label: 'Source Name', type: 'text', required: true },
      { key: 'source_url', label: 'Source URL', type: 'url', required: true },
    ],
  },
  crop_calendar: {
    table: 'crop_calendar',
    titleEn: 'Verified Crop Calendar',
    titleTa: 'பயிர் சாகுபடி கால அட்டவணை',
    subtitleEn: 'Manage seasonal TNAU sowing windows, duration, varieties, and cultivation guidance.',
    subtitleTa: 'TNAU பருவ கால அட்டவணை மற்றும் பரிந்துரைக்கப்பட்ட ரகங்களை நிர்வகிக்கவும்.',
    primaryField: 'crop_name',
    secondaryField: 'season_name',
    badgeField: 'sowing_window',
    hasVerified: false,
    fields: [
      { key: 'crop_name', label: 'Crop Name (EN)', type: 'text', required: true },
      { key: 'crop_name_ta', label: 'Crop Name (TA)', type: 'text' },
      { key: 'season_name', label: 'Season Name (EN)', type: 'text', required: true },
      { key: 'season_name_ta', label: 'Season Name (TA)', type: 'text' },
      { key: 'sowing_window', label: 'Sowing Window (EN)', type: 'text', required: true },
      { key: 'sowing_window_ta', label: 'Sowing Window (TA)', type: 'text' },
      { key: 'harvest_window', label: 'Harvest Window', type: 'text', required: true },
      { key: 'duration_days', label: 'Crop Duration', type: 'text', required: true },
      { key: 'key_districts', label: 'Key Districts', type: 'textarea', required: true },
      { key: 'recommended_varieties', label: 'Recommended Varieties', type: 'textarea', required: true },
      { key: 'cultivation_notes', label: 'Cultivation Notes (EN)', type: 'textarea', required: true },
      { key: 'cultivation_notes_ta', label: 'Cultivation Notes (TA)', type: 'textarea' },
      { key: 'source_name', label: 'Official Source', type: 'text', required: true, defaultValue: 'TNAU Agritech Portal' },
      { key: 'source_url', label: 'Source URL', type: 'url', required: true, defaultValue: 'https://agritech.tnau.ac.in/' },
    ],
  },
  pest_disease_alerts: {
    table: 'pest_disease_alerts',
    titleEn: 'Pest & Disease Alerts',
    titleTa: 'பூச்சி & நோய் எச்சரிக்கைகள்',
    subtitleEn: 'Publish verified TNAU/NIPHM IPM advisories with severity tags and field symptoms.',
    subtitleTa: 'உறுதிப்படுத்தப்பட்ட TNAU பூச்சி & நோய் மேலாண்மை எச்சரிக்கைகளை வெளியிடவும்.',
    primaryField: 'title',
    secondaryField: 'crop_name',
    badgeField: 'severity',
    hasVerified: true,
    fields: [
      { key: 'title', label: 'Alert Title (EN)', type: 'text', required: true },
      { key: 'title_ta', label: 'Alert Title (TA)', type: 'text' },
      { key: 'crop_name', label: 'Crop Name', type: 'text', required: true },
      { key: 'pest_or_disease', label: 'Pest / Pathogen Name', type: 'text', required: true },
      {
        key: 'severity',
        label: 'Severity Level',
        type: 'select',
        options: ['high', 'moderate', 'low', 'advisory'],
        defaultValue: 'moderate',
      },
      { key: 'applicable_regions', label: 'Applicable Regions / Districts', type: 'textarea', required: true },
      { key: 'symptoms', label: 'Field Symptoms (EN)', type: 'textarea', required: true },
      { key: 'symptoms_ta', label: 'Field Symptoms (TA)', type: 'textarea' },
      { key: 'management_steps', label: 'IPM Management Steps (EN)', type: 'textarea', required: true },
      { key: 'management_steps_ta', label: 'IPM Management Steps (TA)', type: 'textarea' },
      { key: 'source_name', label: 'Official Source', type: 'text', required: true, defaultValue: 'TNAU Agritech Portal' },
      { key: 'source_url', label: 'Source URL', type: 'url', required: true, defaultValue: 'https://agritech.tnau.ac.in/' },
      { key: 'published_date', label: 'Published Date', type: 'date', required: true },
    ],
  },
};

export default function AdminGenericCrud({ moduleKey, lang = 'ta', onNotify }) {
  const schema = MODULE_SCHEMAS[moduleKey];
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [error, setError] = useState('');

  async function loadRows() {
    if (!supabase || !schema) return;
    setLoading(true);
    setError('');
    const { data, error: fetchError } = await supabase
      .from(schema.table)
      .select('*')
      .order('id', { ascending: false });
    if (fetchError) {
      setError(fetchError.message);
      setRows([]);
    } else {
      setRows(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadRows();
  }, [moduleKey]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r[schema.primaryField], r[schema.secondaryField], r[schema.badgeField], r.source_name]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [rows, search, schema]);

  function openNewModal() {
    const empty = { is_published: true };
    if (schema.hasVerified) empty.is_verified = true;
    schema.fields.forEach((f) => {
      if (f.type === 'date') empty[f.key] = new Date().toISOString().slice(0, 10);
      else empty[f.key] = f.defaultValue ?? '';
    });
    setEditing(empty);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!supabase || !editing) return;
    setSaving(true);
    setError('');

    const payload = {};
    schema.fields.forEach((f) => {
      const val = editing[f.key];
      payload[f.key] = typeof val === 'string' ? val.trim() || null : val ?? null;
    });
    payload.is_published = Boolean(editing.is_published);
    payload.last_verified_at = new Date().toISOString();
    if (schema.hasVerified) {
      payload.is_verified = Boolean(editing.is_verified);
    }

    const { error: opError } = editing.id
      ? await supabase.from(schema.table).update(payload).eq('id', editing.id)
      : await supabase.from(schema.table).insert([payload]);

    setSaving(false);
    if (opError) {
      setError(opError.message);
      onNotify?.('error', opError.message);
      return;
    }
    setEditing(null);
    onNotify?.('success', lang === 'ta' ? 'வெற்றிகரமாகச் சேமிக்கப்பட்டது.' : 'Saved successfully.');
    await loadRows();
  }

  async function togglePublish(row) {
    const { error: opError } = await supabase
      .from(schema.table)
      .update({ is_published: !row.is_published, last_verified_at: new Date().toISOString() })
      .eq('id', row.id);
    if (opError) {
      onNotify?.('error', opError.message);
      return;
    }
    onNotify?.(
      'success',
      row.is_published ? 'Moved to draft.' : 'Published to public site.'
    );
    loadRows();
  }

  async function confirmDelete(id) {
    const { error: opError } = await supabase.from(schema.table).delete().eq('id', id);
    setConfirmDeleteId(null);
    if (opError) {
      onNotify?.('error', opError.message);
      return;
    }
    onNotify?.('success', lang === 'ta' ? 'நீக்கப்பட்டது.' : 'Deleted record.');
    loadRows();
  }

  if (!schema) return null;

  return (
    <div className="nu-admin-panel">
      <div className="nu-admin-panel-head">
        <div>
          <h2>{lang === 'ta' ? schema.titleTa : schema.titleEn}</h2>
          <p>{lang === 'ta' ? schema.subtitleTa : schema.subtitleEn}</p>
        </div>
        <div className="nu-admin-panel-actions">
          <button type="button" className="nu-btn-outline" onClick={loadRows}>
            <RefreshCw size={15} />
            <span>{lang === 'ta' ? 'புதுப்பி' : 'Refresh'}</span>
          </button>
          <button type="button" className="nu-btn-primary" onClick={openNewModal}>
            <Plus size={16} />
            <span>{lang === 'ta' ? 'புதிதாகச் சேர்' : 'Add Record'}</span>
          </button>
        </div>
      </div>

      <div className="nu-admin-filter-row">
        <label className="nu-admin-search">
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'ta' ? 'தேடுக...' : 'Search records...'}
          />
        </label>
        <span className="nu-count-tag">
          {filtered.length} {lang === 'ta' ? 'பதிவுகள்' : 'records'}
        </span>
      </div>

      {error && <div className="nu-msg-alert error">{error}</div>}

      {loading ? (
        <div className="nu-admin-skeletons">
          {[1, 2, 3].map((i) => (
            <div key={i} className="nu-skeleton-row" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="nu-empty-box">
          <p>{lang === 'ta' ? 'பதிவுகள் எதுவும் இல்லை.' : 'No records found.'}</p>
        </div>
      ) : (
        <div className="nu-admin-table-wrap">
          <table className="nu-admin-table">
            <thead>
              <tr>
                <th>{lang === 'ta' ? 'விவரம்' : 'Title / Record'}</th>
                <th>{lang === 'ta' ? 'வகை / பிரிவு' : 'Details'}</th>
                <th>{lang === 'ta' ? 'ஆதாரம்' : 'Official Source'}</th>
                <th>{lang === 'ta' ? 'நிலை' : 'Status'}</th>
                <th>{lang === 'ta' ? 'செயல்கள்' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row[schema.primaryField]}</strong>
                    <div className="nu-td-sub">{row[schema.secondaryField]}</div>
                  </td>
                  <td>
                    <span className="nu-pill-soft">{row[schema.badgeField]}</span>
                  </td>
                  <td>
                    <a
                      href={row.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nu-source-inline"
                    >
                      <span>{row.source_name}</span>
                      <ExternalLink size={12} />
                    </a>
                  </td>
                  <td>
                    <div className="nu-status-stack">
                      <span className={row.is_published ? 'nu-status-pill live' : 'nu-status-pill draft'}>
                        {row.is_published ? 'Published' : 'Draft'}
                      </span>
                      {schema.hasVerified && (
                        <span className={row.is_verified ? 'nu-status-pill verified' : 'nu-status-pill draft'}>
                          <ShieldCheck size={11} />
                          {row.is_verified ? 'Verified' : 'Unverified'}
                        </span>
                      )}
                    </div>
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
                            onClick={() => confirmDelete(row.id)}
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
                <h3>{editing.id ? 'Edit Record' : 'Create New Record'}</h3>
                <button type="button" className="nu-icon-btn" onClick={() => setEditing(null)}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleSave} className="nu-modal-form">
                <div className="nu-modal-fields">
                  {schema.fields.map((f) => (
                    <label key={f.key} className={f.type === 'textarea' ? 'full' : ''}>
                      <span>
                        {f.label} {f.required ? '*' : ''}
                      </span>
                      {f.type === 'select' ? (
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
                    {schema.hasVerified && (
                      <label className="nu-checkbox">
                        <input
                          type="checkbox"
                          checked={Boolean(editing.is_verified)}
                          onChange={(e) =>
                            setEditing((prev) => ({ ...prev, is_verified: e.target.checked }))
                          }
                        />
                        <span>Verified against official source</span>
                      </label>
                    )}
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
