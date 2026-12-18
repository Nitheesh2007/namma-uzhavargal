import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  RefreshCw,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

const COPY = {
  en: {
    heading: 'Send Message to Registered Emails',
    sub: 'Type or paste your message below and send it to all registered members who provided an email address.',
    targetLabel: 'Recipients filter',
    allDistricts: 'All registered members with email',
    recipientsReady: 'recipient(s) with email ready',
    subjectLabel: 'Email Subject',
    subjectPh: 'Enter email subject...',
    defaultSubject: 'நம்ம உழவர்கள் - புதிய தகவல் | Community Update',
    messageLabel: 'Message (Type or Paste)',
    messagePh: 'Type or paste the message you want to send to all registered members...',
    sendBtn: 'Send to All Registered Emails',
    sending: 'Sending emails...',
    confirmAsk: 'Send this message to',
    confirmEmails: 'registered email(s)?',
    confirmSend: 'Confirm & Send Now',
    cancel: 'Cancel',
    openMailApp: 'Open in Email App (BCC)',
    copyEmails: 'Copy Email IDs',
    copiedEmails: 'Copied!',
    noEmailsErr: 'No registered members in this filter have a valid email address yet.',
    validationErr: 'Please enter both a subject and a message before sending.',
    mailerNoticeTitle: '1-Click Server Mail Setup Needed',
    mailerNoticeBody:
      'Add a RESEND_API_KEY secret in Supabase Edge Function Secrets (Project Settings -> Edge Functions -> Secrets) for direct automated sending. Meanwhile, use "Open in Email App (BCC)" or "Copy Email IDs" below to send your message right away.',
    sentSuccessPrefix: 'Message sent successfully to',
    sentSuccessSuffix: 'registered email(s)!',
    historyTitle: 'Sent Message History',
    historyEmpty: 'No email broadcasts recorded yet.',
    refresh: 'Refresh',
    delete: 'Delete',
    confirmDelete: 'Confirm',
    charsLabel: 'characters',
  },
  ta: {
    heading: 'பதிவு செய்தவர்களுக்கு மின்னஞ்சல் அனுப்பு',
    sub: 'கீழே உள்ள பெட்டியில் உங்கள் செய்தியை தட்டச்சு செய்து அல்லது ஒட்டி (Copy-Paste) பதிவு செய்த அனைவருக்கும் மின்னஞ்சல் அனுப்பவும்.',
    targetLabel: 'பெறுநர் வடிகட்டி',
    allDistricts: 'மின்னஞ்சல் உள்ள அனைத்துப் பதிவுகளும்',
    recipientsReady: 'மின்னஞ்சல் முகவரிகள் தயார்',
    subjectLabel: 'மின்னஞ்சல் தலைப்பு (Subject)',
    subjectPh: 'தலைப்பை உள்ளிடவும்...',
    defaultSubject: 'நம்ம உழவர்கள் - புதிய தகவல் | Community Update',
    messageLabel: 'செய்தி (தட்டச்சு செய்யவும் அல்லது Paste செய்யவும்)',
    messagePh: 'அனைத்துப் பதிவு செய்த விவசாயிகளுக்கும் அனுப்ப வேண்டிய செய்தியை இங்கே தட்டச்சு செய்யவும் அல்லது ஒட்டவும்...',
    sendBtn: 'அனைவருக்கும் மின்னஞ்சல் அனுப்பு',
    sending: 'மின்னஞ்சல்கள் அனுப்பப்படுகின்றன...',
    confirmAsk: 'இந்தச் செய்தியை',
    confirmEmails: 'பதிவு செய்த மின்னஞ்சல்களுக்கு அனுப்பவா?',
    confirmSend: 'உறுதிசெய்து அனுப்பு',
    cancel: 'ரத்து',
    openMailApp: 'மின்னஞ்சல் செயலியில் திற (BCC)',
    copyEmails: 'மின்னஞ்சல்களை நகலெடு',
    copiedEmails: 'நகலெடுக்கப்பட்டது!',
    noEmailsErr: 'தேர்ந்தெடுக்கப்பட்ட பிரிவில் மின்னஞ்சல் முகவரி உள்ள பதிவுகள் இல்லை.',
    validationErr: 'அனுப்புவதற்கு முன் தலைப்பு மற்றும் செய்தியை உள்ளிடவும்.',
    mailerNoticeTitle: 'தானியங்கி மின்னஞ்சல் அமைப்பு தேவை',
    mailerNoticeBody:
      'ஒரே கிளிக்கில் இணையதளத்திலிருந்தே நேரடியாக மின்னஞ்சல் அனுப்ப Supabase Edge Function Secrets-ல் RESEND_API_KEY சேர்க்கவும். அதுவரை கீழுள்ள "மின்னஞ்சல் செயலியில் திற (BCC)" அல்லது "மின்னஞ்சல்களை நகலெடு" மூலம் உடனடியாக அனுப்பலாம்.',
    sentSuccessPrefix: 'செய்தி வெற்றிகரமாக',
    sentSuccessSuffix: 'மின்னஞ்சல்களுக்கு அனுப்பப்பட்டது!',
    historyTitle: 'அனுப்பிய செய்திகள் வரலாறு',
    historyEmpty: 'இதுவரை மின்னஞ்சல் செய்திகள் எதுவும் அனுப்பப்படவில்லை.',
    refresh: 'புதுப்பி',
    delete: 'நீக்கு',
    confirmDelete: 'உறுதி',
    charsLabel: 'எழுத்துகள்',
  },
};

export default function AdminEmailSender({ lang = 'ta', rows = [] }) {
  const t = COPY[lang] || COPY.en;
  const [targetDistrict, setTargetDistrict] = useState('all');
  const [subject, setSubject] = useState(t.defaultSubject);
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState('idle'); // idle | success | error | warning
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const districts = useMemo(
    () => [...new Set(rows.map((r) => r.district).filter(Boolean))].sort(),
    [rows]
  );

  const recipients = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const r of rows) {
      if (targetDistrict !== 'all' && r.district !== targetDistrict) continue;
      const clean = String(r.email || '').trim().toLowerCase();
      if (clean && EMAIL_REGEX.test(clean) && !seen.has(clean)) {
        seen.add(clean);
        list.push({ email: clean, full_name: r.full_name, district: r.district });
      }
    }
    return list;
  }, [rows, targetDistrict]);

  async function loadHistory() {
    if (!supabase) return;
    setLoadingHistory(true);
    try {
      const { data, error } = await supabase
        .from('email_broadcasts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
      if (!error) {
        setHistory(data || []);
      }
    } catch {
      // non-fatal history load error
    } finally {
      setLoadingHistory(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  function validateCompose() {
    if (recipients.length === 0) {
      setStatusType('error');
      setStatusMsg(t.noEmailsErr);
      return false;
    }
    if (subject.trim().length < 2 || message.trim().length < 2) {
      setStatusType('error');
      setStatusMsg(t.validationErr);
      return false;
    }
    return true;
  }

  function requestSend(e) {
    e.preventDefault();
    setStatusMsg('');
    setStatusType('idle');
    if (!validateCompose()) return;
    setConfirming(true);
  }

  async function handleConfirmSend() {
    if (!supabase) return;
    setSending(true);
    setStatusMsg('');
    setStatusType('idle');
    try {
      const { data, error } = await supabase.functions.invoke('send-farmer-emails', {
        body: {
          subject: subject.trim(),
          message: message.trim(),
          district: targetDistrict,
        },
      });

      if (error) {
        const msg = String(error.message || '');
        if (/failed to send a request to the edge function|404|not found/i.test(msg)) {
          setStatusType('warning');
          setStatusMsg(`${t.mailerNoticeTitle}: ${t.mailerNoticeBody}`);
        } else {
          setStatusType('error');
          setStatusMsg(msg || 'Failed to invoke email sender.');
        }
        setConfirming(false);
        return;
      }

      if (data?.code === 'MAILER_NOT_CONFIGURED') {
        setStatusType('warning');
        setStatusMsg(`${t.mailerNoticeTitle}: ${t.mailerNoticeBody}`);
        setConfirming(false);
        return;
      }

      if (!data?.ok) {
        setStatusType('error');
        setStatusMsg(data?.error || 'Failed to send emails.');
        setConfirming(false);
        return;
      }

      setStatusType('success');
      setStatusMsg(
        `${t.sentSuccessPrefix} ${data.sentCount ?? recipients.length} ${t.sentSuccessSuffix}`
      );
      setMessage('');
      setConfirming(false);
      await loadHistory();
    } catch (err) {
      setStatusType('error');
      setStatusMsg(err?.message || 'Unexpected error while sending emails.');
      setConfirming(false);
    } finally {
      setSending(false);
    }
  }

  async function handleCopyEmails() {
    if (recipients.length === 0) {
      setStatusType('error');
      setStatusMsg(t.noEmailsErr);
      return;
    }
    try {
      await navigator.clipboard.writeText(recipients.map((r) => r.email).join(', '));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setStatusType('error');
      setStatusMsg('Could not access clipboard. Please copy manually.');
    }
  }

  async function handleOpenMailApp() {
    if (!validateCompose()) return;
    const bccList = recipients.map((r) => r.email).join(',');
    const mailtoUrl = `mailto:?bcc=${encodeURIComponent(bccList)}&subject=${encodeURIComponent(
      subject.trim()
    )}&body=${encodeURIComponent(message.trim())}`;

    window.location.href = mailtoUrl;

    if (supabase) {
      const { error: logErr } = await supabase.from('email_broadcasts').insert({
        subject: subject.trim(),
        message: message.trim(),
        target_district: targetDistrict,
        recipient_count: recipients.length,
        sent_count: recipients.length,
        failed_count: 0,
        delivery_method: 'mailto',
        status: 'composed',
      });
      if (logErr) {
        setStatusType('error');
        setStatusMsg(logErr.message || 'Could not record email history.');
        return;
      }
      loadHistory();
    }
  }

  async function handleDeleteHistory(id) {
    if (!supabase || !id) return;
    const { error: delErr } = await supabase.from('email_broadcasts').delete().eq('id', id);
    if (delErr) {
      setStatusType('error');
      setStatusMsg(delErr.message || 'Failed to delete broadcast history.');
      return;
    }
    setConfirmDeleteId(null);
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="admin-module-grid">
      <section className="table-card">
        <div className="table-head">
          <div>
            <h2>{t.heading}</h2>
            <p>{t.sub}</p>
          </div>
        </div>

        <div className="email-recipient-bar">
          <Users size={16} />
          <span>
            <strong>{recipients.length}</strong> {t.recipientsReady}
          </span>
        </div>

        <form onSubmit={requestSend} className="admin-crud-form">
          <label>
            {t.targetLabel}
            <select
              value={targetDistrict}
              onChange={(e) => {
                setTargetDistrict(e.target.value);
                setConfirming(false);
              }}
            >
              <option value="all">{t.allDistricts}</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label>
            {t.subjectLabel}
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t.subjectPh}
              required
              minLength={2}
              maxLength={160}
            />
          </label>

          <label>
            <div className="label-between">
              <span>{t.messageLabel}</span>
              <small className="char-counter">
                {message.length} {t.charsLabel}
              </small>
            </div>
            <textarea
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t.messagePh}
              required
              minLength={2}
              maxLength={10000}
            />
          </label>

          {statusMsg && (
            <div
              className={
                statusType === 'error'
                  ? 'form-message error'
                  : statusType === 'warning'
                    ? 'form-message warning'
                    : 'form-message'
              }
            >
              {statusMsg}
            </div>
          )}

          {confirming ? (
            <div className="confirm-send-box">
              <p>
                {t.confirmAsk} <strong>{recipients.length}</strong> {t.confirmEmails}
              </p>
              <div className="admin-form-actions">
                <button
                  type="button"
                  className="button primary"
                  disabled={sending}
                  onClick={handleConfirmSend}
                >
                  {sending ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
                  {sending ? t.sending : t.confirmSend}
                </button>
                <button
                  type="button"
                  className="button secondary"
                  disabled={sending}
                  onClick={() => setConfirming(false)}
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          ) : (
            <button type="submit" className="button primary" disabled={sending}>
              <Send size={16} />
              {t.sendBtn} ({recipients.length})
            </button>
          )}

          <div className="email-fallback-row">
            <button type="button" className="button secondary" onClick={handleOpenMailApp}>
              <ExternalLink size={15} />
              {t.openMailApp}
            </button>
            <button type="button" className="button secondary" onClick={handleCopyEmails}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? t.copiedEmails : t.copyEmails}
            </button>
          </div>
        </form>
      </section>

      <section className="table-card">
        <div className="table-head">
          <div>
            <h2>{t.historyTitle}</h2>
            <p>{history.length} records</p>
          </div>
          <button
            type="button"
            className="button secondary"
            onClick={loadHistory}
            disabled={loadingHistory}
          >
            <RefreshCw size={15} className={loadingHistory ? 'spin' : ''} />
            {t.refresh}
          </button>
        </div>

        <div className="admin-records-list">
          {history.length === 0 ? (
            <div className="empty-state">{t.historyEmpty}</div>
          ) : (
            history.map((item) => (
              <article key={item.id} className="admin-record-card">
                <div className="admin-record-top">
                  <span
                    className={`status-pill ${
                      item.status === 'failed' ? 'draft' : 'published'
                    }`}
                  >
                    <Mail size={12} />
                    {item.status} ({item.sent_count}/{item.recipient_count})
                  </span>
                  <span className="admin-record-date">
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                </div>
                <strong>{item.subject}</strong>
                <p className="broadcast-snippet">{item.message}</p>
                {item.error_summary && (
                  <small className="field-hint">{item.error_summary}</small>
                )}
                <div className="row-actions">
                  {confirmDeleteId === item.id ? (
                    <>
                      <button
                        type="button"
                        className="danger-confirm-btn"
                        onClick={() => handleDeleteHistory(item.id)}
                      >
                        {t.confirmDelete}
                      </button>
                      <button
                        type="button"
                        className="cancel-mini-btn"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        {t.cancel}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="danger-btn"
                      onClick={() => setConfirmDeleteId(item.id)}
                    >
                      <Trash2 size={13} />
                      {t.delete}
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
