import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BadgeIndianRupee,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Landmark,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import {
  OFFICIAL_LOAN_HIGHLIGHTS,
  OFFICIAL_LOAN_PROGRAMS,
  OFFICIAL_PORTAL_LINKS,
} from '../data/cropLoanData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { MotionCard, MotionSection, staggerContainer } from '../utils/motion';

const LOAN_COPY = {
  ta: {
    kicker: 'உறுதிப்படுத்தப்பட்ட வேளாண் கடன் தகவல் மையம்',
    title: 'பயிர்க் கடன், KCC & கூட்டுறவு வங்கி வழிகாட்டி',
    subtitle:
      'RBI, ஜனசமர்த் (JanSamarth), தமிழ்நாடு கூட்டுறவு துறை (PACCS) மற்றும் மத்திய வேளாண் அமைச்சகத்தின் அதிகாரப்பூர்வ பயிர்க் கடன் தகவல்கள்.',
    notice:
      'கடன் ஒப்புதல் மற்றும் இறுதி வட்டி விகிதம் உங்கள் வங்கி / கூட்டுறவு சங்கத்தின் ஆவணச் சரிபார்ப்பு (KYC, சிட்டா/அடங்கல்) மற்றும் மாவட்ட நிதி அளவுகோலைப் பொறுத்தது. நாங்கள் எந்தக் கடனுக்கும் உத்தரவாதமோ கற்பனை வட்டி விகிதமோ வழங்குவதில்லை.',
    tabs: {
      all: 'அனைத்து வங்கிகள் & திட்டங்கள்',
      kcc: 'கிசான் கிரெடிட் கார்டு (KCC)',
      cooperative_bank: 'கூட்டுறவு வங்கி (PACCS)',
      commercial_bank: 'வணிக வங்கிகள்',
      infrastructure: 'வேளாண் உள்கட்டமைப்பு (AIF)',
    },
    lenderLabel: 'கடன் வழங்கும் அமைப்பு',
    interestLabel: 'வட்டி & மானிய விபரம்',
    eligibilityLabel: 'தகுதி',
    documentsLabel: 'தேவையான ஆவணங்கள்',
    repaymentLabel: 'திருப்பிச் செலுத்தும் விபரம்',
    stepsLabel: 'விண்ணப்பிக்கும் முறை',
    applyOfficial: 'அதிகாரப்பூர்வ இணையதளத்தில் விண்ணப்பிக்க',
    sourceLabel: 'ஆதாரம்',
    verifiedLabel: 'சரிபார்க்கப்பட்டது',
    calcTitle: 'RBI MISS வட்டி மானிய வழிகாட்டி கணிப்பான் (ரூ.3 லட்சம் வரை)',
    calcSub:
      'அரசு RBI MISS விதியின்படி 7% சலுகை வட்டி மற்றும் உரிய நேரத்தில் திருப்பிச் செலுத்தினால் 4% நிகர வட்டிக்கு இடையிலான 1 ஆண்டு வட்டி வித்தியாசத்தைக் கணக்கிடவும்.',
    principalLabel: 'குறுகிய கால பயிர்க் கடன் தொகை (அதிகபட்சம் ₹3,00,000)',
    standard7Label: '7% சலுகை வட்டி (1 ஆண்டு)',
    prompt4Label: '4% நிகர வட்டி (உரிய நேரத் திரும்பல்)',
    savingsLabel: '3% PRI வட்டி சேமிப்பு',
  },
  en: {
    kicker: 'VERIFIED INSTITUTIONAL CREDIT CENTRE',
    title: 'Crop Loan, KCC & Cooperative Bank Information',
    subtitle:
      'Verified crop credit rules from Reserve Bank of India (RBI MISS), JanSamarth, Tamil Nadu Cooperative PACCS, Commercial Banks, and Agriculture Infrastructure Fund.',
    notice:
      'Sanction and applicable rates depend strictly on lender KYC, VAO land records, and district Scale of Finance. No guaranteed loan approval or invented private rates are displayed.',
    tabs: {
      all: 'All Lenders & Schemes',
      kcc: 'Kisan Credit Card (KCC)',
      cooperative_bank: 'TN Cooperative (PACCS)',
      commercial_bank: 'Commercial Banks',
      infrastructure: 'Agri Infra Fund (AIF)',
    },
    lenderLabel: 'Lending Institution',
    interestLabel: 'Official Interest & Subvention',
    eligibilityLabel: 'Eligibility',
    documentsLabel: 'Required Documents',
    repaymentLabel: 'Repayment Terms',
    stepsLabel: 'Application Steps',
    applyOfficial: 'Visit Official Portal',
    sourceLabel: 'Source',
    verifiedLabel: 'Last Verified',
    calcTitle: 'RBI MISS Official Subvention Reference (Up to ₹3,00,000)',
    calcSub:
      'Compute the statutory 1-year interest difference between 7% concessional KCC interest and the 4% effective rate after the 3% Prompt Repayment Incentive under RBI MISS.',
    principalLabel: 'Short-Term Crop Loan Principal (Max ₹3,00,000 under MISS)',
    standard7Label: 'At 7% p.a. Standard',
    prompt4Label: 'At 4% p.a. Prompt Repayment',
    savingsLabel: '3% Prompt Incentive Savings',
  },
};

export default function CropLoanSection({ lang }) {
  const t = LOAN_COPY[lang] || LOAN_COPY.ta;
  const [loans, setLoans] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [principalInput, setPrincipalInput] = useState('150000');

  useEffect(() => {
    let active = true;
    async function loadLoans() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) setLoading(false);
        return;
      }
      setLoading(true);
      const { data, error } = await supabase
        .from('crop_loan_information')
        .select('*')
        .eq('is_published', true)
        .order('id', { ascending: true });
      if (!active) return;
      if (!error && Array.isArray(data) && data.length > 0) {
        setLoans(data);
      } else {
        setLoans([]);
      }
      setLoading(false);
    }
    loadLoans();
    return () => {
      active = false;
    };
  }, []);

  const displayLoans = useMemo(() => {
    const sourceList =
      loans.length > 0
        ? loans
        : OFFICIAL_LOAN_PROGRAMS.map((p) => ({
            id: p.id,
            lender_name: p.authority.en,
            lender_name_ta: p.authority.ta,
            scheme_title: p.title.en,
            scheme_title_ta: p.title.ta,
            loan_category: p.id === 'tn-paccs' ? 'cooperative_bank' : 'kcc',
            eligibility: p.facts?.[0]?.value?.en || 'Eligible farmers per official norms.',
            eligibility_ta: p.facts?.[0]?.value?.ta || 'அரசு விதிமுறைப்படி தகுதியான விவசாயிகள்.',
            documents: 'Aadhaar Card, Chitta / Patta / Adangal, KYC & bank passbook.',
            documents_ta: 'ஆதார் அட்டை, சிட்டா / பட்டா / அடங்கல், KYC & வங்கிப் புத்தகம்.',
            interest_info: p.summary.en,
            interest_info_ta: p.summary.ta,
            repayment_info: 'Aligned to harvest cycle (usually within 12 months).',
            repayment_info_ta: 'அறுவடை பருவத்திற்கு ஏற்ப 12 மாதங்களுக்குள்.',
            application_steps: p.officialLabel.en,
            application_steps_ta: p.officialLabel.ta,
            official_link: p.officialUrl,
            source_name: p.authority.en,
            source_url: p.officialUrl,
            last_verified_at: null,
          }));

    if (category === 'all') return sourceList;
    return sourceList.filter((item) => item.loan_category === category);
  }, [loans, category]);

  const missMath = useMemo(() => {
    const clean = Math.max(0, Math.min(300000, Number(principalInput) || 0));
    const at7 = Math.round(clean * 0.07);
    const at4 = Math.round(clean * 0.04);
    const saved = at7 - at4;
    return { clean, at7, at4, saved };
  }, [principalInput]);

  function formatVerified(dt) {
    if (!dt) return 'Verified Official Policy';
    try {
      return new Date(dt).toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return String(dt).slice(0, 10);
    }
  }

  return (
    <MotionSection className="nu-section nu-loan-section" id="crop-loan">
      <div className="nu-container">
        <div className="nu-section-header">
          <div className="nu-kicker tone-emerald">
            <Landmark size={14} />
            <span>{t.kicker}</span>
          </div>
          <h2 className="nu-section-title">{t.title}</h2>
          <p className="nu-section-lead">{t.subtitle}</p>
        </div>

        <div className="nu-kpi-grid">
          {OFFICIAL_LOAN_HIGHLIGHTS.map((h) => (
            <div key={h.id} className="nu-kpi-card">
              <div className="nu-kpi-icon">
                <BadgeIndianRupee size={20} />
              </div>
              <div className="nu-kpi-meta">
                <strong>{h.value}</strong>
                <span>{lang === 'ta' ? h.label.ta : h.label.en}</span>
                <div className="nu-cell-sub">{lang === 'ta' ? h.sub.ta : h.sub.en}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="nu-integrity-banner">
          <ShieldCheck size={16} />
          <span>{t.notice}</span>
        </div>

        <div className="nu-filter-pills" role="tablist">
          {Object.entries(t.tabs).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={category === key ? 'nu-filter-pill active' : 'nu-filter-pill'}
              onClick={() => setCategory(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="nu-grid-2">
            {[1, 2].map((n) => (
              <div key={n} className="nu-skeleton-card" />
            ))}
          </div>
        ) : (
          <motion.div
            className="nu-grid-2"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
          >
            {displayLoans.map((item) => (
              <MotionCard key={item.id} className="nu-loan-card">
                <div className="nu-loan-card-top">
                  <span className="nu-badge-emerald">
                    <Landmark size={13} />
                    <span>{t.tabs[item.loan_category] || item.loan_category}</span>
                  </span>
                </div>

                <h3 className="nu-loan-title">
                  {lang === 'ta' ? item.scheme_title_ta || item.scheme_title : item.scheme_title}
                </h3>
                <div className="nu-loan-lender">
                  <strong>{t.lenderLabel}:</strong>{' '}
                  {lang === 'ta' ? item.lender_name_ta || item.lender_name : item.lender_name}
                </div>

                <div className="nu-loan-highlight">
                  <BadgeIndianRupee size={17} />
                  <div>
                    <small>{t.interestLabel}</small>
                    <p>{lang === 'ta' ? item.interest_info_ta || item.interest_info : item.interest_info}</p>
                  </div>
                </div>

                <div className="nu-loan-details-list">
                  <div>
                    <small>
                      <CheckCircle2 size={13} /> {t.eligibilityLabel}
                    </small>
                    <p>{lang === 'ta' ? item.eligibility_ta || item.eligibility : item.eligibility}</p>
                  </div>
                  <div>
                    <small>
                      <FileCheck2 size={13} /> {t.documentsLabel}
                    </small>
                    <p>{lang === 'ta' ? item.documents_ta || item.documents : item.documents}</p>
                  </div>
                  <div>
                    <small>{t.repaymentLabel}</small>
                    <p>{lang === 'ta' ? item.repayment_info_ta || item.repayment_info : item.repayment_info}</p>
                  </div>
                  <div>
                    <small>
                      <Sprout size={13} /> {t.stepsLabel}
                    </small>
                    <p>{lang === 'ta' ? item.application_steps_ta || item.application_steps : item.application_steps}</p>
                  </div>
                </div>

                <div className="nu-source-footer">
                  <span className="nu-source-badge">
                    <ShieldCheck size={13} />
                    <span>
                      {t.sourceLabel}: {item.source_name} · {t.verifiedLabel}: {formatVerified(item.last_verified_at)}
                    </span>
                  </span>
                  <a
                    href={item.official_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nu-btn-apply-sm"
                  >
                    <span>{t.applyOfficial}</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </MotionCard>
            ))}
          </motion.div>
        )}

        <div className="nu-loan-calc-card">
          <div className="nu-loan-calc-head">
            <Calculator size={20} />
            <div>
              <h3>{t.calcTitle}</h3>
              <p>{t.calcSub}</p>
            </div>
          </div>

          <div className="nu-loan-calc-controls">
            <label>
              <span>{t.principalLabel}</span>
              <input
                type="number"
                min="1000"
                max="300000"
                step="5000"
                value={principalInput}
                onChange={(e) => setPrincipalInput(e.target.value)}
              />
            </label>

            <div className="nu-price-metric">
              <small>{t.standard7Label}</small>
              <strong>₹{missMath.at7.toLocaleString('en-IN')}</strong>
            </div>

            <div className="nu-loan-calc-result">
              <small>{t.prompt4Label}</small>
              <strong>₹{missMath.at4.toLocaleString('en-IN')}</strong>
              <span>
                {t.savingsLabel}: ₹{missMath.saved.toLocaleString('en-IN')} / yr
              </span>
            </div>
          </div>

          <div className="nu-source-footer">
            <div className="nu-filter-pills" style={{ marginBottom: 0 }}>
              {OFFICIAL_PORTAL_LINKS.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nu-source-link"
                >
                  <span>{link.name}</span>
                  <ExternalLink size={11} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MotionSection>
  );
}
