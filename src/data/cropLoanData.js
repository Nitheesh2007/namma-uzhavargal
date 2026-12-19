// Verified Official Crop Loan Guidelines
// Strictly sourced from Reserve Bank of India (RBI), Press Information Bureau (PIB),
// JanSamarth (jansamarth.in), myScheme (myscheme.gov.in/schemes/kcc),
// and Registrar of Cooperative Societies, Tamil Nadu (kooturavu.tn.gov.in).

export const OFFICIAL_LOAN_HIGHLIGHTS = [
  {
    id: 'collateral-free',
    tone: 'emerald',
    value: '₹2,00,000',
    label: {
      en: 'Collateral-Free KCC Limit',
      ta: 'பிணையமற்ற KCC கடன் வரம்பு',
    },
    sub: {
      en: 'Revised by RBI effective Jan 1, 2025 (from ₹1.60L)',
      ta: 'ஜன. 1, 2025 முதல் RBI-யால் ₹1.60 லட்சத்திலிருந்து உயர்த்தப்பட்டது',
    },
  },
  {
    id: 'effective-rate',
    tone: 'gold',
    value: '4% p.a.',
    label: {
      en: 'Effective KCC Interest (MISS)',
      ta: 'நிகர KCC வட்டி (MISS திட்டம்)',
    },
    sub: {
      en: '7% concessional rate minus 3% Prompt Repayment Incentive (up to ₹3L)',
      ta: '7% சலுகை வட்டி − 3% உரிய நேரத் திருப்பிச் செலுத்தல் ஊக்கத்தொகை (₹3L வரை)',
    },
  },
  {
    id: 'tn-coop',
    tone: 'teal',
    value: '0%',
    label: {
      en: 'TN Coop Crop Loan (Timely)',
      ta: 'தமிழ்நாடு கூட்டுறவு பயிர்க்கடன்',
    },
    sub: {
      en: 'Interest-free up to ₹3,00,000 via PACCS/DCCB when repaid on/before due date',
      ta: 'குறித்த கெடுவுக்குள் திருப்பிச் செலுத்தினால் ₹3 லட்சம் வரை வட்டியில்லாக் கடன்',
    },
  },
];

export const OFFICIAL_LOAN_PROGRAMS = [
  {
    id: 'kcc-miss',
    accent: 'emerald',
    authority: {
      en: 'RBI & Govt. of India (MISS / Kisan Rin Portal)',
      ta: 'இந்திய ரிசர்வ் வங்கி (RBI) & மத்திய அரசு (MISS / KCC)',
    },
    title: {
      en: 'Kisan Credit Card (KCC) & Modified Interest Subvention Scheme',
      ta: 'கிசான் கடன் அட்டை (KCC) & வட்டி மானியத் திட்டம் (MISS)',
    },
    summary: {
      en: 'Short-term crop loans and allied working capital (dairy, poultry, fisheries) at a concessional 7% interest rate up to ₹3 lakh, with an additional 3% Prompt Repayment Incentive (effective 4% p.a.). Collateral-free limit stands at ₹2.00 lakh since January 1, 2025.',
      ta: 'பயிர் சாகுபடி மற்றும் கால்நடை/மீன்வளர்ப்புத் தேவைகளுக்கு ₹3 லட்சம் வரை 7% வட்டியில் கடன். உரிய காலத்தில் திருப்பிச் செலுத்தினால் 3% வட்டித் தள்ளுபடி (நிகர வட்டி ஆண்டுக்கு 4%). ஜனவரி 1, 2025 முதல் ₹2 லட்சம் வரை சொத்துப் பிணையம் இன்றி கடன் வழங்கப்படுகிறது.',
    },
    facts: [
      {
        label: { en: 'Collateral-Free Limit', ta: 'பிணையமில்லா வரம்பு' },
        value: { en: '₹2.00 Lakh (effective Jan 1, 2025)', ta: '₹2.00 லட்சம் (ஜன. 1, 2025 முதல்)' },
      },
      {
        label: { en: 'Interest Rate & Incentive', ta: 'வட்டி விகிதம் & சலுகை' },
        value: { en: '7% p.a. − 3% PRI = 4% effective (up to ₹3L)', ta: '7% வட்டி − 3% சலுகை = 4% நிகர வட்டி (₹3L வரை)' },
      },
      {
        label: { en: 'Expanded Credit Framework', ta: 'விரிவாக்கப்பட்ட கடன் வரம்பு' },
        value: { en: 'Up to ₹5 Lakh under MISS policy framework', ta: 'MISS கட்டமைப்பின் கீழ் ₹5 லட்சம் வரை' },
      },
      {
        label: { en: 'Digital Processing', ta: 'டிஜிட்டல் செயலாக்கம்' },
        value: { en: 'JanSamarth & Kisan Rin Portal (KRP)', ta: 'JanSamarth & கிசான் ரின் தளம் (KRP)' },
      },
    ],
    officialUrl: 'https://www.jansamarth.in/',
    officialLabel: { en: 'Apply on JanSamarth Portal', ta: 'JanSamarth தளத்தில் விண்ணப்பிக்க' },
    secondaryUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    secondaryLabel: { en: 'View on myScheme.gov.in', ta: 'myScheme.gov.in விவரம்' },
  },
  {
    id: 'tn-paccs',
    accent: 'teal',
    authority: {
      en: 'Registrar of Cooperative Societies, Tamil Nadu',
      ta: 'தமிழ்நாடு கூட்டுறவுச் சங்கங்களின் பதிவாளர்',
    },
    title: {
      en: 'Tamil Nadu Cooperative Crop Loan (PACCS / DCCB)',
      ta: 'தமிழ்நாடு கூட்டுறவு வங்கி பயிர்க்கடன் (PACCS / DCCB)',
    },
    summary: {
      en: 'Short-term agricultural crop loans issued through Primary Agricultural Cooperative Credit Societies (PACCS) and District Central Cooperative Banks (DCCBs) up to ₹3,00,000 carry 0% effective interest when repaid on or before the stipulated due date under Tamil Nadu Government interest incentive.',
      ta: 'தொடக்க வேளாண்மைக் கூட்டுறவு கடன் சங்கங்கள் (PACCS) மற்றும் மாவட்ட மத்திய கூட்டுறவு வங்கிகள் (DCCB) மூலம் வழங்கப்படும் ₹3,00,000 வரையிலான பயிர்க்கடனை, குறித்த கெடுவுக்குள் திருப்பிச் செலுத்தும் விவசாயிகளுக்கு தமிழ்நாடு அரசு வட்டி மானியத்துடன் 0% வட்டியில் (வட்டியில்லா கடன்) வழங்குகிறது.',
    },
    facts: [
      {
        label: { en: 'Interest-Free Ceiling', ta: 'வட்டியில்லாக் கடன் வரம்பு' },
        value: { en: 'Up to ₹3,00,000 (with timely repayment)', ta: '₹3,00,000 வரை (உரிய நேரத்தில் செலுத்தினால்)' },
      },
      {
        label: { en: 'Baseline Surety / Security', ta: 'பிணைய விதிமுறை' },
        value: {
          en: 'Collateral-free up to ₹1.60L norm; surety/property per bylaws above limit',
          ta: '₹1.60L வரை பிணையமில்லா விதி; கூடுதல் தொகைக்கு கூட்டுறவு விதிப்படி பிணையம்',
        },
      },
      {
        label: { en: 'Where to Apply', ta: 'விண்ணப்பிக்கும் இடம்' },
        value: { en: 'Nearest village PACCS / DCCB branch', ta: 'உங்கள் கிராமத் தொடக்க வேளாண் கூட்டுறவு சங்கம் (PACCS)' },
      },
    ],
    officialUrl: 'https://kooturavu.tn.gov.in/',
    officialLabel: { en: 'TN Cooperative Dept Portal', ta: 'கூட்டுறவுத் துறை இணையதளம்' },
    secondaryUrl: 'https://www.tn.gov.in/',
    secondaryLabel: { en: 'Tamil Nadu Govt Portal', ta: 'தமிழ்நாடு அரசு இணையதளம்' },
  },
];

export const KCC_ELIGIBILITY = [
  {
    en: 'Individual owner-cultivators actively farming agricultural land.',
    ta: 'சொந்த விவசாய நிலம் வைத்துச் சாகுபடி செய்யும் தனிப்பட்ட விவசாயிகள்.',
  },
  {
    en: 'Joint borrowers / co-owners cultivating agricultural land together.',
    ta: 'இணைந்து விவசாய நிலம் சாகுபடி செய்யும் கூட்டு உரிமையாளர்கள்.',
  },
  {
    en: 'Tenant farmers, oral lessees, and sharecroppers with tenancy/cultivation proof.',
    ta: 'குத்தகை விவசாயிகள் மற்றும் சாகுபடி சான்று வைத்திருக்கும் விவசாயிகள்.',
  },
  {
    en: 'Self-Help Groups (SHGs) or Joint Liability Groups (JLGs) of farmers.',
    ta: 'விவசாயிகள் சுயஉதவிக் குழுக்கள் (SHGs) மற்றும் கூட்டுப் பொறுப்புக் குழுக்கள் (JLGs).',
  },
  {
    en: 'Allied agriculture farmers in dairy, poultry, animal husbandry, and fisheries.',
    ta: 'கால்நடை வளர்ப்பு, பால் பண்ணை, கோழிப்பண்ணை மற்றும் மீன்வளர்ப்பு விவசாயிகள்.',
  },
];

export const KCC_DOCUMENTS = [
  {
    en: 'Signed KCC Application Form (simplified single-page standard form)',
    ta: 'கையொப்பமிட்ட எளிய KCC விண்ணப்பப் படிவம்',
  },
  {
    en: 'Identity Proof: Aadhaar Card, PAN Card, Voter ID, or Driving License',
    ta: 'அடையாளச் சான்று: ஆதார் அட்டை, பான் கார்டு, வாக்காளர் அட்டை அல்லது ஓட்டுநர் உரிமம்',
  },
  {
    en: 'Address Proof matching current residence (Aadhaar / Voter ID / Utility Bill)',
    ta: 'முகவரிச் சான்று (ஆதார் / வாக்காளர் அட்டை / மின்சாரக் கட்டண ரசீது)',
  },
  {
    en: 'Land & Cultivation Proof: Patta / Chitta / Adangal (RoR) or Lease Agreement',
    ta: 'நில மற்றும் சாகுபடி சான்று: பட்டா / சிட்டா / அடங்கல் அல்லது குத்தகை ஒப்பந்தம்',
  },
  {
    en: 'Recent passport-size photographs & bank passbook copy',
    ta: 'சமீபத்திய பாஸ்போர்ட் அளவு புகைப்படங்கள் & வங்கிக் கணக்குப் புத்தக நகல்',
  },
];

export const OFFICIAL_PORTAL_LINKS = [
  {
    name: 'JanSamarth (National Portal for Govt Schemes)',
    url: 'https://www.jansamarth.in/',
    tag: 'Govt of India',
  },
  {
    name: 'myScheme — Kisan Credit Card (KCC)',
    url: 'https://www.myscheme.gov.in/schemes/kcc',
    tag: 'Official Scheme Info',
  },
  {
    name: 'Tamil Nadu Cooperative Dept (kooturavu.tn.gov.in)',
    url: 'https://kooturavu.tn.gov.in/',
    tag: 'TN Govt',
  },
  {
    name: 'Reserve Bank of India (rbi.org.in)',
    url: 'https://www.rbi.org.in/',
    tag: 'RBI Policy',
  },
];
