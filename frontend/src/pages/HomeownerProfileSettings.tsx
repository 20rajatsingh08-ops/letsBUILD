import React, { useState, useEffect, useRef } from 'react';
import {
  Language,
  HomeownerTab,
  PlannerState,
  SavedPlotProject,
  ConsentPreferences,
  HomeownerProfileData,
} from '../types';
import {
  PencilIcon,
  FolderIcon,
  FoldedMapIcon,
  ChevronRightIcon,
  ShieldCheckIcon,
  SettingIcon,
  TranslateIcon,
  BellIcon,
  MapPinIcon,
  HelpCircleIcon,
  TrashIcon,
  CheckmarkIcon,
  CloudUploadIcon,
} from '../components/Icons';
import {
  submitConsentActionApi,
  fetchConsentAuditApi,
  getQueuedActions,
  flushOfflineQueue,
  isWeakNetworkMode,
  setWeakNetworkMode,
  type QueuedAction,
} from '../services/api';
import priyaAvatar from '../assets/priya-sharma.jpg';

interface HomeownerProfileSettingsProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  savedPlanner: PlannerState | null;
  onNavigateToTab: (tab: HomeownerTab) => void;
  onBackToRoleSelection: () => void;
  initialSection?: 'profile' | 'setting';
}

const CITY_OPTIONS = [
  'Bengaluru',
  'Delhi NCR',
  'Hyderabad',
  'Pune',
  'Mumbai',
  'Chennai',
];

export const HomeownerProfileSettings: React.FC<HomeownerProfileSettingsProps> = ({
  language,
  onLanguageChange,
  savedPlanner,
  onNavigateToTab,
  onBackToRoleSelection,
  initialSection = 'profile',
}) => {
  const isHindi = language === 'hi';
  const settingsSectionRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // 1. Synthetic Profile State (Zero Real PII)
  const [profile, setProfile] = useState<HomeownerProfileData>({
    name: 'Priya Sharma',
    locality: 'Whitefield, Bengaluru',
    languages: 'Hindi + English',
    isPhoneVerified: true,
    mode: 'self',
  });

  // 2. Saved Plots / Projects (Synced with PlannerState)
  const [plots, setPlots] = useState<SavedPlotProject[]>([
    {
      id: 'plot-1',
      title: savedPlanner?.plotSize
        ? `${savedPlanner.plotSize} • ${savedPlanner.city || 'Whitefield'} Plot A`
        : '30×40 • Whitefield Plot A',
      subtitle: savedPlanner?.costRange
        ? `${savedPlanner.floors || 'G+2'} plan • ${savedPlanner.costRange} • ${savedPlanner.recommendedTrades.length || 6} trades matched`
        : 'G+2 plan • ₹38–44L • 6 trades matched',
      progressPct: 65,
      plotDimensions: savedPlanner?.plotSize || '30×40',
      planType: savedPlanner?.floors || 'G+2',
      costRange: savedPlanner?.costRange || '₹38–44L',
      tradesMatched: savedPlanner?.recommendedTrades.length || 6,
    },
  ]);

  // 3. Compulsory Privacy & Consent Preferences
  const [consent, setConsent] = useState<ConsentPreferences>({
    strictConsentFirst: true,
    shareConsentedNumber: true,
    aiImproveWithPhotos: false,
  });

  // Offline / Weak-Network & Consent Audit Trail State
  const [weakNetworkEnabled, setWeakNetworkEnabled] = useState<boolean>(() => isWeakNetworkMode());
  const [queuedActions, setQueuedActions] = useState<QueuedAction[]>(() => getQueuedActions());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [workerConsentStates, setWorkerConsentStates] = useState<Record<string, boolean>>({
    'w-01': true,
    'w-02': true,
  });
  const [auditLogEntries, setAuditLogEntries] = useState<
    Array<{
      entry_id: string;
      timestamp: string;
      subject_id: string;
      subject_name?: string;
      action: string;
      actor_role: string;
      contact_unlocked: boolean;
      status: string;
      reason?: string;
    }>
  >([]);

  // 4. App Settings State
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [currentCityIndex, setCurrentCityIndex] = useState(0);

  // 5. Interactive Modals & Banners
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Edit Profile Form State
  const [editName, setEditName] = useState(profile.name);
  const [editLocality, setEditLocality] = useState(profile.locality);
  const [editMode, setEditMode] = useState<'self' | 'assisted'>(profile.mode);

  // Load Initial Consent Audit Trail and Sync State on Mount
  useEffect(() => {
    let isMounted = true;
    fetchConsentAuditApi().then((res) => {
      if (isMounted) {
        if (res.audit_trail) {
          setAuditLogEntries(res.audit_trail);
        }
        if (res.consent_states) {
          setWorkerConsentStates(res.consent_states);
        }
      }
    }).catch(() => {
      // Fallback already provided in API service
    });
    setQueuedActions(getQueuedActions());
    setWeakNetworkEnabled(isWeakNetworkMode());
    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-scroll on initialSection change
  useEffect(() => {
    if (initialSection === 'setting' && settingsSectionRef.current) {
      settingsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [initialSection]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleConsent = async (key: keyof ConsentPreferences) => {
    const nextVal = !consent[key];
    const nextConsent = { ...consent, [key]: nextVal };
    setConsent(nextConsent);
    const statusText = nextVal ? 'ENABLED' : 'DISABLED';

    try {
      const res = await submitConsentActionApi({
        subject_id: `privacy_${key}`,
        action: nextVal ? 'grant' : 'withdraw',
        actor_role: 'homeowner',
        reason: `Privacy toggle ${key} set to ${statusText}`,
      });

      const newEntry = {
        entry_id: res.entry_id,
        timestamp: res.timestamp,
        subject_id: res.subject_id,
        subject_name: res.subject_name || key,
        action: res.action,
        actor_role: res.actor_role,
        contact_unlocked: res.contact_unlocked,
        status: res.status,
        reason: res.reason,
      };
      setAuditLogEntries((prev) => [newEntry, ...prev.filter((e) => e.entry_id !== res.entry_id)]);
      setQueuedActions(getQueuedActions());

      triggerToast(
        isHindi
          ? `गोपनीयता प्राथमिकता अपडेट: ${key} -> ${statusText}`
          : `Privacy preference updated: ${key} -> ${statusText}`
      );
    } catch {
      triggerToast(`Privacy preference updated locally: ${key} -> ${statusText}`);
    }
  };

  const handleResetPhotos = async () => {
    setConsent((prev) => ({ ...prev, aiImproveWithPhotos: false }));
    try {
      const res = await submitConsentActionApi({
        subject_id: 'privacy_aiImproveWithPhotos',
        action: 'withdraw',
        actor_role: 'homeowner',
        reason: 'User reset photo reference cache & AI training consent',
      });
      const newEntry = {
        entry_id: res.entry_id,
        timestamp: res.timestamp,
        subject_id: res.subject_id,
        subject_name: res.subject_name || 'aiImproveWithPhotos',
        action: res.action,
        actor_role: res.actor_role,
        contact_unlocked: res.contact_unlocked,
        status: res.status,
        reason: res.reason,
      };
      setAuditLogEntries((prev) => [newEntry, ...prev.filter((e) => e.entry_id !== res.entry_id)]);
      setQueuedActions(getQueuedActions());
    } catch {
      // Graceful local reset
    }
    triggerToast(
      isHindi
        ? 'फ़ोटो संदर्भ और AI मैचिंग डेटा सुरक्षित रूप से रीसेट कर दिया गया।'
        : 'Photo reference cache & AI matching embeddings cleared successfully.'
    );
  };

  const handleRevokeWorkerConsent = async (subjectId: string, subjectName: string) => {
    try {
      const res = await submitConsentActionApi({
        subject_id: subjectId,
        action: 'withdraw',
        actor_role: 'homeowner',
        reason: `Consent revoked by homeowner for ${subjectName}`,
      });
      setWorkerConsentStates((prev) => ({ ...prev, [subjectId]: false }));
      const newEntry = {
        entry_id: res.entry_id,
        timestamp: res.timestamp,
        subject_id: res.subject_id,
        subject_name: res.subject_name || subjectName,
        action: res.action,
        actor_role: res.actor_role,
        contact_unlocked: res.contact_unlocked,
        status: res.status,
        reason: res.reason,
      };
      setAuditLogEntries((prev) => [newEntry, ...prev.filter((e) => e.entry_id !== res.entry_id)]);
      setQueuedActions(getQueuedActions());
      triggerToast(
        isHindi
          ? `${subjectName} के लिए सहमति वापस ली गई। संपर्क तुरंत पुनः मास्क किया गया।`
          : `Consent revoked for ${subjectName}. Contact details immediately re-masked.`
      );
    } catch {
      setWorkerConsentStates((prev) => ({ ...prev, [subjectId]: false }));
      triggerToast(`Consent revoked locally for ${subjectName}`);
    }
  };

  const handleToggleWeakNetwork = () => {
    const next = !weakNetworkEnabled;
    setWeakNetworkMode(next);
    setWeakNetworkEnabled(next);
    setQueuedActions(getQueuedActions());
    triggerToast(
      next
        ? (isHindi ? 'कमज़ोर नेटवर्क मोड सक्रिय किया गया (ऑफलाइन कतार सक्रिय)' : 'Weak network mode enabled (offline queue active)')
        : (isHindi ? 'कमज़ोर नेटवर्क मोड बंद किया गया' : 'Weak network mode disabled')
    );
  };

  const handleFlushQueue = async () => {
    setIsSyncing(true);
    try {
      const summary = await flushOfflineQueue();
      setQueuedActions(getQueuedActions());
      const auditRes = await fetchConsentAuditApi();
      if (auditRes.audit_trail) {
        setAuditLogEntries(auditRes.audit_trail);
      }
      triggerToast(
        isHindi
          ? `${summary.syncedCount} क्रियाएं सफलतापूर्वक सिंक हुईं (${summary.remainingCount} शेष)`
          : `Synced ${summary.syncedCount} queued action(s) (${summary.remainingCount} remaining)`
      );
    } catch {
      triggerToast('Failed to sync offline queue');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCycleCity = () => {
    const nextIdx = (currentCityIndex + 1) % CITY_OPTIONS.length;
    setCurrentCityIndex(nextIdx);
    const newCity = CITY_OPTIONS[nextIdx];
    setProfile((prev) => ({
      ...prev,
      locality: `${prev.locality.split(',')[0].trim()}, ${newCity}`,
    }));
    triggerToast(`City updated to ${newCity}`);
  };

  const handleAddPlot = () => {
    if (plots.length >= 3) {
      triggerToast('Demo plot limit reached. Opening letsBUILD Planner to customize.');
      onNavigateToTab('letsbuild');
      return;
    }
    const newPlotNum = plots.length + 1;
    const newPlot: SavedPlotProject = {
      id: `plot-${Date.now()}`,
      title: `30×50 • Sarjapur Plot ${String.fromCharCode(64 + newPlotNum)}`,
      subtitle: 'Duplex G+1 • ₹32–36L • 5 trades matched',
      progressPct: 40,
      plotDimensions: '30×50',
      planType: 'G+1',
      costRange: '₹32–36L',
      tradesMatched: 5,
    };
    setPlots((prev) => [...prev, newPlot]);
    triggerToast(`Added ${newPlot.title} to saved projects!`);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile({
      ...profile,
      name: editName.trim() || 'Priya Sharma',
      locality: editLocality.trim() || 'Whitefield, Bengaluru',
      mode: editMode,
    });
    setShowEditProfileModal(false);
    triggerToast(isHindi ? 'प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई।' : 'Profile details updated.');
  };

  return (
    <div ref={topRef} className="w-full min-h-screen bg-[#FFFFFF] flex flex-col text-[#18181B] pb-16 select-none">
      {/* Expanded Fluid Content Container (~5-10% Side Gaps) */}
      <main className="w-[94%] sm:w-[92%] lg:w-[90%] max-w-[1600px] mx-auto py-2 sm:py-4 flex flex-col gap-6 sm:gap-8 pb-16">
        {/* Toast Alert Banner */}
        {toastMessage && (
          <div className="bg-[#18181B] text-white text-xs sm:text-sm font-medium px-5 py-3 rounded-2xl shadow-md flex items-center justify-between animate-in fade-in slide-in-from-top-2">
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-gray-400 hover:text-white font-bold ml-3 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* 2-Column Responsive Grid on Desktop */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column (6 Cols on Desktop): Profile Summary + Saved Plots */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* 3. Profile Summary Card (Matching 06ProfileSettings.png) */}
            <section
              aria-label="Profile summary"
              className="w-full bg-[#FFF8F3] border border-[#F5D6C0] rounded-3xl p-6 sm:p-7 shadow-xs flex items-center justify-between gap-5"
            >
              <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                {/* Portrait Image */}
                <div className="relative shrink-0">
                  <img
                    src={priyaAvatar}
                    alt={profile.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover shadow-2xs border border-[#F5D6C0]/80"
                  />
                </div>

                {/* Profile Info */}
                <div className="min-w-0">
                  <h2 className="text-xl sm:text-2xl font-black text-[#18181B] truncate tracking-tight">
                    {profile.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4B5563] mt-1 truncate">
                    {profile.locality} • {profile.languages}
                  </p>

                  {/* Badges Row */}
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <span className="inline-flex items-center gap-1 bg-[#DCFCE7] text-[#166534] text-xs font-semibold px-3 py-1 rounded-full border border-[#BBF7D0]">
                      <CheckmarkIcon className="w-3.5 h-3.5 text-[#166534]" />
                      {isHindi ? 'फ़ोन सत्यापित' : 'Phone verified'}
                    </span>

                    <span className="inline-flex items-center bg-white text-[#18181B] text-xs font-semibold px-3 py-1 rounded-full border border-[#F5D6C0]">
                      {isHindi
                        ? `मालिक • ${plots.length} प्लॉट`
                        : `Owner • ${plots.length} plot${plots.length > 1 ? 's' : ''}`}
                    </span>

                    <span className="inline-flex items-center bg-[#FFF8F3] text-[#D96B27] text-xs font-semibold px-3 py-1 rounded-full border border-[#F5D6C0]">
                      {profile.mode === 'self'
                        ? isHindi
                          ? 'सेल्फ मोड'
                          : 'Self Mode'
                        : isHindi
                        ? 'असिस्टेड मोड'
                        : 'Assisted Mode'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Edit Button */}
              <button
                type="button"
                onClick={() => {
                  setEditName(profile.name);
                  setEditLocality(profile.locality);
                  setEditMode(profile.mode);
                  setShowEditProfileModal(true);
                }}
                className="w-12 h-12 rounded-2xl bg-white hover:bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] flex items-center justify-center shrink-0 shadow-2xs hover:scale-105 transition-all focus:outline-hidden cursor-pointer"
                title="Edit profile"
              >
                <PencilIcon className="w-5 h-5 text-[#18181B]" />
              </button>
            </section>

            {/* 4. Saved Plots / Projects Section */}
            <section aria-label="Saved plots and projects" className="w-full flex flex-col gap-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-[#18181B] flex items-center gap-2.5">
                  <FolderIcon className="w-5 h-5 text-[#18181B]" />
                  <span>{isHindi ? 'सहेजे गए प्लॉट / प्रोजेक्ट्स' : 'Saved plots / projects'}</span>
                </h3>
                <span className="text-xs sm:text-sm text-[#6B7280] font-semibold">
                  {plots.length} {isHindi ? 'प्रोजेक्ट' : 'active'}
                </span>
              </div>

              {/* Saved Plot Cards Stack */}
              <div className="flex flex-col gap-3.5">
                {plots.map((plot) => (
                  <div
                    key={plot.id}
                    onClick={() => onNavigateToTab('letsbuild')}
                    className="w-full bg-white hover:bg-[#FFF8F3]/40 border border-[#F5D6C0] rounded-3xl p-5 sm:p-6 shadow-xs flex items-center justify-between gap-4 transition-all hover:border-[#FF6B00] cursor-pointer group"
                  >
                    {/* Left Dark Map Icon */}
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#18181B] flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                      <FoldedMapIcon className="w-6 h-6 sm:w-7 sm:h-7 text-[#FF6B00]" />
                    </div>

                    {/* Middle Info & Progress Bar */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-base sm:text-lg font-bold text-[#18181B] truncate">
                          {plot.title}
                        </h4>
                      </div>
                      <p className="text-xs sm:text-sm text-[#6B7280] mt-1 truncate">
                        {plot.subtitle}
                      </p>

                      {/* Orange Segmented Progress Bar */}
                      <div className="w-full max-w-sm h-2.5 bg-[#F3F4F6] rounded-full overflow-hidden mt-3">
                        <div
                          className="h-full bg-[#FF6B00] rounded-full transition-all duration-300"
                          style={{ width: `${plot.progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Right Chevron Button */}
                    <div className="text-[#18181B] group-hover:text-[#FF6B00] group-hover:translate-x-1 transition-all p-1">
                      <ChevronRightIcon className="w-6 h-6" />
                    </div>
                  </div>
                ))}

                {/* "+ Add another plot" Button */}
                <button
                  type="button"
                  onClick={handleAddPlot}
                  className="w-full py-4 px-5 rounded-2xl border-2 border-dashed border-[#F5D6C0] hover:border-[#FF6B00] bg-transparent hover:bg-[#FFF8F3]/60 text-[#FF6B00] font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                >
                  <span className="text-lg leading-none">+</span>
                  <span>{isHindi ? 'नया प्लॉट जोड़ें' : 'Add another plot'}</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right Column (6 Cols on Desktop): Consent Preferences + Settings */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* 5. Consent Preferences Section (Compulsory Privacy Pillar) */}
            <section
              id="consent-section"
              aria-label="Consent preferences"
              className="w-full flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-[#18181B] flex items-center gap-2.5">
                  <ShieldCheckIcon className="w-5 h-5 text-[#18181B]" />
                  <span>{isHindi ? 'गोपनीयता और सहमति' : 'Consent preferences'}</span>
                </h3>
                <span className="text-xs font-bold text-[#166534] bg-[#DCFCE7] px-2.5 py-1 rounded-full border border-[#BBF7D0]">
                  {isHindi ? 'सहमति-प्रथम' : 'Strict Privacy'}
                </span>
              </div>

              {/* Preferences Group Card */}
              <div className="w-full bg-white border border-[#F5D6C0] rounded-3xl overflow-hidden divide-y divide-[#F5D6C0]/50 shadow-xs">
                {/* Toggle 1: Contact after Connect */}
                <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                  <div className="min-w-0 pr-2">
                    <h4 className="text-sm sm:text-base font-bold text-[#18181B] leading-snug">
                      {isHindi
                        ? 'कारीगर केवल "Connect" दबाने के बाद ही संपर्क कर सकते हैं'
                        : 'Workers contact me only after I tap Connect'}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
                      {isHindi
                        ? 'सख्त सहमति-प्रथम • अनुशंसित'
                        : 'Strict consent-first • recommended'}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={consent.strictConsentFirst}
                    onClick={() => handleToggleConsent('strictConsentFirst')}
                    className={`w-14 h-7 sm:w-15 sm:h-8 rounded-full transition-colors relative shrink-0 focus:outline-hidden cursor-pointer ${
                      consent.strictConsentFirst ? 'bg-[#FF6B00]' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 sm:w-7 sm:h-7 bg-white rounded-full absolute top-0.5 transition-transform shadow-xs ${
                        consent.strictConsentFirst ? 'left-7 sm:left-7.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* Toggle 2: Share Number with Matched Workers */}
                <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                  <div className="min-w-0 pr-2">
                    <h4 className="text-sm sm:text-base font-bold text-[#18181B] leading-snug">
                      {isHindi
                        ? 'सहमति वाले कारीगरों के साथ मेरा नंबर साझा करें'
                        : 'Share my number with matched workers'}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
                      {isHindi ? 'केवल सहमत ट्रेडों के लिए' : 'Only consented trades'}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={consent.shareConsentedNumber}
                    onClick={() => handleToggleConsent('shareConsentedNumber')}
                    className={`w-14 h-7 sm:w-15 sm:h-8 rounded-full transition-colors relative shrink-0 focus:outline-hidden cursor-pointer ${
                      consent.shareConsentedNumber ? 'bg-[#FF6B00]' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 sm:w-7 sm:h-7 bg-white rounded-full absolute top-0.5 transition-transform shadow-xs ${
                        consent.shareConsentedNumber ? 'left-7 sm:left-7.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>

                {/* Toggle 3: AI photo usage + Quick Reset */}
                <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                  <div className="min-w-0 pr-2">
                    <h4 className="text-sm sm:text-base font-bold text-[#18181B] leading-snug">
                      {isHindi
                        ? 'AI मैच सुधारने के लिए मेरी फ़ोटो का उपयोग कर सकता है'
                        : 'AI use my photos to improve matches'}
                    </h4>
                    <div className="flex items-center gap-2.5 mt-1">
                      <p className="text-xs sm:text-sm text-[#6B7280]">
                        {isHindi ? 'आप कभी भी हटा सकते हैं' : 'You can delete anytime'}
                      </p>
                      <button
                        type="button"
                        onClick={handleResetPhotos}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        <TrashIcon className="w-3.5 h-3.5 text-rose-600" />
                        <span>{isHindi ? 'हटाएं / रीसेट' : 'Delete / Reset'}</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={consent.aiImproveWithPhotos}
                    onClick={() => handleToggleConsent('aiImproveWithPhotos')}
                    className={`w-14 h-7 sm:w-15 sm:h-8 rounded-full transition-colors relative shrink-0 focus:outline-hidden cursor-pointer ${
                      consent.aiImproveWithPhotos ? 'bg-[#FF6B00]' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 sm:w-7 sm:h-7 bg-white rounded-full absolute top-0.5 transition-transform shadow-xs ${
                        consent.aiImproveWithPhotos ? 'left-7 sm:left-7.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Active Worker Contact Consents Card */}
              <div className="w-full bg-white border border-[#F5D6C0] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheckIcon className="w-4 h-4 text-[#FF6B00]" />
                    <h4 className="text-xs sm:text-sm font-bold text-[#18181B]">
                      {isHindi ? 'सक्रिय कारीगर संपर्क अनुमतियां' : 'Active Worker Contact Consents'}
                    </h4>
                  </div>
                  <span className="text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full border border-[#BBF7D0]">
                    {Object.values(workerConsentStates).filter(Boolean).length} {isHindi ? 'सक्रिय' : 'Consented'}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B7280]">
                  {isHindi
                    ? 'सहमति वापस लेने पर कारीगर का संपर्क तुरंत पुनः मास्क और लॉक हो जाता है।'
                    : 'Withdrawing consent immediately locks contact preview and resets details to masked tokens (+91 ••••• ••xxx).'}
                </p>

                <div className="flex flex-col gap-2.5">
                  {[
                    { id: 'w-01', name: 'Rameshwar Yadav', trade: 'Scratch Builder / Mason', masked: '+91 ••••• ••210' },
                    { id: 'w-02', name: 'Suresh Mistri', trade: 'Scratch Builder / Mason', masked: '+91 ••••• ••844' },
                  ].map((worker) => {
                    const isConsented = workerConsentStates[worker.id] !== false;
                    return (
                      <div
                        key={worker.id}
                        className="p-3 sm:p-3.5 rounded-2xl bg-[#FFF8F3]/70 border border-[#F5D6C0] flex items-center justify-between gap-3 text-left"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-[#18181B] truncate">
                              {worker.name}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                isConsented
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-800 border border-rose-200'
                              }`}
                            >
                              {isConsented ? 'Consent Active' : 'Consent Withdrawn'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#6B7280] font-mono mt-0.5">
                            {isConsented ? `${worker.trade} • ${worker.masked.replace('•••••', '98451')}` : `${worker.trade} • ${worker.masked}`}
                          </p>
                        </div>

                        <div>
                          {isConsented ? (
                            <button
                              type="button"
                              onClick={() => handleRevokeWorkerConsent(worker.id, worker.name)}
                              className="text-xs font-bold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap shadow-2xs"
                            >
                              {isHindi ? 'सहमति वापस लें' : 'Withdraw Consent'}
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1.5 rounded-xl whitespace-nowrap">
                              {isHindi ? 'मास्क किया गया' : 'Locked & Masked'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Verified Consent Audit Trail Card */}
              <div className="w-full bg-[#FFF8F3]/60 border border-[#F5D6C0] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheckIcon className="w-4 h-4 text-[#FF6B00]" />
                    <h4 className="text-xs sm:text-sm font-bold text-[#18181B]">
                      {isHindi ? 'प्रमाणित सहमति ऑडिट लॉग' : 'Verified Consent Audit Log'}
                    </h4>
                  </div>
                  <span className="text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded-full border border-[#BBF7D0]">
                    {auditLogEntries.length} {isHindi ? 'प्रविष्टियां' : 'records'}
                  </span>
                </div>

                <p className="text-[11px] text-[#6B7280]">
                  {isHindi
                    ? 'प्रत्येक संपर्क अनब्लॉक और सहमति परिवर्तन क्रिप्टोग्राफ़िक रूप से रिकॉर्ड किया जाता है।'
                    : 'All contact unlocks & consent changes are strictly timestamped with masked PII protection.'}
                </p>

                <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
                  {auditLogEntries.length === 0 ? (
                    <p className="text-[11px] text-gray-400 italic py-2">
                      {isHindi ? 'कोई ऑडिट प्रविष्टि नहीं' : 'No audit entries recorded yet.'}
                    </p>
                  ) : (
                    auditLogEntries.slice(0, 8).map((entry) => (
                      <div
                        key={entry.entry_id}
                        className={`rounded-2xl p-3 flex items-center justify-between gap-3 text-left border ${
                          entry.action === 'withdraw'
                            ? 'bg-rose-50/60 border-rose-200'
                            : 'bg-white border-[#F5D6C0]/70'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                                entry.action === 'grant'
                                  ? 'bg-[#DCFCE7] text-[#166534]'
                                  : 'bg-[#FEE2E2] text-[#991B1B]'
                              }`}
                            >
                              {entry.action === 'withdraw' ? 'WITHDRAWN' : entry.action}
                            </span>
                            <span className="text-xs font-bold text-[#18181B] truncate">
                              {entry.subject_name || entry.subject_id}
                            </span>
                            <span className="text-[10px] text-gray-500">
                              ({entry.actor_role})
                            </span>
                          </div>
                          {entry.reason && (
                            <p className="text-[11px] text-[#6B7280] truncate mt-0.5">
                              {entry.reason}
                            </p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-medium text-gray-400 block">
                            {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span
                            className={`text-[10px] font-bold ${
                              entry.contact_unlocked ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {entry.contact_unlocked ? 'Unlocked' : 'Masked (Locked)'}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>

            {/* 6. Settings List Section */}
            <section
              ref={settingsSectionRef}
              id="settings-section"
              aria-label="Settings"
              className="w-full flex flex-col gap-3.5"
            >
              <h3 className="text-base sm:text-lg font-bold text-[#18181B] flex items-center gap-2.5">
                <SettingIcon className="w-5 h-5 text-[#18181B]" />
                <span>{isHindi ? 'सेटिंग्स' : 'Settings'}</span>
              </h3>

              {/* Stacked Rows Card */}
              <div className="w-full bg-white border border-[#F5D6C0] rounded-3xl overflow-hidden divide-y divide-[#F5D6C0]/50 shadow-xs">
                {/* Row 1: Language */}
                <div
                  onClick={() => onLanguageChange(isHindi ? 'en' : 'hi')}
                  className="p-5 sm:p-6 flex items-center justify-between gap-3 hover:bg-[#FFF8F3]/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center shrink-0">
                      <TranslateIcon className="w-5 h-5 text-[#18181B]" />
                    </div>
                    <span className="text-sm sm:text-base font-bold text-[#18181B]">
                      Language / भाषा
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-sm sm:text-base font-semibold text-[#6B7280]">
                      {isHindi ? 'हिन्दी' : 'English'}
                    </span>
                    <ChevronRightIcon className="w-5 h-5 text-[#6B7280] group-hover:text-[#FF6B00] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>

                {/* Row 2: Notifications */}
                <div
                  onClick={() => {
                    setNotificationsEnabled(!notificationsEnabled);
                    triggerToast(
                      !notificationsEnabled
                        ? 'Match alerts turned ON'
                        : 'Match alerts muted'
                    );
                  }}
                  className="p-5 sm:p-6 flex items-center justify-between gap-3 hover:bg-[#FFF8F3]/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center shrink-0">
                      <BellIcon className="w-5 h-5 text-[#18181B]" />
                    </div>
                    <span className="text-sm sm:text-base font-bold text-[#18181B]">
                      {isHindi ? 'सूचनाएं' : 'Notifications'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-sm sm:text-base font-semibold text-[#6B7280]">
                      {notificationsEnabled
                        ? isHindi
                          ? 'अलर्ट चालू'
                          : 'Match alerts on'
                        : isHindi
                        ? 'म्यूट किया'
                        : 'Alerts muted'}
                    </span>
                    <ChevronRightIcon className="w-5 h-5 text-[#6B7280] group-hover:text-[#FF6B00] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>

                {/* Row 3: City / Locality */}
                <div
                  onClick={handleCycleCity}
                  className="p-5 sm:p-6 flex items-center justify-between gap-3 hover:bg-[#FFF8F3]/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center shrink-0">
                      <MapPinIcon className="w-5 h-5 text-[#18181B]" />
                    </div>
                    <span className="text-sm sm:text-base font-bold text-[#18181B]">
                      {isHindi ? 'शहर / इलाका' : 'City / Locality'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-sm sm:text-base font-semibold text-[#6B7280]">
                      {CITY_OPTIONS[currentCityIndex]}
                    </span>
                    <ChevronRightIcon className="w-5 h-5 text-[#6B7280] group-hover:text-[#FF6B00] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>

                {/* Row 4: Help & Support */}
                <div
                  onClick={() => setShowHelpModal(true)}
                  className="p-5 sm:p-6 flex items-center justify-between gap-3 hover:bg-[#FFF8F3]/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center shrink-0">
                      <HelpCircleIcon className="w-5 h-5 text-[#18181B]" />
                    </div>
                    <span className="text-sm sm:text-base font-bold text-[#18181B]">
                      {isHindi ? 'सहायता और समर्थन' : 'Help & support'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <ChevronRightIcon className="w-5 h-5 text-[#6B7280] group-hover:text-[#FF6B00] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>

                {/* Row 5: Weak Network / Offline Mode & Queue Flush */}
                <div className="p-5 sm:p-6 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] flex items-center justify-center shrink-0">
                        <CloudUploadIcon className="w-5 h-5 text-[#FF6B00]" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm sm:text-base font-bold text-[#18181B]">
                            {isHindi ? 'कमज़ोर नेटवर्क / ऑफ़लाइन मोड' : 'Weak Network / Offline Mode'}
                          </span>
                          {queuedActions.length > 0 && (
                            <span className="text-[10px] font-black bg-[#FF6B00] text-white px-2 py-0.5 rounded-full">
                              {queuedActions.length} queued
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                          {weakNetworkEnabled
                            ? isHindi
                              ? 'सिम्युलेटेड कमजोर नेटवर्क सक्रिय • क्रियाएं स्थानीय रूप से कतारबद्ध'
                              : 'Weak network simulated • write actions queued in browser'
                            : isHindi
                            ? 'प्रत्यक्ष FastAPI बैकएंड कॉल सक्रिय'
                            : 'Normal online mode • direct API calls'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={weakNetworkEnabled}
                      onClick={handleToggleWeakNetwork}
                      className={`w-14 h-7 sm:w-15 sm:h-8 rounded-full transition-colors relative shrink-0 focus:outline-hidden cursor-pointer ${
                        weakNetworkEnabled ? 'bg-[#FF6B00]' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 sm:w-7 sm:h-7 bg-white rounded-full absolute top-0.5 transition-transform shadow-xs ${
                          weakNetworkEnabled ? 'left-7 sm:left-7.5' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Sync Queue Actions Bar */}
                  {queuedActions.length > 0 && (
                    <div className="mt-2 space-y-2">
                      <div className="p-3 bg-[#FFF8F3] border border-[#F5D6C0] rounded-2xl flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#18181B]">
                          {isHindi
                            ? `${queuedActions.length} क्रियाएं सिंक के लिए तैयार हैं`
                            : `${queuedActions.length} action(s) waiting to sync`}
                        </span>
                        <button
                          type="button"
                          onClick={handleFlushQueue}
                          disabled={isSyncing}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#FF6B00] hover:bg-[#EA580C] text-white transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shadow-2xs"
                        >
                          {isSyncing ? (
                            <span>Syncing...</span>
                          ) : (
                            <>
                              <CheckmarkIcon className="w-3.5 h-3.5" />
                              <span>{isHindi ? 'अभी सिंक करें' : 'Sync Now'}</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Itemized list of queued actions with Queued for Sync badge */}
                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {queuedActions.map((item) => (
                          <div
                            key={item.id}
                            className="p-3 rounded-2xl bg-white border border-amber-300 flex items-center justify-between gap-2.5 text-left shadow-2xs"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-[#18181B] truncate">
                                  {item.kind === 'consent_action'
                                    ? (isHindi ? 'सहमति क्रिया' : 'Consent Action')
                                    : item.kind === 'builder_profile'
                                    ? (isHindi ? 'बिल्डर प्रोफ़ाइल' : 'Builder Profile')
                                    : item.kind === 'builder_post'
                                    ? (isHindi ? 'कार्य अनुभव पोस्ट' : 'Builder Work Post')
                                    : (isHindi ? 'योजना स्नैपशॉट' : 'Plan Snapshot')}
                                </span>
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
                                  Queued for Sync
                                </span>
                              </div>
                              <p className="text-[10px] text-gray-500 font-mono mt-0.5 truncate">
                                {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ID: {item.id}
                              </p>
                            </div>
                            <span className="text-[11px] font-bold text-amber-700 shrink-0">
                              {isHindi ? 'प्रतीक्षारत' : 'Pending'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* 7. Edit Profile Modal */}
      {showEditProfileModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-[#F5D6C0] p-6 max-w-md w-full shadow-xl text-left animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#18181B]">
                {isHindi ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setShowEditProfileModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-[#18181B] mb-1">
                  {isHindi ? 'नाम' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] text-sm text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#18181B] mb-1">
                  {isHindi ? 'इलाका और शहर' : 'Locality & City'}
                </label>
                <input
                  type="text"
                  value={editLocality}
                  onChange={(e) => setEditLocality(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] text-sm text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#18181B] mb-1">
                  {isHindi ? 'प्लानिंग मोड' : 'Planning Mode'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditMode('self')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      editMode === 'self'
                        ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                        : 'bg-[#FFF8F3] text-[#18181B] border-[#F5D6C0]'
                    }`}
                  >
                    Self Mode (DIY)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMode('assisted')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      editMode === 'assisted'
                        ? 'bg-[#FF6B00] text-white border-[#FF6B00]'
                        : 'bg-[#FFF8F3] text-[#18181B] border-[#F5D6C0]'
                    }`}
                  >
                    Assisted Mode
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={() => setShowEditProfileModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#FF6B00] hover:bg-[#EA580C] text-white transition-colors cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. Help & Support Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-[#F5D6C0] p-6 max-w-md w-full shadow-xl text-left animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <HelpCircleIcon className="w-5 h-5 text-[#FF6B00]" />
                <h3 className="text-lg font-bold text-[#18181B]">
                  {isHindi ? 'letsBUILD सहायता केंद्र' : 'About letsBUILD'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-3 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              <div className="p-3 bg-[#FFF8F3] rounded-2xl border border-[#F5D6C0]/80">
                <h5 className="font-bold text-[#18181B] text-xs">
                  {isHindi ? '1. स्वतंत्र घर की योजना' : '1. Plot-First AI Planning'}
                </h5>
                <p className="text-[11px] mt-0.5">
                  Enter your plot size to receive instant structural feasibility, cost estimations, and trade requirements.
                </p>
              </div>

              <div className="p-3 bg-[#FFF8F3] rounded-2xl border border-[#F5D6C0]/80">
                <h5 className="font-bold text-[#18181B] text-xs">
                  {isHindi ? '2. सख्त गोपनीयता और सहमति' : '2. Strict Privacy & Consent'}
                </h5>
                <p className="text-[11px] mt-0.5">
                  Your phone number is masked by default. Workers can only see your contact information after you explicitly tap & confirm Connect.
                </p>
              </div>

              <div className="p-3 bg-[#FFF8F3] rounded-2xl border border-[#F5D6C0]/80">
                <h5 className="font-bold text-[#18181B] text-xs">
                  {isHindi ? '3. फोटो से कारीगर मैच' : '3. Visual Reference Matching'}
                </h5>
                <p className="text-[11px] mt-0.5">
                  Upload photos of ceilings, stairs, or finishes. letsfind matches you with verified masters who specialize in that exact craft.
                </p>
              </div>
            </div>

            {/* Role Switcher Action */}
            <div className="mt-5 pt-4 border-t border-[#F5D6C0] flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setShowHelpModal(false);
                  onBackToRoleSelection();
                }}
                className="text-xs font-bold text-[#FF6B00] hover:underline"
              >
                ← Switch Role (Role Selection)
              </button>

              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#18181B] text-white hover:bg-black transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
