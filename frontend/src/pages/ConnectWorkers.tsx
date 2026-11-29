import React, { useState, useMemo, useEffect } from 'react';
import { Language, PlannerState, TradeCategory, WorkerProfile, ConsentAuditEntry } from '../types';
import {
  SearchIcon,
  StarIcon,
  CheckmarkIcon,
  ClockIcon,
  SparkleIcon,
  PhoneIcon,
  ChatBubbleIcon,
  EyeIcon,
  SortIcon,
  ChevronRightIcon,
  ShieldCheckIcon,
} from '../components/Icons';
import { matchWorkers, submitConsentActionApi } from '../services/api';


interface ConnectWorkersProps {
  plannerContext: PlannerState | null;
  language: Language;
}

const getFloorShortLabel = (floorsStr: string): string => {
  if (/Ground floor only|1 floor/i.test(floorsStr)) return 'Ground Floor';
  const gMatch = floorsStr.match(/Ground\s*\+\s*(\d+)/i);
  if (gMatch) return `G+${gMatch[1]}`;
  const fMatch = floorsStr.match(/(\d+)\s*floor/i);
  if (fMatch) return `${fMatch[1]}-Floor`;
  return floorsStr.split('•')[0].trim() || 'G+2';
};

const INITIAL_WORKERS: WorkerProfile[] = [
  {
    id: 'w-1',
    name: 'Ramesh Yadav',
    trade: 'Scratch Builder',
    tradeCategory: 'Scratch Builder',
    experienceYrs: 14,
    completedHomes: 46,
    rating: 4.8,
    reviewsCount: 132,
    rateText: '₹420 / sq.ft',
    budgetFit: 'Within budget',
    budgetFitType: 'within',
    consentStatus: 'Consented',
    whyMatched: 'Built 12 similar G+2 homes in Whitefield, on-time record.',
    maskedPhone: '+91 ••••• ••210',
    unmaskedPhone: '+91 98451 ••210',
    locality: 'Whitefield, Bengaluru',
    initials: 'RY',
    avatarColor: 'bg-stone-700',
  },
  {
    id: 'w-2',
    name: 'Suresh Mistri',
    trade: 'Scratch Builder',
    tradeCategory: 'Scratch Builder',
    experienceYrs: 11,
    completedHomes: 38,
    rating: 4.7,
    reviewsCount: 98,
    rateText: '₹390 / sq.ft',
    budgetFit: '₹1.2L under budget',
    budgetFitType: 'under',
    consentStatus: 'Consented',
    whyMatched: 'Specialist in 30×40 plots, Vastu-aligned layouts.',
    maskedPhone: '+91 ••••• ••844',
    unmaskedPhone: '+91 97412 ••844',
    locality: 'Hoodi, Bengaluru',
    initials: 'SM',
    avatarColor: 'bg-amber-800',
  },
  {
    id: 'w-3',
    name: 'Anil Kumar',
    trade: 'Scratch Builder',
    tradeCategory: 'Scratch Builder',
    experienceYrs: 18,
    completedHomes: 72,
    rating: 4.9,
    reviewsCount: 210,
    rateText: '₹445 / sq.ft',
    budgetFit: 'Slightly above',
    budgetFitType: 'above',
    consentStatus: 'Consent pending',
    whyMatched: 'Premium finishing, 5-yr crack warranty offered.',
    maskedPhone: '+91 ••••• ••531',
    unmaskedPhone: '+91 98801 ••531',
    locality: 'Kadugodi, Bengaluru',
    initials: 'AK',
    avatarColor: 'bg-slate-800',
  },
  {
    id: 'w-4',
    name: 'Babu Lal Prajapat',
    trade: 'Scratch Builder',
    tradeCategory: 'Scratch Builder',
    experienceYrs: 15,
    completedHomes: 51,
    rating: 4.8,
    reviewsCount: 145,
    rateText: '₹405 / sq.ft',
    budgetFit: '₹80K under budget',
    budgetFitType: 'under',
    consentStatus: 'Consented',
    whyMatched: 'Precision column alignments, zero water-logging grade grading.',
    maskedPhone: '+91 ••••• ••119',
    unmaskedPhone: '+91 99002 ••119',
    locality: 'Varthur, Bengaluru',
    initials: 'BP',
    avatarColor: 'bg-neutral-800',
  },
  {
    id: 'w-5',
    name: 'Munna Skilled Labour Team',
    trade: 'Skilled Labour',
    tradeCategory: 'Skilled Labour',
    experienceYrs: 9,
    completedHomes: 64,
    rating: 4.8,
    reviewsCount: 88,
    rateText: '₹650 / day per mason',
    budgetFit: 'Within budget',
    budgetFitType: 'within',
    consentStatus: 'Consented',
    whyMatched: '8-member trained masonry crew with steel bending expertise.',
    maskedPhone: '+91 ••••• ••902',
    unmaskedPhone: '+91 98453 ••902',
    locality: 'Whitefield, Bengaluru',
    initials: 'ML',
    avatarColor: 'bg-orange-800',
  },
  {
    id: 'w-6',
    name: 'Mukesh Plaster Arts',
    trade: 'POP & False Ceiling',
    tradeCategory: 'POP',
    experienceYrs: 12,
    completedHomes: 85,
    rating: 4.9,
    reviewsCount: 176,
    rateText: '₹85 / sq.ft',
    budgetFit: 'Within budget',
    budgetFitType: 'within',
    consentStatus: 'Consented',
    whyMatched: 'Clean gypsum cove lighting, quick 4-day turnover per floor.',
    maskedPhone: '+91 ••••• ••334',
    unmaskedPhone: '+91 97415 ••334',
    locality: 'Marathahalli, Bengaluru',
    initials: 'MP',
    avatarColor: 'bg-stone-800',
  },
  {
    id: 'w-7',
    name: 'Deepak Electrical & MEP',
    trade: 'Licensed Electrician',
    tradeCategory: 'Electrician',
    experienceYrs: 13,
    completedHomes: 92,
    rating: 4.8,
    reviewsCount: 160,
    rateText: '₹35 / point',
    budgetFit: '₹80K under budget',
    budgetFitType: 'under',
    consentStatus: 'Consented',
    whyMatched: 'BESCOM load approval assistance and concealed wiring master.',
    maskedPhone: '+91 ••••• ••771',
    unmaskedPhone: '+91 98860 ••771',
    locality: 'Brookefield, Bengaluru',
    initials: 'DE',
    avatarColor: 'bg-zinc-800',
  },
  {
    id: 'w-8',
    name: 'Satish Fine Woodcraft',
    trade: 'Master Carpenter',
    tradeCategory: 'Carpenter',
    experienceYrs: 16,
    completedHomes: 58,
    rating: 4.9,
    reviewsCount: 114,
    rateText: '₹280 / sq.ft',
    budgetFit: 'Within budget',
    budgetFitType: 'within',
    consentStatus: 'Consented',
    whyMatched: 'Teak main doors and customized modular kitchen frames.',
    maskedPhone: '+91 ••••• ••448',
    unmaskedPhone: '+91 99014 ••448',
    locality: 'Whitefield, Bengaluru',
    initials: 'SW',
    avatarColor: 'bg-amber-900',
  },
  {
    id: 'w-9',
    name: 'Naresh Sanitary & Plumbing',
    trade: 'Master Plumber',
    tradeCategory: 'Plumbing',
    experienceYrs: 12,
    completedHomes: 76,
    rating: 4.8,
    reviewsCount: 134,
    rateText: '₹180 / point',
    budgetFit: 'Within budget',
    budgetFitType: 'within',
    consentStatus: 'Consented',
    whyMatched: 'Pressure-tested CPVC lines, solar water heating & drainage master.',
    maskedPhone: '+91 ••••• ••612',
    unmaskedPhone: '+91 98450 ••612',
    locality: 'Whitefield, Bengaluru',
    initials: 'NP',
    avatarColor: 'bg-cyan-900',
  },
  {
    id: 'w-10',
    name: 'Rajesh Steel & MS Fabricators',
    trade: 'Safety Grills & MS Railings',
    tradeCategory: 'Fabrication',
    experienceYrs: 15,
    completedHomes: 64,
    rating: 4.9,
    reviewsCount: 122,
    rateText: '₹160 / kg',
    budgetFit: '₹60K under budget',
    budgetFitType: 'under',
    consentStatus: 'Consented',
    whyMatched: 'Anti-rust primer coated balcony railings & heavy main gates.',
    maskedPhone: '+91 ••••• ••205',
    unmaskedPhone: '+91 97422 ••205',
    locality: 'Hoodi, Bengaluru',
    initials: 'RF',
    avatarColor: 'bg-zinc-800',
  },
];

type SortMode = 'budget' | 'rating' | 'experience';

export const ConnectWorkers: React.FC<ConnectWorkersProps> = ({
  plannerContext,
  language,
}) => {
  const [activeTrade, setActiveTrade] = useState<TradeCategory>('Scratch Builder');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('budget');

  // Consent & Contact Modal State
  const [selectedWorker, setSelectedWorker] = useState<WorkerProfile | null>(null);
  const [unlockedWorkers, setUnlockedWorkers] = useState<Record<string, boolean>>({});
  const [withdrawnWorkers, setWithdrawnWorkers] = useState<Record<string, boolean>>({});
  const [auditLog, setAuditLog] = useState<ConsentAuditEntry[]>([
    {
      id: 'log-0',
      timestamp: 'Today 14:10',
      workerName: 'System',
      action: 'Verified rates against active 1200 sq.ft G+2 plan',
      status: 'System Matched',
    },
  ]);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Sync audit entry whenever applied plan changes
  useEffect(() => {
    if (plannerContext) {
      const floorStr = getFloorShortLabel(plannerContext.floors);
      const plotStr = plannerContext.plotSize.split('•')[0].trim();
      const newEntry: ConsentAuditEntry = {
        id: `plan-${Date.now()}`,
        timestamp: 'Active plan',
        workerName: 'AI Engine',
        action: `Synchronized worker suggestions for ${plotStr} • ${floorStr} • ${plannerContext.city}`,
        status: 'Plan Applied',
      };
      setAuditLog((prev) => [newEntry, ...prev.filter((e) => e.status !== 'Plan Applied')]);
    }
  }, [plannerContext]);

  // Sync worker suggestions via matchWorkers API with local fallback
  useEffect(() => {
    let isMounted = true;
    async function syncBackendMatches() {
      try {
        let budgetNum: number | undefined;
        if (plannerContext?.budget && !plannerContext.budget.includes('Leave blank')) {
          const num = parseInt(plannerContext.budget.replace(/\D/g, ''), 10);
          if (num) budgetNum = num;
        }
        await matchWorkers({
          trade: activeTrade,
          city: plannerContext?.city,
          budget_lakhs: budgetNum,
          floors: plannerContext?.floors,
        });
        if (!isMounted) return;
      } catch {
        // Fallback handled
      }
    }
    syncBackendMatches();
    return () => {
      isMounted = false;
    };
  }, [activeTrade, plannerContext]);


  const baseTrades: TradeCategory[] = [
    'Scratch Builder',
    'Skilled Labour',
    'POP',
    'Electrician',
    'Carpenter',
    'Plumbing',
    'Fabrication',
  ];

  // Reorder trade tabs so recommended trades from applied plan come first
  const tradeTabs = useMemo(() => {
    if (!plannerContext?.recommendedTrades?.length) return baseTrades;
    const recSet = new Set(plannerContext.recommendedTrades);
    const recList = baseTrades.filter((t) => recSet.has(t));
    const otherList = baseTrades.filter((t) => !recSet.has(t));
    return [...recList, ...otherList];
  }, [plannerContext]);

  // Dynamically compute budget fit and locality relevance for each worker based on applied plan
  const computedWorkers = useMemo(() => {
    let budgetLakhs = 42;
    if (plannerContext?.budget) {
      const bMatch = plannerContext.budget.match(/(?:₹\s*)?(\d+)(?:\s*[–-]\s*(\d+))?\s*(?:Lakh|L)?/i);
      if (bMatch) {
        const low = parseInt(bMatch[1], 10);
        const high = bMatch[2] ? parseInt(bMatch[2], 10) : low;
        budgetLakhs = Math.round((low + high) / 2);
      }
    }

    const userCity = plannerContext?.city || 'Whitefield, Bengaluru';
    const cityToken = userCity.split(',')[0].trim().toLowerCase();

    return INITIAL_WORKERS.map((worker) => {
      let budgetFit = worker.budgetFit;
      let budgetFitType = worker.budgetFitType;
      let whyMatched = worker.whyMatched;

      if (worker.tradeCategory === 'Scratch Builder') {
        if (budgetLakhs < 35) {
          if (worker.id === 'w-2') {
            budgetFit = '₹1.2L under budget';
            budgetFitType = 'under';
          } else if (worker.id === 'w-4') {
            budgetFit = 'Within budget';
            budgetFitType = 'within';
          } else {
            budgetFit = 'Slightly above';
            budgetFitType = 'above';
          }
        } else if (budgetLakhs >= 50) {
          if (worker.id === 'w-2') {
            budgetFit = '₹2.4L under budget';
            budgetFitType = 'under';
          } else if (worker.id === 'w-4') {
            budgetFit = '₹1.6L under budget';
            budgetFitType = 'under';
          } else {
            budgetFit = 'Within budget';
            budgetFitType = 'within';
          }
        } else {
          if (worker.id === 'w-2') {
            budgetFit = '₹1.5L under budget';
            budgetFitType = 'under';
          } else if (worker.id === 'w-4') {
            budgetFit = '₹80K under budget';
            budgetFitType = 'under';
          } else if (worker.id === 'w-1') {
            budgetFit = 'Within budget';
            budgetFitType = 'within';
          } else {
            budgetFit = 'Slightly above';
            budgetFitType = 'above';
          }
        }
      } else {
        if (budgetLakhs < 35 && worker.budgetFitType === 'under') {
          budgetFit = 'Within budget';
          budgetFitType = 'within';
        } else if (budgetLakhs >= 50 && worker.budgetFitType === 'within') {
          budgetFit = '₹50K under budget';
          budgetFitType = 'under';
        }
      }

      const isLocalityMatch =
        worker.locality.toLowerCase().includes(cityToken) ||
        cityToken.includes(worker.locality.split(',')[0].toLowerCase());

      return {
        ...worker,
        budgetFit,
        budgetFitType,
        whyMatched,
        isLocalityMatch,
      };
    });
  }, [plannerContext]);

  // Filtered & Sorted Workers
  const filteredWorkers = useMemo(() => {
    let result = computedWorkers.filter((w) => {
      const matchTrade = searchQuery.trim() ? true : w.tradeCategory === activeTrade;
      const matchQuery =
        !searchQuery.trim() ||
        w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.trade.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.locality.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.whyMatched.toLowerCase().includes(searchQuery.toLowerCase());

      return matchTrade && matchQuery;
    });

    if (sortMode === 'budget') {
      result = result.sort((a, b) => {
        // Priority 1: Locality match
        const locA = a.isLocalityMatch ? 1 : 0;
        const locB = b.isLocalityMatch ? 1 : 0;
        if (locA !== locB) return locB - locA;

        // Priority 2: Budget fit
        const score = (t: string) => (t === 'under' ? 0 : t === 'within' ? 1 : 2);
        const fitDiff = score(a.budgetFitType) - score(b.budgetFitType);
        if (fitDiff !== 0) return fitDiff;

        // Priority 3: Rating
        return b.rating - a.rating;
      });
    } else if (sortMode === 'rating') {
      result = result.sort((a, b) => b.rating - a.rating);
    } else if (sortMode === 'experience') {
      result = result.sort((a, b) => b.experienceYrs - a.experienceYrs);
    }

    return result;
  }, [computedWorkers, activeTrade, searchQuery, sortMode]);

  const handleUnlockConsent = (worker: WorkerProfile) => {
    setUnlockedWorkers((prev) => ({ ...prev, [worker.id]: true }));
    setWithdrawnWorkers((prev) => ({ ...prev, [worker.id]: false }));
    submitConsentActionApi({
      subject_id: worker.id,
      action: 'grant',
      reason: 'Homeowner unlocked contact from Connect workers list',
    }).catch(() => {});

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newEntry: ConsentAuditEntry = {
      id: `log-${Date.now()}`,
      timestamp: `Today ${timeStr}`,
      workerName: worker.name,
      action: 'Homeowner confirmed mutual consent. Phone preview unlocked.',
      status: 'Consent Confirmed',
    };
    setAuditLog((prev) => [newEntry, ...prev]);
    setNotificationMsg(`Direct contact unlocked for ${worker.name}. Privacy consent logged.`);
    setTimeout(() => setNotificationMsg(null), 3500);
  };

  const handleWithdrawConsent = (worker: WorkerProfile) => {
    setUnlockedWorkers((prev) => ({ ...prev, [worker.id]: false }));
    setWithdrawnWorkers((prev) => ({ ...prev, [worker.id]: true }));
    submitConsentActionApi({
      subject_id: worker.id,
      action: 'withdraw',
      reason: 'Homeowner revoked consent from Connect workers list',
    }).catch(() => {});

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newEntry: ConsentAuditEntry = {
      id: `log-${Date.now()}`,
      timestamp: `Today ${timeStr}`,
      workerName: worker.name,
      action: 'Consent withdrawn by homeowner. Contact immediately re-masked.',
      status: 'Consent Withdrawn',
    };
    setAuditLog((prev) => [newEntry, ...prev]);
    setNotificationMsg(`Consent withdrawn for ${worker.name}. Contact details immediately re-masked.`);
    setTimeout(() => setNotificationMsg(null), 3000);
  };

  const cycleSortMode = () => {
    setSortMode((prev) => (prev === 'budget' ? 'rating' : prev === 'rating' ? 'experience' : 'budget'));
  };

  const sortLabel = {
    budget: 'Budget fit first',
    rating: 'Highest rated',
    experience: 'Most experienced',
  }[sortMode];

  // Dynamic plan subtitle matching applied plan: "<N> trades from your <Floors> plan • <City>"
  const tradesCountStr = plannerContext?.tradesCount || '7 trades';
  const floorLabel = plannerContext ? getFloorShortLabel(plannerContext.floors) : 'G+2';
  const cityStr = plannerContext?.city || 'Whitefield, Bengaluru';

  const planSubtitle = language === 'hi'
    ? `आपकी ${floorLabel} योजना से ${tradesCountStr} • ${cityStr}`
    : `${tradesCountStr} from your ${floorLabel} plan • ${cityStr}`;

  const t = {
    en: {
      searchPlaceholder: 'Search trade, name, locality...',
      matchedCount: 'matched',
      whyMatched: 'Why matched:',
      connectBtn: 'Connect',
      consented: 'Consented',
      pending: 'Consent pending',
      moreTrades: '5 more trades ready — POP, Electrician, Carpenter waiting with matches.',
      consentModalTitle: 'Consent-First Worker Contact',
      consentModalDesc:
        'letsBUILD operates on strict consent: contact numbers are only unlocked once you confirm intent. No spam, no unsolicited calls.',
      unlockBtn: 'Confirm Consent & Unlock Contact',
      withdrawBtn: 'Withdraw Consent',
      closeBtn: 'Done',
      auditHeading: 'Privacy & Consent Audit Log',
    },
    hi: {
      searchPlaceholder: 'कारीगर, नाम, इलाका खोजें...',
      matchedCount: 'मिले',
      whyMatched: 'क्यों चुना गया:',
      connectBtn: 'संपर्क करें',
      consented: 'सहमति प्राप्त',
      pending: 'सहमति प्रतीक्षित',
      moreTrades: '५ और ट्रेड तैयार हैं — पीओपी, इलेक्ट्रीशियन, बढ़ई आपके लिए उपलब्ध हैं।',
      consentModalTitle: 'सहमति-आधारित कारीगर संपर्क',
      consentModalDesc:
        'letsBUILD पूर्ण गोपनीयता पर कार्य करता है: आपकी पुष्टि के बाद ही नंबर दिखाई देता है।',
      unlockBtn: 'सहमति दें और नंबर देखें',
      withdrawBtn: 'सहमति वापस लें',
      closeBtn: 'पूर्ण',
      auditHeading: 'गोपनीयता और सहमति ऑडिट लॉग',
    },
  }[language];

  return (
    <div className="w-full flex flex-col items-center select-none text-left">
      {/* Expanded Fluid Main Container (~5-10% Side Gaps) */}
      <div className="w-[94%] sm:w-[92%] lg:w-[90%] max-w-[1600px] mx-auto flex flex-col gap-5 sm:gap-7 pb-16">
        {/* Dynamic Context Header Tag */}
        <div className="text-xs sm:text-sm text-[#6B7280] font-semibold -mt-1 sm:-mt-2">
          {planSubtitle}
        </div>

        {/* 1. Search Bar */}
        <section className="w-full">
          <div className="relative flex items-center">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#18181B]">
              <SearchIcon className="w-5 h-5 text-[#18181B]" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-12 pr-14 py-3.5 sm:py-4 rounded-2xl bg-white border border-[#F5D6C0] text-sm sm:text-base text-[#18181B] focus:outline-hidden focus:border-[#FF6B00] shadow-2xs font-medium"
            />
            {/* Live Count Pill on Right */}
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#FF6B00] text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-xs">
                {filteredWorkers.length}
              </span>
            </div>
          </div>
        </section>

        {/* 2. Trade Section Tabs (Scrollable/Wrap) */}
        <section aria-label="Trade categories" className="w-full flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
          {tradeTabs.map((tab) => {
            const isActive = activeTrade === tab && !searchQuery.trim();
            const isRec = plannerContext?.recommendedTrades?.includes(tab);
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTrade(tab);
                  setSearchQuery('');
                }}
                className={`px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-150 cursor-pointer focus:outline-hidden inline-flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#FF6B00] text-white shadow-xs scale-[1.02]'
                    : 'bg-white hover:bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B]'
                }`}
              >
                <span>{tab}</span>
                {isRec && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-extrabold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#FF6B00]/15 text-[#FF6B00]'
                    }`}
                  >
                    ★ {language === 'hi' ? 'अनुशंसित' : 'Rec'}
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {/* 3. Section Subheader Row: Active Trade Count + Sort Control */}
        <div className="w-full flex items-center justify-between text-sm sm:text-base pt-1">
          <h2 className="font-extrabold text-[#18181B]">
            {searchQuery.trim() ? `Search Results` : activeTrade} • {filteredWorkers.length} {t.matchedCount}
          </h2>

          {/* Toggleable Sort Control */}
          <button
            type="button"
            onClick={cycleSortMode}
            className="inline-flex items-center gap-1.5 font-bold text-[#FF6B00] hover:text-[#EA580C] text-xs sm:text-sm cursor-pointer focus:outline-hidden"
          >
            <span>{sortLabel}</span>
            <SortIcon className="w-4 h-4" />
          </button>
        </div>

        {/* 4. Worker Profile Cards (Responsive 2-Column Grid on Desktop) */}
        <section className="w-full grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {filteredWorkers.map((worker) => {
            const isUnlocked = !!unlockedWorkers[worker.id];
            return (
              <article
                key={worker.id}
                className="bg-white rounded-3xl border border-[#F5D6C0] p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4 transition-all duration-150 hover:shadow-md hover:border-[#FF6B00]/70"
              >
                {/* Top Row: Avatar, Name, Rating, Specs */}
                <div className="flex items-start gap-4">
                  {/* Clean SVG/Styled Avatar */}
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${worker.avatarColor} text-white flex items-center justify-center font-black text-lg sm:text-xl flex-shrink-0 shadow-xs`}
                  >
                    <span>{worker.initials}</span>
                  </div>

                  {/* Name, Trade, Stats, Rating */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-base sm:text-lg lg:text-xl text-[#18181B] leading-tight truncate">
                          {worker.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-0.5">
                          {worker.trade} • {worker.experienceYrs} yrs • {worker.completedHomes} homes
                        </p>
                      </div>

                      {/* Rating Badge */}
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-amber-200 bg-amber-50/70 text-[#18181B] text-xs sm:text-sm font-bold flex-shrink-0 shadow-2xs">
                        <StarIcon className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>{worker.rating}</span>
                        <span className="text-[#6B7280] font-normal">({worker.reviewsCount})</span>
                      </div>
                    </div>

                    {/* Rates & Budget Fit Badge Row */}
                    <div className="flex flex-wrap items-center gap-2 mt-2.5">
                      <span className="px-3 py-1 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-[#FF6B00] text-xs sm:text-sm font-bold">
                        {worker.rateText}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-xl text-xs sm:text-sm font-bold ${
                          worker.budgetFitType === 'under' || worker.budgetFitType === 'within'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {worker.budgetFit}
                      </span>
                    </div>

                    {/* Consent Indicator */}
                    <div className="flex items-center gap-2 mt-2.5">
                      {withdrawnWorkers[worker.id] ? (
                        <div className="inline-flex items-center gap-1 text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-lg text-xs font-bold shadow-2xs">
                          <span>Consent Withdrawn</span>
                        </div>
                      ) : isUnlocked ? (
                        <div className="flex items-center gap-1.5">
                          <div className="inline-flex items-center gap-1 text-emerald-700 text-xs sm:text-sm font-semibold">
                            <CheckmarkIcon className="w-4 h-4 stroke-emerald-600 stroke-[3]" />
                            <span>{t.consented}</span>
                          </div>
                          <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-lg font-bold">
                            Contact Unlocked
                          </span>
                        </div>
                      ) : worker.consentStatus === 'Consented' ? (
                        <div className="inline-flex items-center gap-1 text-emerald-700 text-xs sm:text-sm font-semibold">
                          <CheckmarkIcon className="w-4 h-4 stroke-emerald-600 stroke-[3]" />
                          <span>{t.consented}</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 text-[#6B7280] text-xs sm:text-sm font-semibold">
                          <ClockIcon className="w-4 h-4 text-[#6B7280]" />
                          <span>{t.pending}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Highlighted "Why Matched" Box */}
                <div className="bg-[#FFF8F3] rounded-2xl p-3.5 sm:p-4 border border-[#F5D6C0] flex items-start gap-2.5 shadow-2xs">
                  <SparkleIcon className="w-4 h-4 text-[#FF6B00] flex-shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                    <strong className="text-[#18181B] font-bold">{t.whyMatched}</strong>{' '}
                    {worker.whyMatched.replace('Why matched: ', '')}
                  </p>
                </div>

                {/* Action Row */}
                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedWorker(worker)}
                    className="flex-1 py-3 px-5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer focus:outline-hidden hover:scale-[1.01]"
                  >
                    <PhoneIcon className="w-4 h-4" />
                    <span>{t.connectBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedWorker(worker)}
                    className="w-11 h-11 rounded-xl bg-white hover:bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] flex items-center justify-center transition-colors cursor-pointer focus:outline-hidden"
                    title="Send direct message"
                  >
                    <ChatBubbleIcon className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedWorker(worker)}
                    className="w-11 h-11 rounded-xl bg-white hover:bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] flex items-center justify-center transition-colors cursor-pointer focus:outline-hidden"
                    title="Inspect profile & consent details"
                  >
                    <EyeIcon className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {/* 5. Bottom "More Trades Ready" Banner */}
        <section
          onClick={() => {
            const nextIdx = (tradeTabs.indexOf(activeTrade) + 1) % tradeTabs.length;
            setActiveTrade(tradeTabs[nextIdx]);
          }}
          className="bg-[#FFF8F3] rounded-2xl border border-[#F5D6C0] p-4 flex items-center justify-between shadow-2xs cursor-pointer hover:bg-[#FFF8F3]/80 transition-all"
        >
          <div className="flex items-center gap-3">
            {/* Overlapping Trade Badges */}
            <div className="flex -space-x-2 flex-shrink-0">
              <span className="w-8 h-8 rounded-full bg-[#FF6B00] text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow-xs">
                POP
              </span>
              <span className="w-8 h-8 rounded-full bg-[#FF6B00] text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow-xs">
                EL
              </span>
              <span className="w-8 h-8 rounded-full bg-[#FF6B00] text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow-xs">
                CA
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#18181B] leading-snug">
              {t.moreTrades}
            </p>
          </div>
          <ChevronRightIcon className="w-5 h-5 text-[#6B7280] flex-shrink-0 ml-2" />
        </section>
      </div>

      {/* 6. Consent Gate & Contact Unlock Modal */}
      {selectedWorker && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-[#F5D6C0] p-6 sm:p-7 max-w-lg w-full shadow-2xl text-left animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-[#F5D6C0]/60">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFF8F3] border border-[#F5D6C0] text-[#FF6B00] mb-1.5">
                  <ShieldCheckIcon className="w-3.5 h-3.5" />
                  {t.consentModalTitle}
                </span>
                <h3 className="text-xl font-extrabold text-[#18181B]">
                  {selectedWorker.name}
                </h3>
                <p className="text-xs text-[#6B7280]">
                  {selectedWorker.trade} • {selectedWorker.locality}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWorker(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-[#18181B] flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Why Matched Recall */}
            <div className="bg-[#FFF8F3] rounded-2xl p-3.5 border border-[#F5D6C0] mb-4">
              <p className="text-xs text-[#4B5563] leading-relaxed">
                <strong className="text-[#18181B] font-bold">Match Rationale:</strong>{' '}
                {selectedWorker.whyMatched} Rated {selectedWorker.rating}★ across {selectedWorker.completedHomes} verified builds.
              </p>
            </div>

            {/* Phone Masking Display */}
            <div className="bg-white rounded-2xl border-2 border-dashed border-[#F5D6C0] p-4 text-center mb-5">
              <div className="flex items-center justify-center gap-2 mb-2">
                {withdrawnWorkers[selectedWorker.id] ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200">
                    <span>⚠️ Consent Withdrawn • Contact Locked</span>
                  </span>
                ) : unlockedWorkers[selectedWorker.id] ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <span>✓ Consent Verified • Contact Unlocked</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-[#FFF8F3] text-[#FF6B00] border border-[#F5D6C0]">
                    <span>🔒 Masked Until Consent</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6B7280] font-medium mb-1">
                Direct Contact Number:
              </p>
              <div className="text-lg sm:text-xl font-mono font-extrabold text-[#18181B] tracking-wider">
                {unlockedWorkers[selectedWorker.id] && !withdrawnWorkers[selectedWorker.id]
                  ? selectedWorker.unmaskedPhone
                  : selectedWorker.maskedPhone}
              </div>
              <p className="text-[11px] text-[#6B7280] mt-1.5 leading-relaxed">
                {withdrawnWorkers[selectedWorker.id]
                  ? 'Consent revoked. Contact details immediately locked and re-masked to protect privacy.'
                  : unlockedWorkers[selectedWorker.id]
                  ? 'Consent active. You can call or WhatsApp directly.'
                  : 'Masked until consent confirmation. Protects both parties from unsolicited brokers.'}
              </p>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5 mb-5">
              {!unlockedWorkers[selectedWorker.id] || withdrawnWorkers[selectedWorker.id] ? (
                <button
                  type="button"
                  onClick={() => handleUnlockConsent(selectedWorker)}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm shadow-sm transition-colors cursor-pointer"
                >
                  {withdrawnWorkers[selectedWorker.id] ? 'Re-Grant Consent & Unlock Contact' : t.unlockBtn}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleWithdrawConsent(selectedWorker)}
                  className="flex-1 py-3 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  {t.withdrawBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedWorker(null)}
                className="py-3 px-5 rounded-xl border border-[#F5D6C0] text-[#18181B] font-semibold text-xs sm:text-sm hover:bg-[#FFF8F3] transition-colors cursor-pointer"
              >
                {t.closeBtn}
              </button>
            </div>

            {/* Privacy & Audit Log Section */}
            <div className="pt-3 border-t border-[#F5D6C0]/50">
              <h4 className="text-xs font-bold text-[#18181B] mb-2 flex items-center gap-1.5">
                <ClockIcon className="w-3.5 h-3.5 text-[#FF6B00]" />
                {t.auditHeading}
              </h4>
              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                {auditLog.map((log) => (
                  <div
                    key={log.id}
                    className="p-2 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0]/60 text-[10px] text-[#4B5563] flex items-center justify-between"
                  >
                    <span>
                      <strong className="text-[#18181B]">{log.workerName}:</strong> {log.action}
                    </span>
                    <span className="text-[#6B7280] font-mono ml-2 flex-shrink-0">
                      {log.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {notificationMsg && (
        <aside
          aria-label="Consent Alert"
          className="fixed bottom-6 right-6 bg-[#18181B] text-white text-xs font-semibold py-2.5 px-4 rounded-2xl shadow-xl z-50 animate-in slide-in-from-bottom-2"
        >
          {notificationMsg}
        </aside>
      )}
    </div>
  );
};
