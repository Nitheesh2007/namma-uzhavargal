import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CalendarDays,
  ExternalLink,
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
    kicker: '38 மாவட்ட வேளாண் சந்தை விலை நிலவரம்',
    title: 'மஞ்சள், கரும்பு & வாழை மாவட்ட விலைகள்',
    subtitle:
      'தமிழ்நாட்டின் 38 மாவட்டங்களிலும் மஞ்சள், கரும்பு (GoI FRP) மற்றும் வாழை தினசரி வழிகாட்டுதல் விலைகளைப் பார்க்கவும்.',
    selectDistrict: 'மாவட்டம் தேர்வு செய்க (38 மாவட்டங்கள்)',
    searchDistrict: 'மாவட்டம் அல்லது சந்தையைத் தேடு...',
    crops: {
      turmeric: 'மஞ்சள் (Turmeric)',
      sugarcane: 'கரும்பு (Sugarcane)',
      banana: 'வாழை (Banana)',
    },
    mandiBadge: 'மண்டி / ஒழுங்குமுறை சந்தை விலை',
    frpBadge: 'மத்திய அரசு ஆதரவு விலை (GoI FRP)',
    minLabel: 'குறைந்தபட்சம்',
    modalLabel: 'மாதிரி விலை',
    maxLabel: 'அதிகபட்சம்',
    frpRateLabel: 'அரசு FRP விலை',
    marketLabel: 'சந்தை / அமைப்பு',
    dateLabel: 'விலைத் தேதி',
    updatedLabel: 'புதுப்பித்த நேரம்',
    basisLabel: 'விலை அலகு',
    sourceLabel: 'ஆதாரம்',
    verifyPortal: 'AGMARKNET-இல் சரிபார்க்க',
    allDistrictsTitle: 'அனைத்து 38 மாவட்டங்களின் ஒப்பீட்டு அட்டவணை',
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
      'Inspect district-wise prices for Turmeric, Sugarcane (GoI FRP), and Banana across all 38 districts of Tamil Nadu.',
    selectDistrict: 'Select Tamil Nadu District (All 38)',
    searchDistrict: 'Filter 38-district comparison table...',
    crops: {
      turmeric: 'Turmeric (மஞ்சள்)',
      sugarcane: 'Sugarcane (கரும்பு)',
      banana: 'Banana (வாழை)',
    },
    mandiBadge: 'Wholesale Mandi / Market Reference Price',
    frpBadge: 'Government Statutory Support Price (GoI FRP)',
    minLabel: 'Minimum Price',
    modalLabel: 'Modal Price',
    maxLabel: 'Maximum Price',
    frpRateLabel: 'Statutory FRP Rate',
    marketLabel: 'Market / Procurement',
    dateLabel: 'Price Date',
    updatedLabel: 'Last Updated',
    basisLabel: 'Price Unit',
    sourceLabel: 'Source',
    verifyPortal: 'Verify on AGMARKNET',
    allDistrictsTitle: '38-District Comparison Table',
    districtCol: 'District',
    turmericCol: 'Turmeric (₹/qtl)',
    sugarcaneCol: 'Sugarcane FRP (₹/qtl)',
    bananaCol: 'Banana (₹/qtl)',
    emptyDb: 'District market price information is currently unavailable.',
  },
};

export default function MarketPricesSection({ lang }) {
  const t = PRICE_COPY[lang] || PRICE_COPY.ta;
  const [districtsMeta, setDistrictsMeta] = useState([]);
  const [rows, setRows] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('Erode');
  const [selectedCrop, setSelectedCrop] = useState('turmeric');
  const [tableSearch, setTableSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadPrices() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) setLoading(false);
        return;
      }
      setLoading(true);
      const [distRes, pricesRes] = await Promise.all([
        supabase.from('tn_districts').select('*').order('name_en', { ascending: true }),
        supabase.from('district_crop_prices').select('*').order('district', { ascending: true }),
      ]);

      if (!active) return;
      setDistrictsMeta(distRes.data || []);
      setRows(pricesRes.data || []);
      setLoading(false);
    }
    loadPrices();
    return () => {
      active = false;
    };
  }, []);

  const districtOptions = useMemo(() => {
    if (districtsMeta.length > 0) return districtsMeta;
    return TAMIL_NADU_DISTRICTS.map((d) => ({
      name_en: d.name,
      name_ta: d.ta,
      region: 'Tamil Nadu',
    }));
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
    const n = Number(v);
    if (!Number.isFinite(n)) return '—';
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
        modal: null,
        max: null,
        market: 'Tamil Nadu Sugar Mill / GoI FRP Basis',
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
            {['turmeric', 'sugarcane', 'banana'].map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={selectedCrop === c}
                className={
                  selectedCrop === c ? `nu-crop-tab active tone-${c}` : `nu-crop-tab tone-${c}`
                }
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
          <div style={{ marginBottom: 24 }}>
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
                    <span
                      className={
                        selectedCrop === 'sugarcane'
                          ? 'nu-basis-badge support'
                          : 'nu-basis-badge mandi'
                      }
                    >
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

              {selectedCrop === 'sugarcane' ? (
                <div className="nu-price-triple" style={{ gridTemplateColumns: '1fr' }}>
                  <div className="nu-price-metric featured">
                    <small>{t.frpRateLabel}</small>
                    <strong>{formatMoney(activeCropSummary.min)}</strong>
                  </div>
                </div>
              ) : (
                <div
                  className="nu-price-triple"
                  style={{
                    gridTemplateColumns:
                      activeCropSummary.modal != null ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)',
                  }}
                >
                  <div className="nu-price-metric">
                    <small>{t.minLabel}</small>
                    <strong>{formatMoney(activeCropSummary.min)}</strong>
                  </div>
                  {activeCropSummary.modal != null && (
                    <div className="nu-price-metric featured">
                      <small>{t.modalLabel}</small>
                      <strong>{formatMoney(activeCropSummary.modal)}</strong>
                    </div>
                  )}
                  <div className="nu-price-metric">
                    <small>{t.maxLabel}</small>
                    <strong>{formatMoney(activeCropSummary.max)}</strong>
                  </div>
                </div>
              )}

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

              {selectedCrop === 'sugarcane' && activeCropSummary.extra && (
                <div className="nu-sugarcane-note">{activeCropSummary.extra}</div>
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
          </div>
        )}

        {rows.length > 0 && (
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
                            {lang === 'ta' && meta
                              ? `${meta.name_ta} (${row.district})`
                              : row.district}
                          </strong>
                          {meta?.region && <small className="nu-cell-sub">{meta.region}</small>}
                        </td>
                        <td>
                          ₹{row.turmeric_min?.toLocaleString('en-IN')} – ₹
                          {row.turmeric_max?.toLocaleString('en-IN')}
                          <small className="nu-cell-sub">{row.turmeric_market}</small>
                        </td>
                        <td>
                          ₹{row.sugarcane_rate?.toLocaleString('en-IN')}
                          <small className="nu-cell-sub">GoI FRP</small>
                        </td>
                        <td>
                          ₹{row.banana_min?.toLocaleString('en-IN')} – ₹
                          {row.banana_max?.toLocaleString('en-IN')}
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
        )}
      </div>
    </MotionSection>
  );
}
