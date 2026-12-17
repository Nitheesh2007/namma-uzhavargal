import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bug,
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
  Wheat,
} from 'lucide-react';
import {
  CROP_GUIDES,
  FARMER_SCHEMES,
  FARM_CHECKLIST,
  NUTRIENT_PROFILES,
  ORGANIC_PRACTICES,
  SEASONS,
  SEED_CATEGORIES,
  SEED_PRESETS,
  SOIL_PEST_GUIDES,
} from '../data/agricultureData';

const MODULE_COPY = {
  en: {
    kicker: 'AGRICULTURE KNOWLEDGE HUB',
    title: 'Practical Farming Modules & Tools',
    subtitle:
      'Explore Tamil Nadu seasonal crop guides, 20+ seed varieties, farm & water calculators, soil & pest care, and organic farming recipes.',
    tabs: {
      crops: 'Crop & Season Guide',
      seeds: 'Seeds & Varieties',
      calculator: 'Farm Calculators',
      soilPest: 'Soil & Pest Care',
      organic: 'Organic Farming',
      schemes: 'Schemes & Helpline',
      checklist: 'Season Checklist',
    },
    searchCrops: 'Search crop, soil or tip...',
    searchSeeds: 'Search seed, TNAU variety or treatment...',
    noResults: 'No matching items found. Try clearing your filter or search.',
    duration: 'Duration',
    soil: 'Soil',
    water: 'Water',
    tip: 'Field Tip',
    varietiesLabel: 'Popular Varieties',
    seedRateLabel: 'Seed Rate / Acre',
    treatmentLabel: 'Seed Treatment',
    germinationLabel: 'Min. Germination',
    calcThisSeed: 'Calculate for My Land',
    landTitle: 'Land Area & Seed Rate Calculator',
    landArea: 'Land Area',
    landUnit: 'Unit',
    units: { acre: 'Acres', cent: 'Cents', hectare: 'Hectares', sqft: 'Sq. Ft' },
    cropSelect: 'Select Seed / Crop Preset',
    convertedHeading: 'Converted Tamil Nadu Land Units',
    seedNeeded: 'Estimated Seed Required',
    spacingLabel: 'Recommended Spacing',
    bioTreatmentHint: 'Bio-inoculant (10 g/kg seed)',
    profitTitle: 'Crop Revenue & Margin Estimator',
    yieldLabel: 'Expected Yield (kg)',
    priceLabel: 'Market Price (₹ / kg)',
    costLabel: 'Total Input Cost (₹)',
    grossRevenue: 'Gross Revenue',
    netMargin: 'Estimated Net Margin',
    breakEven: 'Break-even Price',
    nutrientTitle: 'Manure, Bio-Input & NPK Reference',
    profileCropLabel: 'Select Crop Group (uses Land Area)',
    fymNeeded: 'FYM / Compost',
    bioInputNeeded: 'Azospirillum / Bio-Mix',
    jeevamirthamNeeded: 'Jeevamirtham / Round',
    npkRefHeading: 'Approximate NPK Fertilizer Reference (kg total)',
    ureaLabel: 'Urea',
    dapLabel: 'DAP',
    mopLabel: 'MOP',
    waterTitle: 'Irrigation & Pump Runtime Estimator',
    flowRateLabel: 'Irrigation System Flow Rate',
    flowPresets: {
      drip: 'Drip System (8,000 LPH / acre block)',
      sprinkler: 'Sprinkler Setup (12,000 LPH)',
      openWell: '5 HP Open-Well / Borewell (25,000 LPH)',
    },
    dailyWaterNeed: 'Daily Crop Water Need',
    pumpRuntime: 'Est. Daily Runtime',
    litersDay: 'L/day',
    hrsDay: 'hrs/day',
    dosage: 'Recommended Dosage',
    howToApply: 'How to Apply',
    helplineTitle: 'Kisan Call Centre (Toll-Free)',
    helplineDesc: 'Free agricultural advisory in Tamil & regional languages (6 AM – 10 PM).',
    checklistTitle: 'Pre-Season Farm Readiness Tracker',
    checklistProgress: 'completed',
    resetChecklist: 'Reset checklist',
    soilPestFilters: {
      all: 'All Guides',
      pest: 'Pest Control',
      soil: 'Soil & Disease',
    },
    symptomsLabel: 'Symptoms / Signs',
    remedyLabel: 'Organic & IPM Action',
    tonsUnit: 'tonnes',
    litersUnit: 'L',
  },
  ta: {
    kicker: 'வேளாண் அறிவு மையம்',
    title: 'விவசாய வழிகாட்டி & கருவிகள்',
    subtitle:
      'தமிழ்நாடு பருவப் பயிர் வழிகாட்டி, 20+ விதை ரகங்கள், நிலம், உரம் & நீர் கணக்கீட்டாளர்கள், மண்-பூச்சி பாதுகாப்பு மற்றும் இயற்கை விவசாய முறைகள்.',
    tabs: {
      crops: 'பயிர் & பருவ வழிகாட்டி',
      seeds: 'விதைகள் & ரகங்கள்',
      calculator: 'விவசாயக் கணக்கீடுகள்',
      soilPest: 'மண் & பூச்சி பாதுகாப்பு',
      organic: 'இயற்கை விவசாயம்',
      schemes: 'அரசு திட்டங்கள் & உதவி',
      checklist: 'பருவ தயார் பட்டியல்',
    },
    searchCrops: 'பயிர், மண் வகை அல்லது குறிப்பைத் தேடவும்...',
    searchSeeds: 'விதை, TNAU ரகம் அல்லது விதை நேர்த்தியைத் தேடவும்...',
    noResults: 'பொருத்தமான தகவல்கள் இல்லை. தேடலை மாற்றிப் பார்க்கவும்.',
    duration: 'கால அளவு',
    soil: 'மண் வகை',
    water: 'நீர் தேவை',
    tip: 'வயல் குறிப்பு',
    varietiesLabel: 'சிறந்த ரகங்கள்',
    seedRateLabel: 'விதை அளவு / ஏக்கர்',
    treatmentLabel: 'விதை நேர்த்தி',
    germinationLabel: 'முளைப்புத் திறன்',
    calcThisSeed: 'என் நிலத்திற்கு கணக்கிடு',
    landTitle: 'நில அளவு & விதை அளவு கணக்கீட்டாளர்',
    landArea: 'நில அளவு',
    landUnit: 'அலகு',
    units: { acre: 'ஏக்கர்', cent: 'சென்ட்', hectare: 'ஹெக்டேர்', sqft: 'சதுர அடி' },
    cropSelect: 'விதை / பயிரைத் தேர்ந்தெடுக்கவும்',
    convertedHeading: 'தமிழ்நாடு நில அளவு மாற்றம்',
    seedNeeded: 'தேவையான விதை அளவு',
    spacingLabel: 'பரிந்துரைக்கப்பட்ட இடைவெளி',
    bioTreatmentHint: 'உயிர் உர நேர்த்தி (10 கி/கிலோ)',
    profitTitle: 'மகசூல் & லாப மதிப்பீட்டாளர்',
    yieldLabel: 'எதிர்பார்க்கப்படும் மகசூல் (கிலோ)',
    priceLabel: 'சந்தை விலை (₹ / கிலோ)',
    costLabel: 'மொத்த சாகுபடி செலவு (₹)',
    grossRevenue: 'மொத்த வருமானம்',
    netMargin: 'நிகர லாபம் / இழப்பு',
    breakEven: 'சமநிலை விலை (Break-even)',
    nutrientTitle: 'தொழுவுரம், உயிர் உரம் & NPK அளவு',
    profileCropLabel: 'பயிர் வகை (மேலே உள்ள நில அளவுப்படி)',
    fymNeeded: 'தொழுவுரம் / மக்கிய எரு',
    bioInputNeeded: 'உயிர் உரம் (அசோஸ் / பாஸ்போ)',
    jeevamirthamNeeded: 'ஜீவாமிர்தம் (ஒரு முறை)',
    npkRefHeading: 'தோராய NPK உர வழிகாட்டி (மொத்த கிலோ)',
    ureaLabel: 'யூரியா',
    dapLabel: 'டி.ஏ.பி (DAP)',
    mopLabel: 'பொட்டாஷ் (MOP)',
    waterTitle: 'நீர்ப்பாசன & பம்பு நேர கணக்கீட்டாளர்',
    flowRateLabel: 'நீர்ப்பாசன முறை (மணிக்கு லிட்டர்)',
    flowPresets: {
      drip: 'சொட்டு நீர் பாசனம் (8,000 LPH)',
      sprinkler: 'தெளிப்பு நீர் பாசனம் (12,000 LPH)',
      openWell: '5 HP மின்மோட்டார் பாசனம் (25,000 LPH)',
    },
    dailyWaterNeed: 'தினசரி நீர் தேவை',
    pumpRuntime: 'பம்பு இயக்கும் நேரம்',
    litersDay: 'லி/நாள்',
    hrsDay: 'மணி/நாள்',
    dosage: 'பரிந்துரை அளவு',
    howToApply: 'செயல்படுத்தும் முறை',
    helplineTitle: 'கிசான் அழைப்பு மையம் (கட்டணமில்லா எண்)',
    helplineDesc: 'தமிழில் இலவச வேளாண் ஆலோசனை (காலை 6 – இரவு 10 மணி).',
    checklistTitle: 'பருவத்திற்கு முந்தைய வயல் தயார் நிலை',
    checklistProgress: 'நிறைவடைந்தது',
    resetChecklist: 'பட்டியலை மீட்டமைக்கவும்',
    soilPestFilters: {
      all: 'அனைத்தும்',
      pest: 'பூச்சி கட்டுப்பாடு',
      soil: 'மண் & நோய் பராமரிப்பு',
    },
    symptomsLabel: 'அறிகுறிகள்',
    remedyLabel: 'இயற்கை & ஒருங்கிணைந்த தீர்வு',
    tonsUnit: 'டன்',
    litersUnit: 'லி',
  },
};

const SQFT_PER_ACRE = 43560;
const HECTARES_PER_ACRE = 0.404686;
const LITERS_PER_ACRE_MM = 4046.86;
const CHECKLIST_STORAGE_KEY = 'nu_farm_checklist';

function toAcres(value, unit) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  if (unit === 'acre') return num;
  if (unit === 'cent') return num / 100;
  if (unit === 'hectare') return num / HECTARES_PER_ACRE;
  if (unit === 'sqft') return num / SQFT_PER_ACRE;
  return 0;
}

function formatSeedQuantity(kgValue) {
  if (!Number.isFinite(kgValue) || kgValue <= 0) return '0 kg';
  if (kgValue < 1) {
    return `${Math.round(kgValue * 1000)} g`;
  }
  return `${kgValue.toFixed(1)} kg`;
}

export default function AgricultureModules({ lang = 'ta' }) {
  const t = MODULE_COPY[lang] || MODULE_COPY.ta;
  const [activeTab, setActiveTab] = useState('crops');
  const [season, setSeason] = useState('all');
  const [cropSearch, setCropSearch] = useState('');

  // Seeds tab state
  const [seedCategory, setSeedCategory] = useState('all');
  const [seedSearch, setSeedSearch] = useState('');

  // Soil & pest filter state
  const [soilPestFilter, setSoilPestFilter] = useState('all');

  // Calculator state
  const [landValue, setLandValue] = useState('1');
  const [landUnit, setLandUnit] = useState('acre');
  const [seedPresetId, setSeedPresetId] = useState(SEED_PRESETS[0].id);

  // Profit estimator state
  const [expectedYield, setExpectedYield] = useState('2400');
  const [marketPrice, setMarketPrice] = useState('24');
  const [inputCost, setInputCost] = useState('28000');

  // Nutrient & irrigation estimator state
  const [nutrientCropId, setNutrientCropId] = useState(NUTRIENT_PROFILES[0].id);
  const [flowRateLph, setFlowRateLph] = useState('8000');

  // Checklist state with persistence
  const [checkedIds, setCheckedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return ['soil-test'];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage errors
    }
  }, [checkedIds]);

  const filteredCrops = useMemo(() => {
    const q = cropSearch.trim().toLowerCase();
    return CROP_GUIDES.filter((c) => {
      const seasonOk = season === 'all' || c.season === season;
      if (!seasonOk) return false;
      if (!q) return true;
      return [
        c.name.en,
        c.name.ta,
        c.category.en,
        c.category.ta,
        c.soil.en,
        c.soil.ta,
        c.tip.en,
        c.tip.ta,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [season, cropSearch]);

  const filteredSeeds = useMemo(() => {
    const q = seedSearch.trim().toLowerCase();
    return SEED_PRESETS.filter((seed) => {
      const catOk = seedCategory === 'all' || seed.category === seedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return [
        seed.en,
        seed.ta,
        seed.varieties,
        seed.treatment.en,
        seed.treatment.ta,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [seedCategory, seedSearch]);

  const filteredSoilPest = useMemo(() => {
    if (soilPestFilter === 'all') return SOIL_PEST_GUIDES;
    return SOIL_PEST_GUIDES.filter((g) => g.type === soilPestFilter);
  }, [soilPestFilter]);

  const acres = useMemo(() => toAcres(landValue, landUnit), [landValue, landUnit]);
  const selectedSeed = useMemo(
    () => SEED_PRESETS.find((s) => s.id === seedPresetId) || SEED_PRESETS[0],
    [seedPresetId]
  );
  const selectedProfile = useMemo(
    () => NUTRIENT_PROFILES.find((p) => p.id === nutrientCropId) || NUTRIENT_PROFILES[0],
    [nutrientCropId]
  );

  const totalSeedKg = acres * selectedSeed.kgPerAcre;
  const totalBioGrams = Math.round(totalSeedKg * 10);

  const yieldNum = Math.max(0, Number(expectedYield) || 0);
  const priceNum = Math.max(0, Number(marketPrice) || 0);
  const costNum = Math.max(0, Number(inputCost) || 0);
  const grossRevenue = yieldNum * priceNum;
  const netMargin = grossRevenue - costNum;
  const breakEvenPrice = yieldNum > 0 ? costNum / yieldNum : 0;

  const dailyWaterLiters = acres * selectedProfile.waterMmPerDay * LITERS_PER_ACRE_MM;
  const lphNum = Math.max(100, Number(flowRateLph) || 8000);
  const dailyPumpHours = dailyWaterLiters / lphNum;

  function toggleChecklist(id) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleJumpToCalculator(seedId) {
    setSeedPresetId(seedId);
    setActiveTab('calculator');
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
            aria-selected={activeTab === 'seeds'}
            className={`module-tab ${activeTab === 'seeds' ? 'active' : ''}`}
            onClick={() => setActiveTab('seeds')}
          >
            <Wheat size={16} />
            {t.tabs.seeds}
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
            aria-selected={activeTab === 'soilPest'}
            className={`module-tab ${activeTab === 'soilPest' ? 'active' : ''}`}
            onClick={() => setActiveTab('soilPest')}
          >
            <Bug size={16} />
            {t.tabs.soilPest}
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

            {filteredCrops.length === 0 ? (
              <div className="agri-card">
                <p className="agri-card-desc">{t.noResults}</p>
              </div>
            ) : (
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
            )}
          </div>
        )}

        {activeTab === 'seeds' && (
          <div className="module-panel">
            <div className="crop-toolbar">
              <div className="season-pills">
                {SEED_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`season-pill ${seedCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setSeedCategory(cat.id)}
                  >
                    {cat[lang]}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="module-search"
                value={seedSearch}
                onChange={(e) => setSeedSearch(e.target.value)}
                placeholder={t.searchSeeds}
              />
            </div>

            {filteredSeeds.length === 0 ? (
              <div className="agri-card">
                <p className="agri-card-desc">{t.noResults}</p>
              </div>
            ) : (
              <div className="agri-grid">
                {filteredSeeds.map((seed) => {
                  const categoryObj = SEED_CATEGORIES.find((c) => c.id === seed.category);
                  return (
                    <article key={seed.id} className="agri-card">
                      <div className="agri-card-top">
                        <span className="agri-badge">
                          {categoryObj ? categoryObj[lang] : seed.category}
                        </span>
                        <span className="agri-duration">
                          <Sprout size={13} />
                          {seed.duration[lang]}
                        </span>
                      </div>
                      <h3>{seed[lang]}</h3>
                      <ul className="agri-meta-list">
                        <li>
                          <strong>{t.varietiesLabel}:</strong> {seed.varieties}
                        </li>
                        <li>
                          <strong>{t.seedRateLabel}:</strong> {formatSeedQuantity(seed.kgPerAcre)} (
                          {seed.spacing})
                        </li>
                        <li>
                          <strong>{t.germinationLabel}:</strong> {seed.germination}
                        </li>
                      </ul>
                      <div className="agri-tip">
                        <strong>{t.treatmentLabel}:</strong> {seed.treatment[lang]}
                      </div>
                      <button
                        type="button"
                        className="button secondary seed-calc-btn"
                        onClick={() => handleJumpToCalculator(seed.id)}
                      >
                        <Calculator size={15} />
                        {t.calcThisSeed}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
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
                        {preset[lang]} ({formatSeedQuantity(preset.kgPerAcre)}/acre)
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
                  <strong>{formatSeedQuantity(totalSeedKg)}</strong>
                </div>
                <div>
                  <small>{t.spacingLabel}</small>
                  <strong>{selectedSeed.spacing}</strong>
                </div>
              </div>
              <div className="agri-tip">
                <strong>{t.bioTreatmentHint}:</strong> {totalBioGrams} g · {selectedSeed.treatment[lang]}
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

            <div className="calc-card">
              <div className="calc-card-head">
                <Leaf size={20} />
                <h3>{t.nutrientTitle}</h3>
              </div>
              <div className="calc-inputs">
                <label className="full-span">
                  {t.profileCropLabel} ({acres.toFixed(2)} {t.units.acre})
                  <select
                    value={nutrientCropId}
                    onChange={(e) => setNutrientCropId(e.target.value)}
                  >
                    {NUTRIENT_PROFILES.map((profile) => (
                      <option key={profile.id} value={profile.id}>
                        {profile[lang]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="calc-results-grid three-cols">
                <div className="calc-stat">
                  <small>{t.fymNeeded}</small>
                  <strong>
                    {(acres * selectedProfile.fymTonsPerAcre).toFixed(1)} {t.tonsUnit}
                  </strong>
                </div>
                <div className="calc-stat">
                  <small>{t.bioInputNeeded}</small>
                  <strong>{(acres * selectedProfile.bioKgPerAcre).toFixed(1)} kg</strong>
                </div>
                <div className="calc-stat">
                  <small>{t.jeevamirthamNeeded}</small>
                  <strong>
                    {Math.round(acres * selectedProfile.jeevamirthamLitersPerAcre)}{' '}
                    {t.litersUnit}
                  </strong>
                </div>
              </div>

              <div className="calc-subhead">{t.npkRefHeading}</div>
              <div className="calc-results-grid three-cols">
                <div className="calc-stat">
                  <small>{t.ureaLabel}</small>
                  <strong>{Math.round(acres * selectedProfile.ureaKgPerAcre)} kg</strong>
                </div>
                <div className="calc-stat">
                  <small>{t.dapLabel}</small>
                  <strong>{Math.round(acres * selectedProfile.dapKgPerAcre)} kg</strong>
                </div>
                <div className="calc-stat">
                  <small>{t.mopLabel}</small>
                  <strong>{Math.round(acres * selectedProfile.mopKgPerAcre)} kg</strong>
                </div>
              </div>
            </div>

            <div className="calc-card">
              <div className="calc-card-head">
                <Droplets size={20} />
                <h3>{t.waterTitle}</h3>
              </div>
              <div className="calc-inputs">
                <label className="full-span">
                  {t.flowRateLabel}
                  <select
                    value={flowRateLph}
                    onChange={(e) => setFlowRateLph(e.target.value)}
                  >
                    <option value="8000">{t.flowPresets.drip}</option>
                    <option value="12000">{t.flowPresets.sprinkler}</option>
                    <option value="25000">{t.flowPresets.openWell}</option>
                  </select>
                </label>
              </div>

              <div className="calc-highlight">
                <div>
                  <small>{t.dailyWaterNeed}</small>
                  <strong>
                    {Math.round(dailyWaterLiters).toLocaleString('en-IN')} {t.litersDay}
                  </strong>
                </div>
                <div>
                  <small>{t.pumpRuntime}</small>
                  <strong>
                    {dailyPumpHours.toFixed(1)} {t.hrsDay}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'soilPest' && (
          <div className="module-panel">
            <div className="crop-toolbar">
              <div className="season-pills">
                {['all', 'pest', 'soil'].map((filterKey) => (
                  <button
                    key={filterKey}
                    type="button"
                    className={`season-pill ${soilPestFilter === filterKey ? 'active' : ''}`}
                    onClick={() => setSoilPestFilter(filterKey)}
                  >
                    {t.soilPestFilters[filterKey]}
                  </button>
                ))}
              </div>
            </div>

            <div className="agri-grid two-cols">
              {filteredSoilPest.map((guide) => (
                <article key={guide.id} className="agri-card">
                  <div className="agri-card-top">
                    <span className="agri-badge">{guide.tag[lang]}</span>
                  </div>
                  <h3>{guide.title[lang]}</h3>
                  <p className="agri-card-desc">
                    <strong>{t.symptomsLabel}:</strong> {guide.symptoms[lang]}
                  </p>
                  <div className="agri-tip">
                    <strong>{t.remedyLabel}:</strong> {guide.remedy[lang]}
                  </div>
                </article>
              ))}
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
