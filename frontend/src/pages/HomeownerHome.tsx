import React, { useState } from 'react';
import { Language, HomeownerTab } from '../types';
import {
  HeartIcon,
  CalculatorIcon,
  UsersIcon,
  TranslateIcon,
  ArrowDownIcon,
  CheckmarkIcon,
  TapeRulerIcon,
  HammerIcon,
  ShieldCheckIcon,
} from '../components/Icons';
import familyHomeImg from '../assets/family-home.jpg';

interface HomeownerHomeProps {
  onNavigateTab: (tab: HomeownerTab) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export const HomeownerHome: React.FC<HomeownerHomeProps> = ({
  onNavigateTab,
  language,
  onLanguageChange,
}) => {
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  const t = {
    en: {
      pillTitle: 'letsBUILD',
      pillSubtitle: 'AI home planning',
      headline: 'Plan Smarter.\nBuild with Confidence.',
      body: 'letsBUILD breaks your build into clear stages — plot to finishing — estimates honest costs, and connects you with trusted local workers for each trade.',
      startPlanningCta: 'Start planning →',
      howItWorksCta: 'How it works',
      quotesHeading: 'Warm words for your journey',
      quote1: '“A house is built of bricks, but a home is built of love.”',
      author1: '— For every family starting out',
      quote2: '“Mitti se sapna, sapne se ghar — every wall holds a prayer.”',
      author2: '— From a homeowner in Jaipur',
      quote3: '“Build slowly, build honestly. Your children will live in these walls.”',
      author3: '— Mistri Ramkishore, 32 yrs experience',
      badgeCost: 'True cost',
      badgeLocals: 'Verified locals',
      badgeLang: 'Hindi + Eng',
      scrollCta: 'Scroll down for letsBUILD planner ↓',
      modalTitle: 'How letsBUILD Works for You',
      step1Title: '1. Plot & Scope',
      step1Desc: 'Enter your plot size, floors, and quality tier (Standard, Premium, Luxury).',
      step2Title: '2. Honest AI Stage Costs',
      step2Desc: 'Get itemized material and labor estimates from foundation to plaster and paint.',
      step3Title: '3. Verified Local Trades',
      step3Desc: 'Connect with consent-verified local masons, carpenters, and electricians without middlemen.',
      closeBtn: 'Got it, let’s plan',
      aboutPill: 'About letsBUILD',
      aboutHeading: 'Built for first-time builders, backed by honest math and local trust.',
      aboutStory: 'letsBUILD replaces guesswork, hidden markups, and middlemen spam with clear stage-wise planning and consent-first local worker connections. We empower families to understand their real construction costs upfront and partner with skilled neighborhood craftsmen on their own terms.',
      pillar1Title: 'Clarity Before Construction',
      pillar1Desc: 'Enter just your plot size and get honest stage-wise budgets, realistic floor feasibility, and phased build options with zero jargon.',
      pillar2Title: 'Direct Local Craftsmanship',
      pillar2Desc: 'Discover verified neighborhood builders and trade specialists matched to your budget — or upload a photo in letsfind to find the closest craft expert.',
      pillar3Title: '100% Consent-First Privacy',
      pillar3Desc: 'Your phone number stays masked until you explicitly tap Connect and the worker accepts. No spam calls, no broker commissions.',
      aboutFooterTag: 'Made for Indian families • Tier-2 & Tier-3 ready',
      aboutCtaBtn: 'Start your plan →',
    },
    hi: {
      pillTitle: 'letsBUILD',
      pillSubtitle: 'AI गृह निर्माण योजना',
      headline: 'समझदारी से योजना बनाएं।\nविश्वास के साथ निर्माण करें।',
      body: 'letsBUILD आपके घर के निर्माण को स्पष्ट चरणों में विभाजित करता है — नींव से लेकर फिनिशिंग तक — सही लागत का अनुमान लगाता है, और आपको विश्वसनीय स्थानीय कारीगरों से जोड़ता है।',
      startPlanningCta: 'योजना शुरू करें →',
      howItWorksCta: 'यह कैसे काम करता है',
      quotesHeading: 'आपकी यात्रा के लिए आत्मीय विचार',
      quote1: '“मकान ईंटों से बनता है, लेकिन घर प्यार से बनता है।”',
      author1: '— हर उस परिवार के लिए जो नया घर शुरू कर रहा है',
      quote2: '“मिट्टी से सपना, सपने से घर — हर दीवार में एक प्रार्थना बसी होती है।”',
      author2: '— जयपुर के एक गृहस्वामी के विचार',
      quote3: '“धीरज से बनाएं, ईमानदारी से बनाएं। आपकी संतानें इन्हीं दीवारों में पलेंगी।”',
      author3: '— मिस्त्री रामकिशोर, 32 वर्षों का अनुभव',
      badgeCost: 'सटीक लागत',
      badgeLocals: 'प्रमाणित कारीगर',
      badgeLang: 'हिंदी + English',
      scrollCta: 'letsBUILD प्लानर के लिए नीचे स्क्रॉल करें ↓',
      modalTitle: 'letsBUILD आपके लिए कैसे काम करता है',
      step1Title: '१. प्लॉट और आकार',
      step1Desc: 'अपने प्लॉट का आकार, मंजिलें और पसंद की श्रेणी चुनें।',
      step2Title: '२. पारदर्शी चरणबद्ध लागत',
      step2Desc: 'नींव से लेकर रंग-रोगन तक सामग्री और मजदूरी का सटीक अनुमान प्राप्त करें।',
      step3Title: '३. विश्वसनीय स्थानीय मिस्त्री',
      step3Desc: 'बिना किसी बिचौलिए के प्रमाणित स्थानीय मिस्त्रियों और कारीगरों से जुड़ें।',
      closeBtn: 'समझ गया, आगे बढ़ें',
      aboutPill: 'letsBUILD के बारे में',
      aboutHeading: 'पहली बार घर बनाने वालों के लिए निर्मित, ईमानदार गणना और स्थानीय विश्वास पर आधारित।',
      aboutStory: 'letsBUILD अनुमान, छिपे हुए खर्चों और बिचौलियों के दखल को समाप्त करके स्पष्ट चरणबद्ध योजना और सहमति-आधारित स्थानीय कारीगरों से जोड़ता है। हम परिवारों को निर्माण की वास्तविक लागत पहले से समझने और अपनी शर्तों पर कुशल स्थानीय कारीगरों के साथ काम करने में सक्षम बनाते हैं।',
      pillar1Title: 'निर्माण से पहले स्पष्टता',
      pillar1Desc: 'बस अपने प्लॉट का आकार दर्ज करें और बिना किसी जटिल शब्दावली के चरणबद्ध बजट, व्यावहारिक मंजिल विश्लेषण और निर्माण विकल्प प्राप्त करें।',
      pillar2Title: 'सीधा स्थानीय कौशल',
      pillar2Desc: 'अपने बजट के अनुसार सत्यापित स्थानीय मिस्त्रियों और कारीगरों को खोजें — या letsfind में फोटो अपलोड करके निकटतम कारीगर विशेषज्ञ से जुड़ें।',
      pillar3Title: '100% सहमति-आधारित गोपनीयता',
      pillar3Desc: 'आपका फ़ोन नंबर तब तक छिपा रहता है जब तक आप सहमति नहीं देते और कारीगर उसे स्वीकार नहीं करता। कोई अनचाही कॉल नहीं, कोई दलाली नहीं।',
      aboutFooterTag: 'भारतीय परिवारों के लिए निर्मित • टियर-2 और टियर-3 के लिए तैयार',
      aboutCtaBtn: 'अपनी योजना शुरू करें →',
    },
  }[language];

  return (
    <div className="w-full flex flex-col items-center">
      {/* Expanded Fluid Content Container (~5-10% Side Gaps) */}
      <div className="w-[94%] sm:w-[92%] lg:w-[90%] max-w-[1600px] mx-auto flex flex-col gap-6 sm:gap-8 pb-16">
        {/* 1. Hero & Family Banner Grid (Side-by-Side on Desktop) */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Hero Card */}
          <section className="lg:col-span-7 bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-7 sm:p-9 lg:p-10 shadow-xs text-left flex flex-col justify-between">
            <div>
              {/* Top Pill Row */}
              <div className="flex items-center gap-2.5 mb-4">
                <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold bg-[#FF6B00] text-white">
                  {t.pillTitle}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[#6B7280]">
                  {t.pillSubtitle}
                </span>
              </div>

              {/* Bold Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#18181B] tracking-tight leading-[1.15] mb-4 whitespace-pre-line">
                {t.headline}
              </h1>

              {/* Body Text */}
              <p className="text-sm sm:text-base lg:text-[17px] text-[#4B5563] leading-relaxed mb-8 font-normal max-w-2xl">
                {t.body}
              </p>
            </div>

            {/* Dual CTAs */}
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigateTab('letsbuild')}
                className="px-6 py-3.5 sm:py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-sm sm:text-base font-bold shadow-sm transition-all duration-150 inline-flex items-center gap-2 focus:outline-hidden cursor-pointer hover:scale-[1.02]"
              >
                <span>{t.startPlanningCta}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHowItWorks(true)}
                className="px-6 py-3.5 sm:py-4 rounded-2xl bg-white hover:bg-white/80 border border-[#F5D6C0] text-[#18181B] text-sm sm:text-base font-bold transition-all duration-150 focus:outline-hidden cursor-pointer hover:scale-[1.02]"
              >
                <span>{t.howItWorksCta}</span>
              </button>
            </div>
          </section>

          {/* Family & Home Visual Banner */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#F5D6C0]/60 shadow-xs bg-[#FFF8F3] flex flex-col justify-center">
            <img
              src={familyHomeImg}
              alt="Happy Indian family standing proudly in front of their newly built dream home"
              className="w-full h-64 sm:h-80 lg:h-full object-cover object-center"
              loading="eager"
            />
          </div>
        </div>

        {/* 2. Warm Words Section (3-Column Grid on Desktop) */}
        <section className="w-full text-left">
          <div className="flex items-center gap-2.5 mb-4">
            <HeartIcon className="w-6 h-6 text-[#FF6B00]" />
            <h2 className="text-xl sm:text-2xl font-bold text-[#18181B]">
              {t.quotesHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {/* Quote 1 */}
            <article className="bg-[#FFF8F3] rounded-3xl p-5 sm:p-6 border border-[#F5D6C0] border-l-4 border-l-[#FF6B00] shadow-xs flex flex-col justify-between">
              <p className="text-sm sm:text-base font-semibold text-[#18181B] italic leading-relaxed">
                {t.quote1}
              </p>
              <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-3">
                {t.author1}
              </p>
            </article>

            {/* Quote 2 */}
            <article className="bg-[#FFF8F3] rounded-3xl p-5 sm:p-6 border border-[#F5D6C0] border-l-4 border-l-[#FF6B00] shadow-xs flex flex-col justify-between">
              <p className="text-sm sm:text-base font-semibold text-[#18181B] italic leading-relaxed">
                {t.quote2}
              </p>
              <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-3">
                {t.author2}
              </p>
            </article>

            {/* Quote 3 */}
            <article className="bg-[#FFF8F3] rounded-3xl p-5 sm:p-6 border border-[#F5D6C0] border-l-4 border-l-[#FF6B00] shadow-xs flex flex-col justify-between">
              <p className="text-sm sm:text-base font-semibold text-[#18181B] italic leading-relaxed">
                {t.quote3}
              </p>
              <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-3">
                {t.author3}
              </p>
            </article>
          </div>
        </section>

        {/* 3. Three Feature / Trust Badges Row */}
        <section className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5">
          {/* Badge 1: True Cost */}
          <div className="bg-[#FFF8F3] rounded-2xl border border-[#F5D6C0] p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2 shadow-2xs">
            <CalculatorIcon className="w-6 h-6 text-[#18181B]" />
            <span className="text-xs sm:text-sm font-bold text-[#18181B]">
              {t.badgeCost}
            </span>
          </div>

          {/* Badge 2: Verified Locals */}
          <div className="bg-[#FFF8F3] rounded-2xl border border-[#F5D6C0] p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2 shadow-2xs">
            <UsersIcon className="w-6 h-6 text-[#18181B]" />
            <span className="text-xs sm:text-sm font-bold text-[#18181B]">
              {t.badgeLocals}
            </span>
          </div>

          {/* Badge 3: Language Toggle */}
          <button
            type="button"
            onClick={() => onLanguageChange(language === 'en' ? 'hi' : 'en')}
            className="bg-[#FFF8F3] hover:bg-[#FFF8F3]/80 rounded-2xl border border-[#F5D6C0] p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2 shadow-2xs cursor-pointer transition-colors focus:outline-hidden"
            title="Click to toggle English / Hindi"
          >
            <TranslateIcon className="w-6 h-6 text-[#18181B]" />
            <span className="text-xs sm:text-sm font-bold text-[#18181B]">
              {t.badgeLang}
            </span>
          </button>
        </section>

        {/* 4. Bottom Scroll / Transition Cue */}
        <button
          type="button"
          onClick={() => onNavigateTab('letsbuild')}
          className="w-full rounded-2xl border-2 border-dashed border-[#F5D6C0] bg-[#FFF8F3]/60 hover:bg-[#FFF8F3] text-[#4B5563] hover:text-[#FF6B00] text-sm sm:text-base font-bold py-4 px-6 flex items-center justify-center gap-2.5 transition-all duration-150 cursor-pointer focus:outline-hidden"
        >
          <span>{t.scrollCta}</span>
          <ArrowDownIcon className="w-5 h-5 text-[#FF6B00]" />
        </button>

        {/* 5. Responsive "About letsBUILD" Section */}
        <section className="w-full bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-6 sm:p-8 lg:p-10 shadow-xs text-left flex flex-col gap-6 sm:gap-8">
          {/* Top Pill, Title & Story */}
          <div className="flex flex-col gap-3 sm:gap-4 max-w-4xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/20">
                {t.aboutPill}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#18181B] tracking-tight leading-tight">
              {t.aboutHeading}
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
              {t.aboutStory}
            </p>
          </div>

          {/* 3-Column Pillar Grid */}
          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {/* Pillar 1: Clarity Before Construction */}
            <div className="bg-white rounded-2xl border border-[#F5D6C0] p-5 sm:p-6 flex flex-col gap-3 shadow-2xs hover:border-[#FF6B00]/40 transition-all">
              <div className="w-11 h-11 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center text-[#FF6B00] shrink-0">
                <TapeRulerIcon className="w-5 h-5 text-[#FF6B00]" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#18181B]">
                {t.pillar1Title}
              </h3>
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                {t.pillar1Desc}
              </p>
            </div>

            {/* Pillar 2: Direct Local Craftsmanship */}
            <div className="bg-white rounded-2xl border border-[#F5D6C0] p-5 sm:p-6 flex flex-col gap-3 shadow-2xs hover:border-[#FF6B00]/40 transition-all">
              <div className="w-11 h-11 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center text-[#FF6B00] shrink-0">
                <HammerIcon className="w-5 h-5 text-[#FF6B00]" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#18181B]">
                {t.pillar2Title}
              </h3>
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                {t.pillar2Desc}
              </p>
            </div>

            {/* Pillar 3: 100% Consent-First Privacy */}
            <div className="bg-white rounded-2xl border border-[#F5D6C0] p-5 sm:p-6 flex flex-col gap-3 shadow-2xs hover:border-[#FF6B00]/40 transition-all">
              <div className="w-11 h-11 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center text-[#FF6B00] shrink-0">
                <ShieldCheckIcon className="w-5 h-5 text-[#FF6B00]" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#18181B]">
                {t.pillar3Title}
              </h3>
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                {t.pillar3Desc}
              </p>
            </div>
          </div>

          {/* Closing Action & Footer Strip */}
          <div className="pt-4 sm:pt-6 border-t border-[#F5D6C0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <span className="text-xs sm:text-sm font-medium text-[#6B7280] flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[#10B981]"></span>
              {t.aboutFooterTag}
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('letsbuild')}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer focus:outline-hidden"
            >
              <span>{t.aboutCtaBtn}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Explainer Modal: "How it works" */}
      {showHowItWorks && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-[#F5D6C0] p-6 sm:p-8 max-w-md w-full shadow-xl text-left animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-xl font-bold text-[#18181B] mb-4">
              {t.modalTitle}
            </h3>

            <div className="space-y-4 text-xs sm:text-sm text-[#4B5563] mb-6">
              <div className="p-3.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0]">
                <h4 className="font-bold text-[#18181B] mb-1 flex items-center gap-1.5">
                  <CheckmarkIcon className="w-3.5 h-3.5 text-[#FF6B00]" />
                  {t.step1Title}
                </h4>
                <p>{t.step1Desc}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0]">
                <h4 className="font-bold text-[#18181B] mb-1 flex items-center gap-1.5">
                  <CheckmarkIcon className="w-3.5 h-3.5 text-[#FF6B00]" />
                  {t.step2Title}
                </h4>
                <p>{t.step2Desc}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0]">
                <h4 className="font-bold text-[#18181B] mb-1 flex items-center gap-1.5">
                  <CheckmarkIcon className="w-3.5 h-3.5 text-[#FF6B00]" />
                  {t.step3Title}
                </h4>
                <p>{t.step3Desc}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHowItWorks(false)}
              className="w-full py-3 rounded-2xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm shadow-sm transition-colors focus:outline-hidden"
            >
              {t.closeBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
