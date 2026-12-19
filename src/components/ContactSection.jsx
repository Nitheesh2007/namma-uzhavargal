import { useState } from 'react';
import {
  CheckCircle2,
  Instagram,
  Mail,
  MessageSquare,
  Phone,
  Send,
  UserCheck,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { MotionSection } from '../utils/motion';

const CONTACT_COPY = {
  ta: {
    kicker: 'தொடர்பு கொள்ள · CONTACT',
    title: 'எங்களுடன் இணையுங்கள் & கருத்துகளைப் பகிருங்கள்',
    subtitle:
      'விவசாயிகள் சந்திப்புகள், மாவட்ட ஒருங்கிணைப்பு மற்றும் வேளாண் தகவல்கள் தொடர்பாக நேரடியாகத் தொடர்பு கொள்ளலாம் அல்லது செய்தி அனுப்பலாம்.',
    role: 'நிறுவனர் & நிர்வாக ஒருங்கிணைப்பாளர்',
    callLabel: 'நேரடி அழைப்பு / WhatsApp',
    instaLabel: 'அதிகாரப்பூர்வ இன்ஸ்டாகிராம்',
    formTitle: 'நிர்வாகத்திற்கு நேரடி செய்தி அனுப்பவும்',
    nameLabel: 'உங்கள் பெயர்',
    namePh: 'முழுப் பெயர்',
    mobileLabel: 'கைப்பேசி எண் (விருப்பம்)',
    mobilePh: '10 இலக்க எண்',
    emailLabel: 'மின்னஞ்சல் (விருப்பம்)',
    emailPh: 'you@example.com',
    subjectLabel: 'தலைப்பு (விருப்பம்)',
    subjectPh: 'எ.கா: மாவட்ட நிகழ்வு / விவசாயத் தகவல்',
    msgLabel: 'உங்கள் செய்தி',
    msgPh: 'உங்கள் கேள்வி அல்லது கருத்தை இங்கே தட்டச்சு செய்யவும்...',
    sendBtn: 'செய்தி அனுப்பு',
    sending: 'அனுப்புகிறது...',
    sentSuccess: 'உங்கள் செய்தி வெற்றிகரமாக நிர்வாகத்திற்கு அனுப்பப்பட்டது. நன்றி!',
    errRequired: 'தயவுசெய்து உங்கள் பெயரையும் (2+ எழுத்துகள்) செய்தியையும் உள்ளிடவும்.',
  },
  en: {
    kicker: 'GET IN TOUCH · CONTACT',
    title: 'Connect With Namma Uzhavargal',
    subtitle:
      'Reach out directly for district coordination, farmer awareness programmes, official advisory updates, or community feedback.',
    role: 'Founder & Lead Coordinator',
    callLabel: 'Direct Mobile / Call',
    instaLabel: 'Official Instagram',
    formTitle: 'Send a Direct Message to Admin',
    nameLabel: 'Your Name',
    namePh: 'Enter your name',
    mobileLabel: 'Mobile Number (Optional)',
    mobilePh: '10-digit mobile number',
    emailLabel: 'Email ID (Optional)',
    emailPh: 'you@example.com',
    subjectLabel: 'Subject (Optional)',
    subjectPh: 'e.g. District Meeting / Crop Info',
    msgLabel: 'Message',
    msgPh: 'Write your question or feedback here...',
    sendBtn: 'Send Message',
    sending: 'Sending...',
    sentSuccess: 'Your message has been delivered to our admin dashboard. Thank you!',
    errRequired: 'Please enter a valid name (at least 2 characters) and your message.',
  },
};

export default function ContactSection({ lang, adminContact }) {
  const t = CONTACT_COPY[lang] || CONTACT_COPY.ta;
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');

  async function submitMessage(e) {
    e.preventDefault();
    setFeedback('');
    const name = form.name.trim();
    const message = form.message.trim();
    if (name.length < 2 || message.length < 2) {
      setStatus('error');
      setFeedback(t.errRequired);
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setStatus('error');
      setFeedback('Database connection unavailable.');
      return;
    }
    setStatus('sending');
    const { error } = await supabase.from('contact_messages').insert([
      {
        name: name.slice(0, 100),
        mobile: form.mobile.trim() || null,
        email: form.email.trim() || null,
        subject: form.subject.trim() || null,
        message: message.slice(0, 5000),
      },
    ]);
    if (error) {
      setStatus('error');
      setFeedback(error.message || 'Could not submit message.');
      return;
    }
    setStatus('sent');
    setFeedback(t.sentSuccess);
    setForm({ name: '', mobile: '', email: '', subject: '', message: '' });
  }

  return (
    <MotionSection className="nu-section nu-contact-section" id="contact">
      <div className="nu-container">
        <div className="nu-contact-grid">
          <div className="nu-contact-left">
            <div className="nu-kicker">
              <Mail size={14} />
              <span>{t.kicker}</span>
            </div>
            <h2 className="nu-section-title">{t.title}</h2>
            <p className="nu-section-lead">{t.subtitle}</p>

            <div className="nu-coordinator-card">
              <div className="nu-coordinator-head">
                <img src="/logo.jpg" alt="நம்ம உழவர்கள்" className="nu-coordinator-avatar" />
                <div>
                  <span className="nu-coordinator-badge">
                    <UserCheck size={13} />
                    <span>{t.role}</span>
                  </span>
                  <h3>{lang === 'ta' ? adminContact.nameTa : adminContact.name}</h3>
                </div>
              </div>

              <div className="nu-coordinator-actions">
                <a className="nu-contact-chip" href={`tel:+91${adminContact.phone}`}>
                  <span className="nu-chip-icon">
                    <Phone size={17} />
                  </span>
                  <div>
                    <small>{t.callLabel}</small>
                    <strong>+91 {adminContact.phone}</strong>
                  </div>
                </a>
                <a
                  className="nu-contact-chip"
                  href={adminContact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="nu-chip-icon insta">
                    <Instagram size={17} />
                  </span>
                  <div>
                    <small>{t.instaLabel}</small>
                    <strong>{adminContact.instagramHandle}</strong>
                  </div>
                </a>
              </div>
            </div>
          </div>

          <div className="nu-contact-form-card">
            <div className="nu-contact-form-head">
              <MessageSquare size={18} />
              <h3>{t.formTitle}</h3>
            </div>
            <form onSubmit={submitMessage} className="nu-contact-form">
              <div className="nu-form-row-2">
                <label>
                  <span>{t.nameLabel} *</span>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder={t.namePh}
                    required
                    maxLength={100}
                  />
                </label>
                <label>
                  <span>{t.mobileLabel}</span>
                  <input
                    value={form.mobile}
                    onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
                    placeholder={t.mobilePh}
                    inputMode="numeric"
                    maxLength={15}
                  />
                </label>
              </div>
              <div className="nu-form-row-2">
                <label>
                  <span>{t.emailLabel}</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder={t.emailPh}
                    maxLength={180}
                  />
                </label>
                <label>
                  <span>{t.subjectLabel}</span>
                  <input
                    value={form.subject}
                    onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                    placeholder={t.subjectPh}
                    maxLength={120}
                  />
                </label>
              </div>
              <label>
                <span>{t.msgLabel} *</span>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder={t.msgPh}
                  required
                  maxLength={5000}
                />
              </label>

              {feedback && (
                <div className={status === 'error' ? 'nu-msg-alert error' : 'nu-msg-alert success'}>
                  {status === 'sent' && <CheckCircle2 size={16} />}
                  <span>{feedback}</span>
                </div>
              )}

              <button type="submit" className="nu-btn-submit" disabled={status === 'sending'}>
                <Send size={15} />
                <span>{status === 'sending' ? t.sending : t.sendBtn}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </MotionSection>
  );
}
