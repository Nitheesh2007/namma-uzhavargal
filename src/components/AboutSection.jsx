import { motion } from 'framer-motion';
import { BookOpenCheck, HeartHandshake, MapPin, ShieldCheck, Sprout, Users } from 'lucide-react';
import { MotionCard, MotionSection, staggerContainer } from '../utils/motion';

const ABOUT_COPY = {
  ta: {
    kicker: 'எங்கள் நோக்கம் · ABOUT US',
    title: 'விவசாயிகள் மற்றும் மக்களை ஒன்றிணைக்கும் நவீன வேளாண் தளம்',
    lead:
      'நம்ம உழவர்கள் என்பது விவசாயிகள், வேளாண் மாணவர்கள் மற்றும் ஆதரவாளர்களை ஒன்றிணைத்து, நம்பகமான வேளாண் அறிவியல் தகவல்கள், சந்தை விவரங்கள் மற்றும் அரசு நலத்திட்டங்களை எளிமையாகக் கொண்டு சேர்க்கும் ஒரு சமூக முயற்சியாகும்.',
    badgeTitle: 'தமிழ்நாட்டின் 38 மாவட்டங்களும் ஒரே மேடையில்',
    badgeSub: 'அதிகாரப்பூர்வ ஆதாரங்களுடன் கூடிய வெளிப்படையான தகவல் பகிர்வு',
    cards: [
      {
        icon: Users,
        tone: 'emerald',
        title: 'உழவர்களுக்கான ஒற்றுமை',
        desc: 'ஒவ்வொரு மாவட்டத்திலும் விவசாயக் குடும்பங்களுக்குத் துணை நிற்கும் வலுவான சமூக இணைப்பு.',
      },
      {
        icon: BookOpenCheck,
        tone: 'sky',
        title: 'உறுதிப்படுத்தப்பட்ட வேளாண் அறிவு',
        desc: 'TNAU, ICAR, IMD மற்றும் அரசாங்கத் துறைகளின் உண்மையான வழிகாட்டுதல்கள் மட்டுமே பகிரப்படுகின்றன.',
      },
      {
        icon: HeartHandshake,
        tone: 'amber',
        title: 'பொருளாதார & கடன் வழிகாட்டல்',
        desc: 'கிசான் கிரெடிட் கார்டு, கூட்டுறவு வட்டியில்லாக் கடன் மற்றும் சந்தை நிலவரங்களை எளிதில் அறியலாம்.',
      },
    ],
  },
  en: {
    kicker: 'OUR PURPOSE · ABOUT US',
    title: 'Uniting farmers, technology & verified knowledge across Tamil Nadu',
    lead:
      'Namma Uzhavargal brings together farmers, agricultural students, and community supporters to share verified public advisories, crop calendars, market data, and institutional financial resources in a fast bilingual platform.',
    badgeTitle: 'Connecting All 38 Districts of Tamil Nadu',
    badgeSub: 'Transparent public guidance sourced strictly from official institutions',
    cards: [
      {
        icon: Users,
        tone: 'emerald',
        title: 'Farmer Solidarity',
        desc: 'Standing alongside farming households with accessible digital tools and peer support across districts.',
      },
      {
        icon: BookOpenCheck,
        tone: 'sky',
        title: 'Verified Knowledge Only',
        desc: 'Every weather alert, crop advisory, scheme and loan entry cites its official institutional source.',
      },
      {
        icon: HeartHandshake,
        tone: 'amber',
        title: 'Credit & Market Clarity',
        desc: 'Simplifying access to KCC, PACCS cooperative crop loans, subsidies, and daily district mandi updates.',
      },
    ],
  },
};

export default function AboutSection({ lang }) {
  const t = ABOUT_COPY[lang] || ABOUT_COPY.ta;

  return (
    <MotionSection className="nu-section nu-about-section" id="about">
      <div className="nu-container">
        <div className="nu-about-split">
          <div className="nu-about-media">
            <div className="nu-about-photo-card">
              <img
                src="/images/about-farmers-community.jpg"
                alt="Tamil Nadu banana and turmeric agriculture field"
                loading="lazy"
              />
              <div className="nu-about-photo-badge">
                <span className="nu-photo-badge-icon">
                  <MapPin size={18} />
                </span>
                <div>
                  <strong>{t.badgeTitle}</strong>
                  <small>{t.badgeSub}</small>
                </div>
              </div>
            </div>
          </div>

          <div className="nu-about-content">
            <div className="nu-kicker">
              <Sprout size={14} />
              <span>{t.kicker}</span>
            </div>
            <h2 className="nu-section-title">{t.title}</h2>
            <p className="nu-section-lead">{t.lead}</p>

            <motion.div
              className="nu-value-cards"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.12 }}
            >
              {t.cards.map((card) => {
                const Icon = card.icon;
                return (
                  <MotionCard key={card.title} className={`nu-value-card tone-${card.tone}`}>
                    <div className="nu-value-icon">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3>{card.title}</h3>
                      <p>{card.desc}</p>
                    </div>
                  </MotionCard>
                );
              })}
            </motion.div>

            <div className="nu-about-trust-strip">
              <ShieldCheck size={16} />
              <span>
                {lang === 'ta'
                  ? 'தனிப்பட்ட உழவர் விவரங்கள் பொதுத் தளத்தில் ஒருபோதும் காட்டப்படாது — மொத்த எண்ணிக்கை மட்டுமே வெளியிடப்படும்.'
                  : 'Private farmer contact details are never exposed publicly — only the verified registration counter is displayed.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </MotionSection>
  );
}
