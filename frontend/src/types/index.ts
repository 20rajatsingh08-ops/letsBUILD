export type RoleType = 'homeowner' | 'builder';

export type Language = 'en' | 'hi';

export type WorkspaceView = 'role-selection' | 'homeowner-workspace' | 'builder-workspace';

export type HomeownerTab = 'home' | 'letsbuild' | 'connect' | 'letsfind' | 'profile' | 'setting';

export interface RoleCardData {
  id: RoleType;
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  tags?: string[];
  tagsHi?: string[];
  ctaText: string;
  ctaTextHi: string;
}

export interface QuoteItem {
  quote: string;
  quoteHi: string;
  author: string;
  authorHi: string;
}

export interface PlannerState {
  plotSize: string;
  floors: string;
  budget: string;
  city: string;
  timeline: string;
  buildStyle: string;
  isResearchComplete: boolean;
  feasibilityTitle: string;
  feasibilitySubtitle: string;
  costRange: string;
  costSplit: string;
  stagesCount: string;
  stagesList: string;
  tradesCount: string;
  tradesSummary: string;
  scopeNote: string;
  structurePct: number;
  labourPct: number;
  finishPct: number;
  recommendedTrades: string[];
}

export type TradeCategory =
  | 'Scratch Builder'
  | 'Skilled Labour'
  | 'POP'
  | 'Electrician'
  | 'Carpenter'
  | 'Plumbing'
  | 'Fabrication';

export interface WorkerProfile {
  id: string;
  name: string;
  trade: string;
  tradeCategory: TradeCategory;
  experienceYrs: number;
  completedHomes: number;
  rating: number;
  reviewsCount: number;
  rateText: string;
  budgetFit: string;
  budgetFitType: 'under' | 'within' | 'above';
  consentStatus: 'Consented' | 'Consent pending';
  whyMatched: string;
  maskedPhone: string;
  unmaskedPhone: string;
  locality: string;
  initials: string;
  avatarColor: string;
}

export interface ConsentAuditEntry {
  id: string;
  timestamp: string;
  workerName: string;
  action: string;
  status: 'Consent Confirmed' | 'Consent Withdrawn' | 'System Matched' | 'Plan Applied';
}


export interface ReferenceAnalysis {
  id: string;
  title: string;
  filename: string;
  imageSrc: string;
  craftType: string;
  complexity: string;
  estimatedRate: string;
  isLowClarity?: boolean;
  clarityWarning?: string;
  matchMode?: 'low_clarity_closest_craft' | 'closest_craft_fallback' | 'exact_craft_match';
  confidenceLabel?: string;
  similarityScore?: number;
  retakeTips?: string[];
}

export interface SavedPlotProject {
  id: string;
  title: string;
  subtitle: string;
  progressPct: number;
  plotDimensions: string;
  planType: string;
  costRange: string;
  tradesMatched: number;
}

export interface ConsentPreferences {
  strictConsentFirst: boolean;
  shareConsentedNumber: boolean;
  aiImproveWithPhotos: boolean;
}

export interface HomeownerProfileData {
  name: string;
  locality: string;
  languages: string;
  isPhoneVerified: boolean;
  mode: 'self' | 'assisted';
}

export interface BuilderProfileData {
  name: string;
  email: string;
  contact: string;
  yearsOfExperience: number;
  expertIn: string[];
  address: string;
  isSaved?: boolean;
}

export interface BuilderWorkPost {
  id: string;
  trade: string;
  caption: string;
  rateType: 'day' | 'sqft' | 'fixed';
  rateValue: string;
  helperWageNote?: string;
  images: string[];
  timestamp: string;
  siteLocation?: string;
}

export interface CraftMatch {
  id: string;
  workerName: string;
  trade: string;
  experienceYrs: number;
  completedCount: number;
  rating: number;
  reviewsCount: number;
  matchScore: number;
  highlightNote: string;
  rateText: string;
  budgetStatus: string;
  consentStatus: 'Consented' | 'Consent pending';
  whyMatched: string;
  maskedPhone: string;
  unmaskedPhone: string;
  avatarColor: string;
  initials: string;
}
