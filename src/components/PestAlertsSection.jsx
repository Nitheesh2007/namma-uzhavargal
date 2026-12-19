import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bug,
  ExternalLink,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { MotionCard, MotionSection, staggerContainer } from '../utils/motion';

const PEST_COPY = {
  ta: {
    kicker: 'TNAU ஒருங்கிணைந்த பூச்சி மேலாண்மை',
    title: 'பூச்சி & நோய் எச்சரிக்கை மையம் (Pest & Disease Alerts)',
    subtitle:
      'TNAU Agritech Portal வழிகாட்டுதலின் அடிப்படையில் உறுதிப்படுத்தப்பட்ட பயிர் பூச்சி அறிகுறிகள் மற்றும் உயிரியல் கட்டுப்பாட்டு முறைகள்.',
    allSeverities: 'அனைத்து நிலைகள்',
    high: 'அதிக கவனம்',
    moderate: 'மிதமானது',
    low: 'குறைவு',
    advisory: 'வழிகாட்டுதல்',
    regions: 'பாதிக்கப்படும் பகுதிகள்',
    symptoms: 'முக்கிய அறிகுறிகள்',
    management: 'TNAU பரிந்துரைத்த கட்டுப்பாட்டு முறைகள்',
    sourceLabel: 'ஆதாரம்',
    empty: 'தற்போது வெளியிடப்பட்ட பூச்சி & நோய் எச்சரிக்கைகள் இல்லை.',
    unavailable: 'பூச்சி & நோய் எச்சரிக்கை தகவல்கள் தற்போது கிடைக்கவில்லை.',
  },
  en: {
    kicker: 'TNAU INTEGRATED PEST MANAGEMENT',
    title: 'Verified Pest & Disease Alerts',
    subtitle:
      'Official TNAU Agritech Portal advisories highlighting field symptoms, vulnerable Tamil Nadu regions, and verified IPM control measures.',
    allSeverities: 'All Severities',
    high: 'High Vigilance',
    moderate: 'Moderate',
    low: 'Low',
    advisory: 'Advisory',
    regions: 'Applicable Regions',
    symptoms: 'Field Symptoms',
    management: 'Verified IPM Management Steps',
    sourceLabel: 'Source',
    empty: 'No published pest and disease alerts at the moment.',
    unavailable: 'Pest & disease alerts are currently unavailable.',
  },
};

export default function PestAlertsSection({ lang }) {
  const t = PEST_COPY[lang] || PEST_COPY.ta;
  const [alerts, setAlerts] = useState([]);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAlerts() {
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
        .from('pest_disease_alerts')
        .select('*')
        .eq('is_published', true)
        .eq('is_verified', true)
        .order('published_date', { ascending: false });
      if (!active) return;
      if (fetchError) {
        setError(true);
        setAlerts([]);
      } else {
        setAlerts(data || []);
      }
      setLoading(false);
    }
    loadAlerts();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () => (severityFilter === 'all' ? alerts : alerts.filter((a) => a.severity === severityFilter)),
    [alerts, severityFilter]
  );

  function severityLabel(sev) {
    if (sev === 'high') return t.high;
    if (sev === 'moderate') return t.moderate;
    if (sev === 'low') return t.low;
    return t.advisory;
  }

  return (
    <MotionSection className="nu-section nu-pest-section" id="pest-alerts">
      <div className="nu-container">
        <div className="nu-section-header">
          <div className="nu-kicker tone-amber">
            <Bug size={14} />
            <span>{t.kicker}</span>
          </div>
          <h2 className="nu-section-title">{t.title}</h2>
          <p className="nu-section-lead">{t.subtitle}</p>
        </div>

        <div className="nu-filter-pills" role="tablist" aria-label={t.allSeverities}>
          {['all', 'high', 'moderate', 'advisory'].map((sev) => (
            <button
              key={sev}
              type="button"
              className={severityFilter === sev ? 'nu-filter-pill active' : 'nu-filter-pill'}
              onClick={() => setSeverityFilter(sev)}
            >
              {sev === 'all' ? t.allSeverities : severityLabel(sev)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="nu-grid-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="nu-skeleton-card" />
            ))}
          </div>
        ) : error || filtered.length === 0 ? (
          <div className="nu-empty-box">
            <ShieldAlert size={28} />
            <p>{error ? t.unavailable : t.empty}</p>
          </div>
        ) : (
          <motion.div
            className="nu-grid-3"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
          >
            {filtered.map((item) => (
              <MotionCard key={item.id} className={`nu-pest-card severity-${item.severity}`}>
                <div className="nu-pest-top">
                  <span className="nu-crop-pill">{item.crop_name}</span>
                  <span className={`nu-severity-pill sev-${item.severity}`}>
                    <AlertTriangle size={12} />
                    <span>{severityLabel(item.severity)}</span>
                  </span>
                </div>

                <h3 className="nu-pest-title">
                  {lang === 'ta' ? item.title_ta || item.title : item.title}
                </h3>
                <div className="nu-pest-sci">{item.pest_or_disease}</div>

                <div className="nu-pest-region">
                  <MapPin size={13} />
                  <span>
                    <strong>{t.regions}:</strong> {item.applicable_regions}
                  </span>
                </div>

                <div className="nu-pest-block">
                  <h4>{t.symptoms}</h4>
                  <p>{lang === 'ta' ? item.symptoms_ta || item.symptoms : item.symptoms}</p>
                </div>

                <div className="nu-pest-block ipm">
                  <h4>{t.management}</h4>
                  <p>{lang === 'ta' ? item.management_steps_ta || item.management_steps : item.management_steps}</p>
                </div>

                <div className="nu-source-footer">
                  <span className="nu-source-badge">
                    <ShieldCheck size={13} />
                    <span>
                      {t.sourceLabel}: {item.source_name} ({item.published_date})
                    </span>
                  </span>
                  <a
                    href={item.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nu-source-link"
                  >
                    <span>TNAU IPM</span>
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
