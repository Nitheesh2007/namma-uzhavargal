import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AdminContactMessages({ lang = 'ta', onNotify }) {
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  async function loadMessages() {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      onNotify?.('error', error.message);
      setMessages([]);
    } else {
      setMessages(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadMessages();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((m) =>
      [m.name, m.email, m.mobile, m.subject, m.message]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [messages, search]);

  async function toggleRead(row) {
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: !row.is_read })
      .eq('id', row.id);
    if (error) {
      onNotify?.('error', error.message);
      return;
    }
    loadMessages();
  }

  async function deleteMessage(id) {
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    setConfirmDeleteId(null);
    if (error) {
      onNotify?.('error', error.message);
      return;
    }
    onNotify?.('success', lang === 'ta' ? 'செய்தி நீக்கப்பட்டது.' : 'Message deleted.');
    loadMessages();
  }

  return (
    <div className="nu-admin-panel">
      <div className="nu-admin-panel-head">
        <div>
          <h2>{lang === 'ta' ? 'தொடர்புச் செய்திகள் (Contact Inbox)' : 'Contact Messages Inbox'}</h2>
          <p>
            {lang === 'ta'
              ? 'பொது இணையதளத்தின் தொடர்புப் படிவம் மூலம் அனுப்பப்பட்ட செய்திகள்.'
              : 'Messages submitted by farmers and visitors via the public Contact form.'}
          </p>
        </div>
        <button type="button" className="nu-btn-outline" onClick={loadMessages}>
          <RefreshCw size={15} />
          <span>{lang === 'ta' ? 'புதுப்பி' : 'Refresh'}</span>
        </button>
      </div>

      <div className="nu-admin-filter-row">
        <label className="nu-admin-search">
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'ta' ? 'பெயர், எண் அல்லது செய்தியைத் தேடு...' : 'Search sender or message...'}
          />
        </label>
        <span className="nu-count-tag">
          {filtered.length} {lang === 'ta' ? 'செய்திகள்' : 'messages'}
        </span>
      </div>

      {loading ? (
        <div className="nu-admin-skeletons">
          {[1, 2, 3].map((i) => (
            <div key={i} className="nu-skeleton-row" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="nu-empty-box">
          <MessageSquare size={26} />
          <p>{lang === 'ta' ? 'இதுவரை தொடர்புச் செய்திகள் எதுவும் இல்லை.' : 'No contact messages yet.'}</p>
        </div>
      ) : (
        <div className="nu-inbox-list">
          {filtered.map((msg) => (
            <div
              key={msg.id}
              className={msg.is_read ? 'nu-inbox-card' : 'nu-inbox-card unread'}
            >
              <div className="nu-inbox-top">
                <div>
                  <strong>{msg.name}</strong>
                  {msg.subject && <span className="nu-pill-soft">{msg.subject}</span>}
                  {!msg.is_read && <span className="nu-status-pill live">New</span>}
                </div>
                <small>{new Date(msg.created_at).toLocaleString()}</small>
              </div>
              <p className="nu-inbox-body">{msg.message}</p>
              <div className="nu-inbox-bottom">
                <div className="nu-inbox-meta">
                  {msg.mobile && (
                    <span>
                      <Phone size={13} /> {msg.mobile}
                    </span>
                  )}
                  {msg.email && (
                    <span>
                      <Mail size={13} /> {msg.email}
                    </span>
                  )}
                </div>
                <div className="nu-row-btns">
                  <button
                    type="button"
                    className="nu-btn-outline-xs"
                    onClick={() => toggleRead(msg)}
                  >
                    <Check size={13} />
                    <span>{msg.is_read ? 'Mark Unread' : 'Mark Read'}</span>
                  </button>
                  {confirmDeleteId === msg.id ? (
                    <div className="nu-confirm-inline">
                      <button
                        type="button"
                        className="nu-btn-danger-xs"
                        onClick={() => deleteMessage(msg.id)}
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
                      onClick={() => setConfirmDeleteId(msg.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
