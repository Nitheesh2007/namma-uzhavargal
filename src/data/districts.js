export const TAMIL_NADU_DISTRICTS = [
  { name: 'Ariyalur', ta: 'அரியலூர்', aliases: [] },
  { name: 'Chengalpattu', ta: 'செங்கல்பட்டு', aliases: [] },
  { name: 'Chennai', ta: 'சென்னை', aliases: ['madras'] },
  { name: 'Coimbatore', ta: 'கோயம்புத்தூர்', aliases: ['kovai'] },
  { name: 'Cuddalore', ta: 'கடலூர்', aliases: [] },
  { name: 'Dharmapuri', ta: 'தர்மபுரி', aliases: [] },
  { name: 'Dindigul', ta: 'திண்டுக்கல்', aliases: [] },
  { name: 'Erode', ta: 'ஈரோடு', aliases: [] },
  { name: 'Kallakurichi', ta: 'கள்ளக்குறிச்சி', aliases: [] },
  { name: 'Kancheepuram', ta: 'காஞ்சிபுரம்', aliases: ['kanchipuram'] },
  { name: 'Kanniyakumari', ta: 'கன்னியாகுமரி', aliases: ['kanyakumari', 'nagercoil'] },
  { name: 'Karur', ta: 'கரூர்', aliases: [] },
  { name: 'Krishnagiri', ta: 'கிருஷ்ணகிரி', aliases: [] },
  { name: 'Madurai', ta: 'மதுரை', aliases: [] },
  { name: 'Mayiladuthurai', ta: 'மயிலாடுதுறை', aliases: [] },
  { name: 'Nagapattinam', ta: 'நாகப்பட்டினம்', aliases: [] },
  { name: 'Namakkal', ta: 'நாமக்கல்', aliases: [] },
  { name: 'Nilgiris', ta: 'நீலகிரி', aliases: ['ooty', 'udhagamandalam'] },
  { name: 'Perambalur', ta: 'பெரம்பலூர்', aliases: [] },
  { name: 'Pudukkottai', ta: 'புதுக்கோட்டை', aliases: [] },
  { name: 'Ramanathapuram', ta: 'இராமநாதபுரம்', aliases: ['ramnad'] },
  { name: 'Ranipet', ta: 'ராணிப்பேட்டை', aliases: [] },
  { name: 'Salem', ta: 'சேலம்', aliases: [] },
  { name: 'Sivaganga', ta: 'சிவகங்கை', aliases: ['sivagangai'] },
  { name: 'Tenkasi', ta: 'தென்காசி', aliases: [] },
  { name: 'Thanjavur', ta: 'தஞ்சாவூர்', aliases: ['tanjore'] },
  { name: 'Theni', ta: 'தேனி', aliases: [] },
  { name: 'Thoothukudi', ta: 'தூத்துக்குடி', aliases: ['tuticorin'] },
  { name: 'Tiruchirappalli', ta: 'திருச்சிராப்பள்ளி', aliases: ['trichy'] },
  { name: 'Tirunelveli', ta: 'திருநெல்வேலி', aliases: ['nellai'] },
  { name: 'Tirupathur', ta: 'திருப்பத்தூர்', aliases: ['tiruppattur'] },
  { name: 'Tiruppur', ta: 'திருப்பூர்', aliases: ['tirupur'] },
  { name: 'Tiruvallur', ta: 'திருவள்ளூர்', aliases: ['thiruvallur'] },
  { name: 'Tiruvannamalai', ta: 'திருவண்ணாமலை', aliases: ['thiruvannamalai'] },
  { name: 'Tiruvarur', ta: 'திருவாரூர்', aliases: ['thiruvarur'] },
  { name: 'Vellore', ta: 'வேலூர்', aliases: [] },
  { name: 'Viluppuram', ta: 'விழுப்புரம்', aliases: ['villupuram'] },
  { name: 'Virudhunagar', ta: 'விருதுநகர்', aliases: [] },
];

/**
 * Filter districts prioritizing first-letter / prefix matches before substring or alias matches.
 */
export function filterDistricts(query) {
  const q = query.trim().toLowerCase();
  if (!q) return TAMIL_NADU_DISTRICTS;

  const prefixMatches = [];
  const otherMatches = [];

  for (const item of TAMIL_NADU_DISTRICTS) {
    const en = item.name.toLowerCase();
    const ta = item.ta.toLowerCase();
    const aliasPrefix = item.aliases.some((a) => a.startsWith(q));
    if (en.startsWith(q) || ta.startsWith(q) || aliasPrefix) {
      prefixMatches.push(item);
    } else if (
      en.includes(q) ||
      ta.includes(q) ||
      item.aliases.some((a) => a.includes(q))
    ) {
      otherMatches.push(item);
    }
  }

  return [...prefixMatches, ...otherMatches];
}
