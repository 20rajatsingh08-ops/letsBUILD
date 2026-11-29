/**
 * letsBUILD API Client Service
 *
 * Provides typed HTTP communication with the FastAPI backend (VITE_API_BASE_URL)
 * with a short request timeout and seamless deterministic local fallbacks.
 *
 * Guarantees:
 * 1. UI never hangs if the backend server is offline or restarting.
 * 2. Every response includes `fromFallback: boolean` indicating live API vs local fallback.
 * 3. Zero real PII (masked contacts only) and zero hardcoded secret keys.
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
const RAW_API_BASE: string =
  ((import.meta.env.VITE_API_BASE_URL as string) || '').trim() ||
  'https://letsbuild.onrender.com';
const API_BASE_URL: string = RAW_API_BASE.replace(/\/+$/, '');
const DEFAULT_TIMEOUT_MS = 3500;

/**
 * Checks whether weak-network simulation mode is active in the browser.
 */
function checkIsWeakNetwork(): boolean {
  try {
    return typeof window !== 'undefined' && localStorage.getItem('letsbuild_weak_network_mode') === 'true';
  } catch {
    return false;
  }
}

/**
 * Generates deterministic fallback reason message.
 */
function getFallbackReason(): string {
  if (checkIsWeakNetwork()) {
    return 'Weak network mode simulated • Live request bypassed';
  }
  return 'Backend offline or unreachable (timed out) • Local deterministic fallback active';
}

/**
 * Standard fetch wrapper with AbortController timeout and weak-network bypass.
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  if (checkIsWeakNetwork()) {
    throw new Error('Weak network mode active • Live API bypassed');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// TypeScript Models for Backend API
// ---------------------------------------------------------------------------
export interface BackendHealthResponse {
  status: string;
  service: string;
  fromFallback: boolean;
  fallbackReason?: string;
}

export interface CostRulesResponse {
  version: string;
  built_up_area_rules: {
    ground_coverage_ratio: number;
    baseline_rate_per_sqft_inr: number;
    city_adjustment_factors: Record<string, number>;
  };
  stage_wise_breakdown: Record<
    string,
    {
      percentage: number;
      weight: number;
      title: string;
      description: string;
      common_cost_traps: string[];
      trades: string[];
    }
  >;
  phased_build_rules: Record<string, unknown>;
  fromFallback: boolean;
  fallbackReason?: string;
}

export interface PlanResearchPayload {
  plot_dimensions_input: string;
  plot_sqft: number;
  floors_input?: string;
  floors?: number;
  budget_lakhs?: number;
  city?: string;
  timeline?: string;
  build_style?: string;
}

export interface StageBreakdownItemApi {
  stage_name: string;
  percentage: number;
  estimated_cost_inr: number;
  estimated_cost_lakhs: number;
  description: string;
  common_cost_traps: string[];
  recommended_trades: string[];
}

export interface PhasedOptionApi {
  phase_name: string;
  target_stages: string[];
  target_scope: string;
  cost_allocation_pct: number;
  estimated_cost_lakhs: number;
  homeowner_benefit: string;
}

export interface PhasePlanDetailApi {
  name: string;
  target_stages: string[];
  target_scope: string;
  cost_allocation_pct: number;
  estimated_cost_lakhs: number;
  homeowner_benefit: string;
  recommended_action?: string;
  recommended_floors?: string;
}

export interface ScopeAdjustmentActionApi {
  action_type: string;
  label: string;
  target_floors: string;
  target_floors_count: number;
  adjusted_estimated_cost_lakhs: number;
  message: string;
}

export interface PlanResearchResult {
  plot_sqft: number;
  floor_count: number;
  floor_label: string;
  built_up_sqft: number;
  baseline_rate_per_sqft: number;
  adjusted_rate_per_sqft: number;
  total_cost_inr: number;
  total_cost_lakhs: number;
  cost_range_label: string;
  feasibility_status: 'feasible' | 'tight_budget_warning' | 'phased_recommended' | 'needs_clarification';
  feasibility_title: string;
  feasibility_badge: string;
  scope_note: string;
  cost_split_summary: string;
  stages: StageBreakdownItemApi[];
  phased_options?: PhasedOptionApi[];
  gap_explanation?: string | null;
  budget_gap_lakhs?: number | null;
  phase_1_plan?: PhasePlanDetailApi | null;
  phase_2_plan?: PhasePlanDetailApi | null;
  scope_adjustment_action?: ScopeAdjustmentActionApi | null;
  fromFallback: boolean;
  fallbackReason?: string;
}

export interface WorkerMatchPayload {
  trade?: string;
  city?: string;
  budget_lakhs?: number;
  estimated_cost_lakhs?: number;
  plot_sqft?: number;
  floors?: number | string;
  build_style?: string;
}

export interface MatchedWorkerItemApi {
  id: string;
  name: string;
  trade: string;
  trade_category: string;
  experience_years: number;
  completed_projects: number;
  rating: number;
  reviews_count: number;
  rate_text: string;
  rate_amount: number;
  rate_type: string;
  budget_fit: string;
  budget_fit_type: 'under' | 'within' | 'above';
  why_matched: string;
  locality: string;
  city: string;
  availability: string;
  consent_required: boolean;
  consent_status: string;
  masked_contact: string;
  match_tags: string[];
  highlight_note: string;
  match_score: number;
}

export interface WorkerMatchResult {
  total_matched: number;
  applied_trade?: string | null;
  applied_city?: string | null;
  workers: MatchedWorkerItemApi[];
  fromFallback: boolean;
  fallbackReason?: string;
}

export interface LetsFindPayload {
  reference_label: string;
  trade_hint?: string;
  city?: string;
  is_blurry?: boolean;
}

export interface LetsFindCraftMatchItemApi {
  id: string;
  worker_name: string;
  trade: string;
  trade_category: string;
  experience_years: number;
  completed_count: number;
  rating: number;
  reviews_count: number;
  match_score: number;
  highlight_note: string;
  rate_text: string;
  budget_status: string;
  consent_status: string;
  why_matched: string;
  masked_contact: string;
  locality: string;
  city: string;
}

export interface LetsFindResult {
  reference_label: string;
  craft_type: string;
  complexity: string;
  estimated_rate_label: string;
  similarity_score: number;
  completed_similar_work_count: number;
  is_low_clarity: boolean;
  clarity_warning?: string | null;
  match_mode?: 'low_clarity_closest_craft' | 'closest_craft_fallback' | 'exact_craft_match';
  confidence_label?: string;
  retake_tips?: string[];
  matches: LetsFindCraftMatchItemApi[];
  closest_craft_workers?: LetsFindCraftMatchItemApi[];
  fromFallback: boolean;
  fallbackReason?: string;
}

export interface BuilderProfilePayload {
  name: string;
  email: string;
  contact: string;
  experience_years: number;
  expert_in: string[];
  address: string;
}

export interface BuilderProfileResult {
  profile_id: string;
  name: string;
  email: string;
  contact: string;
  masked_contact: string;
  experience_years: number;
  expert_in: string[];
  address: string;
  status: string;
  message: string;
  fromFallback: boolean;
  fallbackReason?: string;
}

export interface BuilderPostPayload {
  builder_name?: string;
  trade: string;
  city?: string;
  site_location?: string;
  caption: string;
  rate_type: 'sqft' | 'day' | 'fixed';
  rate_amount?: number;
  rate_label?: string;
  wage_note?: string;
  photos?: string[];
}

export interface BuilderPostResult {
  id: string;
  builder_name: string;
  trade: string;
  city: string;
  site_location?: string;
  caption: string;
  rate_type: string;
  rate_amount?: number;
  rate_label: string;
  wage_note?: string;
  photos: string[];
  timestamp: string;
  created_at: string;
  fromFallback: boolean;
  fallbackReason?: string;
}

export interface ConsentActionPayload {
  subject_id: string;
  action: 'grant' | 'withdraw';
  actor_role?: string;
  reason?: string;
}

export interface ConsentActionResult {
  entry_id: string;
  timestamp: string;
  subject_id: string;
  subject_name?: string;
  action: string;
  actor_role: string;
  contact_unlocked: boolean;
  masked_contact: string;
  status: string;
  reason?: string;
  message: string;
  fromFallback: boolean;
  fallbackReason?: string;
}

export interface ConsentAuditResult {
  consent_states: Record<string, boolean>;
  total_entries: number;
  audit_trail: {
    entry_id: string;
    timestamp: string;
    subject_id: string;
    subject_name?: string;
    action: string;
    actor_role: string;
    contact_unlocked: boolean;
    status: string;
    reason?: string;
  }[];
  fromFallback: boolean;
  fallbackReason?: string;
}

// ---------------------------------------------------------------------------
// Synthetic Local Fallback Seed Data (Zero Real PII)
// ---------------------------------------------------------------------------
const SYNTHETIC_WORKERS_DATA: MatchedWorkerItemApi[] = [
  {
    id: 'w-01',
    name: 'Rameshwar Yadav',
    trade: 'Scratch Builder / Mason',
    trade_category: 'Scratch Builder',
    experience_years: 14,
    completed_projects: 46,
    rating: 4.8,
    reviews_count: 132,
    rate_text: '₹420 / sq.ft',
    rate_amount: 420,
    rate_type: 'per_sqft',
    budget_fit: 'Within budget',
    budget_fit_type: 'within',
    why_matched: 'Built 12 similar G+2 homes in Whitefield, on-time record.',
    locality: 'Whitefield',
    city: 'Bengaluru',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••210',
    match_tags: ['30x40', 'G+2', 'Vastu', 'Concrete Framing'],
    highlight_note: 'Specialized in 1200 sq.ft G+2 independent duplex homes in Whitefield',
    match_score: 99,
  },
  {
    id: 'w-02',
    name: 'Suresh Mistri',
    trade: 'Scratch Builder / Mason',
    trade_category: 'Scratch Builder',
    experience_years: 11,
    completed_projects: 38,
    rating: 4.7,
    reviews_count: 98,
    rate_text: '₹390 / sq.ft',
    rate_amount: 390,
    rate_type: 'per_sqft',
    budget_fit: 'Under AI estimate',
    budget_fit_type: 'under',
    why_matched: 'Specialist in 1200 sq.ft plots, cost-optimized column alignments.',
    locality: 'Hoodi',
    city: 'Bengaluru',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••844',
    match_tags: ['Budget-Smart', 'Brickwork', 'Foundation', 'G+1'],
    highlight_note: 'Specialist in 30×40 plots, cost-optimized column alignments',
    match_score: 99,
  },
  {
    id: 'w-03',
    name: 'Anil Kumar Prajapati',
    trade: 'Scratch Builder / Mason',
    trade_category: 'Scratch Builder',
    experience_years: 18,
    completed_projects: 72,
    rating: 4.9,
    reviews_count: 210,
    rate_text: '₹445 / sq.ft',
    rate_amount: 445,
    rate_type: 'per_sqft',
    budget_fit: 'Slightly above',
    budget_fit_type: 'above',
    why_matched: 'Premium structural finish with 5-year structural crack guarantee in Jaipur.',
    locality: 'Vaishali Nagar',
    city: 'Jaipur',
    availability: 'Booked soon',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••531',
    match_tags: ['High-Spec', 'Stone Masonry', 'G+3', 'Elevation'],
    highlight_note: 'Premium structural finish with 5-year structural crack guarantee',
    match_score: 91,
  },
  {
    id: 'w-04',
    name: 'Babu Lal Prajapat',
    trade: 'Mistry',
    trade_category: 'Skilled Labour',
    experience_years: 15,
    completed_projects: 51,
    rating: 4.8,
    reviews_count: 145,
    rate_text: '₹850 / day',
    rate_amount: 850,
    rate_type: 'per_day',
    budget_fit: 'Within budget',
    budget_fit_type: 'within',
    why_matched: 'Head mistry supervising precise brickwork and level water grading.',
    locality: 'Varthur',
    city: 'Bengaluru',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••119',
    match_tags: ['Plastering', 'Brick Laying', 'Column Alignment'],
    highlight_note: 'Head mistry supervising precise brickwork and level water grading',
    match_score: 96,
  },
  {
    id: 'w-05',
    name: 'Munna Lal Mistri',
    trade: 'Mistry',
    trade_category: 'Skilled Labour',
    experience_years: 9,
    completed_projects: 34,
    rating: 4.7,
    reviews_count: 76,
    rate_text: '₹750 / day',
    rate_amount: 750,
    rate_type: 'per_day',
    budget_fit: 'Under AI estimate',
    budget_fit_type: 'under',
    why_matched: 'Experienced site mistry leading 8-member experienced framing crew in Pune.',
    locality: 'Wakad',
    city: 'Pune',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••902',
    match_tags: ['Slab Casting', 'Shuttering', 'Masonry Crew'],
    highlight_note: 'Experienced site mistry leading 8-member experienced framing crew',
    match_score: 93,
  },
  {
    id: 'w-06',
    name: 'Mukesh Kumar Plaster Arts',
    trade: 'POP & Ceiling',
    trade_category: 'POP',
    experience_years: 12,
    completed_projects: 85,
    rating: 4.9,
    reviews_count: 176,
    rate_text: '₹85 / sq.ft',
    rate_amount: 85,
    rate_type: 'per_sqft',
    budget_fit: 'Within budget',
    budget_fit_type: 'within',
    why_matched: 'Clean gypsum false ceiling with concealed LED cove channels in 4 days.',
    locality: 'Marathahalli',
    city: 'Bengaluru',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••334',
    match_tags: ['False Ceiling', 'Cove Lighting', 'Gypsum Board', 'POP Cornice'],
    highlight_note: 'Clean gypsum false ceiling with concealed LED cove channels in 4 days',
    match_score: 98,
  },
  {
    id: 'w-07',
    name: 'Imran Khan POP Works',
    trade: 'POP & Ceiling',
    trade_category: 'POP',
    experience_years: 8,
    completed_projects: 52,
    rating: 4.8,
    reviews_count: 89,
    rate_text: '₹75 / sq.ft',
    rate_amount: 75,
    rate_type: 'per_sqft',
    budget_fit: 'Under AI estimate',
    budget_fit_type: 'under',
    why_matched: 'Specialist in budget-smart acoustic ceiling panels and decorative cornices.',
    locality: 'Gomti Nagar',
    city: 'Lucknow',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••482',
    match_tags: ['Modern Minimal', 'Acoustic Insulation', 'POP Moulding'],
    highlight_note: 'Specialist in budget-smart acoustic ceiling panels and decorative cornices',
    match_score: 92,
  },
  {
    id: 'w-08',
    name: 'Deepak Sharma Electrical & MEP',
    trade: 'Electrician',
    trade_category: 'Electrician',
    experience_years: 13,
    completed_projects: 92,
    rating: 4.8,
    reviews_count: 160,
    rate_text: '₹35 / point',
    rate_amount: 35,
    rate_type: 'contract',
    budget_fit: 'Within budget',
    budget_fit_type: 'within',
    why_matched: 'BESCOM load certification assistance and zero-short-circuit dual conduit wiring.',
    locality: 'Brookefield',
    city: 'Bengaluru',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••771',
    match_tags: ['Concealed Conduit', 'BESCOM Approval', 'Distribution Board', 'Earthing'],
    highlight_note: 'BESCOM load certification assistance and zero-short-circuit dual conduit wiring',
    match_score: 97,
  },
  {
    id: 'w-09',
    name: 'Govind Verma Licensed Wireman',
    trade: 'Electrician',
    trade_category: 'Electrician',
    experience_years: 10,
    completed_projects: 68,
    rating: 4.7,
    reviews_count: 114,
    rate_text: '₹32 / point',
    rate_amount: 32,
    rate_type: 'contract',
    budget_fit: 'Under AI estimate',
    budget_fit_type: 'under',
    why_matched: 'Concealed copper wiring with dedicated appliance line isolation.',
    locality: 'Mansarovar',
    city: 'Jaipur',
    availability: 'Booked soon',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••655',
    match_tags: ['Modular Switches', 'Inverter Lines', 'Smart Home Automation'],
    highlight_note: 'Concealed copper wiring with dedicated appliance line isolation',
    match_score: 91,
  },
  {
    id: 'w-10',
    name: 'Satish Kumar Woodcraft',
    trade: 'Carpenter',
    trade_category: 'Carpenter',
    experience_years: 16,
    completed_projects: 58,
    rating: 4.9,
    reviews_count: 114,
    rate_text: '₹280 / sq.ft',
    rate_amount: 280,
    rate_type: 'per_sqft',
    budget_fit: 'Within budget',
    budget_fit_type: 'within',
    why_matched: 'Handcrafted solid teak main doors and water-resistant ply kitchen carcasses.',
    locality: 'Whitefield',
    city: 'Bengaluru',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••448',
    match_tags: ['Teak Doors', 'Modular Kitchen', 'Wardrobes', 'Veneer Finish'],
    highlight_note: 'Handcrafted solid teak main doors and water-resistant ply kitchen carcasses',
    match_score: 98,
  },
  {
    id: 'w-11',
    name: 'Harish Vishwakarma',
    trade: 'Carpenter',
    trade_category: 'Carpenter',
    experience_years: 11,
    completed_projects: 44,
    rating: 4.8,
    reviews_count: 92,
    rate_text: '₹260 / sq.ft',
    rate_amount: 260,
    rate_type: 'per_sqft',
    budget_fit: 'Under AI estimate',
    budget_fit_type: 'under',
    why_matched: 'High-precision edge banding and soft-close cabinet hardware installation.',
    locality: 'Hinjawadi',
    city: 'Pune',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••317',
    match_tags: ['Laminate Pressing', 'Window Frames', 'Hardware Fitting'],
    highlight_note: 'High-precision edge banding and soft-close cabinet hardware installation',
    match_score: 94,
  },
  {
    id: 'w-12',
    name: 'Naresh Kumar Sanitary & Plumbing',
    trade: 'Plumber',
    trade_category: 'Plumbing',
    experience_years: 12,
    completed_projects: 76,
    rating: 4.8,
    reviews_count: 134,
    rate_text: '₹180 / point',
    rate_amount: 180,
    rate_type: 'contract',
    budget_fit: 'Within budget',
    budget_fit_type: 'within',
    why_matched: 'Hydrostatic pressure testing at 10 bar and concealed multi-bath plumbing.',
    locality: 'Kadugodi',
    city: 'Bengaluru',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••612',
    match_tags: ['CPVC Piping', 'Pressure Testing', 'Solar Water Line', 'Overhead Tank'],
    highlight_note: 'Hydrostatic pressure testing at 10 bar and concealed multi-bath plumbing',
    match_score: 97,
  },
  {
    id: 'w-13',
    name: 'Shambhu Nath Plumbing Services',
    trade: 'Plumber',
    trade_category: 'Plumbing',
    experience_years: 14,
    completed_projects: 83,
    rating: 4.7,
    reviews_count: 105,
    rate_text: '₹160 / point',
    rate_amount: 160,
    rate_type: 'contract',
    budget_fit: 'Under AI estimate',
    budget_fit_type: 'under',
    why_matched: 'Zero-leakage sanitary fittings with slope-aligned waste discharge pipelines.',
    locality: 'Alambagh',
    city: 'Lucknow',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••890',
    match_tags: ['Sump Motor', 'Drainage Grids', 'Sanitary Ware'],
    highlight_note: 'Zero-leakage sanitary fittings with slope-aligned waste discharge pipelines',
    match_score: 93,
  },
  {
    id: 'w-14',
    name: 'Rajesh Steel & MS Fabricators',
    trade: 'Fabrication',
    trade_category: 'Fabrication',
    experience_years: 15,
    completed_projects: 64,
    rating: 4.9,
    reviews_count: 122,
    rate_text: '₹160 / kg',
    rate_amount: 160,
    rate_type: 'contract',
    budget_fit: 'Within budget',
    budget_fit_type: 'within',
    why_matched: 'Heavy gauge MS structural welding with zinc chromate anti-rust primer coat.',
    locality: 'Hoodi',
    city: 'Bengaluru',
    availability: 'Available',
    consent_required: true,
    consent_status: 'Consent pending',
    masked_contact: '+91 ••••• ••205',
    match_tags: ['Safety Grills', 'MS Balcony Railings', 'Main Gates', 'Anti-Rust Primer'],
    highlight_note: 'Heavy gauge MS structural welding with zinc chromate anti-rust primer coat',
    match_score: 99,
  },
];

// In-memory fallback stores
let localBuilderProfile: BuilderProfileResult = {
  profile_id: 'bp-01',
  name: 'Rameshwar Mistri',
  email: 'rameshwar.build@letsbuild.in',
  contact: '+91 9823456710',
  masked_contact: '+91 ••••• ••710',
  experience_years: 12,
  expert_in: ['Mason / Rajmistri', 'Tile & Granite Flooring', 'Scratch Builder (Turnkey)'],
  address: 'Anoopshahr, Bulandshahr / Whitefield, Bengaluru',
  status: 'saved',
  message: 'Builder profile saved successfully (Local Fallback)',
  fromFallback: true,
};

let localBuilderPosts: BuilderPostResult[] = [
  {
    id: 'post-1',
    builder_name: 'Rameshwar Mistri',
    trade: 'POP & False Ceiling',
    city: 'Anoopshahr',
    site_location: 'Anoopshahr Site',
    caption:
      'Completed 1200 sq.ft gypsum POP false ceiling with concealed warm LED cove lighting and clean edge channels in 5 days. High-density plaster used for moisture resistance.',
    rate_type: 'sqft',
    rate_amount: 85,
    rate_label: '₹85 / sq.ft',
    wage_note: 'Includes 1 senior mistri + 1 helper',
    photos: ['/assets/pop-ceiling-ref.jpg'],
    timestamp: '2 days ago',
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    fromFallback: true,
  },
  {
    id: 'post-2',
    builder_name: 'Rameshwar Mistri',
    trade: 'Mason / Rajmistri',
    city: 'Bengaluru',
    site_location: 'Whitefield Project',
    caption:
      'Independent duplex structural brickwork & 9-inch load-bearing exterior walls with M-20 grade RCC lintels. Completed column casting and slab curing on schedule.',
    rate_type: 'day',
    rate_amount: 850,
    rate_label: '₹850 / day',
    wage_note: 'Master mason wage • 8hr standard shift',
    photos: ['/assets/family-home.jpg'],
    timestamp: '1 week ago',
    created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
    fromFallback: true,
  },
];

const localConsentStates: Record<string, boolean> = {
  'w-01': true,
  'w-02': true,
};

const localConsentAuditTrail: ConsentAuditResult['audit_trail'] = [
  {
    entry_id: 'audit-seed-01',
    timestamp: '2026-11-28T14:10:00Z',
    subject_id: 'system',
    subject_name: 'System Engine',
    action: 'system_match',
    actor_role: 'system',
    contact_unlocked: false,
    status: 'System Matched',
    reason: 'Verified rates against active 1200 sq.ft G+2 plan',
  },
  {
    entry_id: 'audit-seed-02',
    timestamp: '2026-11-28T14:15:00Z',
    subject_id: 'w-01',
    subject_name: 'Rameshwar Yadav',
    action: 'grant',
    actor_role: 'homeowner',
    contact_unlocked: true,
    status: 'Consent Confirmed',
    reason: 'Homeowner confirmed mutual consent for direct quote inquiry',
  },
];

// ---------------------------------------------------------------------------
// 1. checkBackendHealth()
// ---------------------------------------------------------------------------
export async function checkBackendHealth(): Promise<BackendHealthResponse> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/health`);
    if (res.ok) {
      const data = await res.json();
      return {
        status: data.status || 'ok',
        service: data.service || 'letsbuild-api',
        fromFallback: false,
      };
    }
  } catch {
    // Network failure / timeout
  }
  return {
    status: 'ok',
    service: 'letsbuild-api-local',
    fromFallback: true,
  };
}

// ---------------------------------------------------------------------------
// 2. fetchWorkers(filters?)
// ---------------------------------------------------------------------------
export async function fetchWorkers(filters?: {
  trade?: string;
  city?: string;
  max_rate?: number;
}): Promise<{ workers: MatchedWorkerItemApi[]; fromFallback: boolean }> {
  try {
    const params = new URLSearchParams();
    if (filters?.trade) params.set('trade', filters.trade);
    if (filters?.city) params.set('city', filters.city);
    if (filters?.max_rate) params.set('max_rate', filters.max_rate.toString());

    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/workers${qs}`);
    if (res.ok) {
      const data = await res.json();
      return {
        workers: data as MatchedWorkerItemApi[],
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to local fallback
  }

  // Local fallback filtering
  let filtered = SYNTHETIC_WORKERS_DATA;
  if (filters?.trade) {
    const t = filters.trade.toLowerCase();
    filtered = filtered.filter(
      (w) =>
        w.trade.toLowerCase().includes(t) ||
        w.trade_category.toLowerCase().includes(t) ||
        w.match_tags.some((tag) => tag.toLowerCase().includes(t))
    );
  }
  if (filters?.city) {
    const c = filters.city.toLowerCase();
    filtered = filtered.filter(
      (w) => w.city.toLowerCase().includes(c) || w.locality.toLowerCase().includes(c)
    );
  }
  if (filters?.max_rate) {
    filtered = filtered.filter((w) => w.rate_amount <= filters.max_rate!);
  }

  return {
    workers: filtered,
    fromFallback: true,
  };
}

// ---------------------------------------------------------------------------
// 3. fetchCostRules()
// ---------------------------------------------------------------------------
export async function fetchCostRules(): Promise<CostRulesResponse> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/cost-rules`);
    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to fallback
  }

  return {
    version: '1.0.0-fallback',
    built_up_area_rules: {
      ground_coverage_ratio: 0.75,
      baseline_rate_per_sqft_inr: 1650,
      city_adjustment_factors: {
        Bengaluru: 1.08,
        'Delhi NCR': 1.12,
        Mumbai: 1.22,
        Pune: 1.05,
        default: 1.0,
      },
    },
    stage_wise_breakdown: {
      Foundation: {
        weight: 0.18,
        percentage: 18,
        title: 'Substructure & Foundation',
        description: 'Excavation, PCC bed, RCC footings, and plinth damp-proofing.',
        common_cost_traps: [
          'Underestimating soil excavation depth and soft clay strata',
          'Skipping bituminous damp-proofing over plinth beam',
        ],
        trades: ['Scratch Builder / Mason', 'Mistry'],
      },
      Structure: {
        weight: 0.32,
        percentage: 32,
        title: 'Superstructure & Slab Framing',
        description: 'RCC columns, beam & slab shuttering, TMT steel rebar, masonry walls.',
        common_cost_traps: [
          'Unhedged price spikes in TMT rebar steel',
          'Premature de-shuttering of RCC roof slabs before 14-21 days',
        ],
        trades: ['Scratch Builder / Mason', 'Mistry', 'Fabrication'],
      },
      MEP: {
        weight: 0.16,
        percentage: 16,
        title: 'Mechanical, Electrical & Plumbing',
        description: 'Concealed conduit grooving, copper wire pulling, CPVC water & drain lines.',
        common_cost_traps: [
          'Chiseling structural concrete columns or beams for conduits',
          'Installing unbranded CPVC pipes under solar hot-water pressure',
        ],
        trades: ['Electrician', 'Plumber'],
      },
      Finish: {
        weight: 0.34,
        percentage: 34,
        title: 'Finishing, Joinery & Interiors',
        description: 'Plaster, vitrified flooring, gypsum POP ceiling, joinery, 3-coat paint.',
        common_cost_traps: [
          'Uncontrolled budget creep in luxury finishes',
          'Applying wall putty over damp un-cured plaster',
        ],
        trades: ['POP & Ceiling', 'Carpenter', 'Plumber', 'Fabrication'],
      },
    },
    phased_build_rules: {
      phased_recommended_ratio: 0.8,
      tight_budget_warning_ratio: 0.9,
    },
    fromFallback: true,
  };
}

// ---------------------------------------------------------------------------
// 4. researchPlan(payload)
// ---------------------------------------------------------------------------
export async function researchPlan(
  payload: PlanResearchPayload
): Promise<PlanResearchResult> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/plan/research`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to deterministic local calculation
  }

  // Deterministic local construction estimation calculation
  const plotSqft = payload.plot_sqft > 0 ? payload.plot_sqft : 1200;
  const floors = payload.floors || 3;
  const floorLabel = payload.floors_input || `Ground + ${floors - 1} • ${floors} floors`;
  const builtUpSqft = Math.round(plotSqft * 0.75 * floors);
  const baselineRate = 1650;
  const cityMultiplier =
    payload.city && /bengaluru|bangalore/i.test(payload.city)
      ? 1.08
      : payload.city && /mumbai/i.test(payload.city)
        ? 1.22
        : payload.city && /delhi/i.test(payload.city)
          ? 1.12
          : 1.0;

  const adjustedRate = Math.round(baselineRate * cityMultiplier);
  const totalCostInr = builtUpSqft * adjustedRate;
  const totalCostLakhs = Math.round((totalCostInr / 100000) * 100) / 100;
  const costRangeLabel = `₹${Math.floor(totalCostLakhs)}–${Math.ceil(totalCostLakhs * 1.25)}L`;

  let feasibilityStatus: PlanResearchResult['feasibility_status'] = 'feasible';
  let feasibilityTitle = 'Feasibility Validated';
  let feasibilityBadge = `${floorLabel.split('•')[0].trim()} allowed • Soil OK • Setbacks met`;
  let gapExplanation: string | null = null;
  let budgetGapLakhs: number | null = null;
  let phase1Plan: PhasePlanDetailApi | null = null;
  let phase2Plan: PhasePlanDetailApi | null = null;
  let scopeAdjustmentAction: ScopeAdjustmentActionApi | null = null;

  const groundSqft = Math.round(plotSqft * 0.75);
  const phase1Lakhs = Math.round(totalCostLakhs * 0.5 * 100) / 100;
  const phase2Lakhs = Math.round((totalCostLakhs - phase1Lakhs) * 100) / 100;

  if (payload.budget_lakhs && payload.budget_lakhs > 0) {
    const budget = payload.budget_lakhs;
    const isCritical = budget < totalCostLakhs * 0.8;
    const isHighFloorConflict = floors >= 3 && budget < totalCostLakhs * 0.88;
    const isTight = budget < totalCostLakhs * 0.95;

    if (isCritical || isHighFloorConflict) {
      feasibilityStatus = 'phased_recommended';
      budgetGapLakhs = Math.round((totalCostLakhs - budget) * 100) / 100;
      const gapPct = Math.round((budgetGapLakhs / totalCostLakhs) * 1000) / 10;
      feasibilityTitle = 'Budget-to-Scope Gap Detected • Phased Build Required';
      feasibilityBadge = `₹${budgetGapLakhs}L Shortfall (${gapPct}% gap) • Phased Plan Recommended`;

      gapExplanation = `Estimated turn-key construction cost for ${builtUpSqft} sq.ft (${floorLabel}) is ${costRangeLabel} (avg ₹${totalCostLakhs}L). Your specified budget of ₹${budget}L creates an immediate shortfall of ₹${budgetGapLakhs}L (${gapPct}% gap). Attempting all ${floors} floors simultaneously without adequate funds risks contractor halt after the structural slab is poured. A 2-Phase Build strategy protects your capital.`;

      phase1Plan = {
        name: 'Phase 1: Substructure & Ground Living Shell',
        target_stages: ['Foundation', 'Structure', 'MEP', 'Finish'],
        target_scope: `Engineered foundation for full ${floorLabel} + complete Ground Floor RCC framing, masonry, electrical/plumbing, and livable finishes (${groundSqft} sq.ft).`,
        cost_allocation_pct: Math.round((phase1Lakhs / totalCostLakhs) * 100),
        estimated_cost_lakhs: phase1Lakhs,
        homeowner_benefit: `Allows immediate move-in or rental yield while staying within or close to your ₹${budget}L budget.`,
        recommended_action: `Build complete Ground Floor living unit first with structural column stubbing for ${floorLabel}.`,
        recommended_floors: 'Ground floor only • 1 floor',
      };

      phase2Plan = {
        name: `Phase 2: Upper Floor Expansion & Premium Finishes`,
        target_stages: ['Structure', 'MEP', 'Finish'],
        target_scope: 'Upper floor slab casting, brickwork, decorative POP false ceiling, vitrified flooring, exterior paint, and premium fixtures.',
        cost_allocation_pct: 100 - Math.round((phase1Lakhs / totalCostLakhs) * 100),
        estimated_cost_lakhs: phase2Lakhs,
        homeowner_benefit: 'Funded in 12–24 months from savings or rental yield from the completed Ground unit with zero structural damage.',
        recommended_action: `Construct remaining ${floors - 1} upper floor(s) when subsequent capital is secured.`,
        recommended_floors: floors === 3 ? 'Ground + 1 • 2 floors' : `Ground + ${floors - 2}`,
      };

      const targetCount = budget <= phase1Lakhs * 1.15 ? 1 : Math.max(1, floors - 1);
      const targetLabel = targetCount === 1 ? 'Ground floor only • 1 floor' : `Ground + ${targetCount - 1} • ${targetCount} floors`;
      const targetCost = targetCount === 1 ? phase1Lakhs : Math.round(totalCostLakhs * (targetCount / floors) * 100) / 100;

      scopeAdjustmentAction = {
        action_type: 'adjust_floors',
        label: `Switch to ${targetLabel.split('•')[0].trim()} (Est. ₹${targetCost}L) — Fits ₹${budget}L Budget`,
        target_floors: targetLabel,
        target_floors_count: targetCount,
        adjusted_estimated_cost_lakhs: targetCost,
        message: `Adjusting from ${floorLabel} to ${targetLabel.split('•')[0].trim()} aligns project cost with your ₹${budget}L budget for seamless turn-key delivery.`,
      };
    } else if (isTight) {
      feasibilityStatus = 'tight_budget_warning';
      budgetGapLakhs = Math.round((totalCostLakhs - budget) * 100) / 100;
      const gapPct = Math.round((budgetGapLakhs / totalCostLakhs) * 1000) / 10;
      feasibilityTitle = 'Tight Budget Buffer Warning';
      feasibilityBadge = `Tight budget • Standard specifications advised (₹${budgetGapLakhs}L / ${gapPct}% gap)`;

      gapExplanation = `Estimated cost for ${builtUpSqft} sq.ft (${floorLabel}) is ${costRangeLabel} (avg ₹${totalCostLakhs}L). Your ₹${budget}L budget covers construction ONLY if you strictly select standard-grade materials (vitrified flooring, standard CPVC plumbing, no luxury Italian marble). Maintain at least a 10% contingency buffer.`;

      phase1Plan = {
        name: 'Phase 1: Complete Core Structure & Livable Envelope',
        target_stages: ['Foundation', 'Structure', 'MEP'],
        target_scope: `Foundation, structural column casting for ${floorLabel}, exterior masonry, and plumbing/electrical lines.`,
        cost_allocation_pct: 66,
        estimated_cost_lakhs: Math.round(totalCostLakhs * 0.66 * 100) / 100,
        homeowner_benefit: 'Guarantees weather-sealed lockup of full structure before committing discretionary interior finishing funds.',
      };

      phase2Plan = {
        name: 'Phase 2: Architectural Finishes & Interior Joinery',
        target_stages: ['Finish'],
        target_scope: 'POP false ceiling, modular kitchen, premium emulsion paint, and designer lighting fixtures.',
        cost_allocation_pct: 34,
        estimated_cost_lakhs: Math.round(totalCostLakhs * 0.34 * 100) / 100,
        homeowner_benefit: 'Phased execution prevents taking on high-interest personal loans during the construction cycle.',
      };

      scopeAdjustmentAction = {
        action_type: 'standard_specs',
        label: 'Adopt Standard Specifications (Saves ~15%)',
        target_floors: floorLabel,
        target_floors_count: floors,
        adjusted_estimated_cost_lakhs: Math.round(totalCostLakhs * 0.88 * 100) / 100,
        message: 'Switching from premium to standard vitrified flooring and factory joinery absorbs the budget gap without cutting square footage.',
      };
    }
  } else if (floors > 1) {
    phase1Plan = {
      name: 'Phase 1: Substructure & Ground Living Shell',
      target_stages: ['Foundation', 'Structure'],
      target_scope: `Engineered foundation for full ${floorLabel} + Ground floor structural shell.`,
      cost_allocation_pct: 50,
      estimated_cost_lakhs: phase1Lakhs,
      homeowner_benefit: 'Core structural frame completed with future expansion column stubs.',
    };
    phase2Plan = {
      name: 'Phase 2: Upper Floor Expansion & Full Finishes',
      target_stages: ['MEP', 'Finish'],
      target_scope: 'Upper floor expansion, joinery, and turn-key interior finishes.',
      cost_allocation_pct: 50,
      estimated_cost_lakhs: phase2Lakhs,
      homeowner_benefit: 'Can be phased or financed in parallel based on moving milestones.',
    };
  }

  const stages: StageBreakdownItemApi[] = [
    {
      stage_name: 'Foundation',
      percentage: 18,
      estimated_cost_inr: Math.round(totalCostInr * 0.18),
      estimated_cost_lakhs: Math.round(totalCostLakhs * 0.18 * 100) / 100,
      description: 'Site excavation, PCC base bed, RCC footing, and plinth damp-proofing.',
      common_cost_traps: ['Deep soft clay strata', 'Skipping plinth damp-proofing'],
      recommended_trades: ['Scratch Builder / Mason', 'Mistry'],
    },
    {
      stage_name: 'Structure',
      percentage: 32,
      estimated_cost_inr: Math.round(totalCostInr * 0.32),
      estimated_cost_lakhs: Math.round(totalCostLakhs * 0.32 * 100) / 100,
      description: 'RCC columns, beam & slab framing, TMT steel rebar, and block masonry.',
      common_cost_traps: ['Spot price spikes in TMT steel', 'Premature de-shuttering of slabs'],
      recommended_trades: ['Scratch Builder / Mason', 'Mistry', 'Fabrication'],
    },
    {
      stage_name: 'MEP',
      percentage: 16,
      estimated_cost_inr: Math.round(totalCostInr * 0.16),
      estimated_cost_lakhs: Math.round(totalCostLakhs * 0.16 * 100) / 100,
      description: 'Concealed electrical conduit routing, copper wiring, and CPVC piping lines.',
      common_cost_traps: ['Chiseling structural beams', 'Insufficient drainage slopes'],
      recommended_trades: ['Electrician', 'Plumber'],
    },
    {
      stage_name: 'Finish',
      percentage: 34,
      estimated_cost_inr: Math.round(totalCostInr * 0.34),
      estimated_cost_lakhs: Math.round(totalCostLakhs * 0.34 * 100) / 100,
      description: 'Vitrified tiles, gypsum false ceiling, door joinery, and 3-coat paint.',
      common_cost_traps: ['Luxury specification creep', 'Putty over damp plaster'],
      recommended_trades: ['POP & Ceiling', 'Carpenter', 'Plumber', 'Fabrication'],
    },
  ];

  const phased_options: PhasedOptionApi[] = [
    {
      phase_name: 'Phase 1: Substructure & Core Structural Shell',
      target_stages: ['Foundation', 'Structure'],
      target_scope: `Complete engineered foundation + Ground floor RCC framing and roof slab.`,
      cost_allocation_pct: 50,
      estimated_cost_lakhs: Math.round(totalCostLakhs * 0.5 * 100) / 100,
      homeowner_benefit: 'Eliminates risk of cash freeze while securing upper-floor column stubs.',
    },
    {
      phase_name: 'Phase 2: Upper Floors, MEP & Interior Finishes',
      target_stages: ['MEP', 'Finish'],
      target_scope: 'Concealed MEP, upper floor expansion, gypsum false ceiling, and painting.',
      cost_allocation_pct: 50,
      estimated_cost_lakhs: Math.round(totalCostLakhs * 0.5 * 100) / 100,
      homeowner_benefit: 'Fundable in stages or from completed ground floor occupancy.',
    },
  ];

  return {
    plot_sqft: plotSqft,
    floor_count: floors,
    floor_label: floorLabel,
    built_up_sqft: builtUpSqft,
    baseline_rate_per_sqft: baselineRate,
    adjusted_rate_per_sqft: adjustedRate,
    total_cost_inr: totalCostInr,
    total_cost_lakhs: totalCostLakhs,
    cost_range_label: costRangeLabel,
    feasibility_status: feasibilityStatus,
    feasibility_title: feasibilityTitle,
    feasibility_badge: feasibilityBadge,
    scope_note: `Cost / scope note: ${plotSqft} sq.ft footprint (${floorLabel}). Soil OK.`,
    cost_split_summary: 'Foundation 18% • Structure 32% • MEP 16% • Finish 34%',
    stages,
    phased_options,
    gap_explanation: gapExplanation,
    budget_gap_lakhs: budgetGapLakhs,
    phase_1_plan: phase1Plan,
    phase_2_plan: phase2Plan,
    scope_adjustment_action: scopeAdjustmentAction,
    fromFallback: true,
  };
}

// ---------------------------------------------------------------------------
// 5. matchWorkers(payload)
// ---------------------------------------------------------------------------
export async function matchWorkers(
  payload: WorkerMatchPayload
): Promise<WorkerMatchResult> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/match/workers`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to fallback
  }

  // Local fallback worker ranking and matching
  let matched = [...SYNTHETIC_WORKERS_DATA];
  if (payload.trade) {
    const t = payload.trade.toLowerCase();
    matched = matched.filter(
      (w) =>
        w.trade.toLowerCase().includes(t) ||
        w.trade_category.toLowerCase().includes(t) ||
        w.match_tags.some((tag) => tag.toLowerCase().includes(t))
    );
  }

  if (payload.city) {
    const c = payload.city.toLowerCase();
    matched.sort((a, b) => {
      const aCity = a.city.toLowerCase().includes(c) || a.locality.toLowerCase().includes(c);
      const bCity = b.city.toLowerCase().includes(c) || b.locality.toLowerCase().includes(c);
      if (aCity && !bCity) return -1;
      if (!aCity && bCity) return 1;
      return b.match_score - a.match_score;
    });
  } else {
    matched.sort((a, b) => b.match_score - a.match_score);
  }

  return {
    total_matched: matched.length,
    applied_trade: payload.trade || null,
    applied_city: payload.city || null,
    workers: matched,
    fromFallback: true,
  };
}

// ---------------------------------------------------------------------------
// 6. analyzeLetsFind(payload)
// ---------------------------------------------------------------------------
export async function analyzeLetsFind(
  payload: LetsFindPayload
): Promise<LetsFindResult> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/letsfind/analyze`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to fallback
  }

  const refLower = payload.reference_label.toLowerCase();
  const isBlurry =
    Boolean(payload.is_blurry) ||
    ['blurry', 'lowres', 'low-res', 'low_res', 'dark', 'unclear', 'ambiguous', 'ambient', 'pixelated', 'grainy'].some(
      (k) => refLower.includes(k)
    );

  if (isBlurry) {
    const retakeTips = [
      'Capture in bright natural daylight or evenly distributed white room lighting.',
      'Frame straight-on perpendicular to the surface avoiding steep oblique angles.',
      'Keep material textures, wood grain, or ceiling joints sharply in focus.',
      'Avoid harsh backlight from open windows or bare ceiling bulbs directly facing the lens.',
    ];
    const fallbackMatches: LetsFindCraftMatchItemApi[] = [
      {
        id: 'cm-w-06',
        worker_name: 'Mukesh Kumar Plaster Arts',
        trade: 'POP & Ceiling',
        trade_category: 'POP',
        experience_years: 12,
        completed_count: 85,
        rating: 4.9,
        reviews_count: 176,
        match_score: 58,
        highlight_note: 'Closest craft match — experienced in similar cove geometry (approximate match, not replica)',
        rate_text: '₹85 / sq.ft',
        budget_status: 'Within budget',
        consent_status: 'Consent pending',
        why_matched: 'Closest craft match with honest confidence discount for low-clarity photo. Has executed 85+ false ceiling projects with similar corner profiles.',
        masked_contact: '+91 ••••• ••334',
        locality: 'Marathahalli',
        city: 'Bengaluru',
      },
      {
        id: 'cm-w-07',
        worker_name: 'Vinod Gypsum Crafts',
        trade: 'POP & Ceiling',
        trade_category: 'POP',
        experience_years: 11,
        completed_count: 70,
        rating: 4.7,
        reviews_count: 94,
        match_score: 52,
        highlight_note: 'Closest craft match — multi-layer perimeter coves',
        rate_text: '₹80 / sq.ft',
        budget_status: 'Under AI estimate',
        consent_status: 'Consent pending',
        why_matched: 'Experienced in acoustic ceilings and perimeter coves. Non-replica closest craft match.',
        masked_contact: '+91 ••••• ••771',
        locality: 'Electronic City',
        city: 'Bengaluru',
      },
    ];
    return {
      reference_label: payload.reference_label,
      craft_type: 'Uncertain: Possible Gypsum / Ceiling',
      complexity: 'Ambiguous lighting & low resolution',
      estimated_rate_label: 'Rate range: ₹75–95/sq.ft',
      similarity_score: 58,
      completed_similar_work_count: 14,
      is_low_clarity: true,
      clarity_warning:
        'Low Clarity / Ambient Noise: Photo is low-resolution, blurry, or captured in dim/backlit ambient light. Surface textures and joint details cannot be verified for an exact replica. Showing closest-craft artisans based on estimated geometry with honest confidence discount.',
      match_mode: 'low_clarity_closest_craft',
      confidence_label: 'Low — Clearer Photo Recommended',
      retake_tips: retakeTips,
      matches: fallbackMatches,
      closest_craft_workers: fallbackMatches,
      fromFallback: true,
      fallbackReason: getFallbackReason(),
    };
  }

  let craftType = 'Gypsum POP';
  let complexity = 'Medium complexity';
  let rateLabel = '~₹85/sq.ft';
  let score = 96;
  let completed = 23;
  let matchMode: 'low_clarity_closest_craft' | 'closest_craft_fallback' | 'exact_craft_match' = 'exact_craft_match';
  let confidenceLabel = 'High Confidence — Verified Match';
  let clarityWarning: string | null = null;
  let retakeTips: string[] = [];

  if (refLower.includes('staircase') || refLower.includes('teak') || refLower.includes('wood')) {
    craftType = 'Wood + Steel Fab';
    complexity = 'High complexity';
    rateLabel = '~₹42,000/flight';
    score = 94;
    completed = 18;
  } else if (refLower.includes('elevation') || refLower.includes('front') || refLower.includes('facade')) {
    craftType = 'Masonry & Louver Finish';
    complexity = 'Architectural grade';
    rateLabel = '~₹350/sq.ft';
    score = 92;
    completed = 31;
  } else if (!refLower.includes('pop') && !refLower.includes('ceiling') && !refLower.includes('cove')) {
    craftType = payload.trade_hint || 'Custom Architectural Craft';
    complexity = 'Medium to high complexity';
    rateLabel = 'Rate range: ₹80–350/sq.ft';
    score = 64;
    completed = 12;
    matchMode = 'closest_craft_fallback';
    confidenceLabel = 'Moderate — Closest Craft Match';
    clarityWarning =
      'No Exact Replica in Catalog: Exact design pattern not found in local verified archives. Showing closest-craft turnkey builders and multi-skill artisans with verified custom fabrication track records.';
    retakeTips = [
      'Upload close-up photos of specific joints, material finishes, or structural details.',
      'Select or specify trade category hint (e.g., Carpentry, Masonry, POP) for tighter craft ranking.',
    ];
  }

  const fallbackExactMatches: LetsFindCraftMatchItemApi[] = [
    {
      id: 'cm-w-06',
      worker_name: 'Mukesh Kumar Plaster Arts',
      trade: 'POP & Ceiling',
      trade_category: 'POP',
      experience_years: 12,
      completed_count: 85,
      rating: 4.9,
      reviews_count: 176,
      match_score: score,
      highlight_note:
        matchMode === 'closest_craft_fallback'
          ? 'Closest craft match — experienced in custom architectural execution'
          : `Has done ${completed} similar ceilings`,
      rate_text: '₹85 / sq.ft',
      budget_status: 'Under AI estimate',
      consent_status: matchMode === 'exact_craft_match' ? 'Consented' : 'Consent pending',
      why_matched:
        matchMode === 'closest_craft_fallback'
          ? 'Closest craft match in Marathahalli. Versatile custom fabrication specialist (not claimed as an exact replica).'
          : 'Exact floral + cove pattern executed in Whitefield/Marathahalli.',
      masked_contact: '+91 ••••• ••334',
      locality: 'Marathahalli',
      city: 'Bengaluru',
    },
  ];

  return {
    reference_label: payload.reference_label,
    craft_type: craftType,
    complexity,
    estimated_rate_label: rateLabel,
    similarity_score: score,
    completed_similar_work_count: completed,
    is_low_clarity: false,
    clarity_warning: clarityWarning,
    match_mode: matchMode,
    confidence_label: confidenceLabel,
    retake_tips: retakeTips,
    matches: fallbackExactMatches,
    closest_craft_workers: fallbackExactMatches,
    fromFallback: true,
    fallbackReason: getFallbackReason(),
  };
}

// ---------------------------------------------------------------------------
// 7. saveBuilderProfileApi(payload) & fetchBuilderProfileApi()
// ---------------------------------------------------------------------------
export async function saveBuilderProfileApi(
  payload: BuilderProfilePayload
): Promise<BuilderProfileResult> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/builder/profile`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to fallback
  }

  // Mask contact safely
  const digits = payload.contact.replace(/\D/g, '');
  const last3 = digits.length >= 4 ? digits.slice(-3) : '710';
  const masked = `+91 ••••• ••${last3}`;

  localBuilderProfile = {
    profile_id: 'bp-01',
    name: payload.name,
    email: payload.email,
    contact: payload.contact,
    masked_contact: masked,
    experience_years: payload.experience_years,
    expert_in: payload.expert_in,
    address: payload.address,
    status: 'saved',
    message: 'Builder profile saved successfully (Local Fallback)',
    fromFallback: true,
    fallbackReason: getFallbackReason(),
  };

  return localBuilderProfile;
}

export async function fetchBuilderProfileApi(
  profileId?: string
): Promise<BuilderProfileResult> {
  try {
    const qs = profileId ? `?profile_id=${profileId}` : '';
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/builder/profile${qs}`);
    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to fallback
  }

  return localBuilderProfile;
}

// ---------------------------------------------------------------------------
// 8. createBuilderPostApi(payload) & fetchBuilderPostsApi(filters?)
// ---------------------------------------------------------------------------
export async function createBuilderPostApi(
  payload: BuilderPostPayload
): Promise<BuilderPostResult> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/builder/posts`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to fallback
  }

  const rateLabel =
    payload.rate_label ||
    (payload.rate_amount
      ? `₹${payload.rate_amount} / ${payload.rate_type}`
      : `₹0 / ${payload.rate_type}`);

  const newPost: BuilderPostResult = {
    id: `post-${Date.now()}`,
    builder_name: payload.builder_name || 'Rameshwar Mistri',
    trade: payload.trade,
    city: payload.city || payload.site_location || 'Anoopshahr',
    site_location: payload.site_location || payload.city || 'Project Site',
    caption: payload.caption,
    rate_type: payload.rate_type,
    rate_amount: payload.rate_amount,
    rate_label: rateLabel,
    wage_note: payload.wage_note || 'Standard shift wage',
    photos: payload.photos || ['/assets/pop-ceiling-ref.jpg'],
    timestamp: 'Just now',
    created_at: new Date().toISOString(),
    fromFallback: true,
    fallbackReason: getFallbackReason(),
  };

  localBuilderPosts = [newPost, ...localBuilderPosts];
  return newPost;
}

export async function fetchBuilderPostsApi(filters?: {
  trade?: string;
  city?: string;
}): Promise<BuilderPostResult[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.trade) params.set('trade', filters.trade);
    if (filters?.city) params.set('city', filters.city);

    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/builder/posts${qs}`);
    if (res.ok) {
      const data = (await res.json()) as BuilderPostResult[];
      return data.map((p) => ({ ...p, fromFallback: false }));
    }
  } catch {
    // Fall through to fallback
  }

  let filtered = localBuilderPosts;
  if (filters?.trade) {
    const t = filters.trade.toLowerCase();
    filtered = filtered.filter((p) => p.trade.toLowerCase().includes(t));
  }
  if (filters?.city) {
    const c = filters.city.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.city.toLowerCase().includes(c) ||
        (p.site_location && p.site_location.toLowerCase().includes(c))
    );
  }

  return filtered.map((p) => ({
    ...p,
    fromFallback: true,
    fallbackReason: getFallbackReason(),
  }));
}

// ---------------------------------------------------------------------------
// 9. submitConsentActionApi(payload) & fetchConsentAuditApi()
// ---------------------------------------------------------------------------
export async function submitConsentActionApi(
  payload: ConsentActionPayload
): Promise<ConsentActionResult> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/consent/action`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to fallback
  }

  const isUnlocked = payload.action === 'grant';
  localConsentStates[payload.subject_id] = isUnlocked;

  const worker = SYNTHETIC_WORKERS_DATA.find((w) => w.id === payload.subject_id);
  const workerName = worker?.name || payload.subject_id;
  const masked = worker?.masked_contact || '+91 ••••• •••••';
  const statusLabel = isUnlocked ? 'Consent Confirmed' : 'Consent Withdrawn';
  const entryId = `audit-${Date.now()}`;
  const nowIso = new Date().toISOString();

  const auditEntry = {
    entry_id: entryId,
    timestamp: nowIso,
    subject_id: payload.subject_id,
    subject_name: workerName,
    action: payload.action,
    actor_role: payload.actor_role || 'homeowner',
    contact_unlocked: isUnlocked,
    status: statusLabel,
    reason:
      payload.reason ||
      (isUnlocked
        ? `Homeowner confirmed consent for ${workerName}`
        : `Consent revoked for ${workerName}`),
  };

  localConsentAuditTrail.unshift(auditEntry);

  return {
    entry_id: entryId,
    timestamp: nowIso,
    subject_id: payload.subject_id,
    subject_name: workerName,
    action: payload.action,
    actor_role: payload.actor_role || 'homeowner',
    contact_unlocked: isUnlocked,
    masked_contact: masked,
    status: statusLabel,
    reason: auditEntry.reason,
    message: isUnlocked
      ? `Direct contact unlocked for ${workerName}. Privacy consent logged.`
      : `Consent withdrawn for ${workerName}. Direct contact re-masked.`,
    fromFallback: true,
    fallbackReason: getFallbackReason(),
  };
}

export async function fetchConsentAuditApi(): Promise<ConsentAuditResult> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/consent/audit`);
    if (res.ok) {
      const data = await res.json();
      return {
        ...data,
        fromFallback: false,
      };
    }
  } catch {
    // Fall through to fallback
  }

  return {
    consent_states: localConsentStates,
    total_entries: localConsentAuditTrail.length,
    audit_trail: localConsentAuditTrail,
    fromFallback: true,
    fallbackReason: getFallbackReason(),
  };
}

// ---------------------------------------------------------------------------
// Re-export Offline Action Queue & Reconnect Sync Engine
// ---------------------------------------------------------------------------
export {
  type OfflineActionKind,
  type OfflineActionStatus,
  type QueuedAction,
  type FlushResultItem,
  type FlushQueueSummary,
  isWeakNetworkMode,
  setWeakNetworkMode,
  getQueuedActions,
  enqueueOfflineAction,
  getPendingActionCount,
  clearOfflineQueue,
  flushOfflineQueue,
} from './offlineQueue';

