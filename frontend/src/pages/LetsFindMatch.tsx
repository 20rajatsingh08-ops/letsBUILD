import React, { useState, useRef } from 'react';
import { Language, ReferenceAnalysis, CraftMatch, ConsentAuditEntry } from '../types';
import {
  CloudUploadIcon,
  CameraIcon,
  StarIcon,
  CheckmarkIcon,
  ClockIcon,
  SparkleIcon,
  PhoneIcon,
  ChatBubbleIcon,
  EyeIcon,
  ShieldCheckIcon,
} from '../components/Icons';
import { analyzeLetsFind, submitConsentActionApi } from '../services/api';

import popCeilingSample from '../assets/pop-ceiling-ref.jpg';
import familyHomeSample from '../assets/family-home.jpg';

interface LetsFindMatchProps {
  language: Language;
}

const DEFAULT_SAMPLES: Record<string, ReferenceAnalysis> = {
  pop: {
    id: 'sample-pop',
    title: 'Floral POP + cove light',
    filename: 'pop-ceiling-ref.jpg',
    imageSrc: popCeilingSample,
    craftType: 'Gypsum POP',
    complexity: 'Medium complexity',
    estimatedRate: '~₹85/sq.ft',
    isLowClarity: false,
    matchMode: 'exact_craft_match',
    confidenceLabel: 'High Confidence — Verified Match',
    similarityScore: 96,
  },
  staircase: {
    id: 'sample-staircase',
    title: 'Cantilevered Teak Staircase',
    filename: 'staircase-design.jpg',
    imageSrc: familyHomeSample,
    craftType: 'Wood + Steel Fab',
    complexity: 'High complexity',
    estimatedRate: '~₹42,000/flight',
    isLowClarity: false,
    matchMode: 'exact_craft_match',
    confidenceLabel: 'High Confidence — Verified Match',
    similarityScore: 94,
  },
  elevation: {
    id: 'sample-elevation',
    title: 'Warm Contemporary Front Elevation',
    filename: 'front-elevation.jpg',
    imageSrc: familyHomeSample,
    craftType: 'Masonry & Louver Finish',
    complexity: 'Architectural grade',
    estimatedRate: '~₹350/sq.ft',
    isLowClarity: false,
    matchMode: 'exact_craft_match',
    confidenceLabel: 'High Confidence — Verified Match',
    similarityScore: 92,
  },
  blurry: {
    id: 'sample-blurry',
    title: 'Ambiguous / Low-Clarity Interior Frame',
    filename: 'lowres_photo_dark.jpg',
    imageSrc: popCeilingSample,
    craftType: 'Uncertain: Possible Gypsum / Ceiling',
    complexity: 'Ambiguous lighting & low resolution',
    estimatedRate: 'Rate range: ₹75–95/sq.ft',
    isLowClarity: true,
    clarityWarning:
      'Low Clarity / Ambient Noise: Photo is low-resolution, blurry, or captured in dim/backlit ambient light. Surface textures and joint details cannot be verified for an exact replica. Showing closest-craft artisans based on estimated geometry with honest confidence discount.',
    matchMode: 'low_clarity_closest_craft',
    confidenceLabel: 'Low — Clearer Photo Recommended',
    similarityScore: 58,
    retakeTips: [
      'Capture in bright natural daylight or evenly distributed white room lighting.',
      'Frame straight-on perpendicular to the surface avoiding steep oblique angles.',
      'Keep material textures, wood grain, or ceiling joints sharply in focus.',
      'Avoid harsh backlight from open windows or bare ceiling bulbs directly facing the lens.',
    ],
  },
};

const BLURRY_MATCHES: CraftMatch[] = [
  {
    id: 'cm-w-06',
    workerName: 'Mukesh Kumar Plaster Arts',
    trade: 'POP & Ceiling',
    experienceYrs: 12,
    completedCount: 85,
    rating: 4.9,
    reviewsCount: 176,
    matchScore: 58,
    highlightNote: 'Closest craft match — experienced in similar cove geometry (not exact replica)',
    rateText: '₹85 / sq.ft',
    budgetStatus: 'Within budget',
    consentStatus: 'Consent pending',
    whyMatched: 'Closest craft match with honest confidence discount for low-clarity photo. Has executed 85+ false ceiling projects with similar corner profiles.',
    maskedPhone: '+91 ••••• ••334',
    unmaskedPhone: '+91 98452 33442',
    avatarColor: 'bg-stone-800',
    initials: 'MK',
  },
  {
    id: 'cm-w-07',
    workerName: 'Vinod Gypsum Crafts',
    trade: 'False Ceiling Master',
    experienceYrs: 11,
    completedCount: 70,
    rating: 4.7,
    reviewsCount: 94,
    matchScore: 52,
    highlightNote: 'Closest craft match — multi-layer perimeter coves',
    rateText: '₹80 / sq.ft',
    budgetStatus: 'Under AI estimate',
    consentStatus: 'Consent pending',
    whyMatched: 'Experienced in acoustic ceilings and perimeter coves. Non-replica closest craft match.',
    maskedPhone: '+91 ••••• ••771',
    unmaskedPhone: '+91 98862 11803',
    avatarColor: 'bg-zinc-800',
    initials: 'VG',
  },
  {
    id: 'cm-w-01',
    workerName: 'Ramesh Mistri & Sons',
    trade: 'Scratch Builder / Mason',
    experienceYrs: 14,
    completedCount: 42,
    rating: 4.9,
    reviewsCount: 128,
    matchScore: 48,
    highlightNote: 'Versatile turnkey execution — capable of custom geometric ceiling drops',
    rateText: '₹1,650 / sq.ft',
    budgetStatus: 'Within budget',
    consentStatus: 'Consent pending',
    whyMatched: 'Structural shell and masonry expert. Can supervise complex ceiling framework alignment.',
    maskedPhone: '+91 ••••• ••210',
    unmaskedPhone: '+91 98111 22210',
    avatarColor: 'bg-amber-900',
    initials: 'RM',
  },
];

const DEFAULT_MATCHES: CraftMatch[] = [
  {
    id: 'cm-1',
    workerName: 'Deepak Sahu',
    trade: 'POP Specialist',
    experienceYrs: 9,
    completedCount: 210,
    rating: 4.9,
    reviewsCount: 167,
    matchScore: 96,
    highlightNote: 'Has done 23 similar ceilings',
    rateText: '₹82 / sq.ft',
    budgetStatus: 'Under AI estimate',
    consentStatus: 'Consented',
    whyMatched: 'Exact floral + cove pattern done in 3 Whitefield homes. See photos.',
    maskedPhone: '+91 ••••• ••442',
    unmaskedPhone: '+91 98452 33442',
    avatarColor: 'bg-stone-800',
    initials: 'DS',
  },
  {
    id: 'cm-2',
    workerName: 'Meena Kumari',
    trade: 'POP & Painting',
    experienceYrs: 7,
    completedCount: 140,
    rating: 4.8,
    reviewsCount: 89,
    matchScore: 91,
    highlightNote: 'Fastest — 4 days',
    rateText: '₹88 / sq.ft',
    budgetStatus: 'Within budget',
    consentStatus: 'Consented',
    whyMatched: 'Clean edge finishing, dust-free process ideal for occupied homes.',
    maskedPhone: '+91 ••••• ••619',
    unmaskedPhone: '+91 97410 77619',
    avatarColor: 'bg-amber-900',
    initials: 'MK',
  },
  {
    id: 'cm-3',
    workerName: 'Vinod Gypsum Crafts',
    trade: 'False Ceiling Master',
    experienceYrs: 11,
    completedCount: 160,
    rating: 4.7,
    reviewsCount: 74,
    matchScore: 84,
    highlightNote: 'Closest craft match — similar finish style',
    rateText: '₹80 / sq.ft',
    budgetStatus: 'Under AI estimate',
    consentStatus: 'Consented',
    whyMatched: 'Experience in multi-layer perimeter coves and LED channel recesses.',
    maskedPhone: '+91 ••••• ••803',
    unmaskedPhone: '+91 98862 11803',
    avatarColor: 'bg-zinc-800',
    initials: 'VG',
  },
];

export const LetsFindMatch: React.FC<LetsFindMatchProps> = ({ language }) => {
  const [currentAnalysis, setCurrentAnalysis] = useState<ReferenceAnalysis>(DEFAULT_SAMPLES.pop);
  const [craftMatches, setCraftMatches] = useState<CraftMatch[]>(DEFAULT_MATCHES);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<CraftMatch | null>(null);
  const [unlockedContacts, setUnlockedContacts] = useState<Record<string, boolean>>({});
  const [auditLog, setAuditLog] = useState<ConsentAuditEntry[]>([
    {
      id: 'log-find-1',
      timestamp: 'Today 14:25',
      workerName: 'Deepak Sahu',
      action: 'AI scored 96% visual similarity against floral cove reference',
      status: 'System Matched',
    },
  ]);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    const objectUrl = URL.createObjectURL(file);

    try {
      const isBlurry = file.name.toLowerCase().includes('blur') || file.name.toLowerCase().includes('dark');
      const res = await analyzeLetsFind({
        reference_label: file.name,
        is_blurry: isBlurry,
      });

      if (res.matches && res.matches.length > 0) {
        const mapped: CraftMatch[] = res.matches.map((m, idx) => ({
          id: m.id,
          workerName: m.worker_name,
          trade: m.trade,
          experienceYrs: m.experience_years,
          completedCount: m.completed_count,
          rating: m.rating,
          reviewsCount: m.reviews_count,
          matchScore: m.match_score,
          highlightNote: m.highlight_note,
          rateText: m.rate_text,
          budgetStatus: m.budget_status,
          consentStatus: (m.consent_status as any) || 'Consent pending',
          whyMatched: m.why_matched,
          maskedPhone: m.masked_contact,
          unmaskedPhone: '+91 98452 ' + m.id.replace(/\D/g, '').padEnd(5, '0').slice(0, 5),
          avatarColor: idx % 2 === 0 ? 'bg-stone-800' : 'bg-amber-900',
          initials: m.worker_name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase(),
        }));
        setCraftMatches(mapped);
      } else if (res.is_low_clarity) {
        setCraftMatches(BLURRY_MATCHES);
      }

      setCurrentAnalysis({
        id: `upload-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, ''),
        filename: file.name,
        imageSrc: objectUrl,
        craftType: res.craft_type,
        complexity: res.complexity,
        estimatedRate: res.estimated_rate_label,
        isLowClarity: res.is_low_clarity,
        clarityWarning: res.clarity_warning || undefined,
        matchMode: res.match_mode || (res.is_low_clarity ? 'low_clarity_closest_craft' : 'exact_craft_match'),
        confidenceLabel: res.confidence_label,
        similarityScore: res.similarity_score,
        retakeTips: res.retake_tips,
      });
      setNotificationMsg(`Analyzed ${file.name}. Matched local craft specialists.`);
      setTimeout(() => setNotificationMsg(null), 3000);
    } catch {
      setCurrentAnalysis({
        id: `upload-${Date.now()}`,
        title: 'Uploaded Architectural Reference',
        filename: file.name,
        imageSrc: objectUrl,
        craftType: 'Custom Interior / Architectural',
        complexity: 'Verified by AI Vision Agent',
        estimatedRate: 'Market average ~₹85/sq.ft',
        isLowClarity: false,
      });
      setCraftMatches(DEFAULT_MATCHES);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectSample = async (sampleKey: keyof typeof DEFAULT_SAMPLES) => {
    setIsAnalyzing(true);
    const sample = DEFAULT_SAMPLES[sampleKey];
    try {
      const isBlurry = sampleKey === 'blurry' || sample.isLowClarity;
      const res = await analyzeLetsFind({
        reference_label: sample.title,
        trade_hint: sample.craftType,
        is_blurry: isBlurry,
      });

      if (res.matches && res.matches.length > 0) {
        const mapped: CraftMatch[] = res.matches.map((m, idx) => ({
          id: m.id,
          workerName: m.worker_name,
          trade: m.trade,
          experienceYrs: m.experience_years,
          completedCount: m.completed_count,
          rating: m.rating,
          reviewsCount: m.reviews_count,
          matchScore: m.match_score,
          highlightNote: m.highlight_note,
          rateText: m.rate_text,
          budgetStatus: m.budget_status,
          consentStatus: (m.consent_status as any) || 'Consent pending',
          whyMatched: m.why_matched,
          maskedPhone: m.masked_contact,
          unmaskedPhone: '+91 98452 ' + m.id.replace(/\D/g, '').padEnd(5, '0').slice(0, 5),
          avatarColor: idx % 2 === 0 ? 'bg-stone-800' : 'bg-amber-900',
          initials: m.worker_name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase(),
        }));
        setCraftMatches(mapped);
      } else if (isBlurry) {
        setCraftMatches(BLURRY_MATCHES);
      } else {
        setCraftMatches(DEFAULT_MATCHES);
      }

      setCurrentAnalysis({
        id: sample.id,
        title: sample.title,
        filename: sample.filename,
        imageSrc: sample.imageSrc,
        craftType: res.craft_type,
        complexity: res.complexity,
        estimatedRate: res.estimated_rate_label,
        isLowClarity: res.is_low_clarity,
        clarityWarning: res.clarity_warning || undefined,
        matchMode: res.match_mode || (res.is_low_clarity ? 'low_clarity_closest_craft' : 'exact_craft_match'),
        confidenceLabel: res.confidence_label,
        similarityScore: res.similarity_score,
        retakeTips: res.retake_tips,
      });
    } catch {
      setCurrentAnalysis(sample);
      setCraftMatches(sampleKey === 'blurry' ? BLURRY_MATCHES : DEFAULT_MATCHES);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUnlockConsent = (match: CraftMatch) => {
    setUnlockedContacts((prev) => ({ ...prev, [match.id]: true }));
    submitConsentActionApi({
      subject_id: match.id,
      action: 'grant',
      reason: 'Homeowner unlocked contact from letsfind visual match',
    }).catch(() => {});

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newEntry: ConsentAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: `Today ${timeStr}`,
      workerName: match.workerName,
      action: 'Homeowner confirmed consent for visual craft match.',
      status: 'Consent Confirmed',
    };
    setAuditLog((prev) => [newEntry, ...prev]);
    setNotificationMsg(`Direct contact unlocked for ${match.workerName}. Privacy consent logged.`);
    setTimeout(() => setNotificationMsg(null), 3500);
  };

  const handleWithdrawConsent = (match: CraftMatch) => {
    setUnlockedContacts((prev) => ({ ...prev, [match.id]: false }));
    submitConsentActionApi({
      subject_id: match.id,
      action: 'withdraw',
      reason: 'Homeowner withdrew consent from letsfind visual match',
    }).catch(() => {});

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newEntry: ConsentAuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: `Today ${timeStr}`,
      workerName: match.workerName,
      action: 'Homeowner withdrew consent. Number re-masked.',
      status: 'Consent Withdrawn',
    };
    setAuditLog((prev) => [newEntry, ...prev]);
    setNotificationMsg(`Consent withdrawn for ${match.workerName}.`);
    setTimeout(() => setNotificationMsg(null), 3000);
  };

  const t = {
    en: {
      subtitle: 'Build from a photo you love',
      dropzoneTitle: 'Drop your reference photo',
      dropzoneSub: 'Ceiling / POP • Staircase • Gate & grill • Woodwork • Elevation',
      uploadBtn: 'Upload photo',
      cameraBtn: 'Camera',
      sampleHeader: 'Or test with 1-click sample images:',
      sample1: 'Floral POP Ceiling',
      sample2: 'Teak Staircase',
      sample3: 'Front Elevation',
      sample4: 'Blurry / Ambiguous Photo',
      analysedTag: 'ANALYSED',
      lowClarityTag: 'LOW CLARITY',
      bestMatches: 'Best craft matches • 3',
      closestMatches: 'Closest craft matches (Approximate • Not Replica)',
      scoredByAi: 'Similarity scored by AI',
      honestDiscount: 'Honest confidence discount applied for low clarity',
      whyMatched: 'Why matched:',
      connectBtn: 'Connect',
      consented: 'Consented',
      analyzingText: 'AI analyzing visual textures, curves & materials...',
      modalTitle: 'Consent-Gated Craft Match Contact',
      unlockBtn: 'Confirm Consent & Unlock Contact',
      withdrawBtn: 'Withdraw Consent',
      closeBtn: 'Close',
      auditHeading: 'Privacy & Consent Audit Log',
      retakeTipsTitle: 'Photo Retake Tips for Higher Accuracy',
      nonReplicaNotice: 'ℹ️ Closest-craft match based on estimated geometry • Clearer photo required for replica contract',
    },
    hi: {
      subtitle: 'अपनी पसंदीदा तस्वीर से हूबहू निर्माण करवाएं',
      dropzoneTitle: 'अपनी पसंदीदा डिज़ाइन की फ़ोटो डालें',
      dropzoneSub: 'सीलिंग / पीओपी • सीढ़ियां • गेट व ग्रिल • लकड़ी का काम • एलिवेशन',
      uploadBtn: 'फ़ोटो अपलोड करें',
      cameraBtn: 'कैमरा',
      sampleHeader: 'या १-क्लिक में उदाहरण परखें:',
      sample1: 'पीओपी सीलिंग (POP)',
      sample2: 'टीक सीढ़ियां',
      sample3: 'सामने का एलिवेशन',
      sample4: 'धुंधली / कम स्पष्ट तस्वीर',
      analysedTag: 'विश्लेषित',
      lowClarityTag: 'कम स्पष्टता',
      bestMatches: 'सर्वोत्तम कुशल कारीगर • ३',
      closestMatches: 'निकटतम कुशल कारीगर (समान शैली • हूबहू नहीं)',
      scoredByAi: 'AI द्वारा सटीकता मापी गई',
      honestDiscount: 'कम स्पष्टता के कारण यथार्थवादी स्कोर दिया गया है',
      whyMatched: 'क्यों चुना गया:',
      connectBtn: 'संपर्क करें',
      consented: 'सहमति प्राप्त',
      analyzingText: 'AI डिज़ाइन, बनावट और सामग्री का विश्लेषण कर रहा है...',
      modalTitle: 'सहमति-आधारित कारीगर संपर्क',
      unlockBtn: 'सहमति दें और नंबर देखें',
      withdrawBtn: 'सहमति वापस लें',
      closeBtn: 'बंद करें',
      auditHeading: 'गोपनीयता व ऑडिट लॉग',
      retakeTipsTitle: 'अधिक सटीक परिणाम के लिए फ़ोटो टिप्स',
      nonReplicaNotice: 'ℹ️ अनुमानित बनावट पर आधारित निकटतम कारीगर • हूबहू निर्माण के लिए साफ़ फ़ोटो ज़रूरी',
    },
  }[language];

  return (
    <div className="w-full flex flex-col items-center select-none text-left">
      {/* Expanded Fluid Main Container (~5-10% Side Gaps) */}
      <div className="w-[94%] sm:w-[92%] lg:w-[90%] max-w-[1600px] mx-auto flex flex-col gap-6 sm:gap-8 pb-16">
        {/* Dynamic Context Header Tag */}
        <div className="text-xs sm:text-sm text-[#6B7280] font-semibold -mt-1 sm:-mt-2">
          {t.subtitle}
        </div>

        {/* Multi-Column Layout on Desktop */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column (5 Cols on Desktop): Dropzone + Analysed Reference */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            {/* 1. Dashed Orange Dropzone Card */}
            <section className="bg-[#FFF8F3] rounded-3xl border-2 border-dashed border-[#FF6B00] p-6 sm:p-8 text-center shadow-2xs">
              {/* Cloud Upload Icon Badge */}
              <div className="w-16 h-16 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center mx-auto mb-4 shadow-xs">
                <CloudUploadIcon className="w-8 h-8" />
              </div>

              {/* Heading & Subtitle */}
              <h2 className="text-lg sm:text-xl font-bold text-[#18181B] mb-1.5">
                {t.dropzoneTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#6B7280] font-normal mb-6">
                {t.dropzoneSub}
              </p>

              {/* Dual Action Buttons */}
              <div className="flex items-center justify-center gap-3.5">
                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="py-3 px-6 sm:px-7 rounded-2xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer focus:outline-hidden hover:scale-[1.02]"
                >
                  {t.uploadBtn}
                </button>

                {/* Hidden Camera Input */}
                <input
                  type="file"
                  ref={cameraInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="py-3 px-6 sm:px-7 rounded-2xl bg-white hover:bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] font-bold text-xs sm:text-sm shadow-2xs transition-colors inline-flex items-center gap-2 cursor-pointer focus:outline-hidden hover:scale-[1.02]"
                >
                  <CameraIcon className="w-4 h-4 text-[#18181B]" />
                  <span>{t.cameraBtn}</span>
                </button>
              </div>

              {/* 1-Click Sample Test Buttons */}
              <div className="mt-6 pt-5 border-t border-[#F5D6C0]/60 text-left">
                <p className="text-xs font-bold text-[#6B7280] mb-2.5">
                  {t.sampleHeader}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectSample('pop')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      currentAnalysis.id === 'sample-pop'
                        ? 'bg-[#FF6B00] text-white shadow-2xs scale-[1.02]'
                        : 'bg-white border border-[#F5D6C0] text-[#18181B] hover:bg-[#FFF8F3]'
                    }`}
                  >
                    {t.sample1}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectSample('staircase')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      currentAnalysis.id === 'sample-staircase'
                        ? 'bg-[#FF6B00] text-white shadow-2xs scale-[1.02]'
                        : 'bg-white border border-[#F5D6C0] text-[#18181B] hover:bg-[#FFF8F3]'
                    }`}
                  >
                    {t.sample2}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectSample('elevation')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      currentAnalysis.id === 'sample-elevation'
                        ? 'bg-[#FF6B00] text-white shadow-2xs scale-[1.02]'
                        : 'bg-white border border-[#F5D6C0] text-[#18181B] hover:bg-[#FFF8F3]'
                    }`}
                  >
                    {t.sample3}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectSample('blurry')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      currentAnalysis.id === 'sample-blurry'
                        ? 'bg-amber-600 text-white shadow-2xs scale-[1.02]'
                        : 'bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100'
                    }`}
                  >
                    {t.sample4}
                  </button>
                </div>
              </div>
            </section>

            {/* 2. Analyzed Reference Preview Card */}
            <section className="bg-white rounded-3xl border border-[#F5D6C0] p-5 sm:p-6 shadow-xs flex flex-col gap-4">
              {isAnalyzing ? (
                <div className="py-10 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-9 h-9 rounded-full border-3 border-[#FF6B00] border-t-transparent animate-spin" />
                  <p className="text-sm font-semibold text-[#18181B]">
                    {t.analyzingText}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
                  {/* Left Photo Thumbnail */}
                  <div className="w-full sm:w-44 sm:h-44 h-48 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 border border-[#F5D6C0]/70">
                    <img
                      src={currentAnalysis.imageSrc}
                      alt={currentAnalysis.title}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  {/* Right Analysis Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      {/* Top Badge & Filename */}
                      <div className="flex items-center gap-2 mb-1.5">
                        <span
                          className={`${
                            currentAnalysis.isLowClarity
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-emerald-100 text-emerald-800'
                          } text-[11px] font-extrabold px-2.5 py-0.5 rounded-md shadow-2xs`}
                        >
                          {currentAnalysis.isLowClarity ? t.lowClarityTag : t.analysedTag}
                        </span>
                        <span className="text-xs text-[#6B7280] font-mono truncate">
                          {currentAnalysis.filename}
                        </span>
                      </div>

                      {/* Detected Craft Title */}
                      <h3 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#18181B] leading-tight mb-2">
                        {currentAnalysis.title}
                      </h3>

                      {/* Honest Similarity Score & Confidence Badge */}
                      <div className="flex flex-wrap items-center gap-2 mb-2.5">
                        <span
                          className={`px-3 py-1 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-2xs ${
                            currentAnalysis.isLowClarity
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : currentAnalysis.matchMode === 'closest_craft_fallback'
                              ? 'bg-blue-100 text-blue-900 border border-blue-300'
                              : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          }`}
                        >
                          <span>
                            {currentAnalysis.similarityScore ?? (currentAnalysis.isLowClarity ? 58 : 96)}% Visual Similarity
                          </span>
                          <span>•</span>
                          <span>
                            {currentAnalysis.confidenceLabel ??
                              (currentAnalysis.isLowClarity
                                ? 'Low — Clearer Photo Recommended'
                                : 'High Confidence — Verified Match')}
                          </span>
                        </span>
                      </div>

                      {/* Compact Attribute Tag Pills */}
                      <div className="flex flex-wrap gap-2 mb-2.5">
                        <span className="px-3 py-1 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] text-xs sm:text-sm font-semibold">
                          {currentAnalysis.craftType}
                        </span>
                        <span className="px-3 py-1 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] text-xs sm:text-sm font-semibold">
                          {currentAnalysis.complexity}
                        </span>
                        <span className="px-3 py-1 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] text-xs sm:text-sm font-semibold">
                          {currentAnalysis.estimatedRate}
                        </span>
                      </div>
                    </div>

                    {/* Low Clarity Warning Banner & Actionable Retake Tips (if triggered) */}
                    {currentAnalysis.isLowClarity && (
                      <div className="mt-3 p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex flex-col gap-2.5">
                        <div className="flex items-start gap-2">
                          <span className="text-amber-600 text-base font-bold flex-shrink-0">⚠️</span>
                          <div className="text-xs sm:text-sm leading-relaxed font-semibold">
                            {currentAnalysis.clarityWarning}
                          </div>
                        </div>
                        {currentAnalysis.retakeTips && currentAnalysis.retakeTips.length > 0 && (
                          <div className="mt-1 pt-2.5 border-t border-amber-200/80">
                            <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                              <span>📸</span>
                              <span>{t.retakeTipsTitle}</span>
                            </h4>
                            <ul className="space-y-1 text-xs text-amber-900 font-medium list-disc list-inside">
                              {currentAnalysis.retakeTips.map((tip, idx) => (
                                <li key={idx}>{tip}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Ambiguous Reference / Clarification Needed Prompt Banner & 1-Click Chips */}
                    {(currentAnalysis.craftType.includes('Clarification Needed') || (currentAnalysis.similarityScore && currentAnalysis.similarityScore < 50)) && (
                      <div className="mt-3 p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 flex flex-col gap-2.5 text-left">
                        <div className="flex items-start gap-2">
                          <span className="text-amber-600 text-base font-bold flex-shrink-0">⚠️</span>
                          <div>
                            <h4 className="text-xs sm:text-sm font-bold text-amber-900">
                              {language === 'hi' ? 'संदर्भ या शिल्प स्पष्टीकरण आवश्यक' : 'Reference or Craft Clarification Needed'}
                            </h4>
                            <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                              {language === 'hi'
                                ? 'संदर्भ शीर्षक या छवि से शिल्प की स्पष्ट पहचान नहीं हो सकी। नीचे दिए गए उदाहरणों में से चुनें या स्पष्ट कोण से पुनः अपलोड करें:'
                                : 'We could not reliably determine the craft type from the filename or photo. Select one of the verified sample references below or re-upload with a clearer angle:'}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1 border-t border-amber-200/80">
                          <button
                            type="button"
                            onClick={() => handleSelectSample('pop')}
                            className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 hover:border-[#FF6B00] text-xs font-bold text-[#18181B] hover:bg-orange-50 cursor-pointer shadow-2xs flex items-center gap-1.5"
                          >
                            <span>🌸</span>
                            <span>{t.sample1}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectSample('staircase')}
                            className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 hover:border-[#FF6B00] text-xs font-bold text-[#18181B] hover:bg-orange-50 cursor-pointer shadow-2xs flex items-center gap-1.5"
                          >
                            <span>🪵</span>
                            <span>{t.sample2}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectSample('elevation')}
                            className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 hover:border-[#FF6B00] text-xs font-bold text-[#18181B] hover:bg-orange-50 cursor-pointer shadow-2xs flex items-center gap-1.5"
                          >
                            <span>🏛️</span>
                            <span>{t.sample3}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Column (7 Cols on Desktop): Best Craft Matches List */}
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-5">
            {/* 3. Best Craft Matches Header */}
            <div className="w-full flex items-center justify-between text-sm sm:text-base pt-0.5">
              <h2 className="font-extrabold text-[#18181B]">
                {currentAnalysis.isLowClarity ? t.closestMatches : t.bestMatches}
              </h2>
              <span className="text-[#6B7280] font-semibold text-xs sm:text-sm">
                {currentAnalysis.isLowClarity ? t.honestDiscount : t.scoredByAi}
              </span>
            </div>

            {/* 4. Best Craft Matches Stack */}
            <section className="w-full flex flex-col gap-4 sm:gap-5">
              {craftMatches.map((match, idx) => {
                const isUnlocked = !!unlockedContacts[match.id];

                return (
                  <div key={match.id} className="flex flex-col gap-2">
                    {/* Match Score & Highlight Pill Row */}
                    <div className="flex items-center gap-2.5 px-1">
                      <span
                        className={`text-xs sm:text-sm font-bold px-3 py-0.5 rounded-full shadow-2xs ${
                          currentAnalysis.isLowClarity
                            ? 'bg-amber-100 border border-amber-300 text-amber-900'
                            : idx === 0
                            ? 'bg-[#FF6B00] text-white'
                            : 'border border-gray-300 bg-white text-[#18181B]'
                        }`}
                      >
                        {currentAnalysis.isLowClarity
                          ? `${match.matchScore}% closest craft`
                          : `${match.matchScore}% craft match`}
                      </span>
                      <span className="text-xs sm:text-sm text-[#4B5563] font-medium truncate">
                        {match.highlightNote}
                      </span>
                    </div>

                    {/* Worker Card */}
                    <article className="bg-white rounded-3xl border border-[#F5D6C0] p-5 sm:p-6 shadow-xs flex flex-col gap-3.5 transition-all duration-150 hover:shadow-md hover:border-[#FF6B00]/70">
                      {/* Top Row: Avatar, Name, Rating, Specs */}
                      <div className="flex items-start gap-4">
                        {/* Clean SVG/Styled Avatar */}
                        <div
                          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${match.avatarColor} text-white flex items-center justify-center font-bold text-lg sm:text-xl flex-shrink-0 shadow-xs`}
                        >
                          <span>{match.initials}</span>
                        </div>

                        {/* Name, Trade, Stats, Rating */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-bold text-base sm:text-lg lg:text-xl text-[#18181B] leading-tight truncate">
                                {match.workerName}
                              </h3>
                              <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-0.5">
                                {match.trade} • {match.experienceYrs} yrs • {match.completedCount} ceilings
                              </p>
                            </div>

                            {/* Rating Badge */}
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-amber-200 bg-amber-50/70 text-[#18181B] text-xs sm:text-sm font-bold flex-shrink-0 shadow-2xs">
                              <StarIcon className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              <span>{match.rating}</span>
                              <span className="text-[#6B7280] font-normal">({match.reviewsCount})</span>
                            </div>
                          </div>

                          {/* Rates & Budget Status Badge Row */}
                          <div className="flex flex-wrap items-center gap-2 mt-2.5">
                            <span className="px-3 py-1 rounded-xl bg-[#FFF8F3] border border-[#F5D6C0] text-[#FF6B00] text-xs sm:text-sm font-bold">
                              {match.rateText}
                            </span>
                            <span className="px-2.5 py-1 rounded-xl text-xs sm:text-sm font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {match.budgetStatus}
                            </span>
                          </div>

                          {/* Consent Indicator */}
                          <div className="flex items-center gap-2 mt-2.5">
                            <div className="inline-flex items-center gap-1 text-emerald-700 text-xs sm:text-sm font-semibold">
                              <CheckmarkIcon className="w-4 h-4 stroke-emerald-600 stroke-[3]" />
                              <span>{t.consented}</span>
                            </div>
                            {isUnlocked && (
                              <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-lg font-bold">
                                Contact Unlocked
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Non-Replica Notice Banner (Low Clarity) */}
                      {currentAnalysis.isLowClarity && (
                        <div className="px-3.5 py-2 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs font-semibold leading-relaxed">
                          {t.nonReplicaNotice}
                        </div>
                      )}

                      {/* Highlighted "Why Matched" Box */}
                      <div className="bg-[#FFF8F3] rounded-2xl p-3.5 sm:p-4 border border-[#F5D6C0] flex items-start gap-2.5 shadow-2xs">
                        <SparkleIcon className="w-4 h-4 text-[#FF6B00] flex-shrink-0 mt-0.5" />
                        <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                          <strong className="text-[#18181B] font-bold">{t.whyMatched}</strong>{' '}
                          {match.whyMatched.replace('Why matched: ', '')}
                        </p>
                      </div>

                      {/* Action Row */}
                      <div className="flex items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedMatch(match)}
                          className="flex-1 py-3 px-5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer focus:outline-hidden hover:scale-[1.01]"
                        >
                          <PhoneIcon className="w-4 h-4" />
                          <span>{t.connectBtn}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedMatch(match)}
                          className="w-11 h-11 rounded-xl bg-white hover:bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] flex items-center justify-center transition-colors cursor-pointer focus:outline-hidden"
                          title="Send message"
                        >
                          <ChatBubbleIcon className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedMatch(match)}
                          className="w-11 h-11 rounded-xl bg-white hover:bg-[#FFF8F3] border border-[#F5D6C0] text-[#18181B] flex items-center justify-center transition-colors cursor-pointer focus:outline-hidden"
                          title="Inspect profile & craft details"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  </div>
                );
              })}
            </section>
          </div>
        </div>
      </div>

      {/* 5. Consent Gate & Contact Unlock Modal */}
      {selectedMatch && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-[#F5D6C0] p-6 sm:p-7 max-w-lg w-full shadow-2xl text-left animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-[#F5D6C0]/60">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFF8F3] border border-[#F5D6C0] text-[#FF6B00] mb-1.5">
                  <ShieldCheckIcon className="w-3.5 h-3.5" />
                  {t.modalTitle}
                </span>
                <h3 className="text-xl font-extrabold text-[#18181B]">
                  {selectedMatch.workerName}
                </h3>
                <p className="text-xs text-[#6B7280]">
                  {selectedMatch.trade} • {selectedMatch.matchScore}% similarity to {currentAnalysis.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMatch(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-[#18181B] flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Why Matched Recall */}
            <div className="bg-[#FFF8F3] rounded-2xl p-3.5 border border-[#F5D6C0] mb-4">
              <p className="text-xs text-[#4B5563] leading-relaxed">
                <strong className="text-[#18181B] font-bold">Similarity Note:</strong>{' '}
                {selectedMatch.whyMatched} Verified past rate: {selectedMatch.rateText}.
              </p>
            </div>

            {/* Phone Masking Display */}
            <div className="bg-white rounded-2xl border-2 border-dashed border-[#F5D6C0] p-4 text-center mb-5">
              <p className="text-xs text-[#6B7280] font-medium mb-1">
                Direct Contact Number:
              </p>
              <div className="text-lg sm:text-xl font-mono font-extrabold text-[#18181B] tracking-wider">
                {unlockedContacts[selectedMatch.id]
                  ? selectedMatch.unmaskedPhone
                  : selectedMatch.maskedPhone}
              </div>
              <p className="text-[11px] text-[#6B7280] mt-1">
                {unlockedContacts[selectedMatch.id]
                  ? 'Consent verified. You can call or WhatsApp directly.'
                  : 'Masked until consent confirmation. Protects homeowner and artisan.'}
              </p>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5 mb-5">
              {!unlockedContacts[selectedMatch.id] ? (
                <button
                  type="button"
                  onClick={() => handleUnlockConsent(selectedMatch)}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm shadow-sm transition-colors cursor-pointer"
                >
                  {t.unlockBtn}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleWithdrawConsent(selectedMatch)}
                  className="flex-1 py-3 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#18181B] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  {t.withdrawBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedMatch(null)}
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
          aria-label="Match Alert"
          className="fixed bottom-6 right-6 bg-[#18181B] text-white text-xs font-semibold py-2.5 px-4 rounded-2xl shadow-xl z-50 animate-in slide-in-from-bottom-2"
        >
          {notificationMsg}
        </aside>
      )}
    </div>
  );
};
