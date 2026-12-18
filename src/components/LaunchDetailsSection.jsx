import { useEffect, useState } from 'react';
import { Award, Calendar, MapPin } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { handleStorageImageError } from '../utils/storage';

const LAUNCH_COPY = {
  en: {
    ceremonyTitle: 'Official Website Launch Ceremony',
    inauguratedBy: 'Inaugurated By',
    launchDateLabel: 'Website Launch Date',
    launchLocationLabel: 'Launch Location',
    additionalInfoLabel: 'Additional Information',
  },
  ta: {
    ceremonyTitle: 'அதிகாரப்பூர்வ இணையதள தொடக்க விழா',
    inauguratedBy: 'தொடங்கி வைத்தவர்',
    launchDateLabel: 'இணையதளம் தொடங்கிய தேதி',
    launchLocationLabel: 'தொடக்க விழா இடம்',
    additionalInfoLabel: 'கூடுதல் தகவல்கள்',
  },
};

function formatLaunchDate(dateStr, lang) {
  if (!dateStr) return '';
  try {
    return new Date(`${dateStr}T00:00:00`).toLocaleDateString(
      lang === 'ta' ? 'ta-IN' : 'en-IN',
      { day: '2-digit', month: 'long', year: 'numeric' }
    );
  } catch {
    return dateStr;
  }
}

export function LaunchDetailsCard({ record, lang = 'ta' }) {
  const t = LAUNCH_COPY[lang] || LAUNCH_COPY.ta;
  if (!record || !record.photograph_url) return null;

  return (
    <div className="launch-card">
      <div className="launch-card-header">
        <span className="launch-brand-badge">
          <Award size={15} />
          <span>{record.website_name || 'நம்ம உழவர்கள் | NAMMA UZHAVARGAL'}</span>
        </span>
        <h2>{t.ceremonyTitle}</h2>
      </div>

      <div className="launch-card-body">
        <div className="launch-portrait-column">
          <div className="launch-portrait-frame">
            <img
              src={record.photograph_url}
              alt={record.inaugurated_by}
              className="launch-portrait-img"
              onError={handleStorageImageError}
            />
          </div>
        </div>

        <div className="launch-details-column">
          <span className="launch-role-kicker">{t.inauguratedBy}</span>
          <h3 className="launch-person-name">{record.inaugurated_by}</h3>
          <p className="launch-person-designation">{record.designation}</p>
          {record.organization && (
            <p className="launch-person-org">{record.organization}</p>
          )}

          <div className="launch-meta-grid">
            <div className="launch-meta-item">
              <Calendar size={16} aria-hidden="true" />
              <div>
                <small>{t.launchDateLabel}</small>
                <strong>{formatLaunchDate(record.launch_date, lang)}</strong>
              </div>
            </div>
            <div className="launch-meta-item">
              <MapPin size={16} aria-hidden="true" />
              <div>
                <small>{t.launchLocationLabel}</small>
                <strong>{record.launch_location}</strong>
              </div>
            </div>
          </div>

          <blockquote className="launch-message">{record.description}</blockquote>

          {record.additional_information && (
            <div className="launch-additional">
              <strong>{t.additionalInfoLabel}</strong>
              <p>{record.additional_information}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LaunchDetailsSection({ lang = 'ta' }) {
  const [record, setRecord] = useState(null);

  async function loadPublishedLaunch() {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const { data, error } = await supabase
        .from('website_launch_details')
        .select(
          'id, website_name, launch_date, inaugurated_by, designation, organization, launch_location, description, photograph_url, additional_information, is_published'
        )
        .eq('is_published', true)
        .limit(1)
        .maybeSingle();

      if (!error && data && data.photograph_url) {
        setRecord(data);
      } else {
        setRecord(null);
      }
    } catch {
      // Do not display blank cards or database errors to public visitors
    }
  }

  useEffect(() => {
    loadPublishedLaunch();
    function handleRefresh() {
      if (document.visibilityState !== 'hidden') {
        loadPublishedLaunch();
      }
    }
    window.addEventListener('focus', handleRefresh);
    document.addEventListener('visibilitychange', handleRefresh);
    return () => {
      window.removeEventListener('focus', handleRefresh);
      document.removeEventListener('visibilitychange', handleRefresh);
    };
  }, []);

  if (!record || !record.photograph_url) {
    return null;
  }

  return (
    <section className="launch-section section" id="launch-details">
      <div className="launch-container">
        <LaunchDetailsCard record={record} lang={lang} />
      </div>
    </section>
  );
}
