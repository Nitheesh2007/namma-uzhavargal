export const SEASONS = [
  { id: 'all', en: 'All Seasons', ta: 'அனைத்துப் பருவங்கள்' },
  { id: 'kuruvai', en: 'Kuruvai (Jun–Sep)', ta: 'குறுவை (ஜூன்–செப்)' },
  { id: 'samba', en: 'Samba (Aug–Jan)', ta: 'சம்பா (ஆக–ஜன)' },
  { id: 'navarai', en: 'Navarai / Summer (Dec–Apr)', ta: 'நவரை / கோடை (டிச–ஏப்)' },
];

export const CROP_GUIDES = [
  {
    id: 'paddy-kuruvai',
    season: 'kuruvai',
    category: { en: 'Paddy', ta: 'நெல்' },
    name: { en: 'Short-Duration Paddy (ADT 43 / CO 51)', ta: 'குறுகிய கால நெல் (ADT 43 / CO 51)' },
    duration: { en: '105–115 days', ta: '105–115 நாட்கள்' },
    soil: { en: 'Alluvial & Clay Loam', ta: 'வண்டல் மற்றும் களிமண் கலந்த மண்' },
    water: { en: 'Moderate (AWD irrigation saves 20% water)', ta: 'மிதமான நீர் (காய்ச்சலும் பாய்ச்சலும் முறை)' },
    tip: {
      en: 'Treat seeds with Pseudomonas fluorescens (10g/kg) and adopt SRI spacing (25×25 cm) for stronger tillering.',
      ta: 'விதை நேர்த்திக்கு சூடோமோனாஸ் (10 கி/கிலோ) பயன்படுத்தி, ஒற்றை நாற்று நடவு (25×25 செ.மீ) செய்தால் கூடுதல் தூர்கள் கிடைக்கும்.',
    },
  },
  {
    id: 'paddy-samba',
    season: 'samba',
    category: { en: 'Paddy', ta: 'நெல்' },
    name: { en: 'Samba Paddy (CR 1009 / BPT 5204)', ta: 'சம்பா நெல் (CR 1009 / BPT 5204)' },
    duration: { en: '135–155 days', ta: '135–155 நாட்கள்' },
    soil: { en: 'Clayey & Delta Alluvial', ta: 'களிமண் மற்றும் டெல்டா வண்டல் மண்' },
    water: { en: 'High (requires proper drainage during NE monsoon)', ta: 'அதிக நீர் (வடகிழக்கு பருவமழையில் வடிகால் அவசியம்)' },
    tip: {
      en: 'Incorporate green manure (Daincha) 45 days before transplanting and apply split nitrogen doses based on LCC chart.',
      ta: 'நடவுக்கு 45 நாட்களுக்கு முன் தக்கைப்பூண்டு பசுந்தாள் உரம் இட்டு, இலை வண்ண அட்டை (LCC) அடிப்படையில் தழைச்சத்து இடவும்.',
    },
  },
  {
    id: 'groundnut',
    season: 'kuruvai',
    category: { en: 'Oilseeds', ta: 'எண்ணெய் வித்துக்கள்' },
    name: { en: 'Groundnut (TMV 7 / VRI 8)', ta: 'நிலக்கடலை (TMV 7 / VRI 8)' },
    duration: { en: '100–110 days', ta: '100–110 நாட்கள்' },
    soil: { en: 'Red Sandy Loam (well-drained)', ta: 'நன்கு வடிகால் வசதியுள்ள செம்மண்' },
    water: { en: 'Low–Moderate (critical at pegging & pod filling)', ta: 'குறைவு–மிதமானது (விழுது இறங்கும் சமயம் அவசியம்)' },
    tip: {
      en: 'Apply Gypsum (400 kg/ha) at 40–45 days after sowing during earthing up for well-filled pods.',
      ta: 'விதைத்த 40–45 ஆம் நாளில் மண் அணைக்கும் போது ஜிப்சம் (400 கிலோ/ஹெக்டேர்) இட்டால் பருப்பு நன்கு திரளும்.',
    },
  },
  {
    id: 'blackgram',
    season: 'navarai',
    category: { en: 'Pulses', ta: 'பயறு வகைகள்' },
    name: { en: 'Black Gram (VBN 8 / ADT 5)', ta: 'உளுந்து (VBN 8 / ADT 5)' },
    duration: { en: '65–75 days', ta: '65–75 நாட்கள்' },
    soil: { en: 'Loamy & Rice-Fallow Clay', ta: 'வண்டல் மற்றும் நெல் தரிசு நிலம்' },
    water: { en: 'Low (ideal for rice-fallow residual moisture)', ta: 'குறைந்த நீர் (நெல் அறுவடை ஈரப்பதத்தில் வளரும்)' },
    tip: {
      en: 'Spray 2% DAP solution twice at flowering and 15 days later to reduce flower drop and boost yield.',
      ta: 'பூக்கும் தருணத்திலும் 15 நாட்கள் கழித்தும் 2% டி.ஏ.பி கரைசல் தெளித்தால் பூ உதிர்வது குறையும்.',
    },
  },
  {
    id: 'millets',
    season: 'navarai',
    category: { en: 'Millets', ta: 'சிறுதானியங்கள்' },
    name: { en: 'Finger Millet / Ragi & Pearl Millet (CO 15 / CO 10)', ta: 'கேழ்வரகு & கம்பு (CO 15 / CO 10)' },
    duration: { en: '85–105 days', ta: '85–105 நாட்கள்' },
    soil: { en: 'Red Loam & Dryland Soils', ta: 'செம்மண் மற்றும் மானாவாரி நிலம்' },
    water: { en: 'Very Low (drought-resilient crop)', ta: 'மிகக் குறைந்த நீர் (வறட்சி தாங்கும் பயிர்)' },
    tip: {
      en: 'Intercrop with pulses (red gram / cowpea) in 4:1 ratio for natural nitrogen fixation and extra farm income.',
      ta: 'துவரை அல்லது தட்டைப்பயறுடன் 4:1 விகிதத்தில் ஊடுபயிர் செய்தால் மண் வளமும் கூடுதல் வருமானமும் கிடைக்கும்.',
    },
  },
  {
    id: 'sugarcane',
    season: 'samba',
    category: { en: 'Cash Crop', ta: 'பணப்பயிர்' },
    name: { en: 'Sugarcane (CO 86032 / CO 0238)', ta: 'கரும்பு (CO 86032 / CO 0238)' },
    duration: { en: '11–12 months', ta: '11–12 மாதங்கள்' },
    soil: { en: 'Deep Fertile Loam', ta: 'ஆழமான வளமான வண்டல் மண்' },
    water: { en: 'High (drip fertigation saves up to 40% water)', ta: 'அதிகம் (சொட்டு நீர் உரப்பாசனம் 40% நீர் சேமிக்கும்)' },
    tip: {
      en: 'Use SSI (Sustainable Sugarcane Initiative) single-bud seedlings at 5×2 ft spacing with trash mulching.',
      ta: 'ஒரு பரு நாற்று முறையில் 5×2 அடி இடைவெளியில் நட்டு கரும்புத் தோகை மூடாக்கு இடவும்.',
    },
  },
];

export const ORGANIC_PRACTICES = [
  {
    id: 'panchagavya',
    title: { en: 'Panchagavya Growth Booster', ta: 'பஞ்சகவ்யா வளர்ச்சி ஊக்கி' },
    use: { en: 'Foliar spray (3% dilution)', ta: 'இலை வழி தெளிப்பு (3% கரைசல்)' },
    summary: {
      en: 'Prepared from cow dung, urine, milk, curd, and ghee; boosts immunity, flowering, and soil microbes.',
      ta: 'பசுஞ்சாணம், கோமியம், பால், தயிர், நெய் ஆகியவற்றால் தயாரிக்கப்படுகிறது; பயிர் எதிர்ப்பு சக்தி மற்றும் மகசூலை அதிகரிக்கும்.',
    },
    dosage: { en: '30 ml per litre of water every 15 days', ta: '15 நாட்களுக்கு ஒருமுறை லிட்டருக்கு 30 மி.லி' },
  },
  {
    id: 'jeevamirtham',
    title: { en: 'Jeevamirtham Bio-Enricher', ta: 'ஜீவாமிர்தம் மண் வள ஊக்கி' },
    use: { en: 'Soil drench / irrigation', ta: 'பாசன நீருடன் / மண்ணில் இடல்' },
    summary: {
      en: 'Fermented blend of cow dung, cow urine, jaggery, pulse flour, and native bund soil to multiply beneficial earthworms and microbes.',
      ta: 'சாணம், கோமியம், நாட்டுச்சர்க்கரை, பயறு மாவு, வரப்பு மண் கொண்டு தயாரிக்கப்படும் நுண்ணுயிர் கரைசல்; மண்புழுக்களைப் பெருக்கும்.',
    },
    dosage: { en: '200 litres per acre via irrigation water', ta: 'ஏக்கருக்கு 200 லிட்டர் பாசன நீரில் விடவும்' },
  },
  {
    id: 'nske',
    title: { en: 'Neem Seed Kernel Extract (NSKE 5%)', ta: 'வேப்பங்கொட்டை கரைசல் (5%)' },
    use: { en: 'Natural pest repellent', ta: 'இயற்கை பூச்சி விரட்டி' },
    summary: {
      en: 'Effective against sucking pests, caterpillars, and leaf folders without harming honeybees or natural predators.',
      ta: 'சாறு உறிஞ்சும் பூச்சிகள் மற்றும் இலை சுருட்டுப் புழுக்களை தேனீக்களுக்கு பாதிப்பின்றி கட்டுப்படுத்தும்.',
    },
    dosage: { en: '50g crushed neem kernel per litre (soaked overnight)', ta: 'லிட்டருக்கு 50 கிராம் நசுக்கிய வேப்பங்கொட்டை (இரவு ஊறவைத்தது)' },
  },
  {
    id: 'green-manure',
    title: { en: 'Green Manure & Mulching', ta: 'பசுந்தாள் உரம் & மூடாக்கு' },
    use: { en: 'Pre-sowing soil builder', ta: 'விதைப்புக்கு முன் மண் தயாரிப்பு' },
    summary: {
      en: 'Growing Daincha, Sunhemp, or Kolingi and ploughing before flowering adds organic carbon and suppresses weeds.',
      ta: 'தக்கைப்பூண்டு, சணப்பை, கொழிஞ்சி வளர்த்து பூக்கும் முன் மடக்கி உழுதால் மண்ணில் அங்கக சத்து கூடும்.',
    },
    dosage: { en: '20–25 kg green manure seed per acre', ta: 'ஏக்கருக்கு 20–25 கிலோ பசுந்தாள் விதை' },
  },
];

export const FARMER_SCHEMES = [
  {
    id: 'pm-kisan',
    tag: { en: 'Income Support', ta: 'வருமான உதவி' },
    name: { en: 'PM-KISAN Samman Nidhi', ta: 'பிரதமர் கிசான் சம்மான் நிதி' },
    benefit: {
      en: '₹6,000 per year in three equal ₹2,000 installments directly to eligible landholding farmer bank accounts.',
      ta: 'தகுதியுள்ள விவசாயிகளின் வங்கிக் கணக்கில் ஆண்டுக்கு ₹6,000 (மூன்று தவணைகளில் ₹2,000 வீதம்) நேரடியாக வரவு வைக்கப்படும்.',
    },
    action: { en: 'Complete e-KYC & land seeding via CSC or pmkisan.gov.in', ta: 'இ-கேஒய்சி (e-KYC) மற்றும் நில விவரங்களை CSC மையத்தில் இணைக்கவும்' },
  },
  {
    id: 'pmfby',
    tag: { en: 'Crop Insurance', ta: 'பயிர் காப்பீடு' },
    name: { en: 'PMFBY Crop Insurance', ta: 'பிரதம மந்திரி பயிர் காப்பீட்டுத் திட்டம்' },
    benefit: {
      en: 'Protects farmers against yield loss from drought, flood, cyclone, and unseasonal rain at nominal premium (1.5%–2% for food crops).',
      ta: 'வறட்சி, வெள்ளம், புயல் மற்றும் பருவம் தவறிய மழையால் ஏற்படும் பயிர் இழப்புகளுக்கு குறைந்த பிரீமியத்தில் (1.5%–2%) காப்பீடு.',
    },
    action: { en: 'Enroll before seasonal cut-off date at PACS / banks / CSC', ta: 'பருவ காலக் கெடுவுக்கு முன் கூட்டுறவு சங்கம் அல்லது வங்கியில் பதிவு செய்யவும்' },
  },
  {
    id: 'micro-irrigation',
    tag: { en: 'Irrigation Subsidy', ta: 'நுண்ணீர் பாசன மானியம்' },
    name: { en: 'TN Micro-Irrigation (Drip / Sprinkler)', ta: 'தமிழ்நாடு நுண்ணீர் பாசனத் திட்டம்' },
    benefit: {
      en: 'Up to 100% subsidy for small & marginal farmers and 75% for other farmers on drip & sprinkler irrigation systems.',
      ta: 'சிறு மற்றும் குறு விவசாயிகளுக்கு 100% மானியமும், இதர விவசாயிகளுக்கு 75% மானியமும் சொட்டு/தெளிப்பு நீர் பாசனத்திற்கு வழங்கப்படுகிறது.',
    },
    action: { en: 'Apply via Agriculture/Horticulture block office or tnhorticulture.tn.gov.in', ta: 'வட்டார வேளாண்மை / தோட்டக்கலை அலுவலகத்தில் விண்ணப்பிக்கவும்' },
  },
  {
    id: 'kcc',
    tag: { en: 'Credit & Markets', ta: 'கடன் & சந்தை' },
    name: { en: 'Kisan Credit Card & Uzhavar Sandhai', ta: 'கிசான் கடன் அட்டை & உழவர் சந்தை' },
    benefit: {
      en: 'Short-term crop loans at subsidized interest (4% with timely repayment) plus direct farm-to-consumer sales at Tamil Nadu Uzhavar Sandhais.',
      ta: 'குறைந்த வட்டியில் (சரியான நேரத்தில் திரும்பச் செலுத்தினால் 4%) பயிர்க்கடன் மற்றும் உழவர் சந்தைகள் மூலம் நேரடி விற்பனை வாய்ப்பு.',
    },
    action: { en: 'Contact nearest cooperative society / nationalized bank', ta: 'அருகிலுள்ள கூட்டுறவு வங்கி அல்லது தேசியமயமாக்கப்பட்ட வங்கியை அணுகவும்' },
  },
];

export const SEED_PRESETS = [
  { id: 'paddy-sri', en: 'Paddy (SRI Method)', ta: 'நெல் (ஒற்றை நாற்று முறை)', kgPerAcre: 3, spacing: '25 × 25 cm' },
  { id: 'paddy-std', en: 'Paddy (Conventional)', ta: 'நெல் (சாதாரண நடவு)', kgPerAcre: 24, spacing: '20 × 15 cm' },
  { id: 'groundnut', en: 'Groundnut (Kernels)', ta: 'நிலக்கடலை (பருப்பு)', kgPerAcre: 45, spacing: '30 × 10 cm' },
  { id: 'blackgram', en: 'Black Gram / Green Gram', ta: 'உளுந்து / பாசிப்பயறு', kgPerAcre: 8, spacing: '30 × 10 cm' },
  { id: 'maize', en: 'Maize (Hybrid)', ta: 'மக்காச்சோளம்', kgPerAcre: 8, spacing: '60 × 25 cm' },
  { id: 'ragi', en: 'Finger Millet (Ragi)', ta: 'கேழ்வரகு', kgPerAcre: 4, spacing: '30 × 10 cm' },
  { id: 'cotton', en: 'Cotton', ta: 'பருத்தி', kgPerAcre: 2, spacing: '90 × 60 cm' },
];

export const FARM_CHECKLIST = [
  {
    id: 'soil-test',
    en: 'Test soil pH & NPK nutrients every 2 years (Soil Health Card)',
    ta: '2 ஆண்டுகளுக்கு ஒருமுறை மண் பரிசோதனை (pH & NPK) செய்யவும்',
  },
  {
    id: 'seed-treatment',
    en: 'Treat seeds with bio-inoculants (Rhizobium / Azospirillum / Trichoderma) before sowing',
    ta: 'விதைப்புக்கு முன் ரைசோபியம் / அசோஸ்பைரில்லம் / டிரைக்கோடெர்மா விதை நேர்த்தி செய்யவும்',
  },
  {
    id: 'bund-drainage',
    en: 'Strengthen field bunds and clear drainage channels ahead of monsoon rains',
    ta: 'பருவமழைக்கு முன் வரப்புகளை வலுப்படுத்தி வடிகால் வசதியைச் சரி செய்யவும்',
  },
  {
    id: 'ipm-traps',
    en: 'Install yellow sticky traps & pheromone traps (5 per acre) for early pest monitoring',
    ta: 'பூச்சிகளைக் கண்காணிக்க ஏக்கருக்கு 5 மஞ்சள் ஒட்டுப் பொறி & இனக்கவர்ச்சிப் பொறி வைக்கவும்',
  },
  {
    id: 'crop-insurance',
    en: 'Verify crop insurance registration & land documents before seasonal deadline',
    ta: 'பருவக் கெடுவுக்கு முன் பயிர் காப்பீடு மற்றும் சிட்டா/அடங்கல் விவரங்களைச் சரிபார்க்கவும்',
  },
];
