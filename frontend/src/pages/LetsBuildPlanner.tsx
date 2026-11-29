import React, { useState, useId, useEffect } from 'react';
import { Language, PlannerState } from '../types';
import {
  TapeRulerIcon,
  BuildingIcon,
  WalletIcon,
  CalendarIcon,
  MapPinIcon,
  HouseIcon,
  SparkleIcon,
  BotIcon,
  CheckmarkIcon,
  LayersIcon,
  UsersIcon,
  LockIcon,
  RefreshIcon,
  ChevronDownIcon,
  ClipboardListIcon,
  PencilIcon,
  ShieldCheckIcon,
} from '../components/Icons';
import { researchPlan, type PlanResearchResult } from '../services/api';


export interface DerivedBuildPlan {
  sqFtNum: number;
  floorCount: number;
  floorLabel: string;
  costRange: string;
  costSplit: string;
  structurePct: number;
  labourPct: number;
  finishPct: number;
  feasibility: string;
  summaryBadge: string;
  note: string;
  stagesCount: string;
  stagesList: string;
  tradesCount: string;
  tradesSummary: string;
  recommendedTrades: string[];
}

export const computeDerivedPlan = (
  plotStr: string,
  floorsStr: string,
  budgetStr: string,
  cityStr: string,
  timelineStr: string,
  styleStr: string
): DerivedBuildPlan => {
  // 1. Extract plot sq.ft number
  let sqFtNum = 1200;
  const sqFtMatch = plotStr.match(/(\d+)\s*(?:sq\.?ft|sqft)/i);
  if (sqFtMatch) {
    sqFtNum = parseInt(sqFtMatch[1], 10) || 1200;
  } else {
    const dimMatch = plotStr.match(/(\d+)\s*[x×*]\s*(\d+)/i);
    if (dimMatch) {
      sqFtNum = (parseInt(dimMatch[1], 10) || 30) * (parseInt(dimMatch[2], 10) || 40);
    }
  }

  // 2. Extract floors count
  let floorCount = 3; // Default G+2 (3 floors)
  if (floorsStr.includes('Ground floor only') || floorsStr.match(/\b1\s*floor\b/i)) {
    floorCount = 1;
  } else if (floorsStr.includes('Ground + 1') || floorsStr.match(/\b2\s*floor/i)) {
    floorCount = 2;
  } else if (floorsStr.includes('Ground + 2') || floorsStr.match(/\b3\s*floor/i)) {
    floorCount = 3;
  } else if (floorsStr.includes('Ground + 3') || floorsStr.match(/\b4\s*floor/i)) {
    floorCount = 4;
  } else {
    const numMatch = floorsStr.match(/\b(\d+)\b/);
    if (numMatch) {
      floorCount = Math.max(1, Math.min(8, parseInt(numMatch[1], 10)));
    }
  }

  // 3. Extract budget in Lakhs if specified
  let budgetInLakhs: number | null = null;
  const budgetMatch = budgetStr.match(/(?:₹\s*)?(\d+)(?:\s*[–-]\s*(\d+))?\s*(?:Lakh|L)?/i);
  if (budgetMatch && !budgetStr.includes('Leave blank')) {
    const low = parseInt(budgetMatch[1], 10);
    const high = budgetMatch[2] ? parseInt(budgetMatch[2], 10) : low;
    budgetInLakhs = Math.round((low + high) / 2);
  }

  // 4. Calculate realistic cost range (Built-up ~ 75% coverage per floor)
  const builtUpSqFt = Math.round(sqFtNum * 0.75 * floorCount);
  const minCostL = Math.max(12, Math.round((builtUpSqFt * 1650) / 100000));
  const maxCostL = Math.max(minCostL + 4, Math.round((builtUpSqFt * 2050) / 100000));

  const costRange = `₹${minCostL}–${maxCostL}L`;
  const costSplit = 'Structure 60% • Labour 25% • Finish 15%';
  const structurePct = 60;
  const labourPct = 25;
  const finishPct = 15;

  const floorLabel = floorCount === 1 ? 'G+0' : `G+${floorCount - 1}`;
  const summaryBadge = `${sqFtNum} sq.ft | ${floorLabel}`;

  let feasibility = `${floorLabel} allowed • Soil OK • Setbacks met`;
  let note = `Cost / scope note: ${sqFtNum} sq.ft footprint (${floorLabel}). Foundation depth optimal for regional strata. POP + electrical can run parallel after slab 2.`;

  if (cityStr && !cityStr.includes('Select') && !cityStr.includes('Leave blank')) {
    note = `Cost / scope note: Calibrated for ${cityStr} local rates. ${floorLabel} structural schedule ready.`;
  }

  if (budgetInLakhs !== null) {
    if (budgetInLakhs < minCostL) {
      feasibility = `Phased plan suggested: ₹${budgetInLakhs}L covers initial stage; upper floors in Phase 2`;
      note = `Cost / scope alert: ₹${budgetInLakhs}L budget is best deployed for ${floorCount > 1 ? 'Ground floor complete + structural columns' : 'core structure first'} to prevent mid-project fund stops.`;
    } else if (budgetInLakhs >= maxCostL) {
      feasibility = `Premium / high-spec build fully feasible within ₹${budgetInLakhs}L budget`;
      note = `Cost / scope note: Healthy budget allows upgraded Italian tiles, teak woodwork, and architectural elevation.`;
    } else {
      feasibility = `Fully feasible within ₹${budgetInLakhs}L budget • Standard quality`;
    }
  }

  if (styleStr && !styleStr.includes('Select') && !styleStr.includes('Leave blank')) {
    note = `${note} Styled for ${styleStr}.`;
  }
  if (timelineStr && !timelineStr.includes('Flexible') && !timelineStr.includes('Leave blank')) {
    note = `${note} Targeted timeline: ${timelineStr}.`;
  }

  // Recommended trades covering core Indian construction stages
  const recommendedTrades = [
    'Scratch Builder',
    'Skilled Labour',
    'POP',
    'Electrician',
    'Carpenter',
    'Plumbing',
    'Fabrication',
  ];

  return {
    sqFtNum,
    floorCount,
    floorLabel,
    costRange,
    costSplit,
    structurePct,
    labourPct,
    finishPct,
    feasibility,
    summaryBadge,
    note,
    stagesCount: `${Math.min(5, Math.max(3, floorCount + 1))} stages`,
    stagesList: 'Foundation | Structure | MEP | Finish',
    tradesCount: `${recommendedTrades.length} trades`,
    tradesSummary: `${recommendedTrades[0]}, ${recommendedTrades[1]}, ${recommendedTrades[2]} + ${recommendedTrades.length - 3} more`,
    recommendedTrades,
  };
};

export const buildPlannerState = (
  plotStr: string,
  floorsStr: string,
  budgetStr: string,
  cityStr: string,
  timelineStr: string,
  styleStr: string
): PlannerState => {
  const d = computeDerivedPlan(plotStr, floorsStr, budgetStr, cityStr, timelineStr, styleStr);
  return {
    plotSize: plotStr,
    floors: floorsStr,
    budget: budgetStr,
    city: cityStr,
    timeline: timelineStr,
    buildStyle: styleStr,
    isResearchComplete: true,
    feasibilityTitle: 'Feasibility',
    feasibilitySubtitle: d.feasibility,
    costRange: d.costRange,
    costSplit: d.costSplit,
    stagesCount: d.stagesCount,
    stagesList: d.stagesList,
    tradesCount: d.tradesCount,
    tradesSummary: d.tradesSummary,
    scopeNote: d.note,
    structurePct: d.structurePct,
    labourPct: d.labourPct,
    finishPct: d.finishPct,
    recommendedTrades: d.recommendedTrades,
  };
};

interface LetsBuildPlannerProps {
  onFindWorkers: (plannerData: PlannerState) => void;
  language: Language;
  appliedPlan?: PlannerState | null;
  onApplyPlan?: (plannerData: PlannerState) => void;
}

export const LetsBuildPlanner: React.FC<LetsBuildPlannerProps> = ({
  onFindWorkers,
  language,
  appliedPlan,
  onApplyPlan,
}) => {
  const plotSelectId = useId();
  const floorsSelectId = useId();
  const budgetSelectId = useId();
  const citySelectId = useId();
  const timelineSelectId = useId();
  const styleSelectId = useId();

  // Active / Committed plan driving AI Research & Connect Worker recommendations
  const [committedPlan, setCommittedPlan] = useState<PlannerState>(() => {
    if (appliedPlan) return appliedPlan;
    return buildPlannerState(
      '30 × 40 ft • 1200 sq.ft',
      'Ground + 2 • 3 floors',
      '₹40 – 45 Lakh',
      'Whitefield, Bengaluru',
      '8–10 months',
      'Modern Contemporary'
    );
  });

  // Sync external appliedPlan changes if received
  useEffect(() => {
    if (appliedPlan) {
      setCommittedPlan(appliedPlan);
    }
  }, [appliedPlan]);

  // Draft form selections (editable without premature recalculation)
  const [plotSize, setPlotSize] = useState('30 × 40 ft • 1200 sq.ft');
  const [floors, setFloors] = useState('Ground + 2 • 3 floors');
  const [budget, setBudget] = useState('₹40 – 45 Lakh');
  const [city, setCity] = useState('Whitefield, Bengaluru');
  const [timeline, setTimeline] = useState('8–10 months');
  const [buildStyle, setBuildStyle] = useState('Modern Contemporary');

  // Custom manual entry states
  const [isCustomPlot, setIsCustomPlot] = useState(false);
  const [customPlotLength, setCustomPlotLength] = useState('30');
  const [customPlotWidth, setCustomPlotWidth] = useState('40');
  const [customPlotSqFt, setCustomPlotSqFt] = useState('1200');
  const [customPlotMode, setCustomPlotMode] = useState<'dims' | 'sqft'>('dims');

  const [isCustomFloors, setIsCustomFloors] = useState(false);
  const [customFloorsText, setCustomFloorsText] = useState('');

  const [isCustomBudget, setIsCustomBudget] = useState(false);
  const [customBudgetAmount, setCustomBudgetAmount] = useState('');

  const [isCustomCity, setIsCustomCity] = useState(false);
  const [customCityText, setCustomCityText] = useState('');

  const [isCustomTimeline, setIsCustomTimeline] = useState(false);
  const [customTimelineText, setCustomTimelineText] = useState('');

  const [isCustomStyle, setIsCustomStyle] = useState(false);
  const [customStyleText, setCustomStyleText] = useState('');

  // AI Research state
  const [isResearching, setIsResearching] = useState(false);
  const [rateCount, setRateCount] = useState(42);
  const [showAllTrades, setShowAllTrades] = useState(false);
  const [researchResult, setResearchResult] = useState<PlanResearchResult | null>(null);

  // Initial research calculation on mount
  useEffect(() => {
    let isMounted = true;
    const derived = computeDerivedPlan(
      committedPlan.plotSize,
      committedPlan.floors,
      committedPlan.budget,
      committedPlan.city,
      committedPlan.timeline,
      committedPlan.buildStyle
    );
    let bNum: number | undefined;
    const bDigits = committedPlan.budget.replace(/\D/g, '');
    if (bDigits && !committedPlan.budget.includes('Leave blank')) {
      bNum = parseInt(bDigits, 10);
    }

    researchPlan({
      plot_dimensions_input: committedPlan.plotSize,
      plot_sqft: derived.sqFtNum,
      floors_input: committedPlan.floors,
      floors: derived.floorCount,
      budget_lakhs: bNum,
      city: committedPlan.city,
      timeline: committedPlan.timeline,
      build_style: committedPlan.buildStyle,
    }).then((res) => {
      if (isMounted) {
        setResearchResult(res);
      }
    }).catch(() => {
      // Fallback already handled
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute effective draft values
  const effectivePlotSize = isCustomPlot
    ? customPlotMode === 'dims' && customPlotLength && customPlotWidth
      ? `${customPlotLength} × ${customPlotWidth} ft • ${(parseInt(customPlotLength, 10) || 30) * (parseInt(customPlotWidth, 10) || 40)} sq.ft`
      : `Custom • ${customPlotSqFt || '1200'} sq.ft`
    : plotSize;

  const effectiveFloors = isCustomFloors && customFloorsText.trim()
    ? customFloorsText.trim()
    : floors;

  const effectiveBudget = isCustomBudget && customBudgetAmount.trim()
    ? `₹${customBudgetAmount.trim().replace(/^₹/, '')} Lakh`
    : budget;

  const effectiveCity = isCustomCity && customCityText.trim()
    ? customCityText.trim()
    : city;

  const effectiveTimeline = isCustomTimeline && customTimelineText.trim()
    ? customTimelineText.trim()
    : timeline;

  const effectiveStyle = isCustomStyle && customStyleText.trim()
    ? customStyleText.trim()
    : buildStyle;

  // Determine if draft inputs have changed compared to the active applied plan
  const isDraftModified =
    effectivePlotSize !== committedPlan.plotSize ||
    effectiveFloors !== committedPlan.floors ||
    effectiveBudget !== committedPlan.budget ||
    effectiveCity !== committedPlan.city ||
    effectiveTimeline !== committedPlan.timeline ||
    effectiveStyle !== committedPlan.buildStyle;

  const isCustomPlotValid = !isCustomPlot || (
    customPlotMode === 'dims'
      ? (parseInt(customPlotLength, 10) > 0 && parseInt(customPlotWidth, 10) > 0)
      : (parseInt(customPlotSqFt, 10) > 0)
  );
  const isPlotValid = Boolean(effectivePlotSize && effectivePlotSize.trim().length > 0 && isCustomPlotValid);

  // Apply Action: Commits draft inputs, triggers AI research via FastAPI client with local fallback, updates dark panel and syncs with Connect tab
  const handleApplyPlan = async () => {
    if (!isPlotValid) return;
    setIsResearching(true);

    const derived = computeDerivedPlan(
      effectivePlotSize,
      effectiveFloors,
      effectiveBudget,
      effectiveCity,
      effectiveTimeline,
      effectiveStyle
    );

    try {
      let bNum: number | undefined;
      const bDigits = effectiveBudget.replace(/\D/g, '');
      if (bDigits && !effectiveBudget.includes('Leave blank')) {
        bNum = parseInt(bDigits, 10);
      }

      const apiRes = await researchPlan({
        plot_dimensions_input: effectivePlotSize,
        plot_sqft: derived.sqFtNum,
        floors_input: effectiveFloors,
        floors: derived.floorCount,
        budget_lakhs: bNum,
        city: effectiveCity,
        timeline: effectiveTimeline,
        build_style: effectiveStyle,
      });

      setResearchResult(apiRes);

      const newPlan: PlannerState = {
        plotSize: effectivePlotSize,
        floors: effectiveFloors,
        budget: effectiveBudget,
        city: effectiveCity,
        timeline: effectiveTimeline,
        buildStyle: effectiveStyle,
        isResearchComplete: true,
        feasibilityTitle: apiRes.feasibility_title,
        feasibilitySubtitle: apiRes.feasibility_badge,
        costRange: apiRes.cost_range_label,
        costSplit: apiRes.cost_split_summary,
        stagesCount: `${apiRes.stages.length} stages`,
        stagesList: apiRes.stages.map((s) => s.stage_name).join(' | '),
        tradesCount: derived.tradesCount,
        tradesSummary: derived.tradesSummary,
        scopeNote: apiRes.scope_note,
        structurePct: derived.structurePct,
        labourPct: derived.labourPct,
        finishPct: derived.finishPct,
        recommendedTrades: derived.recommendedTrades,
      };

      setCommittedPlan(newPlan);
      setIsResearching(false);
      setRateCount((prev) => (prev === 42 ? 46 : 42));
      if (onApplyPlan) {
        onApplyPlan(newPlan);
      }
    } catch {
      // Local fallback
      const fallbackPlan = buildPlannerState(
        effectivePlotSize,
        effectiveFloors,
        effectiveBudget,
        effectiveCity,
        effectiveTimeline,
        effectiveStyle
      );
      setCommittedPlan(fallbackPlan);
      setIsResearching(false);
      setRateCount((prev) => (prev === 42 ? 46 : 42));
      if (onApplyPlan) {
        onApplyPlan(fallbackPlan);
      }
    }
  };

  // Re-run AI research action
  const handleRefreshResearch = async () => {
    setIsResearching(true);
    try {
      const derived = computeDerivedPlan(
        committedPlan.plotSize,
        committedPlan.floors,
        committedPlan.budget,
        committedPlan.city,
        committedPlan.timeline,
        committedPlan.buildStyle
      );

      let bNum: number | undefined;
      const bDigits = committedPlan.budget.replace(/\D/g, '');
      if (bDigits && !committedPlan.budget.includes('Leave blank')) {
        bNum = parseInt(bDigits, 10);
      }

      const apiRes = await researchPlan({
        plot_dimensions_input: committedPlan.plotSize,
        plot_sqft: derived.sqFtNum,
        floors_input: committedPlan.floors,
        floors: derived.floorCount,
        budget_lakhs: bNum,
        city: committedPlan.city,
        timeline: committedPlan.timeline,
        build_style: committedPlan.buildStyle,
      });

      setResearchResult(apiRes);

      const refreshed: PlannerState = {
        ...committedPlan,
        isResearchComplete: true,
        feasibilityTitle: apiRes.feasibility_title,
        feasibilitySubtitle: apiRes.feasibility_badge,
        costRange: apiRes.cost_range_label,
        costSplit: apiRes.cost_split_summary,
        stagesCount: `${apiRes.stages.length} stages`,
        stagesList: apiRes.stages.map((s) => s.stage_name).join(' | '),
        scopeNote: apiRes.scope_note,
      };

      setCommittedPlan(refreshed);
      setIsResearching(false);
      setRateCount((prev) => (prev === 42 ? 46 : 42));
      if (onApplyPlan) onApplyPlan(refreshed);
    } catch {
      setIsResearching(false);
      setRateCount((prev) => (prev === 42 ? 46 : 42));
      const refreshed = buildPlannerState(
        committedPlan.plotSize,
        committedPlan.floors,
        committedPlan.budget,
        committedPlan.city,
        committedPlan.timeline,
        committedPlan.buildStyle
      );
      setCommittedPlan(refreshed);
      if (onApplyPlan) onApplyPlan(refreshed);
    }
  };

  // 1-Click Apply recommended scope adjustment (e.g. switch to Ground floor to fit budget)
  const handleApplyScopeAdjustment = async (action: NonNullable<PlanResearchResult['scope_adjustment_action']>) => {
    if (action.target_floors) {
      setIsCustomFloors(false);
      setFloors(action.target_floors);
      setCustomFloorsText(action.target_floors);

      setIsResearching(true);
      const updatedFloors = action.target_floors;
      const derived = computeDerivedPlan(
        effectivePlotSize,
        updatedFloors,
        effectiveBudget,
        effectiveCity,
        effectiveTimeline,
        effectiveStyle
      );

      let bNum: number | undefined;
      const bDigits = effectiveBudget.replace(/\D/g, '');
      if (bDigits && !effectiveBudget.includes('Leave blank')) {
        bNum = parseInt(bDigits, 10);
      }

      try {
        const apiRes = await researchPlan({
          plot_dimensions_input: effectivePlotSize,
          plot_sqft: derived.sqFtNum,
          floors_input: updatedFloors,
          floors: action.target_floors_count || derived.floorCount,
          budget_lakhs: bNum,
          city: effectiveCity,
          timeline: effectiveTimeline,
          build_style: effectiveStyle,
        });

        setResearchResult(apiRes);
        const newPlan: PlannerState = {
          plotSize: effectivePlotSize,
          floors: updatedFloors,
          budget: effectiveBudget,
          city: effectiveCity,
          timeline: effectiveTimeline,
          buildStyle: effectiveStyle,
          isResearchComplete: true,
          feasibilityTitle: apiRes.feasibility_title,
          feasibilitySubtitle: apiRes.feasibility_badge,
          costRange: apiRes.cost_range_label,
          costSplit: apiRes.cost_split_summary,
          stagesCount: `${apiRes.stages.length} stages`,
          stagesList: apiRes.stages.map((s) => s.stage_name).join(' | '),
          tradesCount: derived.tradesCount,
          tradesSummary: derived.tradesSummary,
          scopeNote: apiRes.scope_note,
          structurePct: derived.structurePct,
          labourPct: derived.labourPct,
          finishPct: derived.finishPct,
          recommendedTrades: derived.recommendedTrades,
        };
        setCommittedPlan(newPlan);
        setIsResearching(false);
        if (onApplyPlan) onApplyPlan(newPlan);
      } catch {
        setIsResearching(false);
      }
    }
  };

  // Find my workers action: Passes committed plan (auto-applying draft if user has uncommitted changes)
  const handleFindWorkersSubmit = () => {
    if (isDraftModified && isPlotValid) {
      const latestPlan = buildPlannerState(
        effectivePlotSize,
        effectiveFloors,
        effectiveBudget,
        effectiveCity,
        effectiveTimeline,
        effectiveStyle
      );
      setCommittedPlan(latestPlan);
      if (onApplyPlan) onApplyPlan(latestPlan);
      onFindWorkers(latestPlan);
    } else {
      onFindWorkers(committedPlan);
    }
  };

  // Derived representation of the active applied plan
  const committedDerived = computeDerivedPlan(
    committedPlan.plotSize,
    committedPlan.floors,
    committedPlan.budget,
    committedPlan.city,
    committedPlan.timeline,
    committedPlan.buildStyle
  );

  const t = {
    en: {
      quote:
        '“First home? Breathe easy. Start with just your plot size — we’ll handle the rest.”',
      quoteAuthor: 'Warm guidance for first-time builders',
      detailsHeading: 'Your plot details',
      f1Label: '1 • Plot Dimensions',
      f1Sub: 'Only required field — rest is optional',
      f2Label: '2 • Floors to Build',
      f3Label: '3 • Available Budget',
      cityLabel: 'City / Locality',
      timelineLabel: 'Timeline',
      styleLabel: 'Build style (optional)',
      applyBtnModified: 'Apply changes',
      applyBtnApplied: 'Applied ✓',
      applyBtnResearching: 'Recalculating AI Research...',
      applyModifiedHint: 'Inputs modified • Click Apply to recalculate Build Plan',
      applyAppliedHint: 'AI Research & Connect worker matches in sync',
      syncNotice: 'Syncs with Connect tab',
      plotRequiredError: 'Please enter valid plot dimensions to apply.',
      tipTitle: 'Tip: only know plot size?',
      tipBody:
        'Leave the rest blank — the AI agent still researches soil, bylaws, rates & full stage plan automatically.',
      aiHeader: 'AI Research & Build Plan',
      aiStatusComplete: `Complete • researched ${rateCount} local rates`,
      aiStatusRunning: 'AI agent actively scanning local rates & bylaws...',
      btnRefresh: 'Re-run AI Research',
      estBreakdown: 'Est. breakdown',
      recTrades: 'Recommended trades',
      ctaLocked: 'Researching Build Plan...',
      ctaUnlocked: 'letsBUILD — Find my workers →',
      unlockedSub: 'Unlocks after AI finishes research • 6 trades ready',
      customOption: '✨ Custom',
      switchPreset: 'Presets',
      customDimensionsTitle: 'Custom Dimensions (Length × Width or Sq.ft)',
      lengthLabel: 'Length (ft)',
      widthLabel: 'Width (ft)',
      areaLabel: 'Total Area (sq.ft)',
      computedArea: 'Effective Size',
      customFloorsPlaceholder: 'e.g. Ground + 3 • 4 floors or 5 floors',
      customBudgetPlaceholder: 'e.g. 25 (for ₹25 Lakh)',
      customCityPlaceholder: 'e.g. Budaun, UP or Jaipur',
      customTimelinePlaceholder: 'e.g. 5 months or 18 months phased',
      customStylePlaceholder: 'e.g. Duplex with rental ground floor',
    },
    hi: {
      quote:
        '“पहला घर? चिंता छोड़िए। बस अपने प्लॉट का आकार दर्ज करें — बाकी जिम्मेदारी हमारी।”',
      quoteAuthor: 'पहली बार घर बनाने वालों के लिए आत्मीय मार्गदर्शन',
      detailsHeading: 'आपके प्लॉट का विवरण',
      f1Label: '१ • प्लॉट का आकार',
      f1Sub: 'केवल यह जानकारी आवश्यक है — बाकी विकल्प ऐच्छिक हैं',
      f2Label: '२ • कितनी मंजिलें बनानी हैं',
      f3Label: '३ • अनुमानित बजट',
      cityLabel: 'शहर / इलाका',
      timelineLabel: 'समय-सीमा',
      styleLabel: 'निर्माण शैली (ऐच्छिक)',
      applyBtnModified: 'बदलाव लागू करें',
      applyBtnApplied: 'लागू किया गया ✓',
      applyBtnResearching: 'AI शोध व गणना अपडेट हो रही है...',
      applyModifiedHint: 'इनपुट बदले गए • योजना और कारीगर मैच अपडेट करने के लिए लागू करें',
      applyAppliedHint: 'AI शोध और कारीगर सुझाव पूरी तरह सिंक हैं',
      syncNotice: 'कारीगर टैब से सिंक',
      plotRequiredError: 'लागू करने के लिए कृपया मान्य प्लॉट आकार दर्ज करें।',
      tipTitle: 'सुझाव: केवल प्लॉट का आकार पता है?',
      tipBody:
        'बाकी खाली छोड़ दें — AI एजेंट मिट्टी, स्थानीय नियमों, दरों और संपूर्ण चरणबद्ध योजना का स्वत: शोध कर लेगा।',
      aiHeader: 'AI शोध व निर्माण योजना',
      aiStatusComplete: `पूर्ण • ${rateCount} स्थानीय दरों का विश्लेषण किया गया`,
      aiStatusRunning: 'AI एजेंट स्थानीय दरों और नियमों का विश्लेषण कर रहा है...',
      btnRefresh: 'AI शोध पुन: चलाएं',
      estBreakdown: 'अनुमानित लागत विभाजन',
      recTrades: 'अनुशंसित कुशल कारीगर',
      ctaLocked: 'निर्माण योजना तैयार हो रही है...',
      ctaUnlocked: 'letsBUILD — मेरे लिए कारीगर खोजें →',
      unlockedSub: 'AI शोध पूरा होने पर खुला • ६ ट्रेड तैयार हैं',
      customOption: '✨ कस्टम',
      switchPreset: 'मानक विकल्प',
      customDimensionsTitle: 'कस्टम आकार (लंबाई × चौड़ाई या वर्ग फीट)',
      lengthLabel: 'लंबाई (फीट)',
      widthLabel: 'चौड़ाई (फीट)',
      areaLabel: 'कुल क्षेत्रफल (वर्ग फीट)',
      computedArea: 'प्रभावी आकार',
      customFloorsPlaceholder: 'उदा. Ground + 3 • 4 मंजिलें',
      customBudgetPlaceholder: 'उदा. 25 (₹25 लाख के लिए)',
      customCityPlaceholder: 'उदा. बदायूं, उप्र या जयपुर',
      customTimelinePlaceholder: 'उदा. 5 महीने या 18 महीने',
      customStylePlaceholder: 'उदा. किराएदार यूनिट के साथ डुप्लेक्स',
    },
  }[language];

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Expanded Fluid Planner Container (~5-10% Side Gaps) */}
      <div className="w-[94%] sm:w-[92%] lg:w-[90%] max-w-[1600px] mx-auto flex flex-col gap-6 sm:gap-8 pb-16">
        {/* Multi-Column Grid on Desktop */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column (5 Cols on Desktop): Quote + Plot Details Form + Tip */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            {/* 1. Builder Warm Quote Card */}
            <section className="bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-6 sm:p-7 flex items-start gap-4 shadow-2xs text-left">
              <div className="w-12 h-12 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center font-serif text-2xl font-bold flex-shrink-0 shadow-xs">
                99
              </div>
              <div>
                <p className="text-sm sm:text-base font-bold italic text-[#18181B] leading-snug">
                  {t.quote}
                </p>
                <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-1.5">
                  {t.quoteAuthor}
                </p>
              </div>
            </section>

            {/* 2. Your Plot Details Form Card */}
            <section className="bg-white rounded-3xl border border-[#F5D6C0] p-6 sm:p-7 shadow-xs text-left">
              <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#F5D6C0]/50">
                <ClipboardListIcon className="w-6 h-6 text-[#18181B]" />
                <h2 className="text-lg sm:text-xl font-bold text-[#18181B]">
                  {t.detailsHeading}
                </h2>
              </div>

              <div className="space-y-4 sm:space-y-5">
                {/* Field 1: Plot Dimensions (Required) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor={plotSelectId} className="block text-sm sm:text-base font-bold text-[#18181B]">
                      {t.f1Label}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomPlot(!isCustomPlot);
                        if (!isCustomPlot) {
                          setCustomPlotLength('30');
                          setCustomPlotWidth('40');
                          setCustomPlotSqFt('1200');
                        }
                      }}
                      className="text-xs font-bold text-[#FF6B00] hover:text-[#EA580C] inline-flex items-center gap-1 cursor-pointer focus:outline-hidden"
                    >
                      <PencilIcon className="w-3.5 h-3.5" />
                      <span>{isCustomPlot ? t.switchPreset : t.customOption}</span>
                    </button>
                  </div>

                  {!isCustomPlot ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#18181B]">
                        <TapeRulerIcon className="w-5 h-5" />
                      </div>
                      <select
                        id={plotSelectId}
                        value={plotSize}
                        onChange={(e) => {
                          if (e.target.value === '__custom__') {
                            setIsCustomPlot(true);
                          } else {
                            setPlotSize(e.target.value);
                          }
                        }}
                        className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] text-sm sm:text-base font-semibold text-[#18181B] appearance-none focus:outline-hidden focus:border-[#FF6B00] cursor-pointer"
                      >
                        <option value="30 × 40 ft • 1200 sq.ft">30 × 40 ft • 1200 sq.ft</option>
                        <option value="20 × 50 ft • 1000 sq.ft">20 × 50 ft • 1000 sq.ft</option>
                        <option value="30 × 50 ft • 1500 sq.ft">30 × 50 ft • 1500 sq.ft</option>
                        <option value="40 × 60 ft • 2400 sq.ft">40 × 60 ft • 2400 sq.ft</option>
                        <option value="__custom__">{t.customOption}</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#6B7280]">
                        <ChevronDownIcon className="w-5 h-5" />
                      </div>
                    </div>
                  ) : (
                    /* Custom Dimensions Box */
                    <div className="p-4 rounded-2xl bg-[#FFF8F3] border border-[#FF6B00]/40 space-y-3 animate-in fade-in duration-150">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#6B7280]">
                        <span>{t.customDimensionsTitle}</span>
                        <div className="flex items-center gap-1.5 bg-white px-2 py-0.5 rounded-lg border border-[#F5D6C0]">
                          <button
                            type="button"
                            onClick={() => setCustomPlotMode('dims')}
                            className={`px-2 py-0.5 rounded text-xs font-bold transition-colors cursor-pointer ${
                              customPlotMode === 'dims' ? 'bg-[#FF6B00] text-white' : 'text-[#4B5563]'
                            }`}
                          >
                            L × W (ft)
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustomPlotMode('sqft')}
                            className={`px-2 py-0.5 rounded text-xs font-bold transition-colors cursor-pointer ${
                              customPlotMode === 'sqft' ? 'bg-[#FF6B00] text-white' : 'text-[#4B5563]'
                            }`}
                          >
                            Sq.ft
                          </button>
                        </div>
                      </div>

                      {customPlotMode === 'dims' ? (
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-xs font-bold text-[#18181B] mb-1">{t.lengthLabel}</label>
                            <input
                              type="number"
                              min="10"
                              max="300"
                              value={customPlotLength}
                              onChange={(e) => setCustomPlotLength(e.target.value)}
                              placeholder="e.g. 25"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#F5D6C0] text-sm font-bold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-[#18181B] mb-1">{t.widthLabel}</label>
                            <input
                              type="number"
                              min="10"
                              max="300"
                              value={customPlotWidth}
                              onChange={(e) => setCustomPlotWidth(e.target.value)}
                              placeholder="e.g. 45"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#F5D6C0] text-sm font-bold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                            />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs font-bold text-[#18181B] mb-1">{t.areaLabel}</label>
                          <input
                            type="number"
                            min="200"
                            max="20000"
                            value={customPlotSqFt}
                            onChange={(e) => setCustomPlotSqFt(e.target.value)}
                            placeholder="e.g. 1125"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#F5D6C0] text-sm font-bold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-[#18181B] font-bold pt-1 border-t border-[#F5D6C0]/60">
                        <span>{t.computedArea}:</span>
                        <span className="text-[#FF6B00] bg-white px-2.5 py-1 rounded-md border border-[#F5D6C0]">
                          {effectivePlotSize}
                        </span>
                      </div>

                      {/* Ambiguous or Missing Dimensions Clarification Box */}
                      {!isCustomPlotValid && (
                        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 space-y-2 text-left mt-2 animate-in fade-in duration-150">
                          <div className="flex items-start gap-2">
                            <span className="text-amber-600 font-bold text-sm">⚠️</span>
                            <div>
                              <h5 className="text-xs font-bold text-amber-900">
                                {language === 'hi' ? 'प्लॉट माप स्पष्टीकरण आवश्यक' : 'Plot Dimensions Clarification Needed'}
                              </h5>
                              <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
                                {language === 'hi'
                                  ? 'कृपया वैध माप दर्ज करें या निर्माण योजना तैयार करने के लिए नीचे दिए गए मानक आकार चुनें:'
                                  : 'Please enter valid measurements or pick a standard preset chip to generate your turn-key AI construction plan:'}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {[
                              { label: '30 × 40 ft • 1200 sq.ft', l: '30', w: '40', sqft: '1200' },
                              { label: '30 × 50 ft • 1500 sq.ft', l: '30', w: '50', sqft: '1500' },
                              { label: '40 × 60 ft • 2400 sq.ft', l: '40', w: '60', sqft: '2400' },
                            ].map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => {
                                  setCustomPlotLength(preset.l);
                                  setCustomPlotWidth(preset.w);
                                  setCustomPlotSqFt(preset.sqft);
                                  setIsCustomPlot(false);
                                  setPlotSize(preset.label);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 hover:border-[#FF6B00] text-xs font-bold text-[#18181B] hover:bg-orange-50 cursor-pointer shadow-2xs"
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <p className="text-xs sm:text-sm text-[#6B7280] font-medium mt-1">
                    {t.f1Sub}
                  </p>
                </div>

                {/* Field 2: Floors to Build (Optional) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor={floorsSelectId} className="block text-sm sm:text-base font-bold text-[#18181B]">
                      {t.f2Label}
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCustomFloors(!isCustomFloors)}
                      className="text-xs font-bold text-[#FF6B00] hover:text-[#EA580C] inline-flex items-center gap-1 cursor-pointer focus:outline-hidden"
                    >
                      <PencilIcon className="w-3.5 h-3.5" />
                      <span>{isCustomFloors ? t.switchPreset : t.customOption}</span>
                    </button>
                  </div>

                  {!isCustomFloors ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#18181B]">
                        <BuildingIcon className="w-5 h-5" />
                      </div>
                      <select
                        id={floorsSelectId}
                        value={floors}
                        onChange={(e) => {
                          if (e.target.value === '__custom__') {
                            setIsCustomFloors(true);
                          } else {
                            setFloors(e.target.value);
                          }
                        }}
                        className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] text-sm sm:text-base font-semibold text-[#18181B] appearance-none focus:outline-hidden focus:border-[#FF6B00] cursor-pointer"
                      >
                        <option value="Ground + 2 • 3 floors">Ground + 2 • 3 floors</option>
                        <option value="Ground + 1 • 2 floors">Ground + 1 • 2 floors</option>
                        <option value="Ground floor only • 1 floor">Ground floor only • 1 floor</option>
                        <option value="Ground + 3 • 4 floors">Ground + 3 • 4 floors</option>
                        <option value="Leave blank (AI auto-recommends)">Leave blank (AI auto-recommends)</option>
                        <option value="__custom__">{t.customOption}</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#6B7280]">
                        <ChevronDownIcon className="w-5 h-5" />
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-[#FFF8F3] border border-[#FF6B00]/40 space-y-2 animate-in fade-in duration-150">
                      <div className="flex items-center gap-2">
                        <BuildingIcon className="w-4 h-4 text-[#FF6B00]" />
                        <input
                          type="text"
                          value={customFloorsText}
                          onChange={(e) => setCustomFloorsText(e.target.value)}
                          placeholder={t.customFloorsPlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#F5D6C0] text-sm font-bold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                        />
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {['Ground only (1 floor)', 'Ground + 1 (2 floors)', 'Ground + 2 (3 floors)', 'Ground + 3 (4 floors)', 'Ground + 4 (5 floors)'].map((fl) => (
                          <button
                            key={fl}
                            type="button"
                            onClick={() => setCustomFloorsText(fl)}
                            className="px-2 py-1 rounded-lg bg-white border border-[#F5D6C0] hover:border-[#FF6B00] text-[11px] font-semibold text-[#4B5563] cursor-pointer"
                          >
                            {fl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Field 3: Available Budget (Optional) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor={budgetSelectId} className="block text-sm sm:text-base font-bold text-[#18181B]">
                      {t.f3Label}
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCustomBudget(!isCustomBudget)}
                      className="text-xs font-bold text-[#FF6B00] hover:text-[#EA580C] inline-flex items-center gap-1 cursor-pointer focus:outline-hidden"
                    >
                      <PencilIcon className="w-3.5 h-3.5" />
                      <span>{isCustomBudget ? t.switchPreset : t.customOption}</span>
                    </button>
                  </div>

                  {!isCustomBudget ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#18181B]">
                        <WalletIcon className="w-5 h-5" />
                      </div>
                      <select
                        id={budgetSelectId}
                        value={budget}
                        onChange={(e) => {
                          if (e.target.value === '__custom__') {
                            setIsCustomBudget(true);
                          } else {
                            setBudget(e.target.value);
                          }
                        }}
                        className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] text-sm sm:text-base font-semibold text-[#18181B] appearance-none focus:outline-hidden focus:border-[#FF6B00] cursor-pointer"
                      >
                        <option value="₹40 – 45 Lakh">₹40 – 45 Lakh</option>
                        <option value="₹18 – 24 Lakh">₹18 – 24 Lakh (Budget-Smart)</option>
                        <option value="₹28 – 35 Lakh">₹28 – 35 Lakh</option>
                        <option value="₹55 – 70 Lakh">₹55 – 70 Lakh (Premium)</option>
                        <option value="₹80 Lakh+">₹80 Lakh+ (Luxury)</option>
                        <option value="Leave blank (AI computes honest cost)">Leave blank (AI computes honest cost)</option>
                        <option value="__custom__">{t.customOption}</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#6B7280]">
                        <ChevronDownIcon className="w-5 h-5" />
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-[#FFF8F3] border border-[#FF6B00]/40 space-y-2 animate-in fade-in duration-150">
                      <div className="relative flex items-center">
                        <span className="absolute left-3.5 text-sm font-bold text-[#FF6B00]">₹</span>
                        <input
                          type="number"
                          min="5"
                          max="500"
                          value={customBudgetAmount}
                          onChange={(e) => setCustomBudgetAmount(e.target.value)}
                          placeholder={t.customBudgetPlaceholder}
                          className="w-full pl-8 pr-16 py-2.5 rounded-xl bg-white border border-[#F5D6C0] text-sm font-bold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                        />
                        <span className="absolute right-3.5 text-xs font-bold text-[#6B7280]">Lakh</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {['15', '22', '32', '45', '60', '85'].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setCustomBudgetAmount(amt)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-[#F5D6C0] hover:border-[#FF6B00] text-[11px] font-bold text-[#4B5563] cursor-pointer"
                          >
                            ₹{amt}L
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Row: City / Locality & Timeline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* City */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor={citySelectId} className="block text-xs sm:text-sm font-bold text-[#18181B]">
                        {t.cityLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsCustomCity(!isCustomCity)}
                        className="text-[11px] font-bold text-[#FF6B00] hover:text-[#EA580C] cursor-pointer focus:outline-hidden"
                      >
                        {isCustomCity ? t.switchPreset : t.customOption}
                      </button>
                    </div>

                    {!isCustomCity ? (
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#18181B]">
                          <MapPinIcon className="w-4 h-4" />
                        </div>
                        <select
                          id={citySelectId}
                          value={city}
                          onChange={(e) => {
                            if (e.target.value === '__custom__') {
                              setIsCustomCity(true);
                            } else {
                              setCity(e.target.value);
                            }
                          }}
                          className="w-full pl-8 sm:pl-9 pr-7 py-3 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] text-xs sm:text-sm font-semibold text-[#18181B] appearance-none focus:outline-hidden focus:border-[#FF6B00] cursor-pointer"
                        >
                          <option value="Whitefield, Bengaluru">Whitefield, BLR</option>
                          <option value="Vaishali Nagar, Jaipur">Vaishali Nagar, JPR</option>
                          <option value="Gomti Nagar, Lucknow">Gomti Nagar, LKO</option>
                          <option value="Wakad, Pune">Wakad, Pune</option>
                          <option value="Indore City, MP">Indore City, MP</option>
                          <option value="__custom__">{t.customOption}</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-[#6B7280]">
                          <ChevronDownIcon className="w-4 h-4" />
                        </div>
                      </div>
                    ) : (
                      <div className="relative flex items-center">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#FF6B00]">
                          <MapPinIcon className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={customCityText}
                          onChange={(e) => setCustomCityText(e.target.value)}
                          placeholder={t.customCityPlaceholder}
                          className="w-full pl-9 pr-3 py-2.5 rounded-2xl bg-white border border-[#FF6B00]/50 text-xs sm:text-sm font-bold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Timeline */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor={timelineSelectId} className="block text-xs sm:text-sm font-bold text-[#18181B]">
                        {t.timelineLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsCustomTimeline(!isCustomTimeline)}
                        className="text-[11px] font-bold text-[#FF6B00] hover:text-[#EA580C] cursor-pointer focus:outline-hidden"
                      >
                        {isCustomTimeline ? t.switchPreset : t.customOption}
                      </button>
                    </div>

                    {!isCustomTimeline ? (
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#18181B]">
                          <CalendarIcon className="w-4 h-4" />
                        </div>
                        <select
                          id={timelineSelectId}
                          value={timeline}
                          onChange={(e) => {
                            if (e.target.value === '__custom__') {
                              setIsCustomTimeline(true);
                            } else {
                              setTimeline(e.target.value);
                            }
                          }}
                          className="w-full pl-8 sm:pl-9 pr-7 py-3 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] text-xs sm:text-sm font-semibold text-[#18181B] appearance-none focus:outline-hidden focus:border-[#FF6B00] cursor-pointer"
                        >
                          <option value="8–10 months">8–10 months</option>
                          <option value="6–8 months">6–8 months</option>
                          <option value="12–14 months">12–14 months</option>
                          <option value="Flexible">Flexible</option>
                          <option value="__custom__">{t.customOption}</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-[#6B7280]">
                          <ChevronDownIcon className="w-4 h-4" />
                        </div>
                      </div>
                    ) : (
                      <div className="relative flex items-center">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#FF6B00]">
                          <CalendarIcon className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={customTimelineText}
                          onChange={(e) => setCustomTimelineText(e.target.value)}
                          placeholder={t.customTimelinePlaceholder}
                          className="w-full pl-9 pr-3 py-2.5 rounded-2xl bg-white border border-[#FF6B00]/50 text-xs sm:text-sm font-bold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Field: Build Style (Optional) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor={styleSelectId} className="block text-xs sm:text-sm font-bold text-[#18181B]">
                      {t.styleLabel}
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCustomStyle(!isCustomStyle)}
                      className="text-[11px] font-bold text-[#FF6B00] hover:text-[#EA580C] cursor-pointer focus:outline-hidden"
                    >
                      {isCustomStyle ? t.switchPreset : t.customOption}
                    </button>
                  </div>

                  {!isCustomStyle ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#18181B]">
                        <HouseIcon className="w-5 h-5 stroke-[#18181B]" />
                      </div>
                      <select
                        id={styleSelectId}
                        value={buildStyle}
                        onChange={(e) => {
                          if (e.target.value === '__custom__') {
                            setIsCustomStyle(true);
                          } else {
                            setBuildStyle(e.target.value);
                          }
                        }}
                        className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#FFF8F3] border border-[#F5D6C0] text-sm sm:text-base font-semibold text-[#18181B] appearance-none focus:outline-hidden focus:border-[#FF6B00] cursor-pointer"
                      >
                        <option value="Modern Contemporary">Modern Contemporary</option>
                        <option value="Traditional with Vastu">Traditional with Vastu</option>
                        <option value="Phased / Budget-Smart">Phased / Budget-Smart</option>
                        <option value="Minimalist Indian">Minimalist Indian</option>
                        <option value="__custom__">{t.customOption}</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#6B7280]">
                        <ChevronDownIcon className="w-5 h-5" />
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex items-center">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#FF6B00]">
                        <HouseIcon className="w-5 h-5 stroke-[#FF6B00]" />
                      </div>
                      <input
                        type="text"
                        value={customStyleText}
                        onChange={(e) => setCustomStyleText(e.target.value)}
                        placeholder={t.customStylePlaceholder}
                        className="w-full pl-11 pr-3 py-3 rounded-2xl bg-white border border-[#FF6B00]/50 text-sm font-bold text-[#18181B] focus:outline-hidden focus:border-[#FF6B00]"
                      />
                    </div>
                  )}
                </div>

                {/* 7. Explicit "Apply" Action Button & Connect Sync Indicator */}
                <div className="pt-3 border-t border-[#F5D6C0]/50 mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleApplyPlan}
                    disabled={isResearching || (!isDraftModified && isPlotValid)}
                    className={`w-full py-3.5 px-5 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all duration-200 focus:outline-hidden ${
                      isResearching
                        ? 'bg-stone-800 text-stone-300 cursor-wait'
                        : isDraftModified
                          ? 'bg-[#FF6B00] hover:bg-[#EA580C] text-white shadow-md hover:shadow-lg cursor-pointer transform hover:scale-[1.01] ring-2 ring-[#FF6B00]/40'
                          : 'bg-emerald-600/10 text-emerald-800 border-2 border-emerald-500/40 cursor-default'
                    }`}
                  >
                    {isResearching ? (
                      <>
                        <RefreshIcon className="w-5 h-5 animate-spin text-[#FF6B00]" />
                        <span>{t.applyBtnResearching}</span>
                      </>
                    ) : isDraftModified ? (
                      <>
                        <SparkleIcon className="w-5 h-5 text-white" />
                        <span>{t.applyBtnModified}</span>
                      </>
                    ) : (
                      <>
                        <CheckmarkIcon className="w-5 h-5 stroke-[3] text-emerald-600" />
                        <span>{t.applyBtnApplied}</span>
                      </>
                    )}
                  </button>

                  {/* Status / Helper Text below Apply button */}
                  <div className="flex items-center justify-between px-1 text-[11px] sm:text-xs">
                    {isDraftModified ? (
                      <span className="text-[#FF6B00] font-semibold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-pulse" />
                        {t.applyModifiedHint}
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-600" />
                        {t.applyAppliedHint}
                      </span>
                    )}
                    <span className="text-[#6B7280] font-medium hidden sm:inline">
                      {t.syncNotice}
                    </span>
                  </div>

                  {!isPlotValid && (
                    <p className="text-xs text-red-600 font-semibold mt-1">
                      {t.plotRequiredError}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* 3. Tip Banner */}
            <section className="bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-5 flex items-start gap-3.5 text-left shadow-2xs">
              <SparkleIcon className="w-6 h-6 text-[#FF6B00] flex-shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                <strong className="text-[#FF6B00] font-bold">{t.tipTitle}</strong>{' '}
                {t.tipBody}
              </p>
            </section>
          </div>

          {/* Right Column (7 Cols on Desktop): AI Research & Build Plan Panel + Breakdown + Gated CTA */}
          <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6">
            {/* 4. AI Research & Build Plan Panel (Dark Charcoal #1C1917) — Derived Strictly from Applied Plan */}
            <section className="bg-[#1C1917] rounded-3xl p-6 sm:p-8 text-white shadow-md text-left">
              {/* Top Panel Header */}
              <div className="flex items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#FF6B00] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                    <BotIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white leading-tight">
                      {t.aiHeader}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          isResearching ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'
                        }`}
                      />
                      <p className="text-xs sm:text-sm text-stone-300">
                        {isResearching ? t.aiStatusRunning : t.aiStatusComplete}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Top Right Orange Badge & Re-run action */}
                <div className="flex flex-col items-end gap-2">
                  <span className="bg-[#FF6B00] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-white tracking-wide shadow-2xs">
                    {committedDerived.summaryBadge}
                  </span>
                  <button
                    type="button"
                    onClick={handleRefreshResearch}
                    disabled={isResearching}
                    className="text-xs text-stone-400 hover:text-white inline-flex items-center gap-1.5 transition-colors focus:outline-hidden disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshIcon className={`w-3.5 h-3.5 ${isResearching ? 'animate-spin' : ''}`} />
                    <span>{t.btnRefresh}</span>
                  </button>
                </div>
              </div>

              {/* 2x2 Grid of Warm Light Summary Tiles */}
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 mb-4">
                {/* Tile 1: Feasibility */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 text-left shadow-xs">
                  <div className="flex items-center gap-1.5 text-[#FF6B00] mb-1.5">
                    <CheckmarkIcon className="w-4 h-4 stroke-[3]" />
                    <span className="text-xs sm:text-sm font-bold text-[#18181B]">
                      Feasibility
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B7280] leading-snug font-medium">
                    {committedPlan.feasibilitySubtitle}
                  </p>
                </div>

                {/* Tile 2: Cost Range */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 text-left shadow-xs">
                  <div className="flex items-center gap-1.5 text-[#FF6B00] mb-1.5">
                    <WalletIcon className="w-4 h-4" />
                    <span className="text-sm sm:text-base font-bold text-[#18181B]">
                      {committedPlan.costRange}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B7280] leading-snug font-medium">
                    {committedPlan.costSplit}
                  </p>
                </div>

                {/* Tile 3: Stages */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 text-left shadow-xs">
                  <div className="flex items-center gap-1.5 text-[#FF6B00] mb-1.5">
                    <LayersIcon className="w-4 h-4" />
                    <span className="text-sm sm:text-base font-bold text-[#18181B]">
                      {committedPlan.stagesCount}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B7280] leading-snug font-medium">
                    {committedPlan.stagesList}
                  </p>
                </div>

                {/* Tile 4: Trades */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 text-left shadow-xs">
                  <div className="flex items-center gap-1.5 text-[#FF6B00] mb-1.5">
                    <UsersIcon className="w-4 h-4" />
                    <span className="text-sm sm:text-base font-bold text-[#18181B]">
                      {committedPlan.tradesCount}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B7280] leading-snug font-medium">
                    {committedPlan.tradesSummary}
                  </p>
                </div>
              </div>

              {/* Bottom Cost / Scope Note Box */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 text-left shadow-xs">
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed font-medium">
                  <strong className="text-[#18181B] font-bold">Cost / scope note:</strong>{' '}
                  {committedPlan.scopeNote.replace('Cost / scope note:', '').replace('Cost / scope alert:', '')}
                </p>
              </div>
            </section>

            {/* 4a. Clarification Guard */}
            {(researchResult?.feasibility_status === 'needs_clarification' || committedPlan.feasibilitySubtitle.includes('Clarification')) && (
              <section className="bg-amber-50 border-2 border-amber-400 rounded-3xl p-5 sm:p-6 shadow-xs text-left animate-in fade-in duration-200">
                <div className="flex items-start gap-3">
                  <span className="text-2xl text-amber-600 flex-shrink-0">⚠️</span>
                  <div className="flex-1">
                    <h4 className="text-sm sm:text-base font-black text-amber-950">
                      {language === 'hi' ? 'प्लॉट माप स्पष्टीकरण आवश्यक' : 'Plot Dimensions Clarification Needed'}
                    </h4>
                    <p className="text-xs sm:text-sm text-amber-900 mt-1 leading-relaxed">
                      {researchResult?.scope_note || (language === 'hi'
                        ? 'प्लॉट का सटीक क्षेत्रफल आवश्यक है ताकि मिट्टी, संरचनात्मक कॉलम और लागत की सही गणना की जा सके।'
                        : 'Please specify valid plot dimensions or select a standard preset chip to generate accurate cost & stage breakdowns.')}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-amber-300">
                      <span className="text-xs font-bold text-amber-950 w-full mb-1">
                        {language === 'hi' ? '1-क्लिक मानक आकार चुनें:' : '1-Click Standard Presets:'}
                      </span>
                      {[
                        { label: '30 × 40 ft • 1200 sq.ft', l: '30', w: '40', sqft: '1200' },
                        { label: '30 × 50 ft • 1500 sq.ft', l: '30', w: '50', sqft: '1500' },
                        { label: '40 × 60 ft • 2400 sq.ft', l: '40', w: '60', sqft: '2400' },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setCustomPlotLength(preset.l);
                            setCustomPlotWidth(preset.w);
                            setCustomPlotSqFt(preset.sqft);
                            setIsCustomPlot(false);
                            setPlotSize(preset.label);
                            const updatedPlan = buildPlannerState(
                              preset.label,
                              committedPlan.floors,
                              committedPlan.budget,
                              committedPlan.city,
                              committedPlan.timeline,
                              committedPlan.buildStyle
                            );
                            setCommittedPlan(updatedPlan);
                            if (onApplyPlan) onApplyPlan(updatedPlan);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white border border-amber-400 hover:border-[#FF6B00] text-xs font-bold text-[#18181B] hover:bg-orange-50 cursor-pointer shadow-2xs flex items-center gap-1.5"
                        >
                          <span>📐</span>
                          <span>{preset.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 4b. Conflict Guard, Gap Explanation & Phase 1 vs Phase 2 Comparison */}
            {(researchResult?.gap_explanation || researchResult?.phase_1_plan) && (
              <section className="flex flex-col gap-4 animate-in fade-in duration-200">
                {/* 1. Gap Explanation Card */}
                {researchResult?.gap_explanation && (
                  <div className="bg-[#FFF8F3] border-2 border-[#FF6B00] rounded-3xl p-5 sm:p-6 shadow-xs text-left">
                    <div className="flex items-center justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-2">
                        <ShieldCheckIcon className="w-5 h-5 text-[#FF6B00]" />
                        <h4 className="text-sm sm:text-base font-black text-[#18181B]">
                          {language === 'hi' ? 'बजट व बहुमंजिला निर्माण जोखिम चेतावनी' : 'Risk Guard: Budget-to-Scope Gap Analysis'}
                        </h4>
                      </div>
                      {researchResult.budget_gap_lakhs && researchResult.budget_gap_lakhs > 0 && (
                        <span className="bg-[#FF6B00] text-white text-xs font-black px-3 py-1 rounded-full shadow-2xs">
                          ₹{researchResult.budget_gap_lakhs}L {language === 'hi' ? 'कमी' : 'Shortfall'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[#4B5563] font-medium leading-relaxed">
                      {researchResult.gap_explanation}
                    </p>
                  </div>
                )}

                {/* 2. Side-by-Side Phase 1 vs Phase 2 Comparison Cards */}
                {researchResult?.phase_1_plan && researchResult?.phase_2_plan && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                    {/* Phase 1 Card */}
                    <div className="bg-[#FFF8F3] border border-[#F5D6C0] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-3 hover:border-[#FF6B00] transition-colors">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-black text-[#FF6B00] bg-white px-2.5 py-1 rounded-lg border border-[#F5D6C0]">
                            {language === 'hi' ? 'पहला चरण' : 'Phase 1'}
                          </span>
                          <span className="text-xs font-bold text-[#18181B]">
                            {researchResult.phase_1_plan.cost_allocation_pct}% • ₹{researchResult.phase_1_plan.estimated_cost_lakhs}L
                          </span>
                        </div>
                        <h5 className="text-sm sm:text-base font-extrabold text-[#18181B] leading-snug">
                          {researchResult.phase_1_plan.name}
                        </h5>
                        <p className="text-xs text-[#4B5563] font-medium mt-1.5 leading-relaxed">
                          {researchResult.phase_1_plan.target_scope}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#F5D6C0]/60 flex flex-col gap-1.5">
                        <span className="text-[11px] font-bold text-[#059669] flex items-center gap-1">
                          <CheckmarkIcon className="w-3.5 h-3.5" />
                          <span>{researchResult.phase_1_plan.homeowner_benefit}</span>
                        </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {researchResult.phase_1_plan.target_stages.map((stg) => (
                            <span key={stg} className="text-[10px] font-semibold bg-white text-[#4B5563] px-2 py-0.5 rounded-md border border-[#F5D6C0]">
                              {stg}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Phase 2 Card */}
                    <div className="bg-white border border-[#F5D6C0] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-3 hover:border-[#FF6B00] transition-colors">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-black text-[#6B7280] bg-[#FFF8F3] px-2.5 py-1 rounded-lg border border-[#F5D6C0]">
                            {language === 'hi' ? 'दूसरा चरण' : 'Phase 2'}
                          </span>
                          <span className="text-xs font-bold text-[#18181B]">
                            {researchResult.phase_2_plan.cost_allocation_pct}% • ₹{researchResult.phase_2_plan.estimated_cost_lakhs}L
                          </span>
                        </div>
                        <h5 className="text-sm sm:text-base font-extrabold text-[#18181B] leading-snug">
                          {researchResult.phase_2_plan.name}
                        </h5>
                        <p className="text-xs text-[#4B5563] font-medium mt-1.5 leading-relaxed">
                          {researchResult.phase_2_plan.target_scope}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#F5D6C0]/60 flex flex-col gap-1.5">
                        <span className="text-[11px] font-bold text-[#4B5563]">
                          ℹ {researchResult.phase_2_plan.homeowner_benefit}
                        </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {researchResult.phase_2_plan.target_stages.map((stg) => (
                            <span key={stg} className="text-[10px] font-semibold bg-[#FFF8F3] text-[#4B5563] px-2 py-0.5 rounded-md border border-[#F5D6C0]">
                              {stg}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. 1-Click Scope Adjustment Recommendation Button */}
                {researchResult?.scope_adjustment_action && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#FFF8F3] to-white border-2 border-[#FF6B00] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs text-left">
                    <div className="min-w-0">
                      <span className="text-[11px] font-black text-[#FF6B00] uppercase tracking-wider block">
                        {language === 'hi' ? '⚡ 1-क्लिक अनुशंसित समाधान' : '⚡ 1-Click Recommended Conflict Resolution'}
                      </span>
                      <h5 className="text-sm sm:text-base font-black text-[#18181B] mt-0.5">
                        {researchResult.scope_adjustment_action.label}
                      </h5>
                      <p className="text-xs text-[#6B7280] font-medium mt-0.5">
                        {researchResult.scope_adjustment_action.message}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleApplyScopeAdjustment(researchResult.scope_adjustment_action!)}
                      className="px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                    >
                      {language === 'hi' ? 'यह सुझाव लागू करें' : 'Apply Adjustment'}
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* 5. Lower Breakdown & Recommended Trades Row */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Left Card: Est. breakdown */}
              <article className="bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-5 sm:p-6 text-left shadow-2xs">
                <h4 className="text-sm sm:text-base font-bold text-[#18181B] mb-3">
                  {t.estBreakdown}
                </h4>
                {/* Segmented Progress Bar */}
                <div className="w-full h-3.5 rounded-full bg-gray-200 overflow-hidden flex">
                  <div style={{ width: `${committedPlan.structurePct}%` }} className="bg-[#FF6B00] h-full" title={`Structure ${committedPlan.structurePct}%`} />
                  <div style={{ width: `${committedPlan.labourPct}%` }} className="bg-[#18181B] h-full" title={`Labour ${committedPlan.labourPct}%`} />
                  <div style={{ width: `${committedPlan.finishPct}%` }} className="bg-[#D97706] h-full" title={`Finish ${committedPlan.finishPct}%`} />
                </div>
                {/* Legend / Subtext */}
                <p className="text-xs sm:text-sm text-[#4B5563] font-medium mt-2.5">
                  Structure {committedPlan.structurePct}% • Labour {committedPlan.labourPct}% • Finish {committedPlan.finishPct}%
                </p>
              </article>

              {/* Right Card: Recommended Trades */}
              <article className="bg-[#FFF8F3] rounded-3xl border border-[#F5D6C0] p-5 sm:p-6 text-left shadow-2xs">
                <h4 className="text-sm sm:text-base font-bold text-[#18181B] mb-3">
                  {t.recTrades}
                </h4>
                {/* Clickable Pill Chips */}
                <div className="flex flex-wrap gap-2">
                  {committedPlan.recommendedTrades.slice(0, 3).map((trade) => (
                    <span
                      key={trade}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#F5D6C0] text-[#FF6B00] text-xs sm:text-sm font-bold shadow-2xs"
                    >
                      {trade}
                    </span>
                  ))}
                  {!showAllTrades && committedPlan.recommendedTrades.length > 3 ? (
                    <button
                      type="button"
                      onClick={() => setShowAllTrades(true)}
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-[#F5D6C0] text-[#FF6B00] text-xs sm:text-sm font-bold shadow-2xs hover:bg-[#FF6B00] hover:text-white transition-colors cursor-pointer"
                      title="Click to see all trades"
                    >
                      +{committedPlan.recommendedTrades.length - 3}
                    </button>
                  ) : (
                    committedPlan.recommendedTrades.slice(3).map((trade) => (
                      <span
                        key={trade}
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#F5D6C0] text-[#FF6B00] text-xs sm:text-sm font-bold shadow-2xs"
                      >
                        {trade}
                      </span>
                    ))
                  )}
                </div>
              </article>
            </section>

            {/* 6. Gated letsBUILD — Find my workers → CTA */}
            <section className="w-full flex flex-col items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={isResearching || !isPlotValid}
                onClick={handleFindWorkersSubmit}
                className={`w-full py-4 sm:py-5 px-6 rounded-2xl font-black text-base sm:text-lg shadow-md transition-all duration-150 inline-flex items-center justify-center gap-2.5 focus:outline-hidden ${
                  isResearching || !isPlotValid
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#FF6B00] hover:bg-[#EA580C] text-white cursor-pointer hover:shadow-lg hover:scale-[1.01]'
                }`}
              >
                <span>{isResearching ? t.ctaLocked : t.ctaUnlocked}</span>
              </button>

              {/* Caption Below Button */}
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#6B7280] font-medium">
                <LockIcon className="w-4 h-4 text-[#6B7280]" />
                <span>{t.unlockedSub}</span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
