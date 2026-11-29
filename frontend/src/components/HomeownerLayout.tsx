import React, { useState } from 'react';
import { Language, HomeownerTab, PlannerState } from '../types';
import { HomeownerHome } from '../pages/HomeownerHome';
import { LetsBuildPlanner } from '../pages/LetsBuildPlanner';
import { ConnectWorkers } from '../pages/ConnectWorkers';
import { LetsFindMatch } from '../pages/LetsFindMatch';
import { HomeownerProfileSettings } from '../pages/HomeownerProfileSettings';
import { isWeakNetworkMode, getPendingActionCount } from '../services/api';
import {
  HouseIcon,
  HammerIcon,
  UsersIcon,
  GalleryIcon,
  UserIcon,
  SettingIcon,
  BellIcon,
  SearchIcon,
  HardHatIcon,
} from './Icons';

interface HomeownerLayoutProps {
  onBackToRoleSelection: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export const HomeownerLayout: React.FC<HomeownerLayoutProps> = ({
  onBackToRoleSelection,
  language,
  onLanguageChange,
}) => {
  const [activeTab, setActiveTab] = useState<HomeownerTab>('home');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showNotificationToast, setShowNotificationToast] = useState(false);
  const [savedPlanner, setSavedPlanner] = useState<PlannerState>(() => ({
    plotSize: '30 × 40 ft • 1200 sq.ft',
    floors: 'Ground + 2 • 3 floors',
    budget: '₹40 – 45 Lakh',
    city: 'Whitefield, Bengaluru',
    timeline: '8–10 months',
    buildStyle: 'Modern Contemporary',
    isResearchComplete: true,
    feasibilityTitle: 'Feasibility',
    feasibilitySubtitle: 'G+2 allowed • Soil OK • Setbacks met',
    costRange: '₹45–55L',
    costSplit: 'Structure 60% • Labour 25% • Finish 15%',
    stagesCount: '4 stages',
    stagesList: 'Foundation | Structure | MEP | Finish',
    tradesCount: '7 trades',
    tradesSummary: 'Scratch Builder, Skilled Labour, POP + 4 more',
    scopeNote: 'Cost / scope note: 1200 sq.ft footprint (G+2). Foundation depth optimal for regional strata. POP + electrical can run parallel after slab 2.',
    structurePct: 60,
    labourPct: 25,
    finishPct: 15,
    recommendedTrades: [
      'Scratch Builder',
      'Skilled Labour',
      'POP',
      'Electrician',
      'Carpenter',
      'Plumbing',
      'Fabrication',
    ],
  }));

  const navItems: { id: HomeownerTab; label: string; labelHi: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', labelHi: 'होम', icon: <HouseIcon className="w-6 h-6 sm:w-7 sm:h-7" /> },
    { id: 'letsbuild', label: 'letsBUILD', labelHi: 'प्लानर', icon: <HammerIcon className="w-6 h-6 sm:w-7 sm:h-7" /> },
    { id: 'connect', label: 'Connect', labelHi: 'कारीगर', icon: <UsersIcon className="w-6 h-6 sm:w-7 sm:h-7" /> },
    { id: 'letsfind', label: 'letsfind', labelHi: 'डिज़ाइन', icon: <GalleryIcon className="w-6 h-6 sm:w-7 sm:h-7" /> },
    { id: 'profile', label: 'Profile', labelHi: 'प्रोफ़ाइल', icon: <UserIcon className="w-6 h-6 sm:w-7 sm:h-7" /> },
    { id: 'setting', label: 'Setting', labelHi: 'सेटिंग', icon: <SettingIcon className="w-6 h-6 sm:w-7 sm:h-7" /> },
  ];

  const handleApplyPlan = (plannerData: PlannerState) => {
    setSavedPlanner(plannerData);
  };

  const handleFindWorkers = (plannerData: PlannerState) => {
    setSavedPlanner(plannerData);
    setActiveTab('connect');
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex text-[#18181B] select-none overflow-x-hidden">
      {/* 1. Left Navigation Rail (Substantial & Scaled) */}
      <aside
        aria-label="Homeowner navigation rail"
        className="w-20 sm:w-24 md:w-28 lg:w-32 min-h-screen fixed top-0 left-0 bg-[#FFF8F3] border-r border-[#F5D6C0] flex flex-col justify-between items-center py-5 sm:py-6 z-30"
      >
        {/* Top: Brand Badge & Nav Items */}
        <div className="w-full flex flex-col items-center gap-6 sm:gap-7">
          {/* Top Brand Logo Button: Orange rounded square with solid black safety helmet */}
          <button
            type="button"
            onClick={onBackToRoleSelection}
            title="Click to return to Role Selection"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FF6B00] hover:bg-[#EA580C] flex items-center justify-center shadow-xs transition-transform duration-150 hover:scale-105 focus:outline-hidden cursor-pointer"
          >
            <HardHatIcon className="w-7 h-7 sm:w-8 sm:h-8 text-[#111111]" color="#111111" />
          </button>

          {/* Nav Items Stack */}
          <nav className="w-full flex flex-col items-center gap-3.5 sm:gap-4.5 px-2 sm:px-2.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full py-2.5 sm:py-3 px-1 sm:px-2 flex flex-col items-center justify-center rounded-2xl transition-all duration-150 focus:outline-hidden cursor-pointer ${
                    isActive
                      ? 'bg-[#FF6B00] text-white shadow-xs'
                      : 'text-[#18181B] hover:bg-[#F5D6C0]/40'
                  }`}
                >
                  <div className={isActive ? 'stroke-white text-white' : 'text-[#18181B]'}>
                    {item.icon}
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs md:text-sm font-semibold mt-1.5 tracking-tight leading-none ${
                      isActive ? 'text-white' : 'text-[#18181B]'
                    }`}
                  >
                    {language === 'hi' ? item.labelHi : item.label}
                  </span>
                  {/* Small white dot on active item */}
                  {isActive && (
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full mt-1.5" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Utility Bell Notification Button */}
        <div className="w-full flex justify-center pb-2">
          <button
            type="button"
            onClick={() => setShowNotificationToast(!showNotificationToast)}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white hover:bg-white/80 border border-[#F5D6C0] text-[#18181B] flex items-center justify-center shadow-2xs transition-transform duration-150 hover:scale-105 focus:outline-hidden cursor-pointer"
            title="Notifications & Audit"
          >
            <BellIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#18181B]" />
          </button>
        </div>
      </aside>

      {/* 2. Main Workspace Content Area (Offset by Scaled Rail Width) */}
      <div className="pl-20 sm:pl-24 md:pl-28 lg:pl-32 w-full min-h-screen flex flex-col bg-[#FFFFFF] overflow-x-hidden">
        {/* Top Header Bar */}
        <header className="w-full sticky top-0 bg-white/95 backdrop-blur-xs border-b border-[#F5D6C0]/60 px-5 sm:px-8 lg:px-12 py-3.5 sm:py-4 flex items-center justify-between z-20">
          {/* Left: Clean Screen Title & Subtitle */}
          <div className="flex flex-col text-left">
            {activeTab === 'home' && (
              <>
                <span className="text-lg sm:text-xl md:text-2xl font-bold text-[#18181B] leading-tight">
                  {language === 'hi' ? 'होम' : 'Home'}
                </span>
                <span className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                  {language === 'hi' ? 'आपका निर्माण डैशबोर्ड' : 'Your construction dashboard'}
                </span>
              </>
            )}
            {activeTab === 'letsbuild' && (
              <>
                <span className="text-lg sm:text-xl md:text-2xl font-bold text-[#18181B] leading-tight">
                  letsBUILD Planner
                </span>
                <span className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                  {language === 'hi' ? 'नए घर निर्माताओं के लिए AI रिसर्च' : 'AI research for first-time builders'}
                </span>
              </>
            )}
            {activeTab === 'connect' && (
              <>
                <span className="text-lg sm:text-xl md:text-2xl font-bold text-[#18181B] leading-tight">
                  Connect
                </span>
                <span className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                  {savedPlanner
                    ? `${savedPlanner.tradesCount} from your ${savedPlanner.floors.includes('Ground + 2') ? 'G+2' : 'custom'} plan`
                    : language === 'hi'
                    ? 'आपके G+2 प्लान से 6 ट्रेड्स'
                    : '6 trades from your G+2 plan'}
                </span>
              </>
            )}
            {activeTab === 'letsfind' && (
              <>
                <span className="text-lg sm:text-xl md:text-2xl font-bold text-[#18181B] leading-tight">
                  letsfind
                </span>
                <span className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                  {language === 'hi' ? 'अपनी पसंदीदा फ़ोटो से घर बनाएं' : 'Build from a photo you love'}
                </span>
              </>
            )}
            {(activeTab === 'profile' || activeTab === 'setting') && (
              <>
                <span className="text-lg sm:text-xl md:text-2xl font-bold text-[#18181B] leading-tight">
                  {language === 'hi' ? 'प्रोफ़ाइल और सेटिंग्स' : 'Profile & Settings'}
                </span>
                <span className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                  {language === 'hi' ? 'आपके घर, भाषा और गोपनीयता' : 'Your homes, language, privacy'}
                </span>
              </>
            )}
          </div>

          {/* Right: Weak-Network / Offline Indicator & Circular Search Button */}
          <div className="flex items-center gap-2.5">
            {(isWeakNetworkMode() || getPendingActionCount() > 0) && (
              <button
                type="button"
                onClick={() => setActiveTab('setting')}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#FFF8F3] border border-[#F5D6C0] text-[#FF6B00] hover:bg-[#F5D6C0]/40 transition-colors cursor-pointer"
                title="Click to view Weak Network / Offline Queue settings"
              >
                <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse" />
                <span>
                  {isWeakNetworkMode() ? 'Offline Mode' : 'Queue'}
                  {getPendingActionCount() > 0 ? ` (${getPendingActionCount()})` : ''}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSearchModal(true)}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white hover:bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] flex items-center justify-center shadow-2xs transition-colors focus:outline-hidden cursor-pointer"
              title="Search plans, materials & trades"
            >
              <SearchIcon className="w-5 h-5 text-[#18181B]" />
            </button>
          </div>
        </header>

        {/* Active Tab View Rendering */}
        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {/* Tab 1: Home View */}
          {activeTab === 'home' && (
            <HomeownerHome
              onNavigateTab={setActiveTab}
              language={language}
              onLanguageChange={onLanguageChange}
            />
          )}

          {/* Tab 2: letsBUILD Planner View */}
          {activeTab === 'letsbuild' && (
            <LetsBuildPlanner
              appliedPlan={savedPlanner}
              onApplyPlan={handleApplyPlan}
              onFindWorkers={handleFindWorkers}
              language={language}
            />
          )}

          {/* Tab 3: Connect Local Trades (Consumes planner context) */}
          {activeTab === 'connect' && (
            <ConnectWorkers
              plannerContext={savedPlanner}
              language={language}
            />
          )}

          {/* Tab 4: letsfind Visual Gallery & Craft Match */}
          {activeTab === 'letsfind' && (
            <LetsFindMatch
              language={language}
            />
          )}

          {/* Tab 5 & 6: Profile & Settings Screen */}
          {(activeTab === 'profile' || activeTab === 'setting') && (
            <HomeownerProfileSettings
              language={language}
              onLanguageChange={onLanguageChange}
              savedPlanner={savedPlanner}
              onNavigateToTab={setActiveTab}
              onBackToRoleSelection={onBackToRoleSelection}
              initialSection={activeTab === 'setting' ? 'setting' : 'profile'}
            />
          )}
        </main>
      </div>

      {/* Quick Search Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-[#F5D6C0] p-6 max-w-md w-full shadow-xl text-left">
            <h3 className="text-lg font-bold text-[#18181B] mb-3">
              Search letsBUILD
            </h3>
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Search trades, materials, stage estimates..."
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] text-xs sm:text-sm text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSearchModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {showNotificationToast && (
        <aside
          aria-label="Audit Notification"
          className="fixed bottom-6 left-20 sm:left-24 lg:left-28 bg-[#FFF8F3] border border-[#F5D6C0] rounded-2xl p-4 shadow-lg max-w-xs z-50 animate-in slide-in-from-bottom-2 text-left"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-[#18181B]">Notification & Audit</span>
            <button
              type="button"
              onClick={() => setShowNotificationToast(false)}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          <p className="text-[11px] text-[#4B5563] leading-normal">
            No pending alerts. All worker consents and audit records are saved securely in your workspace.
          </p>
        </aside>
      )}
    </div>
  );
};
