import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Database,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Leaf,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Sprout,
  Tractor,
  UserCheck,
  Waves,
} from 'lucide-react';
import { FARMER_SERVICE_DEFINITIONS } from '../data/farmerServicesConfig';
import { TAMIL_NADU_DISTRICTS } from '../data/districts';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { MotionCard, MotionSection, staggerContainer } from '../utils/motion';

const ICONS = {
  Sprout,
  Tractor,
  UserCheck,
  FlaskConical,
  GraduationCap,
  Waves,
  Building2,
  Leaf,
};

const COPY = {
  ta: {
    kicker: 'தமிழ்நாடு உழவர் சேவைகள் & வழிகாட்டுதல்',
    title: 'உழவர் சேவை மையங்கள் (8 தனிப்பட்ட பிரிவுகள்)',
    subtitle:
      'விதை-உரக் கிடைப்பு, இயந்திர வாடகை, வேளாண் அலுவலர்கள், மண் பரிசோதனை, பயிற்சிகள், அணை நீர் நிலை, FPO & இயற்கை வேளாண்மைத் தகவல்களை மாவட்டம் வாரியாகத் தேடலாம்.',
    allDistricts: 'அனைத்து 38 மாவட்டங்கள்',
    districtLabel: 'மாவட்டத்தின் அடிப்படையில் வடிகட்டவும்',
    searchPh: 'சேவை, பெயர், இடம் அல்லது பயிரைத் தேடுக...',
    unavailableTitle: 'சரிபார்க்கப்பட்ட தரவுகள் இன்னும் பதிவேற்றப்படவில்லை.',
    unavailableNote:
      'இந்தச் சேவைக்கான அட்டவணை / சரிபார்க்கப்பட்ட பதிவுகள் நிர்வாகத்தால் இணைக்கப்பட்டதும் இங்கே நேரடியாகக் காண்பிக்கப்படும். கற்பனைத் தரவுகள் காட்டப்பட மாட்டாது.',
    officialPortal: 'அதிகாரப்பூர்வ அரசுத் தளம்',
    sourcePrefix: 'ஆதாரம்',
    updatedPrefix: 'புதுப்பிப்பு',
  },
  en: {
    kicker: 'DISTRICT-WISE FARMER SERVICES',
    title: 'Tamil Nadu Farmer Services Directory',
    subtitle:
      'Explore all 8 dedicated agriculture support directories — search by keyword and filter across all 38 districts of Tamil Nadu.',
    allDistricts: 'All 38 Tamil Nadu Districts',
    districtLabel: 'Filter by District',
    searchPh: 'Search service, office, equipment, or crop...',
    unavailableTitle: 'No verified service records are published yet.',
    unavailableNote:
      'This directory displays strictly verified entries once the corresponding Supabase table and administrator-approved records are connected. Synthetic entries are never shown.',
    officialPortal: 'Official Portal',
    sourcePrefix: 'Source',
    updatedPrefix: 'Updated',
  },
};

function renderServiceFields(item, serviceDef) {
  const skip = new Set([
    'id',
    'created_at',
    'updated_at',
    'is_published',
    'source_url',
    'source_name',
    serviceDef.primaryField,
    serviceDef.badgeField,
  ]);

  return Object.entries(item)
    .filter(([key, val]) => !skip.has(key) && val !== null && val !== undefined && String(val).trim() !== '')
    .slice(0, 6);
}

export default function FarmerServicesSection({ lang = 'ta' }) {
  const t = COPY[lang] || COPY.ta;
  const [activeKey, setActiveKey] = useState(FARMER_SERVICE_DEFINITIONS[0].key);
  const [districtFilter, setDistrictFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [recordsByService, setRecordsByService] = useState({});
  const [loading, setLoading] = useState(false);

  const activeDef = useMemo(
    () =>
      FARMER_SERVICE_DEFINITIONS.find((s) => s.key === activeKey) ||
      FARMER_SERVICE_DEFINITIONS[0],
    [activeKey]
  );

  useEffect(() => {
    let mounted = true;
    async function fetchServiceRecords() {
      if (!isSupabaseConfigured || !supabase || !activeDef) return;
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from(activeDef.table)
          .select('*')
          .eq('is_published', true)
          .order('id', { ascending: false })
          .limit(60);

        if (!mounted) return;
        if (error) {
          // Gracefully degrade when schema table is not yet created (42P01 / PGRST205)
          setRecordsByService((prev) => ({ ...prev, [activeDef.key]: [] }));
        } else {
          setRecordsByService((prev) => ({ ...prev, [activeDef.key]: data || [] }));
        }
      } catch {
        if (mounted) {
          setRecordsByService((prev) => ({ ...prev, [activeDef.key]: [] }));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchServiceRecords();
    return () => {
      mounted = false;
    };
  }, [activeDef]);

  const currentRows = recordsByService[activeDef.key] || [];

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return currentRows.filter((row) => {
      if (districtFilter !== 'all') {
        const rowDist = String(row.district || '').toLowerCase();
        if (rowDist !== districtFilter.toLowerCase() && !rowDist.includes('statewide')) {
          return false;
        }
      }
      if (!q) return true;
      return Object.values(row)
        .filter((v) => typeof v === 'string' || typeof v === 'number')
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [currentRows, districtFilter, searchTerm]);

  const ActiveIcon = ICONS[activeDef.iconName] || Sprout;

  return (
    <MotionSection className="nu-section nu-services-section" id="farmer-services">
      <div className="nu-container">
        <div className="nu-section-header">
          <div className="nu-kicker tone-emerald">
            <Sprout size={14} />
            <span>{t.kicker}</span>
          </div>
          <h2 className="nu-section-title">{t.title}</h2>
          <p className="nu-section-lead">{t.subtitle}</p>
        </div>

        <div className="nu-services-selector" role="tablist" aria-label={t.title}>
          {FARMER_SERVICE_DEFINITIONS.map((svc) => {
            const Icon = ICONS[svc.iconName] || Sprout;
            const isSelected = svc.key === activeKey;
            return (
              <button
                key={svc.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={isSelected ? `nu-service-pill active tone-${svc.tone}` : 'nu-service-pill'}
                onClick={() => setActiveKey(svc.key)}
              >
                <Icon size={16} />
                <span>{lang === 'ta' ? svc.titleTa : svc.titleEn}</span>
              </button>
            );
          })}
        </div>

        <div className="nu-service-toolbar">
          <div className="nu-service-active-banner">
            <span className="nu-service-active-icon">
              <ActiveIcon size={22} />
            </span>
            <div>
              <h3>{lang === 'ta' ? activeDef.titleTa : activeDef.titleEn}</h3>
              <p>{lang === 'ta' ? activeDef.descTa : activeDef.descEn}</p>
            </div>
          </div>

          <div className="nu-service-filters">
            <label className="nu-table-search">
              <Search size={15} />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.searchPh}
              />
            </label>

            <select
              className="nu-admin-select"
              aria-label={t.districtLabel}
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
            >
              <option value="all">{t.allDistricts}</option>
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {lang === 'ta' ? `${d.ta} (${d.name})` : `${d.name} (${d.ta})`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="nu-grid-2">
            {[1, 2].map((n) => (
              <div key={n} className="nu-skeleton-card" />
            ))}
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="nu-empty-box">
            <Database size={28} />
            <strong>{t.unavailableTitle}</strong>
            <p style={{ maxWidth: 640, margin: 0 }}>{t.unavailableNote}</p>
            <a
              href={activeDef.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nu-btn-apply-sm"
            >
              <span>
                {t.officialPortal}: {lang === 'ta' ? activeDef.officialLabelTa : activeDef.officialLabelEn}
              </span>
              <ExternalLink size={13} />
            </a>
          </div>
        ) : (
          <motion.div
            className="nu-grid-3"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
          >
            {filteredRows.map((item) => (
              <MotionCard key={item.id} className="nu-cal-card">
                <div className="nu-cal-card-top">
                  {item.district && (
                    <span className="nu-badge-emerald">
                      <MapPin size={12} />
                      <span>{item.district}</span>
                    </span>
                  )}
                  {item[activeDef.badgeField] && (
                    <span className="nu-badge-outline">{item[activeDef.badgeField]}</span>
                  )}
                </div>

                <h4 style={{ margin: '0 0 10px', fontSize: '1.08rem' }}>
                  {item[activeDef.primaryField]}
                </h4>

                <div className="nu-loan-details-list">
                  {renderServiceFields(item, activeDef).map(([k, val]) => (
                    <div key={k}>
                      <small style={{ textTransform: 'capitalize' }}>
                        {k.includes('phone') || k.includes('contact') ? <Phone size={11} /> : null}{' '}
                        {k.replaceAll('_', ' ')}
                      </small>
                      <p>{String(val)}</p>
                    </div>
                  ))}
                </div>

                <div className="nu-source-footer">
                  <span className="nu-source-badge">
                    <ShieldCheck size={13} />
                    <span>
                      {t.sourcePrefix}: {item.source_name || activeDef.officialLabelEn}
                    </span>
                  </span>
                  <a
                    href={item.source_url || activeDef.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nu-source-link"
                  >
                    <span>{t.officialPortal}</span>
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
