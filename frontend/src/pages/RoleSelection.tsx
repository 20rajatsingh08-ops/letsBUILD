import React, { useState } from 'react';
import { RoleType, Language } from '../types';
import {
  HouseIcon,
  HammerIcon,
  CheckmarkIcon,
  ChevronRightIcon,
  ShieldCheckIcon,
  MapPinIcon,
} from '../components/Icons';

interface RoleSelectionProps {
  onSelectWorkspace: (role: RoleType) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export const RoleSelection: React.FC<RoleSelectionProps> = ({
  onSelectWorkspace,
  language,
  onLanguageChange,
}) => {
  const [selectedRole, setSelectedRole] = useState<RoleType>('homeowner');

  const content = {
    en: {
      badge: 'Namaste • Welcome',
      heading: 'Choose One',
      subheading: 'Tell us who you are so we can shape the right workspace for you.',
      homeowner: {
        title: 'Homeowner',
        desc: 'Plan your home, get AI estimates & meet trusted locals.',
        cta: 'Enter workspace →',
        selectedBadge: 'Selected',
      },
      builder: {
        title: 'Builder / Worker',
        desc: 'Showcase skill, get matched jobs near you.',
        tags: 'Mason • POP • Electrician • Carpenter',
        cta: 'Enter workspace →',
        selectedBadge: 'Selected',
      },
      trustBanner:
        'Consent-first matching. Workers only get contacted after they accept. No spam, no middlemen.',
      madeFor: 'Made for Indian homeowners',
    },
    hi: {
      badge: 'नमस्ते • स्वागत है',
      heading: 'एक चुनें',
      subheading: 'हमें बताएं कि आप कौन हैं ताकि हम आपके लिए सही कार्यक्षेत्र तैयार कर सकें।',
      homeowner: {
        title: 'गृहस्वामी (Homeowner)',
        desc: 'अपने घर की योजना बनाएं, AI अनुमान पाएं और विश्वसनीय स्थानीय लोगों से जुड़ें।',
        cta: 'कार्यक्षेत्र में प्रवेश करें →',
        selectedBadge: 'चयनित',
      },
      builder: {
        title: 'कारीगर / ठेकेदार (Builder / Worker)',
        desc: 'अपना हुनर दिखाएं, अपने नजदीक काम और ग्राहक पाएं।',
        tags: 'मिस्त्री • पीओपी • इलेक्ट्रीशियन • बढ़ई',
        cta: 'कार्यक्षेत्र में प्रवेश करें →',
        selectedBadge: 'चयनित',
      },
      trustBanner:
        'सहमति-आधारित मिलान। कारीगरों से संपर्क उनकी स्वीकृति के बाद ही किया जाता है। कोई स्पैम नहीं, कोई बिचौलिया नहीं।',
      madeFor: 'भारतीय गृहस्वामियों के लिए निर्मित',
    },
  }[language];

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col justify-between items-center py-8 sm:py-12 px-4 sm:px-6 select-none overflow-x-hidden">
      {/* Main Centered Container (Scaled Up Width) */}
      <main className="w-full max-w-md md:max-w-4xl lg:max-w-5xl flex flex-col items-center my-auto">
        {/* Header Section */}
        <header className="w-full flex flex-col items-center text-center mb-8 sm:mb-10">
          {/* Clean Typographic Brand Header */}
          <div className="mb-5 sm:mb-6 flex flex-col items-center">
            <div className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none mb-2">
              <span className="text-[#18181B]">lets</span>
              <span className="text-[#FF6B00]">BUILD</span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#6B7280] tracking-wider uppercase">
              {language === 'hi'
                ? 'स्मार्ट योजना बनाएं • आत्मविश्वास से निर्माण करें'
                : 'Plan Smarter. Build with Confidence.'}
            </p>
          </div>

          {/* Pill Badge */}
          <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#FFF8F3] border border-[#F5D6C0] text-[#FF6B00] text-xs sm:text-sm font-bold tracking-wide shadow-xs">
            {content.badge}
          </div>

          {/* Main Heading */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#18181B] tracking-tight mt-4 mb-2.5">
            {content.heading}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base lg:text-lg text-[#6B7280] max-w-md sm:max-w-lg leading-relaxed font-normal">
            {content.subheading}
          </p>
        </header>

        {/* Interactive Role Cards Grid: Stacks on mobile, 2-column side-by-side on md+ */}
        <section
          aria-label="Role selection options"
          className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7"
        >
          {/* Card 1: Homeowner */}
          <article
            onClick={() => setSelectedRole('homeowner')}
            className={`relative rounded-3xl p-5 sm:p-6 cursor-pointer transition-all duration-200 flex flex-col justify-between text-left ${
              selectedRole === 'homeowner'
                ? 'bg-[#FFF8F3] border-2 border-[#FF6B00] shadow-md shadow-orange-100/70 scale-[1.01]'
                : 'bg-[#FFF8F3]/50 border border-[#F5D6C0] hover:bg-[#FFF8F3] hover:border-orange-300'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                {/* Left Icon: Rounded square with house */}
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
                    selectedRole === 'homeowner'
                      ? 'bg-[#FF6B00] text-white shadow-sm'
                      : 'bg-[#FFFFFF] border border-[#F5D6C0] text-[#18181B]'
                  }`}
                >
                  <HouseIcon
                    className={`w-7 h-7 ${
                      selectedRole === 'homeowner' ? 'stroke-white' : 'stroke-[#18181B]'
                    }`}
                    isSelected={selectedRole === 'homeowner'}
                  />
                </div>

                {/* Right Selection Indicator */}
                <div className="flex items-center pt-1">
                  {selectedRole === 'homeowner' ? (
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#FF6B00] text-white flex items-center justify-center shadow-xs">
                      <CheckmarkIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-white stroke-[3.2]" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-gray-300 bg-white" />
                  )}
                </div>
              </div>

              {/* Card Title & Selected Pill Badge */}
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg sm:text-xl font-bold text-[#18181B]">
                  {content.homeowner.title}
                </h2>
                {selectedRole === 'homeowner' && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FF6B00] text-white">
                    {content.homeowner.selectedBadge}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed mb-4">
                {content.homeowner.desc}
              </p>
            </div>

            {/* CTA Link */}
            <div className="pt-2 border-t border-[#F5D6C0]/40">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectWorkspace('homeowner');
                }}
                className="text-xs sm:text-sm font-bold text-[#FF6B00] hover:text-[#EA580C] inline-flex items-center gap-1.5 transition-colors group focus:outline-hidden"
              >
                <span>{content.homeowner.cta}</span>
              </button>
            </div>
          </article>

          {/* Card 2: Builder / Worker */}
          <article
            onClick={() => setSelectedRole('builder')}
            className={`relative rounded-3xl p-5 sm:p-6 cursor-pointer transition-all duration-200 flex flex-col justify-between text-left ${
              selectedRole === 'builder'
                ? 'bg-[#FFF8F3] border-2 border-[#FF6B00] shadow-md shadow-orange-100/70 scale-[1.01]'
                : 'bg-[#FFF8F3]/50 border border-[#F5D6C0] hover:bg-[#FFF8F3] hover:border-orange-300'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                {/* Left Icon: Rounded square with hammer */}
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
                    selectedRole === 'builder'
                      ? 'bg-[#FF6B00] text-white shadow-sm'
                      : 'bg-[#FFFFFF] border border-[#F5D6C0] text-[#18181B]'
                  }`}
                >
                  <HammerIcon
                    className={`w-7 h-7 ${
                      selectedRole === 'builder' ? 'stroke-white' : 'stroke-[#18181B]'
                    }`}
                  />
                </div>

                {/* Right Selection Indicator */}
                <div className="flex items-center pt-1">
                  {selectedRole === 'builder' ? (
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#FF6B00] text-white flex items-center justify-center shadow-xs">
                      <CheckmarkIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-white stroke-[3.2]" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center">
                      <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                </div>
              </div>

              {/* Card Title & Selected Pill Badge */}
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg sm:text-xl font-bold text-[#18181B]">
                  {content.builder.title}
                </h2>
                {selectedRole === 'builder' && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FF6B00] text-white">
                    {content.builder.selectedBadge}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed mb-2">
                {content.builder.desc}
              </p>

              {/* Trade Tags */}
              <p className="text-[11px] sm:text-xs font-medium text-[#6B7280] tracking-wide mb-4">
                {content.builder.tags}
              </p>
            </div>

            {/* CTA Link */}
            <div className="pt-2 border-t border-[#F5D6C0]/40">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectWorkspace('builder');
                }}
                className="text-xs sm:text-sm font-bold text-[#FF6B00] hover:text-[#EA580C] inline-flex items-center gap-1.5 transition-colors group focus:outline-hidden"
              >
                <span>{content.builder.cta}</span>
              </button>
            </div>
          </article>
        </section>

        {/* Bottom Trust Banner */}
        <section className="w-full mt-6 sm:mt-8 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] p-4 flex items-start gap-3 shadow-2xs">
          <ShieldCheckIcon className="w-5 h-5 text-[#18181B] flex-shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed font-medium">
            {content.trustBanner}
          </p>
        </section>
      </main>

      {/* Footer: Localization and Language Toggle */}
      <footer className="w-full mt-8 pt-4 flex flex-col sm:flex-row items-center justify-center gap-2 text-xs sm:text-sm text-[#6B7280]">
        <div className="inline-flex items-center gap-1.5">
          <MapPinIcon className="w-4 h-4 text-[#6B7280]" />
          <span>{content.madeFor}</span>
          <span>•</span>
        </div>

        {/* Interactive Language Quick Toggle */}
        <div className="inline-flex items-center bg-[#FFF8F3] border border-[#F5D6C0] rounded-full p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onLanguageChange('hi')}
            className={`px-3 py-1 rounded-full transition-all duration-150 ${
              language === 'hi'
                ? 'bg-[#FF6B00] text-white shadow-2xs'
                : 'text-[#6B7280] hover:text-[#18181B]'
            }`}
          >
            Hindi (हिंदी)
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            className={`px-3 py-1 rounded-full transition-all duration-150 ${
              language === 'en'
                ? 'bg-[#FF6B00] text-white shadow-2xs'
                : 'text-[#6B7280] hover:text-[#18181B]'
            }`}
          >
            English
          </button>
        </div>
      </footer>
    </div>
  );
};
