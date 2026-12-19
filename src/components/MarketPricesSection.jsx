import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Building2,
  CalendarDays,
  ExternalLink,
  Info,
  MapPin,
  Search,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { TAMIL_NADU_DISTRICTS } from '../data/districts';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { MotionSection } from '../utils/motion';

const PRICE_COPY = {
  ta: {
    kicker: 'தினசரி மாவட்ட வேளாண் சந்தை விலை ஆய்வு',
    title: '38 மாவட்ட மஞ்சள், கரும்பு & வாழை விலை நிலவரம்',
    subtitle:
      'மாவட்டத்தைத் தேர்ந்தெடுத்து மஞ்சள், கரும்பு மற்றும் வாழை பயிர்களின் குறைந்தபட்ச, அதிகபட்ச, மாதிரி (Modal) விலைகள் மற்றும் விலை அலகு அடிப்படையைப் பார்க்கவும்.',
    selectDistrict: 'மாவட்டம் தேர்வு செய்க (38 மாவட்டங்கள்)',
    searchDistrict: 'மாவட்டம் அல்லது சந்தையைத் தேடு...',
    crops: {
      turmeric: 'மஞ்சள் (Turmeric)',
      sugarcane: 'கரும்பு (Sugarcane)',
      banana: 'வாழை (Banana)',
    },
    basisNote:
      'மண்டி விலைகள் (மஞ்சள் & வாழை), சர்க்கரை ஆலைக் கொள்முதல் விலை (கரும்பு) மற்றும் மத்திய அரசின் நியாயமான மற்றும் ஆதாய விலை (GoI FRP / ஆதரவு விலை) ஆகியவை தெளிவாக வேறுபடுத்தப்பட்டுள்ளன. கிடைக்காத தரவுகள் கற்பனையாக நிரப்பப்படாது.',
    mandiBadge: 'மண்டி / ஒழுங்குமுறை விற்பனைக் கூட விலை',
    frpBadge: 'அரசு ஆதரவு விலை (GoI FRP)',
    millBadge: 'சர்க்கரை ஆலைக் கொள்முதல் விலை',
    millUnavailable: 'மாவட்ட வாரியான சர்க்கரை ஆலைக் கொள்முதல் விலை (SAP / கூடுதல் விலை) தரவு இன்னும் பதிவேற்றப்படவில்லை.',
    minLabel: 'குறைந்தபட்சம்',
    modalLabel: 'மாதிரி விலை (Modal)',
    maxLabel: 'அதிகபட்சம்',
    unavailableShort: 'கிடைக்கவில்லை',
    marketLabel: 'சந்தை',
    dateLabel: 'வருகையுறு தேதி',
    updatedLabel: 'கடைசியாகப் புதுப்பிக்கப்பட்டது',
    basisLabel: 'விலை அலகு / அடிப்படை',
    sourceLabel: 'அதிகாரப்பூர்வ ஆதாரம்',
    verifyPortal: 'AGMARKNET-இல் சரிபார்க்க',
    historyTitle: 'உண்மையான விலை வரலாறு வரைபடம்',
    historyUnavailable:
      'தேர்ந்தெடுக்கப்பட்ட மாவட்டத்தில் கடந்த நாட்களின் உண்மையான விலை வரலாற்றுத் தரவு இன்னும் பதிவு செய்யப்படவில்லை — கற்பனையான வரைபடம் காட்டப்படாது.',
    liveMandiTitle: 'AGMARKNET நேரடி சந்தை ஒப்பீட்டுப் பதிவுகள்',
    liveMandiEmpty:
      'நேரடி AGMARKNET மண்டி விலைகள் இன்னும் ஒத்திசைக்கப்படவில்லை (அரசு data.gov.in API அனுமதிக்குக் காத்திருக்கிறது).',
    allDistrictsTitle: 'அனைத்து 38 மாவட்டங்களின் சுருக்க அட்டவணை',
    districtCol: 'மாவட்டம்',
    turmericCol: 'மஞ்சள் (₹/குவிண்டால்)',
    sugarcaneCol: 'கரும்பு FRP (₹/குவிண்டால்)',
    bananaCol: 'வாழை (₹/குவிண்டால்)',
    emptyDb: 'மாவட்ட சந்தை விலைத் தரவுகள் தற்போது கிடைக்கவில்லை.',
  },
  en: {
    kicker: '38-DISTRICT DAILY PRICE EXPLORER',
    title: 'Tamil Nadu Crop Prices: Turmeric, Sugarcane & Banana',
    subtitle:
      'Select any of Tamil Nadu’s 38 districts to inspect crop-wise Min, Modal, and Max prices, price unit/basis, arrival dates, live AGMARKNET market rows, and genuine price history.',
    selectDistrict: 'Select Tamil Nadu District (All 38)',
    searchDistrict: 'Filter 38-district comparison table...',
    crops: {
      turmeric: 'Turmeric (மஞ்சள்)',
      sugarcane: 'Sugarcane (கரும்பு)',
      banana: 'Banana (வாழை)',
    },
    basisNote:
      'Regulated Wholesale Mandi Prices (Turmeric & Banana), Sugar Mill Procurement Prices (Sugarcane Mill Rate), and Government Support Price (GoI FRP) are clearly distinguished. Missing prices are never fabricated.',
    mandiBadge: 'Wholesale Mandi / Market Price Basis',
    frpBadge: 'Government Support Price (GoI FRP)',
    millBadge: 'Sugar Mill Procurement Price',
    millUnavailable: 'District sugar mill procurement price is not yet reported separately in this database.',
    minLabel: 'Minimum Price',
    modalLabel: 'Modal Price',
    maxLabel: 'Maximum Price',
    unavailableShort: 'Not Published',
    marketLabel: 'Market',
    dateLabel: 'Arrival / Price Date',
    updatedLabel: 'Last Updated',
    basisLabel: 'Unit & Price Basis',
    sourceLabel: 'Official Source',
    verifyPortal: 'Verify on AGMARKNET',
    historyTitle: 'Verified Multi-Day Price History Chart',
    historyUnavailable:
      'No verified multi-day historical price series has been recorded for this district & crop yet — charts are strictly generated only from recorded Supabase history.',
    liveMandiTitle: 'Live Market-Wise AGMARKNET Rows',
    liveMandiEmpty:
      'Live AGMARKNET mandi arrival rows are not synced yet (requires OGD data.gov.in API authorization).',
    allDistrictsTitle: '38-District Comparison Table',
    districtCol: 'District',
    turmericCol: 'Turmeric (₹/qtl)',
    sugarcaneCol: 'Sugarcane (₹/qtl)',
    bananaCol: 'Banana (₹/qtl)',
    emptyDb: 'District market price information is currently unavailable.',
  },
};

export default function MarketPricesSection({ lang }) {
  const t = PRICE_COPY[lang] || PRICE_COPY.ta;
  const [districtsMeta, setDistrictsMeta] = useState([]);
  const [rows, setRows] = useState([]);
  const [liveMandiRows, setLiveMandiRows] = useState([]);
  const [historyRows, setHistoryRows] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('Erode');
  const [selectedCrop, setSelectedCrop] = useState('turmeric');
  const [tableSearch, setTableSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) setLoading(false);
        return;
      }
      setLoading(true);
      const [distRes, pricesRes, mandiRes] = await Promise.all([
        supabase.from('tn_districts').select('*').order('name_en', { ascending: true }),
        supabase.from('district_crop_prices').select('*').order('district', { ascending: true }),
        supabase
          .from('agriculture_market_prices')
          .select('*')
          .eq('is_published', true)
          .order('arrival_date', { ascending: false })
          .limit(30),
      ]);

      if (!active) return;
      setDistrictsMeta(distRes.data || []);
      setRows(pricesRes.data || []);
      setLiveMandiRows(mandiRes.data || []);
      setLoading(false);
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      if (!isSupabaseConfigured || !supabase || !selectedDistrict) return;
      const cropLabel =
        selectedCrop === 'turmeric' ? 'Turmeric' : selectedCrop === 'sugarcane' ? 'Sugarcane' : 'Banana';
      const { data } = await supabase
        .from('crop_price_history')
        .select('*')
        .eq('district', selectedDistrict)
        .ilike('crop_name', `%${cropLabel}%`)
        .order('arrival_date', { ascending: true })
        .limit(12);
      if (active) setHistoryRows(data || []);
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [selectedDistrict, selectedCrop]);

  const districtOptions = useMemo(() => {
    if (districtsMeta.length > 0) return districtsMeta;
    return TAMIL_NADU_DISTRICTS.map((d) => ({ name_en: d.name, name_ta: d.ta, region: 'Tamil Nadu', primary_crops: [] }));
  }, [districtsMeta]);

  const districtMetaMap = useMemo(() => {
    const map = {};
    districtOptions.forEach((d) => {
      map[d.name_en] = d;
    });
    return map;
  }, [districtOptions]);

  const selectedRow = useMemo(
    () => rows.find((r) => r.district === selectedDistrict) || rows[0] || null,
    [rows, selectedDistrict]
  );

  const selectedMeta = districtMetaMap[selectedDistrict] || null;

  const districtLiveMandis = useMemo(() => {
    return liveMandiRows.filter(
      (m) =>
        m.district?.toLowerCase().includes(selectedDistrict.toLowerCase()) ||
        m.crop_name?.toLowerCase().includes(selectedCrop)
    );
  }, [liveMandiRows, selectedDistrict, selectedCrop]);

  const filteredTableRows = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const meta = districtMetaMap[r.district];
      return (
        r.district.toLowerCase().includes(q) ||
        (meta?.name_ta || '').toLowerCase().includes(q) ||
        (r.turmeric_market || '').toLowerCase().includes(q) ||
        (r.banana_market || '').toLowerCase().includes(q)
      );
    });
  }, [rows, tableSearch, districtMetaMap]);

  function formatMoney(v) {
    if (v === null || v === undefined || v === '') return t.unavailableShort;
    const n = Number(v);
    if (!Number.isFinite(n)) return t.unavailableShort;
    return `₹${n.toLocaleString('en-IN')}`;
  }

  function formatTimestamp(ts) {
    if (!ts) return '—';
    try {
      return new Date(ts).toLocaleString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return String(ts);
    }
  }

  const maxHistoryVal = useMemo(() => {
    if (historyRows.length === 0) return 1;
    return Math.max(...historyRows.map((h) => Number(h.maximum_price || h.modal_price || 0)), 1);
  }, [historyRows]);

  const activeCropSummary = useMemo(() => {
    if (!selectedRow) return null;
    if (selectedCrop === 'turmeric') {
      return {
        label: t.crops.turmeric,
        min: selectedRow.turmeric_min,
        modal: selectedRow.turmeric_modal,
        max: selectedRow.turmeric_max,
        market: selectedRow.turmeric_market,
        unit: selectedRow.turmeric_unit || '₹ / Quintal',
        extra: null,
        tone: 'amber',
      };
    }
    if (selectedCrop === 'sugarcane') {
      return {
        label: t.crops.sugarcane,
        min: selectedRow.sugarcane_rate,
        modal: selectedRow.sugarcane_rate,
        max: null,
        market: 'Tamil Nadu Mill Procurement',
        unit: selectedRow.sugarcane_unit || '₹ / Quintal (GoI FRP 10.25%)',
        extra: selectedRow.sugarcane_note,
        tone: 'emerald',
      };
    }
    return {
      label: t.crops.banana,
      min: selectedRow.banana_min,
      modal: selectedRow.banana_modal,
      max: selectedRow.banana_max,
      market: `${selectedRow.banana_variety || 'Poovan'} · ${selectedRow.banana_market || ''}`,
      unit: selectedRow.banana_unit || '₹ / Quintal',
      extra: null,
      tone: 'lime',
    };
  }, [selectedRow, selectedCrop, t]);

  return (
    <MotionSection className="nu-section nu-prices-section" id="daily-prices">
      <div className="nu-container">
        <div className="nu-section-header">
          <div className="nu-kicker tone-amber">
            <TrendingUp size={14} />
            <span>{t.kicker}</span>
          </div>
          <h2 className="nu-section-title">{t.title}</h2>
          <p className="nu-section-lead">{t.subtitle}</p>
        </div>

        <div className="nu-integrity-banner">
          <Info size={16} />
          <span>{t.basisNote}</span>
        </div>

        <div className="nu-explorer-toolbar">
          <label className="nu-district-picker">
            <span>
              <MapPin size={14} /> {t.selectDistrict}
            </span>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
            >
              {districtOptions.map((d) => (
                <option key={d.name_en} value={d.name_en}>
                  {lang === 'ta' ? `${d.name_ta} (${d.name_en})` : `${d.name_en} (${d.name_ta})`}
                </option>
              ))}
            </select>
          </label>

          <div className="nu-crop-card-tabs" role="tablist">
            {(['turmeric', 'sugarcane', 'banana']).map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={selectedCrop === c}
                className={selectedCrop === c ? `nu-crop-tab active tone-${c}` : `nu-crop-tab tone-${c}`}
                onClick={() => setSelectedCrop(c)}
              >
                {t.crops[c]}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="nu-skeleton-card lg" />
        ) : !selectedRow || !activeCropSummary ? (
          <div className="nu-empty-box">
            <TrendingUp size={28} />
            <p>{t.emptyDb}</p>
          </div>
        ) : (
          <div className="nu-price-showcase-grid">
            <div className={`nu-price-hero-card tone-${activeCropSummary.tone}`}>
              <div className="nu-price-hero-head">
                <div>
                  <span className="nu-district-pill">
                    <MapPin size={13} />
                    <span>
                      {lang === 'ta' && selectedMeta
                        ? `${selectedMeta.name_ta} (${selectedDistrict})`
                        : selectedDistrict}
                    </span>
                    {selectedMeta?.region && <em>· {selectedMeta.region}</em>}
                  </span>
                  <div className="nu-price-basis-row">
                    <span className={selectedCrop === 'sugarcane' ? 'nu-basis-badge support' : 'nu-basis-badge mandi'}>
                      {selectedCrop === 'sugarcane' ? t.frpBadge : t.mandiBadge}
                    </span>
                  </div>
                  <h3>{activeCropSummary.label}</h3>
                </div>
                <a
                  href={selectedRow.source_url || 'https://agmarknet.gov.in/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nu-source-link"
                >
                  <span>{t.verifyPortal}</span>
                  <ExternalLink size={13} />
                </a>
              </div>

              <div className="nu-price-triple">
                <div className="nu-price-metric">
                  <small>{t.minLabel}</small>
                  <strong>{formatMoney(activeCropSummary.min)}</strong>
                </div>
                <div className="nu-price-metric featured">
                  <small>{t.modalLabel}</small>
                  <strong>{formatMoney(activeCropSummary.modal)}</strong>
                </div>
                <div className="nu-price-metric">
                  <small>{t.maxLabel}</small>
                  <strong>{formatMoney(activeCropSummary.max)}</strong>
                </div>
              </div>

              <div className="nu-price-meta-grid">
                <div>
                  <small>
                    <Building2 size={12} /> {t.marketLabel}
                  </small>
                  <span>{activeCropSummary.market || '—'}</span>
                </div>
                <div>
                  <small>{t.basisLabel}</small>
                  <span>{activeCropSummary.unit}</span>
                </div>
                <div>
                  <small>
                    <CalendarDays size={12} /> {t.dateLabel}
                  </small>
                  <span>{selectedRow.price_date || '—'}</span>
                </div>
                <div>
                  <small>{t.updatedLabel}</small>
                  <span>{formatTimestamp(selectedRow.updated_at)}</span>
                </div>
              </div>

              {selectedCrop === 'sugarcane' && (
                <div className="nu-sugarcane-note">
                  <div>
                    <strong>{t.millBadge}:</strong>{' '}
                    {selectedRow.mill_procurement_price
                      ? `₹${Number(selectedRow.mill_procurement_price).toLocaleString('en-IN')} / qtl${selectedRow.sugar_mill_name ? ` (${selectedRow.sugar_mill_name})` : ''}`
                      : t.millUnavailable}
                  </div>
                  {activeCropSummary.extra && (
                    <div style={{ marginTop: 6 }}>{activeCropSummary.extra}</div>
                  )}
                </div>
              )}

              <div className="nu-source-footer">
                <span className="nu-source-badge">
                  <ShieldCheck size={13} />
                  <span>
                    {t.sourceLabel}: {selectedRow.source_note}
                  </span>
                </span>
              </div>
            </div>

            <div className="nu-history-card">
              <div className="nu-history-head">
                <BarChart3 size={18} />
                <h4>{t.historyTitle}</h4>
              </div>

              {historyRows.length >= 2 ? (
                <div className="nu-real-chart">
                  {historyRows.map((h, idx) => {
                    const topVal = Number(h.maximum_price || h.modal_price || h.minimum_price || 0);
                    const pct = Math.max(8, Math.round((topVal / maxHistoryVal) * 100));
                    return (
                      <div key={h.id || idx} className="nu-chart-col">
                        <span className="nu-chart-val">₹{topVal}</span>
                        <div className="nu-chart-bar-track">
                          <motion.div
                            className="nu-chart-bar-fill"
                            initial={{ height: 0 }}
                            whileInView={{ height: `${pct}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.55, delay: idx * 0.05 }}
                          />
                        </div>
                        <span className="nu-chart-date">{String(h.arrival_date).slice(5)}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="nu-history-empty">
                  <BarChart3 size={26} />
                  <p>{t.historyUnavailable}</p>
                </div>
              )}

              <div className="nu-live-mandi-box">
                <h5>{t.liveMandiTitle}</h5>
                {districtLiveMandis.length === 0 ? (
                  <p className="nu-muted-note">{t.liveMandiEmpty}</p>
                ) : (
                  <ul className="nu-live-mandi-list">
                    {districtLiveMandis.slice(0, 4).map((m) => (
                      <li key={m.id}>
                        <span>
                          <strong>{m.market_name}</strong> ({m.crop_name})
                        </span>
                        <span>
                          {formatMoney(m.modal_price)} · {m.arrival_date}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="nu-table-panel">
          <div className="nu-table-header">
            <h3>{t.allDistrictsTitle}</h3>
            <label className="nu-table-search">
              <Search size={15} />
              <input
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder={t.searchDistrict}
              />
            </label>
          </div>
          <div className="nu-table-scroll">
            <table className="nu-data-table">
              <thead>
                <tr>
                  <th>{t.districtCol}</th>
                  <th>{t.turmericCol}</th>
                  <th>{t.sugarcaneCol}</th>
                  <th>{t.bananaCol}</th>
                  <th>{t.dateLabel}</th>
                </tr>
              </thead>
              <tbody>
                {filteredTableRows.map((row) => {
                  const meta = districtMetaMap[row.district];
                  const isActive = row.district === selectedDistrict;
                  return (
                    <tr
                      key={row.id || row.district}
                      className={isActive ? 'active-row' : ''}
                      onClick={() => setSelectedDistrict(row.district)}
                    >
                      <td>
                        <strong>
                          {lang === 'ta' && meta ? `${meta.name_ta} (${row.district})` : row.district}
                        </strong>
                        {meta?.region && <small className="nu-cell-sub">{meta.region}</small>}
                      </td>
                      <td>
                        ₹{row.turmeric_min?.toLocaleString('en-IN')} – ₹{row.turmeric_max?.toLocaleString('en-IN')}
                        <small className="nu-cell-sub">{row.turmeric_market}</small>
                      </td>
                      <td>
                        ₹{row.sugarcane_rate?.toLocaleString('en-IN')}
                        <small className="nu-cell-sub">FRP Reference</small>
                      </td>
                      <td>
                        ₹{row.banana_min?.toLocaleString('en-IN')} – ₹{row.banana_max?.toLocaleString('en-IN')}
                        <small className="nu-cell-sub">{row.banana_variety}</small>
                      </td>
                      <td>{row.price_date}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MotionSection>
  );
}
