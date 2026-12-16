import { useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  Droplets,
  Leaf,
  PhoneCall,
  Sprout,
  Square,
  Sun,
} from 'lucide-react';
import {
  CROP_GUIDES,
  FARMER_SCHEMES,
  FARM_CHECKLIST,
  ORGANIC_PRACTICES,
  SEASONS,
  SEED_PRESETS,
} from '../data/agricultureData';

const MODULE_COPY = {
  en: {
    kicker: 'AGRICULTURE KNOWLEDGE HUB',
    title: 'Practical Farming Modules & Tools',
    subtitle:
      'Explore Tamil Nadu seasonal crop guides, land & seed calculators, organic farming recipes, and government support schemes.',
    tabs: {
      crops: 'Crop & Season Guide',
      calculator: 'Farm Calculators',
      organic: 'Organic Farming',
      schemes: 'Schemes & Helpline',
      checklist: 'Season Checklist',
    },
    searchCrops: 'Search crop, soil or tip...',
    duration: 'Duration',
    soil: 'Soil',
    water: 'Water',
    tip: 'Field Tip',
    landTitle: 'Land Area & Seed Rate Calculator',
    landArea: 'Land Area',
    landUnit: 'Unit',
    units: { acre: 'Acres', cent: 'Cents', hectare: 'Hectares', sqft: 'Sq. Ft' },
    cropSelect: 'Select Crop for Seed Estimate',
    convertedHeading: 'Converted Tamil Nadu Land Units',
    seedNeeded: 'Estimated Seed Required',
    spacingLabel: 'Recommended Spacing',
    profitTitle: 'Crop Revenue & Margin Estimator',
    yieldLabel: 'Expected Yield (kg)',
    priceLabel: 'Market Price (₹ / kg)',
    costLabel: 'Total Input Cost (₹)',
    grossRevenue: 'Gross Revenue',
    netMargin: 'Estimated Net Margin',
    breakEven: 'Break-even Price',
    dosage: 'Recommended Dosage',
    howToApply: 'How to Apply',
    helplineTitle: 'Kisan Call Centre (Toll-Free)',
    helplineDesc: 'Free agricultural advisory in Tamil & regional languages (6 AM – 10 PM).',
    checklistTitle: 'Pre-Season Farm Readiness Tracker',
    checklistProgress: 'completed',
    resetChecklist: 'Reset checklist',
  },
  ta: {
    kicker: 'வேளாண் அறிவு மையம்',
    title: 'விவசாய வழிகாட்டி & கருவிகள்',
    subtitle:
      'தமிழ்நாடு பருவப் பயிர் வழிகாட்டி, நிலம் & விதை கணக்கீட்டாளர், இயற்கை விவசாய முறைகள் மற்றும் அரசு நலத்திட்ட விவரங்கள்.',
    tabs: {
      crops: 'பயிர் & பருவ வழிகாட்டி',
      calculator: 'விவசாயக் கணக்கீடுகள்',
      organic: 'இயற்கை விவசாயம்',
      schemes: 'அரசு திட்டங்கள் & உதவி',
      checklist: 'பருவ தயார் பட்டியல்',
    },
    searchCrops: 'பயிர், மண் வகை அல்லது குறிப்பைத் தேடவும்...',
    duration: 'கால அளவு',
    soil: 'மண் வகை',
    water: 'நீர் தேவை',
    tip: 'வயல் குறிப்பு',
    landTitle: 'நில அளவு & விதை அளவு கணக்கீட்டாளர்',
    landArea: 'நில அளவு',
    landUnit: 'அலகு',
    units: { acre: 'ஏக்கர்', cent: 'சென்ட்', hectare: 'ஹெக்டேர்', sqft: 'சதுர அடி' },
    cropSelect: 'விதை அளவிற்கு பயிரைத் தேர்ந்தெடுக்கவும்',
    convertedHeading: 'தமிழ்நாடு நில அளவு மாற்றம்',
    seedNeeded: 'தேவையான விதை அளவு',
    spacingLabel: 'பரிந்துரைக்கப்பட்ட இடைவெளி',
    profitTitle: 'மகசூல் & லாப மதிப்பீட்டாளர்',
    yieldLabel: 'எதிர்பார்க்கப்படும் மகசூல் (கிலோ)',
    priceLabel: 'சந்தை விலை (₹ / கிலோ)',
    costLabel: 'மொத்த சாகுபடி செலவு (₹)',
    grossRevenue: 'மொத்த வருமானம்',
    netMargin: 'நிகர லாபம் / இழப்பு',
    breakEven: 'சமநிலை விலை (Break-even)',
    dosage: 'பரிந்துரை அளவு',
    howToApply: 'செயல்படுத்தும் முறை',
    helplineTitle: 'கிசான் அழைப்பு மையம் (கட்டணமில்லா எண்)',
    helplineDesc: 'தமிழில் இலவச வேளாண் ஆலோசனை (காலை 6 – இரவு 10 மணி).',
    checklistTitle: 'பருவத்திற்கு முந்தைய வயல் தயார் நிலை',
    checklistProgress: 'நிறைவடைந்தது',
    resetChecklist: 'பட்டியலை மீட்டமைக்கவும்',
  },
};

const SQFT_PER_ACRE = 43560;
const HECTARES_PER_ACRE = 0.404686;

function toAcres(value, unit) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  if (unit === 'acre') return num;
  if (unit === 'cent') return num / 100;
  if (unit === 'hectare') return num / HECTARES_PER_ACRE;
  if (unit === 'sqft') return num / SQFT_PER_ACRE;
  return 0;
}

export default function AgricultureModules({ lang = 'en' }) {
  const t = MODULE_COPY[lang];
  const [activeTab, setActiveTab] = useState('crops');
  const [season, setSeason] = useState('all');
  const [cropSearch, setCropSearch] = useState('');

  // Calculator state
  const [landValue, setLandValue] = useState('1');
  const [landUnit, setLandUnit] = useState('acre');
  const [seedPresetId, setSeedPresetId] = useState(SEED_PRESETS[0].id);

  // Profit estimator state
  const [expectedYield, setExpectedYield] = useState('2400');
  const [marketPrice, setMarketPrice] = useState('24');
  const [inputCost, setInputCost] = useState('28000');

  // Checklist state
  const [checkedIds, setCheckedIds] = useState(['soil-test']);

  const filteredCrops = useMemo(() => {
    const q = cropSearch.trim().toLowerCase();
    return CROP_GUIDES.filter((c) => {
      const seasonOk = season === 'all' || c.season === season;
      if (!seasonOk) return false;
      if (!q) return true;
      return [c.name.en, c.name.ta, c.category.en, c.category.ta, c.soil.en, c.tip.en]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [season, cropSearch]);

  const acres = useMemo(() => toAcres(landValue, landUnit), [landValue, landUnit]);
  const selectedSeed = useMemo(
    () => SEED_PRESETS.find((s) => s.id === seedPresetId) || SEED_PRESETS[0],
    [seedPresetId]
  );

  const yieldNum = Math.max(0, Number(expectedYield) || 0);
  const priceNum = Math.max(0, Number(marketPrice) || 0);
  const costNum = Math.max(0, Number(inputCost) || 0);
  const grossRevenue = yieldNum * priceNum;
  const netMargin = grossRevenue - costNum;
  const breakEvenPrice = yieldNum > 0 ? costNum / yieldNum : 0;

  function toggleChecklist(id) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <section className="agri-section section" id="modules">
      <div className="agri-container">
        <div className="agri-head">
          <div className="section-kicker">{t.kicker}</div>
          <h2>{t.title}</h2>
          <p className="section-intro">{t.subtitle}</p>
        </div>

        <div className="module-tabs" role="tablist" aria-label="Agriculture modules">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'crops'}
            className={`module-tab ${activeTab === 'crops' ? 'active' : ''}`}
            onClick={() => setActiveTab('crops')}
          >
            <Calendar size={16} />
            {t.tabs.crops}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'calculator'}
            className={`module-tab ${activeTab === 'calculator' ? 'active' : ''}`}
            onClick={() => setActiveTab('calculator')}
          >
            <Calculator size={16} />
            {t.tabs.calculator}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'organic'}
            className={`module-tab ${activeTab === 'organic' ? 'active' : ''}`}
            onClick={() => setActiveTab('organic')}
          >
            <Leaf size={16} />
            {t.tabs.organic}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'schemes'}
            className={`module-tab ${activeTab === 'schemes' ? 'active' : ''}`}
            onClick={() => setActiveTab('schemes')}
          >
            <BookOpen size={16} />
            {t.tabs.schemes}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'checklist'}
            className={`module-tab ${activeTab === 'checklist' ? 'active' : ''}`}
            onClick={() => setActiveTab('checklist')}
          >
            <ClipboardCheck size={16} />
            {t.tabs.checklist}
          </button>
        </div>

        {activeTab === 'crops' && (
          <div className="module-panel">
            <div className="crop-toolbar">
              <div className="season-pills">
                {SEASONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`season-pill ${season === s.id ? 'active' : ''}`}
                    onClick={() => setSeason(s.id)}
                  >
                    {s[lang]}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="module-search"
                value={cropSearch}
                onChange={(e) => setCropSearch(e.target.value)}
                placeholder={t.searchCrops}
              />
            </div>

            <div className="agri-grid">
              {filteredCrops.map((crop) => (
                <article key={crop.id} className="agri-card">
                  <div className="agri-card-top">
                    <span className="agri-badge">{crop.category[lang]}</span>
                    <span className="agri-duration">
                      <Sun size={13} />
                      {crop.duration[lang]}
                    </span>
                  </div>
                  <h3>{crop.name[lang]}</h3>
                  <ul className="agri-meta-list">
                    <li>
                      <strong>{t.soil}:</strong> {crop.soil[lang]}
                    </li>
                    <li>
                      <strong>
                        <Droplets size={13} /> {t.water}:
                      </strong>{' '}
                      {crop.water[lang]}
                    </li>
                  </ul>
                  <div className="agri-tip">
                    <strong>{t.tip}:</strong> {crop.tip[lang]}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'calculator' && (
          <div className="module-panel calc-grid">
            <div className="calc-card">
              <div className="calc-card-head">
                <Sprout size={20} />
                <h3>{t.landTitle}</h3>
              </div>
              <div className="calc-inputs">
                <label>
                  {t.landArea}
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={landValue}
                    onChange={(e) => setLandValue(e.target.value)}
                  />
                </label>
                <label>
                  {t.landUnit}
                  <select value={landUnit} onChange={(e) => setLandUnit(e.target.value)}>
                    <option value="acre">{t.units.acre}</option>
                    <option value="cent">{t.units.cent}</option>
                    <option value="hectare">{t.units.hectare}</option>
                    <option value="sqft">{t.units.sqft}</option>
                  </select>
                </label>
                <label className="full-span">
                  {t.cropSelect}
                  <select
                    value={seedPresetId}
                    onChange={(e) => setSeedPresetId(e.target.value)}
                  >
                    {SEED_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset[lang]} ({preset.kgPerAcre} kg/acre)
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="calc-subhead">{t.convertedHeading}</div>
              <div className="calc-results-grid">
                <div className="calc-stat">
                  <small>{t.units.acre}</small>
                  <strong>{acres.toFixed(2)}</strong>
                </div>
                <div className="calc-stat">
                  <small>{t.units.cent}</small>
                  <strong>{(acres * 100).toFixed(1)}</strong>
                </div>
                <div className="calc-stat">
                  <small>{t.units.hectare}</small>
                  <strong>{(acres * HECTARES_PER_ACRE).toFixed(3)}</strong>
                </div>
                <div className="calc-stat">
                  <small>{t.units.sqft}</small>
                  <strong>{Math.round(acres * SQFT_PER_ACRE).toLocaleString('en-IN')}</strong>
                </div>
              </div>

              <div className="calc-highlight">
                <div>
                  <small>{t.seedNeeded}</small>
                  <strong>{(acres * selectedSeed.kgPerAcre).toFixed(1)} kg</strong>
                </div>
                <div>
                  <small>{t.spacingLabel}</small>
                  <strong>{selectedSeed.spacing}</strong>
                </div>
              </div>
            </div>

            <div className="calc-card">
              <div className="calc-card-head">
                <Calculator size={20} />
                <h3>{t.profitTitle}</h3>
              </div>
              <div className="calc-inputs">
                <label className="full-span">
                  {t.yieldLabel}
                  <input
                    type="number"
                    min="0"
                    value={expectedYield}
                    onChange={(e) => setExpectedYield(e.target.value)}
                  />
                </label>
                <label>
                  {t.priceLabel}
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={marketPrice}
                    onChange={(e) => setMarketPrice(e.target.value)}
                  />
                </label>
                <label>
                  {t.costLabel}
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={inputCost}
                    onChange={(e) => setInputCost(e.target.value)}
                  />
                </label>
              </div>

              <div className="calc-results-grid three-cols">
                <div className="calc-stat">
                  <small>{t.grossRevenue}</small>
                  <strong>₹{Math.round(grossRevenue).toLocaleString('en-IN')}</strong>
                </div>
                <div className={`calc-stat ${netMargin < 0 ? 'negative' : 'positive'}`}>
                  <small>{t.netMargin}</small>
                  <strong>
                    {netMargin < 0 ? '-' : ''}₹
                    {Math.abs(Math.round(netMargin)).toLocaleString('en-IN')}
                  </strong>
                </div>
                <div className="calc-stat">
                  <small>{t.breakEven}</small>
                  <strong>₹{breakEvenPrice.toFixed(2)}/kg</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'organic' && (
          <div className="module-panel agri-grid two-cols">
            {ORGANIC_PRACTICES.map((item) => (
              <article key={item.id} className="agri-card">
                <div className="agri-card-top">
                  <span className="agri-badge">{item.use[lang]}</span>
                </div>
                <h3>{item.title[lang]}</h3>
                <p className="agri-card-desc">{item.summary[lang]}</p>
                <div className="agri-tip">
                  <strong>{t.dosage}:</strong> {item.dosage[lang]}
                </div>
              </article>
            ))}
          </div>
        )}

        {activeTab === 'schemes' && (
          <div className="module-panel">
            <div className="helpline-banner">
              <div className="helpline-info">
                <span className="helpline-icon">
                  <PhoneCall size={20} />
                </span>
                <div>
                  <strong>{t.helplineTitle}</strong>
                  <p>{t.helplineDesc}</p>
                </div>
              </div>
              <a className="button primary" href="tel:18001801551">
                <PhoneCall size={16} />
                1800-180-1551
              </a>
            </div>

            <div className="agri-grid two-cols">
              {FARMER_SCHEMES.map((scheme) => (
                <article key={scheme.id} className="agri-card">
                  <div className="agri-card-top">
                    <span className="agri-badge">{scheme.tag[lang]}</span>
                  </div>
                  <h3>{scheme.name[lang]}</h3>
                  <p className="agri-card-desc">{scheme.benefit[lang]}</p>
                  <div className="agri-tip">
                    <strong>{t.howToApply}:</strong> {scheme.action[lang]}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'checklist' && (
          <div className="module-panel checklist-card">
            <div className="checklist-head">
              <div>
                <h3>{t.checklistTitle}</h3>
                <p>
                  {checkedIds.length} / {FARM_CHECKLIST.length} {t.checklistProgress}
                </p>
              </div>
              <button
                type="button"
                className="button secondary"
                onClick={() => setCheckedIds([])}
              >
                {t.resetChecklist}
              </button>
            </div>
            <div className="checklist-bar" aria-hidden="true">
              <div
                className="checklist-bar-fill"
                style={{
                  width: `${(checkedIds.length / FARM_CHECKLIST.length) * 100}%`,
                }}
              />
            </div>
            <ul className="checklist-list">
              {FARM_CHECKLIST.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`checklist-item ${checked ? 'checked' : ''}`}
                      onClick={() => toggleChecklist(item.id)}
                      aria-pressed={checked}
                    >
                      {checked ? <CheckSquare size={18} /> : <Square size={18} />}
                      <span>{item[lang]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
