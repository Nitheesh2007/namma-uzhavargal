import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  ImagePlus,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  deleteCommunityImageByUrl,
  handleStorageImageError,
  uploadCommunityImage,
} from '../utils/storage';

const ADMIN_COPY = {
  en: {
    addNew: 'Add New',
    editItem: 'Edit Record',
    saveDraft: 'Save as Draft',
    publish: 'Publish',
    updatePublish: 'Update & Publish',
    updateDraft: 'Save as Draft',
    cancelEdit: 'Cancel',
    refresh: 'Refresh',
    loading: 'Loading...',
    saving: 'Saving...',
    uploading: 'Uploading image...',
    viewAll: 'All Records',
    published: 'Published',
    draft: 'Draft',
    makePublished: 'Publish',
    makeDraft: 'Move to Draft',
    edit: 'Edit',
    delete: 'Delete',
    confirm: 'Confirm',
    cancel: 'Cancel',
    empty: 'No records added yet.',
    uploadImage: 'Upload optional image (JPG, PNG, WEBP, max 5 MB)',
    removeImage: 'Remove image',
    savedSuccess: 'Saved successfully.',
    deletedSuccess: 'Deleted successfully.',
    statusUpdated: 'Publication status updated.',
    fields: {
      title: 'Title',
      description: 'Description',
      publishedDate: 'Publication date',
      schemeName: 'Scheme name',
      category: 'Scheme category',
      eligibility: 'Eligibility',
      benefits: 'Benefits',
      officialLink: 'Official website / application link',
      eventName: 'Event name',
      eventDate: 'Event date',
      location: 'Location',
      eventStatus: 'Event status',
    },
    categories: {
      central: 'Central Government',
      state: 'Tamil Nadu Government',
      welfare: 'Farmer Welfare',
      subsidy: 'Agricultural Subsidy',
      financial: 'Financial Assistance',
    },
    eventStatuses: {
      upcoming: 'Upcoming',
      completed: 'Completed',
    },
    titles: {
      updates: 'Agriculture Updates',
      schemes: 'Government Schemes',
      events: 'Events Management',
    },
  },
  ta: {
    addNew: 'புதிதாகச் சேர்',
    editItem: 'விவரத்தைத் திருத்து',
    saveDraft: 'வரைவாக சேமி',
    publish: 'வெளியிடு',
    updatePublish: 'புதுப்பித்து வெளியிடு',
    updateDraft: 'வரைவாக சேமி',
    cancelEdit: 'ரத்து செய்',
    refresh: 'புதுப்பி',
    loading: 'ஏற்றுகிறது...',
    saving: 'சேமிக்கிறது...',
    uploading: 'படம் பதிவேற்றப்படுகிறது...',
    viewAll: 'அனைத்துப் பதிவுகள்',
    published: 'வெளியிடப்பட்டது',
    draft: 'வரைவு',
    makePublished: 'வெளியிடு',
    makeDraft: 'வரைவிற்கு மாற்று',
    edit: 'திருத்து',
    delete: 'நீக்கு',
    confirm: 'உறுதி செய்',
    cancel: 'ரத்து',
    empty: 'இதுவரை பதிவுகள் எதுவும் இல்லை.',
    uploadImage: 'விருப்பமான படம் பதிவேற்றவும் (JPG, PNG, WEBP, அதிகபட்சம் 5 MB)',
    removeImage: 'படத்தை நீக்கு',
    savedSuccess: 'வெற்றிகரமாகச் சேமிக்கப்பட்டது.',
    deletedSuccess: 'வெற்றிகரமாக நீக்கப்பட்டது.',
    statusUpdated: 'வெளியீட்டு நிலை மாற்றப்பட்டது.',
    fields: {
      title: 'தலைப்பு',
      description: 'விளக்கம்',
      publishedDate: 'வெளியீட்டுத் தேதி',
      schemeName: 'திட்டத்தின் பெயர்',
      category: 'திட்ட வகை',
      eligibility: 'தகுதி',
      benefits: 'நன்மைகள்',
      officialLink: 'அதிகாரப்பூர்வ இணையதளம் / விண்ணப்ப இணைப்பு',
      eventName: 'நிகழ்வின் பெயர்',
      eventDate: 'நிகழ்வுத் தேதி',
      location: 'இடம்',
      eventStatus: 'நிகழ்வு நிலை',
    },
    categories: {
      central: 'மத்திய அரசு திட்டம்',
      state: 'தமிழ்நாடு அரசு திட்டம்',
      welfare: 'விவசாயிகள் நலத்திட்டம்',
      subsidy: 'வேளாண் மானியம்',
      financial: 'நிதியுதவித் திட்டம்',
    },
    eventStatuses: {
      upcoming: 'வரவிருக்கும் நிகழ்வு',
      completed: 'நிறைவடைந்த நிகழ்வு',
    },
    titles: {
      updates: 'வேளாண்மைத் தகவல்கள்',
      schemes: 'அரசு நலத்திட்டங்கள்',
      events: 'நிகழ்வுகள் மேலாண்மை',
    },
  },
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function getInitialForm(mode) {
  if (mode === 'updates') {
    return { title: '', description: '', published_date: todayIso(), image_url: '' };
  }
  if (mode === 'schemes') {
    return {
      scheme_name: '',
      category: 'central',
      description: '',
      eligibility: '',
      benefits: '',
      official_link: '',
      image_url: '',
    };
  }
  return {
    event_name: '',
    event_date: todayIso(),
    location: '',
    description: '',
    event_status: 'upcoming',
    image_url: '',
  };
}

const TABLE_BY_MODE = {
  updates: 'agriculture_updates',
  schemes: 'government_schemes',
  events: 'community_events',
};

function formatSupabaseError(error, lang) {
  const code = error?.code || '';
  const msg = error?.message || '';
  if (code === '42501' || /row-level security|permission denied/i.test(msg)) {
    return lang === 'ta'
      ? 'Supabase பாதுகாப்பு விதியால் அனுமதி மறுக்கப்பட்டது. அங்கீகரிக்கப்பட்ட நிர்வாகி கணக்கில் உள்நுழைந்துள்ளீர்களா எனச் சரிபார்க்கவும்.'
      : 'Permission denied by Supabase security policy. Please ensure you are signed in as an authorized administrator.';
  }
  if (code === 'PGRST204' || code === 'PGRST205' || /schema cache/i.test(msg)) {
    return lang === 'ta'
      ? 'தரவுத்தள அட்டவணை அல்லது நெடுவரிசை ஒத்திசைக்கப்படவில்லை. சற்று நேரத்தில் மீண்டும் முயற்சிக்கவும்.'
      : `Database schema cache mismatch (${msg}). Please refresh and try again.`;
  }
  return msg || 'Operation failed.';
}

function isRowPublished(row, mode) {
  if (mode === 'updates') {
    return row.status === 'published' && row.is_published === true;
  }
  return row.status === 'published';
}

async function ensureVerifiedAdminSession(lang) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || !session) {
    throw new Error(
      lang === 'ta'
        ? 'உங்கள் நிர்வாகி அமர்வு காலாவதியாகிவிட்டது. தயவுசெய்து மீண்டும் உள்நுழையவும்.'
        : 'Your admin session is missing or expired. Please sign in again.'
    );
  }

  if (user.app_metadata?.role !== 'admin') {
    throw new Error(
      lang === 'ta'
        ? 'இந்த செயலுக்கு நிர்வாகி (admin) அனுமதி தேவை.'
        : 'Administrator role in Supabase app_metadata is required for this action.'
    );
  }

  if (session.user?.app_metadata?.role !== 'admin') {
    await supabase.auth.refreshSession();
  }
}

export default function AdminModules({ mode, lang = 'ta' }) {
  const t = ADMIN_COPY[lang] || ADMIN_COPY.ta;
  const tableName = TABLE_BY_MODE[mode];

  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(() => getInitialForm(mode));
  const [editingId, setEditingId] = useState(null);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function loadItems() {
    if (!supabase) return;
    setLoadingList(true);
    setFeedback({ type: '', text: '' });
    try {
      const orderColumn =
        mode === 'updates'
          ? 'published_date'
          : mode === 'events'
            ? 'event_date'
            : 'created_at';
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .order(orderColumn, { ascending: false })
        .order('created_at', { ascending: false });
      if (error) {
        setFeedback({ type: 'error', text: formatSupabaseError(error, lang) });
      } else {
        setRows(data || []);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: formatSupabaseError(err, lang) });
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    setForm(getInitialForm(mode));
    setEditingId(null);
    setConfirmDeleteId(null);
    setFeedback({ type: '', text: '' });
    loadItems();
  }, [mode]);

  function startEdit(row) {
    setEditingId(row.id);
    setFeedback({ type: '', text: '' });
    if (mode === 'updates') {
      setForm({
        title: row.title || '',
        description: row.description || '',
        published_date: row.published_date || todayIso(),
        image_url: row.image_url || '',
      });
    } else if (mode === 'schemes') {
      setForm({
        scheme_name: row.scheme_name || '',
        category: row.category || 'central',
        description: row.description || '',
        eligibility: row.eligibility || '',
        benefits: row.benefits || '',
        official_link: row.official_link || '',
        image_url: row.image_url || '',
      });
    } else {
      setForm({
        event_name: row.event_name || '',
        event_date: row.event_date || todayIso(),
        location: row.location || '',
        description: row.description || '',
        event_status: row.event_status || 'upcoming',
        image_url: row.image_url || '',
      });
    }
  }

  function resetForm() {
    setEditingId(null);
    setForm(getInitialForm(mode));
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setFeedback({ type: '', text: '' });
    const previousUrl = form.image_url;
    try {
      await ensureVerifiedAdminSession(lang);
      const publicUrl = await uploadCommunityImage(file, mode);
      setForm((prev) => ({ ...prev, image_url: publicUrl }));
      if (previousUrl && previousUrl !== publicUrl) {
        const usedElsewhere = rows.some((r) => r.id !== editingId && r.image_url === previousUrl);
        if (!usedElsewhere) {
          await deleteCommunityImageByUrl(previousUrl);
        }
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Image upload failed.' });
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  }

  function buildPayload(targetStatus) {
    if (mode === 'updates') {
      if (form.title.trim().length < 2 || form.description.trim().length < 5 || !form.published_date) {
        throw new Error('Please enter title, description, and publication date.');
      }
      return {
        title: form.title.trim(),
        description: form.description.trim(),
        published_date: form.published_date,
        image_url: form.image_url.trim() || null,
        status: targetStatus,
        is_published: targetStatus === 'published',
      };
    }

    if (mode === 'schemes') {
      if (
        form.scheme_name.trim().length < 2 ||
        form.description.trim().length < 5 ||
        form.eligibility.trim().length < 3 ||
        form.benefits.trim().length < 3 ||
        !/^https?:\/\//i.test(form.official_link.trim())
      ) {
        throw new Error(
          'Please fill scheme name, description, eligibility, benefits, and a valid https:// official link.'
        );
      }
      return {
        scheme_name: form.scheme_name.trim(),
        category: form.category,
        description: form.description.trim(),
        eligibility: form.eligibility.trim(),
        benefits: form.benefits.trim(),
        official_link: form.official_link.trim(),
        image_url: form.image_url.trim() || null,
        status: targetStatus,
      };
    }

    if (
      form.event_name.trim().length < 2 ||
      !form.event_date ||
      form.location.trim().length < 2 ||
      form.description.trim().length < 5
    ) {
      throw new Error('Please fill event name, date, location, and description.');
    }
    return {
      event_name: form.event_name.trim(),
      event_date: form.event_date,
      location: form.location.trim(),
      description: form.description.trim(),
      event_status: form.event_status,
      image_url: form.image_url.trim() || null,
      status: targetStatus,
    };
  }

  async function saveRecord(targetStatus) {
    if (!supabase) return;
    setFeedback({ type: '', text: '' });
    let payload;
    try {
      payload = buildPayload(targetStatus);
    } catch (validationErr) {
      setFeedback({ type: 'error', text: validationErr.message });
      return;
    }

    setSaving(true);
    try {
      await ensureVerifiedAdminSession(lang);
      const query = editingId
        ? supabase.from(tableName).update(payload).eq('id', editingId)
        : supabase.from(tableName).insert(payload);

      const { error } = await query;
      if (error) {
        setFeedback({ type: 'error', text: formatSupabaseError(error, lang) });
        return;
      }

      resetForm();
      await loadItems();
      setFeedback({ type: 'success', text: t.savedSuccess });
    } catch (err) {
      setFeedback({ type: 'error', text: formatSupabaseError(err, lang) });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublishStatus(row) {
    if (!supabase) return;
    const currentlyPublished = isRowPublished(row, mode);
    const nextStatus = currentlyPublished ? 'draft' : 'published';
    const updatePayload =
      mode === 'updates'
        ? { status: nextStatus, is_published: !currentlyPublished }
        : { status: nextStatus };

    setFeedback({ type: '', text: '' });
    try {
      await ensureVerifiedAdminSession(lang);
      const { error } = await supabase
        .from(tableName)
        .update(updatePayload)
        .eq('id', row.id);
      if (error) {
        setFeedback({ type: 'error', text: formatSupabaseError(error, lang) });
        return;
      }
      await loadItems();
      setFeedback({ type: 'success', text: t.statusUpdated });
    } catch (err) {
      setFeedback({ type: 'error', text: formatSupabaseError(err, lang) });
    }
  }

  async function deleteRecord(row) {
    if (!supabase) return;
    setDeletingId(row.id);
    setFeedback({ type: '', text: '' });
    try {
      await ensureVerifiedAdminSession(lang);
      const { error } = await supabase.from(tableName).delete().eq('id', row.id);
      if (error) {
        setFeedback({ type: 'error', text: formatSupabaseError(error, lang) });
        return;
      }
      if (row.image_url) {
        await deleteCommunityImageByUrl(row.image_url);
      }
      setConfirmDeleteId(null);
      if (editingId === row.id) resetForm();
      await loadItems();
      setFeedback({ type: 'success', text: t.deletedSuccess });
    } catch (err) {
      setFeedback({ type: 'error', text: formatSupabaseError(err, lang) });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="admin-module-wrap">
      <div className="admin-module-grid">
        {/* Form Card */}
        <div className="table-card admin-form-card">
          <div className="table-head">
            <div>
              <h2>{editingId ? t.editItem : `${t.addNew} — ${t.titles[mode]}`}</h2>
            </div>
            {editingId && (
              <button type="button" className="button secondary" onClick={resetForm}>
                <X size={15} />
                {t.cancelEdit}
              </button>
            )}
          </div>

          <form
            className="admin-crud-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveRecord('published');
            }}
          >
            {mode === 'updates' && (
              <>
                <label>
                  {t.fields.title}
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                    minLength={2}
                    maxLength={200}
                  />
                </label>
                <label>
                  {t.fields.publishedDate}
                  <input
                    type="date"
                    value={form.published_date}
                    onChange={(e) => setForm({ ...form, published_date: e.target.value })}
                    required
                  />
                </label>
                <label>
                  {t.fields.description}
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required
                    minLength={5}
                  />
                </label>
              </>
            )}

            {mode === 'schemes' && (
              <>
                <label>
                  {t.fields.schemeName}
                  <input
                    value={form.scheme_name}
                    onChange={(e) => setForm({ ...form, scheme_name: e.target.value })}
                    required
                    minLength={2}
                    maxLength={200}
                  />
                </label>
                <label>
                  {t.fields.category}
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {Object.entries(t.categories).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t.fields.description}
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required
                    minLength={5}
                  />
                </label>
                <label>
                  {t.fields.eligibility}
                  <textarea
                    rows={2}
                    value={form.eligibility}
                    onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
                    required
                    minLength={3}
                  />
                </label>
                <label>
                  {t.fields.benefits}
                  <textarea
                    rows={2}
                    value={form.benefits}
                    onChange={(e) => setForm({ ...form, benefits: e.target.value })}
                    required
                    minLength={3}
                  />
                </label>
                <label>
                  {t.fields.officialLink}
                  <input
                    type="url"
                    placeholder="https://..."
                    value={form.official_link}
                    onChange={(e) => setForm({ ...form, official_link: e.target.value })}
                    required
                  />
                </label>
              </>
            )}

            {mode === 'events' && (
              <>
                <label>
                  {t.fields.eventName}
                  <input
                    value={form.event_name}
                    onChange={(e) => setForm({ ...form, event_name: e.target.value })}
                    required
                    minLength={2}
                    maxLength={200}
                  />
                </label>
                <div className="admin-two-cols">
                  <label>
                    {t.fields.eventDate}
                    <input
                      type="date"
                      value={form.event_date}
                      onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                      required
                    />
                  </label>
                  <label>
                    {t.fields.eventStatus}
                    <select
                      value={form.event_status}
                      onChange={(e) => setForm({ ...form, event_status: e.target.value })}
                    >
                      <option value="upcoming">{t.eventStatuses.upcoming}</option>
                      <option value="completed">{t.eventStatuses.completed}</option>
                    </select>
                  </label>
                </div>
                <label>
                  {t.fields.location}
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    required
                    minLength={2}
                    maxLength={200}
                  />
                </label>
                <label>
                  {t.fields.description}
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    required
                    minLength={5}
                  />
                </label>
              </>
            )}

            <div className="admin-upload-box">
              <label className="upload-label">
                <ImagePlus size={16} />
                <span>{uploadingImage ? t.uploading : t.uploadImage}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  disabled={uploadingImage || saving}
                />
              </label>
              {form.image_url && (
                <div className="admin-image-preview">
                  <img src={form.image_url} alt="Uploaded preview" onError={handleStorageImageError} />
                  <button
                    type="button"
                    className="cancel-mini-btn"
                    onClick={() => setForm((prev) => ({ ...prev, image_url: '' }))}
                  >
                    <X size={13} />
                    {t.removeImage}
                  </button>
                </div>
              )}
            </div>

            {feedback.text && (
              <div
                className={
                  feedback.type === 'error' ? 'form-message error' : 'form-message'
                }
              >
                {feedback.text}
              </div>
            )}

            <div className="admin-form-actions">
              <button
                type="button"
                className="button secondary"
                disabled={saving || uploadingImage}
                onClick={() => saveRecord('draft')}
              >
                {saving ? t.saving : editingId ? t.updateDraft : t.saveDraft}
              </button>
              <button
                type="submit"
                className="button primary"
                disabled={saving || uploadingImage}
              >
                <Plus size={16} />
                {saving ? t.saving : editingId ? t.updatePublish : t.publish}
              </button>
            </div>
          </form>
        </div>

        {/* List Card */}
        <div className="table-card">
          <div className="table-head">
            <div>
              <h2>{t.viewAll}</h2>
              <p>{rows.length} records</p>
            </div>
            <button
              type="button"
              className="button secondary"
              onClick={loadItems}
              disabled={loadingList}
            >
              <RefreshCw size={15} className={loadingList ? 'spin' : ''} />
              {loadingList ? t.loading : t.refresh}
            </button>
          </div>

          {loadingList && rows.length === 0 ? (
            <div className="empty-state">
              <Loader2 size={20} className="spin" /> {t.loading}
            </div>
          ) : rows.length === 0 ? (
            <div className="empty-state">{t.empty}</div>
          ) : (
            <div className="admin-records-list">
              {rows.map((row) => {
                const titleText =
                  mode === 'updates'
                    ? row.title
                    : mode === 'schemes'
                      ? row.scheme_name
                      : row.event_name;
                const dateText =
                  mode === 'updates'
                    ? row.published_date
                    : mode === 'events'
                      ? `${row.event_date} · ${row.location}`
                      : t.categories[row.category] || row.category;

                const rowPublished = isRowPublished(row, mode);

                return (
                  <article key={row.id} className="admin-record-card">
                    <div className="admin-record-top">
                      <span
                        className={`status-pill ${
                          rowPublished ? 'published' : 'draft'
                        }`}
                      >
                        <CheckCircle2 size={12} />
                        {rowPublished ? t.published : t.draft}
                      </span>
                      {mode === 'events' && (
                        <span
                          className={`event-status-badge ${
                            row.event_status === 'completed' ? 'completed' : 'upcoming'
                          }`}
                        >
                          {t.eventStatuses[row.event_status] || row.event_status}
                        </span>
                      )}
                      <small className="record-meta">{dateText}</small>
                    </div>

                    <h3>{titleText}</h3>
                    <p className="record-desc">{row.description}</p>

                    {row.official_link && (
                      <a
                        href={row.official_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="record-link"
                      >
                        <ExternalLink size={13} />
                        {row.official_link}
                      </a>
                    )}

                    <div className="admin-record-actions">
                      <button
                        type="button"
                        className="cancel-mini-btn"
                        onClick={() => togglePublishStatus(row)}
                      >
                        {rowPublished ? t.makeDraft : t.makePublished}
                      </button>
                      <button
                        type="button"
                        className="cancel-mini-btn"
                        onClick={() => startEdit(row)}
                      >
                        <Edit3 size={13} />
                        {t.edit}
                      </button>
                      {confirmDeleteId === row.id ? (
                        <>
                          <button
                            type="button"
                            className="danger-confirm-btn"
                            disabled={deletingId === row.id}
                            onClick={() => deleteRecord(row)}
                          >
                            {deletingId === row.id ? '...' : t.confirm}
                          </button>
                          <button
                            type="button"
                            className="cancel-mini-btn"
                            disabled={deletingId === row.id}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            {t.cancel}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="danger-btn"
                          onClick={() => setConfirmDeleteId(row.id)}
                        >
                          <Trash2 size={13} />
                          {t.delete}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
