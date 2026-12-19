import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarRange,
  Clock,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Sprout,
  Sun,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { MotionCard, MotionSection, staggerContainer } from '../utils/motion';

const CALENDAR_COPY = {
  ta: {
    kicker: 'தமிழ்நாடு வேளாண்மைப் பல்கலைக்கழக வழிகாட்டுதல்',
    title: 'தமிழ்நாடு பயிர் சாகுபடி கால அட்டவணை (Crop Calendar)',
    subtitle:
      'TNAU Agritech Portal அடிப்படையில் உறுதிப்படுத்தப்பட்ட குறுவை, சம்பா, நவரை மற்றும் ஆண்டுப் பயிர் பருவ கால அட்டவணை.',
    allCrops: 'அனைத்துப் பயிர்கள்',
    sowing: 'விதைப்பு / நடவு காலம்',
    harvest: 'அறுவடைக் காலம்',
    duration: 'பயிர் காலம்',
    districts: 'முக்கிய மாவட்டங்கள்',
    varieties: 'பரிந்துரைக்கப்பட்ட ரகங்கள்',
    sourceLabel: 'அதிகாரப்பூர்வ ஆதாரம்',
    verifiedLabel: 'சரிபார்க்கப்பட்ட தேதி',
    empty: 'வெளியிடப்பட்ட பயிர் கால அட்டவணை தகவல்கள் தற்போது இல்லை.',
    unavailable: 'வேளாண் தரவுத்தளத்துடன் இணைக்க முடியவில்லை.',
  },
  en: {
    kicker: 'TNAU AGRITECH SEASONAL GUIDANCE',
    title: 'Tamil Nadu Verified Crop Calendar',
    subtitle:
      'Verified sowing windows, harvest cycles, duration, and TNAU recommended varieties across Kuruvai, Samba, Navarai & annual crops.',
    allCrops: 'All Crops',
    sowing: 'Sowing Window',
    harvest: 'Harvest Window',
    duration: 'Duration',
    districts: 'Key Districts',
    varieties: 'Recommended Varieties',
    sourceLabel: 'Official Source',
    verifiedLabel: 'Last Verified',
    empty: 'Crop calendar information is currently unavailable.',
    unavailable: 'Crop calendar information is currently unavailable.',
  },
};

export default function CropCalendarSection({ lang }) {
  const t = CALENDAR_COPY[lang] || CALENDAR_COPY.ta;
  const [rows, setRows] = useState([]);
  const [cropFilter, setCropFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) {
          setLoading(false);
          setError(true);
        }
        return;
      }
      setLoading(true);
      setError(false);
      const { data, error: fetchError } = await supabase
        .from('crop_calendar')
        .select('*')
        .eq('is_published', true)
        .order('id', { ascending: true });
      if (!active) return;
      if (fetchError) {
        setError(true);
        setRows([]);
      } else {
        setRows(data || []);
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const cropTabs = useMemo(() => {
    const names = Array.from(new Set(rows.map((r) => r.crop_name)));
    return ['all', ...names];
  }, [rows]);

  const filtered = useMemo(
    () => (cropFilter === 'all' ? rows : rows.filter((r) => r.crop_name === cropFilter)),
    [rows, cropFilter]
  );

  function formatVerified(dt) {
    if (!dt) return '—';
    try {
      return new Date(dt).toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return String(dt).slice(0, 10);
    }
  }

  return (
    <MotionSection className="nu-section nu-calendar-section" id="crop-calendar">
      <div className="nu-container">
        <div className="nu-section-header">
          <div className="nu-kicker">
            <CalendarRange size={14} />
            <span>{t.kicker}</span>
          </div>
          <h2 className="nu-section-title">{t.title}</h2>
          <p className="nu-section-lead">{t.subtitle}</p>
        </div>

        {cropTabs.length > 1 && (
          <div className="nu-filter-pills" role="tablist" aria-label={t.allCrops}>
            {cropTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                className={cropFilter === tab ? 'nu-filter-pill active' : 'nu-filter-pill'}
                onClick={() => setCropFilter(tab)}
              >
                {tab === 'all'
                  ? t.allCrops
                  : lang === 'ta'
                    ? rows.find((r) => r.crop_name === tab)?.crop_name_ta || tab
                    : tab}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="nu-grid-2">
            {[1, 2].map((n) => (
              <div key={n} className="nu-skeleton-card" />
            ))}
          </div>
        ) : error || filtered.length === 0 ? (
          <div className="nu-empty-box">
            <CalendarRange size={28} />
            <p>{error ? t.unavailable : t.empty}</p>
          </div>
        ) : (
          <motion.div
            className="nu-grid-2"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
          >
            {filtered.map((item) => (
              <MotionCard key={item.id} className="nu-cal-card">
                <div className="nu-cal-card-top">
                  <span className="nu-badge-emerald">
                    <Sun size={13} />
                    <span>{lang === 'ta' ? item.season_name_ta || item.season_name : item.season_name}</span>
                  </span>
                  <span className="nu-badge-outline">
                    <Clock size={12} />
                    <span>{item.duration_days}</span>
                  </span>
                </div>

                <h3 className="nu-cal-title">
                  <Sprout size={18} />
                  <span>{lang === 'ta' ? item.crop_name_ta || item.crop_name : item.crop_name}</span>
                </h3>

                <div className="nu-cal-windows">
                  <div className="nu-window-box sow">
                    <small>{t.sowing}</small>
                    <strong>{lang === 'ta' ? item.sowing_window_ta || item.sowing_window : item.sowing_window}</strong>
                  </div>
                  <div className="nu-window-box harvest">
                    <small>{t.harvest}</small>
                    <strong>{item.harvest_window}</strong>
                  </div>
                </div>

                <div className="nu-cal-details">
                  <div>
                    <small>
                      <MapPin size={12} /> {t.districts}:
                    </small>
                    <p>{item.key_districts}</p>
                  </div>
                  <div>
                    <small>{t.varieties}:</small>
                    <p className="nu-varieties-text">{item.recommended_varieties}</p>
                  </div>
                </div>

                <p className="nu-cal-notes">
                  {lang === 'ta' ? item.cultivation_notes_ta || item.cultivation_notes : item.cultivation_notes}
                </p>

                <div className="nu-source-footer">
                  <span className="nu-source-badge">
                    <ShieldCheck size={13} />
                    <span>
                      {t.sourceLabel}: {item.source_name} · {t.verifiedLabel}: {formatVerified(item.last_verified_at)}
                    </span>
                  </span>
                  <a
                    href={item.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nu-source-link"
                  >
                    <span>TNAU Portal</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </MotionCard>
            ))}
          </motion.div>
        )}
      </div>
    </MotionSection>
  );
}
