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
    adminAuthErr: 'Authorized admin session expired or missing. Please sign in again.',
    functionMissingErr:
      'Supabase Edge Function "send-emails" was not found or could not be reached. Please verify it is deployed in Supabase Edge Functions.',
    mailerNoticeTitle: 'Resend / Mailer Setup Needed',
    mailerNoticeBody:
      'Ensure RESEND_API_KEY and a verified sender address are configured in Supabase Edge Function Secrets for "send-emails". Meanwhile, you can also use "Open in Email App (BCC)" or "Copy Email IDs".',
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
    adminAuthErr: 'நிர்வாகி அங்கீகார அமர்வு காலாவதியானது. மீண்டும் உள்நுழையவும்.',
    functionMissingErr:
      'Supabase-இல் "send-emails" Edge Function கிடைக்கவில்லை அல்லது தொடர்பு கொள்ள முடியவில்லை. Edge Function deploy செய்யப்பட்டுள்ளதா எனச் சரிபார்க்கவும்.',
    mailerNoticeTitle: 'Resend / மின்னஞ்சல் அமைப்பு தேவை',
    mailerNoticeBody:
      '"send-emails" Edge Function-க்கு RESEND_API_KEY மற்றும் அங்கீகரிக்கப்பட்ட அனுப்புநர் முகவரி உள்ளதா எனச் சரிபார்க்கவும். அதுவரை கீழுள்ள "மின்னஞ்சல் செயலியில் திற (BCC)" அல்லது "மின்னஞ்சல்களை நகலெடு" மூலம் அனுப்பலாம்.',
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

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildHtmlContent(rawMessage) {
  const safeBody = escapeHtml(rawMessage).replace(/\r?\n/g, '<br />');
  return `<!doctype html>
<html lang="ta">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:24px;background:#f3f7ef;font-family:'Segoe UI',Arial,sans-serif;color:#143928;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #dde8d8;border-radius:16px;overflow:hidden;">
    <div style="background:#15422b;padding:20px 24px;color:#ffffff;">
      <div style="font-size:20px;font-weight:800;">நம்ம உழவர்கள் | NAMMA UZHAVARGAL</div>
      <div style="font-size:12px;color:#f2d084;margin-top:4px;">ஒற்றுமை • உரிமை • முன்னேற்றம்</div>
    </div>
    <div style="padding:24px;line-height:1.7;font-size:15px;color:#1d3b2b;">
      <div style="margin:0 0 20px;">${safeBody}</div>
      <div style="padding:14px 16px;background:#f5faf2;border-left:4px solid #1c613b;border-radius:8px;font-size:13px;color:#355643;">
        <div><strong>Website:</strong> <a href="https://namma-uzhavargal26.vercel.app/" style="color:#1c613b;">https://namma-uzhavargal26.vercel.app/</a></div>
        <div style="margin-top:4px;"><strong>Coordinator:</strong> நித்தீஷ் யுவராஜ் (Nitheesh Yuvaraj) · 9344828072 · @namma_uzhavargal</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

async function parseInvokeError(error, t) {
  let detailMsg = '';
  let statusCode = error?.context?.status || 0;

  if (error?.context) {
    try {
      const cloned =
        typeof error.context.clone === 'function' ? error.context.clone() : error.context;
      if (typeof cloned.json === 'function') {
        const body = await cloned.json();
        detailMsg =
          body?.error?.message ||
          (typeof body?.error === 'string' ? body.error : '') ||
          body?.message ||
          body?.msg ||
          '';
        if (body?.code === 'MAILER_NOT_CONFIGURED') {
          return {
            type: 'warning',
            message: `${t.mailerNoticeTitle}: ${detailMsg || t.mailerNoticeBody}`,
          };
        }
      }
    } catch {
      try {
        if (typeof error.context.text === 'function') {
          detailMsg = await error.context.text();
        }
      } catch {
        // ignore body read failures
      }
    }
  }

  const rawMsg = detailMsg || String(error?.message || '');
  if (
    statusCode === 404 ||
    /not found|requested function was not found|failed to send a request to the edge function/i.test(
      rawMsg
    )
  ) {
    return { type: 'error', message: `${t.functionMissingErr}${detailMsg ? ` (${detailMsg})` : ''}` };
  }

  if (statusCode === 401 || statusCode === 403 || /admin|unauthorized|jwt/i.test(rawMsg)) {
    return { type: 'error', message: `${t.adminAuthErr}${detailMsg ? ` (${detailMsg})` : ''}` };
  }

  if (/resend|api_key|api key|domain|from address/i.test(rawMsg)) {
    return { type: 'warning', message: `Resend API Error: ${rawMsg}` };
  }

  return {
    type: 'error',
    message: rawMsg || 'Failed to invoke Supabase email function.',
  };
}

function extractPayloadError(data, t) {
  if (!data || typeof data !== 'object') return null;

  if (data.code === 'MAILER_NOT_CONFIGURED') {
    return {
      type: 'warning',
      message: `${t.mailerNoticeTitle}: ${data.error || t.mailerNoticeBody}`,
    };
  }

  const nestedResendError =
    (typeof data.error === 'object' && data.error?.message) ||
    data.resendError?.message ||
    (typeof data.resendError === 'string' ? data.resendError : '') ||
    (typeof data.error === 'string' ? data.error : '');

  const failedStatus = typeof data.statusCode === 'number' && data.statusCode >= 400;
  if (data.ok === false || nestedResendError || failedStatus) {
    const errText =
      nestedResendError || data.message || data.details || 'Resend API failed to send emails.';
    return {
      type: /resend|api key|domain/i.test(errText) ? 'warning' : 'error',
      message: errText,
    };
  }

  return null;
}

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
      // Verify existing authenticated admin session before invoking Edge Function
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !session || !user || user.app_metadata?.role !== 'admin') {
        setStatusType('error');
        setStatusMsg(t.adminAuthErr);
        setConfirming(false);
        return;
      }

      const recipientEmails = recipients.map((r) => r.email);
      const html = buildHtmlContent(message.trim());

      const { data, error } = await supabase.functions.invoke('send-emails', {
        body: {
          recipients: recipientEmails,
          to: recipientEmails,
          subject: subject.trim(),
          html,
          message: message.trim(),
          district: targetDistrict,
        },
      });

      if (error) {
        const parsed = await parseInvokeError(error, t);
        setStatusType(parsed.type);
        setStatusMsg(parsed.message);
        setConfirming(false);
        return;
      }

      const payloadErr = extractPayloadError(data, t);
      if (payloadErr) {
        setStatusType(payloadErr.type);
        setStatusMsg(payloadErr.message);
        setConfirming(false);
        return;
      }

      const deliveredCount = Number(data?.sentCount ?? data?.sent ?? recipientEmails.length);

      // Record broadcast history if the Edge Function did not insert its own log entry
      if (!data?.broadcastId && !data?.logged && !data?.status) {
        await supabase.from('email_broadcasts').insert({
          subject: subject.trim(),
          message: message.trim(),
          target_district: targetDistrict,
          recipient_count: recipientEmails.length,
          sent_count: Number.isFinite(deliveredCount) ? deliveredCount : recipientEmails.length,
          failed_count: Number(data?.failedCount ?? 0),
          delivery_method: 'resend',
          status: 'sent',
        });
      }

      setStatusType('success');
      setStatusMsg(`${t.sentSuccessPrefix} ${deliveredCount} ${t.sentSuccessSuffix}`);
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
                    className={`status-pill ${item.status === 'failed' ? 'draft' : 'published'}`}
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
