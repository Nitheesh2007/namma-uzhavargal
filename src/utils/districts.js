export const TAMIL_NADU_DISTRICTS = [
  { value: 'Ariyalur', ta: 'அரியலூர்', aliases: [] },
  { value: 'Chengalpattu', ta: 'செங்கல்பட்டு', aliases: ['Chengalpet'] },
  { value: 'Chennai', ta: 'சென்னை', aliases: ['Madras'] },
  { value: 'Coimbatore', ta: 'கோயம்புத்தூர்', aliases: ['Kovai'] },
  { value: 'Cuddalore', ta: 'கடலூர்', aliases: [] },
  { value: 'Dharmapuri', ta: 'தர்மபுரி', aliases: ['தருமபுரி'] },
  { value: 'Dindigul', ta: 'திண்டுக்கல்', aliases: [] },
  { value: 'Erode', ta: 'ஈரோடு', aliases: [] },
  { value: 'Kallakurichi', ta: 'கள்ளக்குறிச்சி', aliases: [] },
  { value: 'Kancheepuram', ta: 'காஞ்சிபுரம்', aliases: ['Kanchipuram'] },
  { value: 'Kanniyakumari', ta: 'கன்னியாகுமரி', aliases: ['Kanyakumari', 'Nagercoil'] },
  { value: 'Karur', ta: 'கரூர்', aliases: [] },
  { value: 'Krishnagiri', ta: 'கிருஷ்ணகிரி', aliases: [] },
  { value: 'Madurai', ta: 'மதுரை', aliases: [] },
  { value: 'Mayiladuthurai', ta: 'மயிலாடுதுறை', aliases: [] },
  { value: 'Nagapattinam', ta: 'நாகப்பட்டினம்', aliases: [] },
  { value: 'Namakkal', ta: 'நாமக்கல்', aliases: [] },
  { value: 'Nilgiris', ta: 'நீலகிரி', aliases: ['The Nilgiris', 'Ooty', 'Udhagamandalam'] },
  { value: 'Perambalur', ta: 'பெரம்பலூர்', aliases: [] },
  { value: 'Pudukkottai', ta: 'புதுக்கோட்டை', aliases: [] },
  { value: 'Ramanathapuram', ta: 'இராமநாதபுரம்', aliases: ['Ramnad'] },
  { value: 'Ranipet', ta: 'இராணிப்பேட்டை', aliases: ['ராணிப்பேட்டை'] },
  { value: 'Salem', ta: 'சேலம்', aliases: [] },
  { value: 'Sivaganga', ta: 'சிவகங்கை', aliases: ['Sivagangai'] },
  { value: 'Tenkasi', ta: 'தென்காசி', aliases: [] },
  { value: 'Thanjavur', ta: 'தஞ்சாவூர்', aliases: ['Tanjore'] },
  { value: 'Theni', ta: 'தேனி', aliases: [] },
  { value: 'Thoothukudi', ta: 'தூத்துக்குடி', aliases: ['Tuticorin'] },
  { value: 'Tiruchirappalli', ta: 'திருச்சிராப்பள்ளி', aliases: ['Trichy', 'Tiruchy'] },
  { value: 'Tirunelveli', ta: 'திருநெல்வேலி', aliases: ['Nellai'] },
  { value: 'Tirupathur', ta: 'திருப்பத்தூர்', aliases: ['Tirupattur'] },
  { value: 'Tiruppur', ta: 'திருப்பூர்', aliases: ['Tirupur'] },
  { value: 'Tiruvallur', ta: 'திருவள்ளூர்', aliases: ['Thiruvallur'] },
  { value: 'Tiruvannamalai', ta: 'திருவண்ணாமலை', aliases: ['Thiruvannamalai'] },
  { value: 'Tiruvarur', ta: 'திருவாரூர்', aliases: ['Thiruvarur'] },
  { value: 'Vellore', ta: 'வேலூர்', aliases: [] },
  { value: 'Viluppuram', ta: 'விழுப்புரம்', aliases: ['Villupuram'] },
  { value: 'Virudhunagar', ta: 'விருதுநகர்', aliases: [] },
];

export const DISTRICT_MAP = Object.fromEntries(
  TAMIL_NADU_DISTRICTS.map((item) => [item.value.toLowerCase(), item])
);

/**
 * Resolves a typed English name, Tamil name, or alias to its canonical district value.
 */
export function resolveCanonicalDistrict(input) {
  const q = String(input ?? '').trim().toLowerCase();
  if (!q) return null;

  const match = TAMIL_NADU_DISTRICTS.find(
    (d) =>
      d.value.toLowerCase() === q ||
      d.ta.toLowerCase() === q ||
      d.aliases.some((alias) => alias.toLowerCase() === q)
  );
  return match ? match.value : null;
}

/**
 * Suggests Tamil Nadu districts by prioritizing prefix matches (typing the first letter)
 * across English names, Tamil names, and aliases, followed by substring matches.
 */
export function filterDistrictSuggestions(query) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return TAMIL_NADU_DISTRICTS;

  const prefixMatches = [];
  const containsMatches = [];

  for (const item of TAMIL_NADU_DISTRICTS) {
    const en = item.value.toLowerCase();
    const ta = item.ta.toLowerCase();
    const aliases = item.aliases.map((a) => a.toLowerCase());

    const startsWithMatch =
      en.startsWith(q) || ta.startsWith(q) || aliases.some((a) => a.startsWith(q));

    if (startsWithMatch) {
      prefixMatches.push(item);
      continue;
    }

    const includesMatch =
      en.includes(q) || ta.includes(q) || aliases.some((a) => a.includes(q));

    if (includesMatch) {
      containsMatches.push(item);
    }
  }

  return [...prefixMatches, ...containsMatches];
}

export function getDistrictLabel(districtValue, lang = 'ta') {
  if (!districtValue) return '';
  const match = DISTRICT_MAP[districtValue.trim().toLowerCase()];
  if (!match) return districtValue;
  return lang === 'ta' ? `${match.ta} (${match.value})` : match.value;
}
