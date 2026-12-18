import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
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
import { LaunchDetailsCard } from './LaunchDetailsSection';

const DEFAULT_WEBSITE_NAME = 'நம்ம உழவர்கள் | NAMMA UZHAVARGAL';
const MISSING_PHOTO_MESSAGE =
  "Please upload the inauguration person's photograph before publishing.";
const EMPTY_ADMIN_MESSAGE =
  'No website launch details added yet. Click Add Details to publish the information.';

const COPY = {
  en: {
    heading: 'Website Launch Details',
    subtitle: 'Manage the official website inauguration recognition section.',
    addDetails: 'Add Details',
    editDetails: 'Edit Launch Details',
    refresh: 'Refresh',
    loading: 'Loading...',
    saving: 'Saving...',
    uploading: 'Uploading photograph...',
    previewShow: 'Preview Public Section',
    previewHide: 'Hide Preview',
    previewTitle: 'Public Section Preview',
    previewNeedsPhoto: 'Upload a photograph to preview how the published section will look.',
    saveDraft: 'Save as Draft',
    publish: 'Publish',
    unpublish: 'Unpublish',
    edit: 'Edit',
    delete: 'Delete',
    confirm: 'Confirm',
    cancel: 'Cancel',
    cancelEdit: 'Cancel',
    published: 'Published',
    draft: 'Draft',
    uploadPhoto: 'Upload person photograph (Compulsory to publish · JPG, PNG, WebP, max 5 MB)',
    replacePhoto: 'Replace Photograph',
    removePhoto: 'Remove',
    fields: {
      websiteName: 'Website Name',
      launchDate: 'Website Launch Date',
      inauguratedBy: 'Inaugurated By – Full Name',
      designation: 'Official Position / Designation',
      organization: 'Organization / Institution Name (Optional)',
      launchLocation: 'Launch Location',
      description: 'Special Description / Launch Message',
      additionalInfo: 'Additional Information (Optional)',
    },
    savedDraftMsg: 'Launch details saved as draft.',
    publishedMsg: 'Website launch details published.',
    unpublishedMsg: 'Website launch details unpublished.',
    deletedMsg: 'Website launch details deleted.',
  },
  ta: {
    heading: 'இணையதள தொடக்க விவரங்கள்',
    subtitle: 'அதிகாரப்பூர்வ இணையதள தொடக்க விழா தகவல்களை நிர்வகிக்கவும்.',
    addDetails: 'Add Details',
    editDetails: 'தொடக்க விவரங்களைத் திருத்து',
    refresh: 'புதுப்பி',
    loading: 'ஏற்றுகிறது...',
    saving: 'சேமிக்கிறது...',
    uploading: 'புகைப்படம் பதிவேற்றப்படுகிறது...',
    previewShow: 'பொதுப் பகுதி முன்னோட்டம்',
    previewHide: 'முன்னோட்டத்தை மறை',
    previewTitle: 'பொது இணையதள முன்னோட்டம்',
    previewNeedsPhoto: 'பொதுப் பகுதி முன்னோட்டத்தைப் பார்க்க புகைப்படத்தைப் பதிவேற்றவும்.',
    saveDraft: 'வரைவாக சேமி',
    publish: 'வெளியிடு',
    unpublish: 'வெளியீட்டை நிறுத்து',
    edit: 'திருத்து',
    delete: 'நீக்கு',
    confirm: 'உறுதி செய்',
    cancel: 'ரத்து',
    cancelEdit: 'ரத்து செய்',
    published: 'வெளியிடப்பட்டது',
    draft: 'வரைவு',
    uploadPhoto: 'திறப்பாளரின் புகைப்படம் (வெளியிட கட்டாயம் · JPG, PNG, WebP, 5 MB)',
    replacePhoto: 'புகைப்படத்தை மாற்று',
    removePhoto: 'நீக்கு',
    fields: {
      websiteName: 'இணையதளப் பெயர்',
      launchDate: 'தொடக்கத் தேதி',
      inauguratedBy: 'தொடங்கி வைத்தவர் – முழுப் பெயர்',
      designation: 'பதவி / பொறுப்பு',
      organization: 'நிறுவனம் / அமைப்பின் பெயர் (விரும்பினால்)',
      launchLocation: 'தொடக்க விழா இடம்',
      description: 'சிறப்பு விளக்கம் / வாழ்த்துச் செய்தி',
      additionalInfo: 'கூடுதல் தகவல்கள் (விரும்பினால்)',
    },
    savedDraftMsg: 'தொடக்க விவரங்கள் வரைவாகச் சேமிக்கப்பட்டன.',
    publishedMsg: 'இணையதள தொடக்க விவரங்கள் வெளியிடப்பட்டன.',
    unpublishedMsg: 'தொடக்க விவரங்களின் வெளியீடு நிறுத்தப்பட்டது.',
    deletedMsg: 'இணையதள தொடக்க விவரங்கள் நீக்கப்பட்டன.',
  },
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function emptyForm() {
  return {
    website_name: DEFAULT_WEBSITE_NAME,
    launch_date: todayIso(),
    inaugurated_by: '',
    designation: '',
    organization: '',
    launch_location: '',
    description: '',
    photograph_url: '',
    additional_information: '',
  };
}

function formatSupabaseError(error, lang) {
  const code = error?.code || '';
  const msg = error?.message || '';
  if (code === '42501' || /row-level security|permission denied/i.test(msg)) {
    return lang === 'ta'
      ? 'Supabase பாதுகாப்பு விதியால் அனுமதி மறுக்கப்பட்டது. அங்கீகரிக்கப்பட்ட நிர்வாகி கணக்கில் உள்நுழைந்துள்ளீர்களா எனச் சரிபார்க்கவும்.'
      : 'Permission denied by Supabase security policy. Please ensure you are signed in as an authorized administrator.';
  }
  return msg || 'Operation failed.';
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

export default function AdminLaunchDetails({ lang = 'ta' }) {
  const t = COPY[lang] || COPY.ta;

  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function loadRecords() {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('website_launch_details')
        .select('*')
        .order('is_published', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) {
        setFeedback({ type: 'error', text: formatSupabaseError(error, lang) });
      } else {
        setRows(data || []);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: formatSupabaseError(err, lang) });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm());
    setShowForm(true);
    setFeedback({ type: '', text: '' });
  }

  function startEdit(row) {
    setEditingId(row.id);
    setForm({
      website_name: row.website_name || DEFAULT_WEBSITE_NAME,
      launch_date: row.launch_date || todayIso(),
      inaugurated_by: row.inaugurated_by || '',
      designation: row.designation || '',
      organization: row.organization || '',
      launch_location: row.launch_location || '',
      description: row.description || '',
      photograph_url: row.photograph_url || '',
      additional_information: row.additional_information || '',
    });
    setShowForm(true);
    setFeedback({ type: '', text: '' });
  }

  function cancelForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm());
    setShowPreview(false);
  }

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setFeedback({ type: '', text: '' });
    const previousUrl = form.photograph_url;
    try {
      await ensureVerifiedAdminSession(lang);
      const url = await uploadCommunityImage(file, 'launch');
      setForm((prev) => ({ ...prev, photograph_url: url }));
      if (previousUrl && previousUrl !== url) {
        const usedElsewhere = rows.some((r) => r.id !== editingId && r.photograph_url === previousUrl);
        if (!usedElsewhere) {
          await deleteCommunityImageByUrl(previousUrl);
        }
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Photograph upload failed.' });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  }

  function validatePayload(publishFlag) {
    const cleanPhoto = form.photograph_url.trim();
    if (publishFlag && !cleanPhoto) {
      throw new Error(MISSING_PHOTO_MESSAGE);
    }
    if (
      form.website_name.trim().length < 2 ||
      !form.launch_date ||
      form.inaugurated_by.trim().length < 2 ||
      form.designation.trim().length < 2 ||
      form.launch_location.trim().length < 2 ||
      form.description.trim().length < 5
    ) {
      throw new Error(
        'Please complete Website Name, Launch Date, Inaugurated By, Designation, Launch Location, and Description.'
      );
    }

    return {
      website_name: form.website_name.trim(),
      launch_date: form.launch_date,
      inaugurated_by: form.inaugurated_by.trim(),
      designation: form.designation.trim(),
      organization: form.organization.trim() || null,
      launch_location: form.launch_location.trim(),
      description: form.description.trim(),
      photograph_url: cleanPhoto || null,
      additional_information: form.additional_information.trim() || null,
      is_published: publishFlag,
    };
  }

  async function unpublishOthers(excludeId = null) {
    let query = supabase
      .from('website_launch_details')
      .update({ is_published: false })
      .eq('is_published', true);
    if (excludeId) {
      query = query.neq('id', excludeId);
    }
    const { error } = await query;
    if (error) {
      throw error;
    }
  }

  async function saveRecord(publishFlag) {
    if (!supabase) return;
    setFeedback({ type: '', text: '' });

    let payload;
    try {
      payload = validatePayload(publishFlag);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
      return;
    }

    setSaving(true);
    try {
      await ensureVerifiedAdminSession(lang);
      if (publishFlag) {
        await unpublishOthers(editingId);
      }

      const query = editingId
        ? supabase.from('website_launch_details').update(payload).eq('id', editingId)
        : supabase.from('website_launch_details').insert(payload);

      const { error } = await query;
      if (error) {
        setFeedback({ type: 'error', text: formatSupabaseError(error, lang) });
        return;
      }

      cancelForm();
      await loadRecords();
      setFeedback({
        type: 'success',
        text: publishFlag ? t.publishedMsg : t.savedDraftMsg,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: formatSupabaseError(err, lang) });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublishRow(row) {
    if (!supabase) return;
    const nextPublish = !row.is_published;
    if (nextPublish && !row.photograph_url?.trim()) {
      setFeedback({ type: 'error', text: MISSING_PHOTO_MESSAGE });
      return;
    }

    setFeedback({ type: '', text: '' });
    setSaving(true);
    try {
      await ensureVerifiedAdminSession(lang);
      if (nextPublish) {
        await unpublishOthers(row.id);
      }
      const { error } = await supabase
        .from('website_launch_details')
        .update({ is_published: nextPublish })
        .eq('id', row.id);
      if (error) {
        setFeedback({ type: 'error', text: formatSupabaseError(error, lang) });
        return;
      }
      await loadRecords();
      setFeedback({
        type: 'success',
        text: nextPublish ? t.publishedMsg : t.unpublishedMsg,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: formatSupabaseError(err, lang) });
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(row) {
    if (!supabase) return;
    setDeletingId(row.id);
    setFeedback({ type: '', text: '' });
    try {
      await ensureVerifiedAdminSession(lang);
      const { error } = await supabase
        .from('website_launch_details')
        .delete()
        .eq('id', row.id);
      if (error) {
        setFeedback({ type: 'error', text: formatSupabaseError(error, lang) });
        return;
      }
      if (row.photograph_url) {
        await deleteCommunityImageByUrl(row.photograph_url);
      }
      setConfirmDeleteId(null);
      if (editingId === row.id) cancelForm();
      await loadRecords();
      setFeedback({ type: 'success', text: t.deletedMsg });
    } catch (err) {
      setFeedback({ type: 'error', text: formatSupabaseError(err, lang) });
    } finally {
      setDeletingId(null);
    }
  }

  const previewRecord = {
    website_name: form.website_name || DEFAULT_WEBSITE_NAME,
    launch_date: form.launch_date,
    inaugurated_by: form.inaugurated_by || 'Full Name',
    designation: form.designation || 'Official Designation',
    organization: form.organization,
    launch_location: form.launch_location || 'Launch Location',
    description: form.description || 'Special inauguration message...',
    photograph_url: form.photograph_url,
    additional_information: form.additional_information,
  };

  return (
    <div className="admin-launch-wrap">
      <div className="table-card">
        <div className="table-head">
          <div>
            <h2>{t.heading}</h2>
            <p>{t.subtitle}</p>
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="button secondary"
              onClick={loadRecords}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? 'spin' : ''} />
              {loading ? t.loading : t.refresh}
            </button>
            {!showForm && (
              <button type="button" className="button primary" onClick={openAddForm}>
                <Plus size={16} />
                {t.addDetails}
              </button>
            )}
          </div>
        </div>

        {feedback.text && (
          <div className={feedback.type === 'error' ? 'form-message error' : 'form-message'}>
            {feedback.text}
          </div>
        )}

        {showForm && (
          <div className="admin-launch-editor">
            <div className="table-head">
              <h3>{editingId ? t.editDetails : t.addDetails}</h3>
              <div className="row-actions">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setShowPreview((p) => !p)}
                >
                  {showPreview ? <EyeOff size={15} /> : <Eye size={15} />}
                  {showPreview ? t.previewHide : t.previewShow}
                </button>
                <button type="button" className="button secondary" onClick={cancelForm}>
                  <X size={15} />
                  {t.cancelEdit}
                </button>
              </div>
            </div>

            <form
              className="admin-crud-form"
              onSubmit={(e) => {
                e.preventDefault();
                saveRecord(true);
              }}
            >
              <div className="admin-two-cols">
                <label>
                  {t.fields.websiteName}
                  <input
                    value={form.website_name}
                    onChange={(e) => setForm({ ...form, website_name: e.target.value })}
                    required
                    minLength={2}
                    maxLength={200}
                  />
                </label>
                <label>
                  {t.fields.launchDate}
                  <input
                    type="date"
                    value={form.launch_date}
                    onChange={(e) => setForm({ ...form, launch_date: e.target.value })}
                    required
                  />
                </label>
              </div>

              <div className="admin-two-cols">
                <label>
                  {t.fields.inauguratedBy}
                  <input
                    value={form.inaugurated_by}
                    onChange={(e) => setForm({ ...form, inaugurated_by: e.target.value })}
                    required
                    minLength={2}
                    maxLength={160}
                  />
                </label>
                <label>
                  {t.fields.designation}
                  <input
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    required
                    minLength={2}
                    maxLength={160}
                  />
                </label>
              </div>

              <div className="admin-two-cols">
                <label>
                  {t.fields.organization}
                  <input
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    maxLength={200}
                  />
                </label>
                <label>
                  {t.fields.launchLocation}
                  <input
                    value={form.launch_location}
                    onChange={(e) => setForm({ ...form, launch_location: e.target.value })}
                    required
                    minLength={2}
                    maxLength={200}
                  />
                </label>
              </div>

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
                {t.fields.additionalInfo}
                <textarea
                  rows={2}
                  value={form.additional_information}
                  onChange={(e) =>
                    setForm({ ...form, additional_information: e.target.value })
                  }
                />
              </label>

              <div className="admin-upload-box">
                <label className="upload-label">
                  <ImagePlus size={16} />
                  <span>
                    {uploadingPhoto
                      ? t.uploading
                      : form.photograph_url
                        ? t.replacePhoto
                        : t.uploadPhoto}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    disabled={uploadingPhoto || saving}
                  />
                </label>

                {form.photograph_url && (
                  <div className="admin-launch-photo-preview">
                    <img
                      src={form.photograph_url}
                      alt="Inauguration person preview"
                      onError={handleStorageImageError}
                    />
                    <button
                      type="button"
                      className="cancel-mini-btn"
                      onClick={() => setForm((prev) => ({ ...prev, photograph_url: '' }))}
                    >
                      <X size={13} />
                      {t.removePhoto}
                    </button>
                  </div>
                )}
              </div>

              {showPreview && (
                <div className="admin-launch-preview-box">
                  <div className="calc-subhead">{t.previewTitle}</div>
                  {form.photograph_url ? (
                    <LaunchDetailsCard record={previewRecord} lang={lang} />
                  ) : (
                    <div className="form-message error">{t.previewNeedsPhoto}</div>
                  )}
                </div>
              )}

              <div className="admin-form-actions">
                <button
                  type="button"
                  className="button secondary"
                  disabled={saving || uploadingPhoto}
                  onClick={() => saveRecord(false)}
                >
                  {saving ? t.saving : t.saveDraft}
                </button>
                <button
                  type="submit"
                  className="button primary"
                  disabled={saving || uploadingPhoto}
                >
                  {saving ? t.saving : t.publish}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading && rows.length === 0 ? (
          <div className="empty-state">
            <Loader2 size={20} className="spin" /> {t.loading}
          </div>
        ) : rows.length === 0 && !showForm ? (
          <div className="empty-state launch-admin-empty">
            <p>{EMPTY_ADMIN_MESSAGE}</p>
            <button type="button" className="button primary" onClick={openAddForm}>
              <Plus size={16} />
              {t.addDetails}
            </button>
          </div>
        ) : (
          rows.length > 0 && (
            <div className="admin-records-list">
              {rows.map((row) => (
                <article key={row.id} className="admin-record-card admin-launch-row">
                  <div className="admin-launch-row-main">
                    {row.photograph_url && (
                      <img
                        src={row.photograph_url}
                        alt={row.inaugurated_by}
                        className="admin-launch-thumb"
                        onError={handleStorageImageError}
                      />
                    )}
                    <div className="admin-launch-row-info">
                      <div className="admin-record-top">
                        <span
                          className={`status-pill ${
                            row.is_published ? 'published' : 'draft'
                          }`}
                        >
                          <CheckCircle2 size={12} />
                          {row.is_published ? t.published : t.draft}
                        </span>
                        <small className="record-meta">
                          {row.launch_date} · {row.launch_location}
                        </small>
                      </div>
                      <h3>{row.inaugurated_by}</h3>
                      <p className="record-desc">
                        {row.designation}
                        {row.organization ? ` — ${row.organization}` : ''}
                      </p>
                      <p className="record-desc">{row.description}</p>
                    </div>
                  </div>

                  <div className="admin-record-actions">
                    <button
                      type="button"
                      className="cancel-mini-btn"
                      disabled={saving}
                      onClick={() => togglePublishRow(row)}
                    >
                      {row.is_published ? t.unpublish : t.publish}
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
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
