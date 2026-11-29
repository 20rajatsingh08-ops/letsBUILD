"""letsBUILD FastAPI Backend Application.

Provides core configuration, CORS middleware, health check, synthetic worker
discovery, deterministic stage-wise cost and phased build rules, and the
AI Research plan feasibility engine.
"""

from __future__ import annotations

import json
import os
import re
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, List, Literal, Optional, Union

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, model_validator

# ---------------------------------------------------------------------------
# Path Configuration
# ---------------------------------------------------------------------------
DATA_DIR = Path(__file__).resolve().parent / "data"
WORKERS_FILE = DATA_DIR / "workers.json"
COST_RULES_FILE = DATA_DIR / "cost_rules.json"
BUILDER_PROFILES_FILE = DATA_DIR / "builder_profiles.json"
BUILDER_POSTS_FILE = DATA_DIR / "builder_posts.json"
CONSENT_AUDIT_FILE = DATA_DIR / "consent_audit.json"



# ---------------------------------------------------------------------------
# Pydantic Response & Request Models
# ---------------------------------------------------------------------------
class HealthResponse(BaseModel):
    status: str = Field(default="ok", description="Service health status")
    service: str = Field(default="letsbuild-api", description="Service identifier")


class WorkerProfile(BaseModel):
    id: str
    name: str
    trade: str
    city: str
    locality: str
    experience_years: int
    completed_projects: int
    rate_type: str
    rate_amount: int
    rate_label: str
    rating: float
    reviews_count: int
    availability: str
    consent_required: bool
    masked_contact: str
    match_tags: List[str]
    highlight_note: str


class PlanResearchRequest(BaseModel):
    plot_dimensions_input: Optional[str] = Field("", description="Raw plot dimensions or label e.g. '30 × 40 ft • 1200 sq.ft'")
    plot_sqft: Optional[float] = Field(0.0, description="Total plot square footage")
    floors_input: Optional[str] = Field(None, description="Raw floors input e.g. 'Ground + 2 • 3 floors'")
    floors: Optional[int] = Field(None, description="Number of floors to construct")
    budget_lakhs: Optional[float] = Field(None, description="Available homeowner budget in INR Lakhs")
    city: Optional[str] = Field(None, description="City or locality name")
    timeline: Optional[str] = Field(None, description="Target timeline e.g. '8–10 months'")
    build_style: Optional[str] = Field(None, description="Architectural build style e.g. 'Modern Contemporary'")


class StageBreakdownItem(BaseModel):
    stage_name: str
    percentage: int
    estimated_cost_inr: float
    estimated_cost_lakhs: float
    description: str
    common_cost_traps: List[str]
    recommended_trades: List[str]


class PhasedOption(BaseModel):
    phase_name: str
    target_stages: List[str]
    target_scope: str
    cost_allocation_pct: int
    estimated_cost_lakhs: float
    homeowner_benefit: str


class PhasePlanDetail(BaseModel):
    name: str
    target_stages: List[str]
    target_scope: str
    cost_allocation_pct: int
    estimated_cost_lakhs: float
    homeowner_benefit: str
    recommended_action: Optional[str] = None
    recommended_floors: Optional[str] = None


class ScopeAdjustmentAction(BaseModel):
    action_type: str
    label: str
    target_floors: str
    target_floors_count: int
    adjusted_estimated_cost_lakhs: float
    message: str


class PlanResearchResponse(BaseModel):
    plot_sqft: float
    floor_count: int
    floor_label: str
    built_up_sqft: float
    baseline_rate_per_sqft: float
    adjusted_rate_per_sqft: float
    total_cost_inr: float
    total_cost_lakhs: float
    cost_range_label: str
    feasibility_status: str  # "feasible" | "tight_budget_warning" | "phased_recommended" | "needs_clarification"
    feasibility_title: str
    feasibility_badge: str
    scope_note: str
    cost_split_summary: str
    stages: List[StageBreakdownItem]
    phased_options: Optional[List[PhasedOption]] = None
    gap_explanation: Optional[str] = None
    budget_gap_lakhs: Optional[float] = None
    phase_1_plan: Optional[PhasePlanDetail] = None
    phase_2_plan: Optional[PhasePlanDetail] = None
    scope_adjustment_action: Optional[ScopeAdjustmentAction] = None


# ---------------------------------------------------------------------------
# Worker Match Models
# ---------------------------------------------------------------------------
class WorkerMatchRequest(BaseModel):
    trade: Optional[str] = Field(None, description="Trade or trade category e.g. 'Scratch Builder', 'POP', 'Electrician'")
    city: Optional[str] = Field(None, description="Homeowner city e.g. 'Bengaluru'")
    budget_lakhs: Optional[float] = Field(None, description="Available budget in Lakhs")
    estimated_cost_lakhs: Optional[float] = Field(None, description="AI Research estimated cost in Lakhs")
    plot_sqft: Optional[float] = Field(None, description="Plot square footage e.g. 1200")
    floors: Optional[Union[int, str]] = Field(None, description="Floor label or count e.g. 'Ground + 2' or 3")
    build_style: Optional[str] = Field(None, description="Build style e.g. 'Modern Contemporary'")


class MatchedWorkerItem(BaseModel):
    id: str
    name: str
    trade: str
    trade_category: str
    experience_years: int
    completed_projects: int
    rating: float
    reviews_count: int
    rate_text: str
    rate_amount: int
    rate_type: str
    budget_fit: str  # "Within budget" | "Under AI estimate" | "Slightly above"
    budget_fit_type: str  # "within" | "under" | "above"
    why_matched: str
    locality: str
    city: str
    availability: str
    consent_required: bool = True
    consent_status: str = "Consent pending"
    masked_contact: str  # Zero unmasked PII
    match_tags: List[str]
    highlight_note: str
    match_score: int


class WorkerMatchResponse(BaseModel):
    total_matched: int
    applied_trade: Optional[str] = None
    applied_city: Optional[str] = None
    workers: List[MatchedWorkerItem]


# ---------------------------------------------------------------------------
# LetsFind Craft Matching Models
# ---------------------------------------------------------------------------
class LetsFindAnalyzeRequest(BaseModel):
    reference_label: Optional[str] = Field("", description="Craft reference title, description or filename e.g. 'Floral POP + cove light' or 'sample_blurry.jpg'")
    trade_hint: Optional[str] = Field(None, description="Optional craft or trade category hint")
    city: Optional[str] = Field(None, description="Homeowner city e.g. 'Bengaluru'")
    is_blurry: bool = Field(False, description="Flag indicating low-resolution or blurry input image")


class LetsFindCraftMatchItem(BaseModel):
    id: str
    worker_name: str
    trade: str
    trade_category: str
    experience_years: int
    completed_count: int
    rating: float
    reviews_count: int
    match_score: int
    highlight_note: str
    rate_text: str
    budget_status: str  # "Under AI estimate" | "Within budget" | "Slightly above"
    consent_status: str = "Consented"
    why_matched: str
    masked_contact: str  # Zero unmasked PII
    locality: str
    city: str


class LetsFindAnalyzeResponse(BaseModel):
    reference_label: str
    craft_type: str
    complexity: str
    estimated_rate_label: str
    similarity_score: int
    completed_similar_work_count: int
    is_low_clarity: bool
    clarity_warning: Optional[str] = None
    match_mode: str = "exact_craft_match"  # "low_clarity_closest_craft" | "closest_craft_fallback" | "exact_craft_match"
    confidence_label: str = "High Confidence — Verified Match"
    retake_tips: List[str] = Field(default_factory=list)
    matches: List[LetsFindCraftMatchItem]
    closest_craft_workers: Optional[List[LetsFindCraftMatchItem]] = None


# ---------------------------------------------------------------------------
# Builder Workspace Models (Profile & Work Posts)
# ---------------------------------------------------------------------------
class BuilderProfileCreate(BaseModel):
    name: str = Field(..., description="Builder full name")
    email: str = Field(..., description="Builder email address")
    contact: str = Field(..., description="Builder contact phone")
    experience_years: int = Field(..., description="Years of professional experience")
    expert_in: List[str] = Field(..., description="List of trade expert specializations")
    address: str = Field(..., description="Builder operating address and city")

    @model_validator(mode="before")
    @classmethod
    def check_builder_profile_aliases(cls, data: Any) -> Any:
        if isinstance(data, dict):
            if "years_of_experience" in data and "experience_years" not in data:
                data["experience_years"] = data["years_of_experience"]
            if "yearsOfExperience" in data and "experience_years" not in data:
                data["experience_years"] = data["yearsOfExperience"]
            if "expertIn" in data and "expert_in" not in data:
                data["expert_in"] = data["expertIn"]
        return data


class BuilderProfileResponse(BaseModel):
    profile_id: str
    name: str
    email: str
    contact: str
    masked_contact: str  # Safe preview e.g. +91 ••••• ••710
    experience_years: int
    expert_in: List[str]
    address: str
    status: str = "saved"
    message: str = "Builder profile saved successfully"


class BuilderPostCreate(BaseModel):
    builder_name: Optional[str] = Field("Rameshwar Mistri", description="Builder name")
    trade: str = Field(..., description="Craft or trade category")
    city: Optional[str] = Field(None, description="City or site location")
    caption: str = Field(..., description="Description of completed work")
    rate_type: str = Field("sqft", description="Rate basis: 'sqft', 'day', or 'fixed'")
    rate_amount: Optional[float] = Field(None, description="Numerical rate amount")
    rate_label: Optional[str] = Field(None, description="Formatted rate label e.g. '₹85 / sq.ft'")
    wage_note: Optional[str] = Field(None, description="Wage or helper composition note")
    site_location: Optional[str] = Field(None, description="Project site name or locality")
    photos: Optional[List[str]] = Field(None, description="List of image paths or sample references")

    @model_validator(mode="before")
    @classmethod
    def check_builder_post_aliases(cls, data: Any) -> Any:
        if isinstance(data, dict):
            if "rateType" in data and "rate_type" not in data:
                data["rate_type"] = data["rateType"]
            if "rateValue" in data and "rate_amount" not in data:
                try:
                    data["rate_amount"] = float(data["rateValue"])
                except (ValueError, TypeError):
                    pass
                if "rate_label" not in data:
                    data["rate_label"] = f"₹{data['rateValue']} / {data.get('rate_type', 'sqft')}"
            if "helperWageNote" in data and "wage_note" not in data:
                data["wage_note"] = data["helperWageNote"]
            if "helper_wage_note" in data and "wage_note" not in data:
                data["wage_note"] = data["helper_wage_note"]
            if "siteLocation" in data and "site_location" not in data:
                data["site_location"] = data["siteLocation"]
            if "images" in data and "photos" not in data:
                data["photos"] = data["images"]
        return data


class BuilderPostItem(BaseModel):
    id: str
    builder_name: str
    trade: str
    city: str
    site_location: Optional[str] = None
    caption: str
    rate_type: str
    rate_amount: Optional[float] = None
    rate_label: str
    wage_note: Optional[str] = None
    photos: List[str]
    timestamp: str
    created_at: str


# ---------------------------------------------------------------------------
# Consent & Audit Trail Models
# ---------------------------------------------------------------------------
class ConsentActionRequest(BaseModel):
    subject_id: str = Field(..., description="Subject worker or entity ID e.g. 'w-01'")
    action: Literal["grant", "withdraw"] = Field(..., description="Consent action to execute")
    actor_role: str = Field("homeowner", description="Role initiating the consent update e.g. 'homeowner'")
    reason: Optional[str] = Field(None, description="Optional rationale or context for consent change")


class ConsentAuditEntryItem(BaseModel):
    entry_id: str
    timestamp: str  # ISO-8601 UTC
    subject_id: str
    subject_name: Optional[str] = None
    action: str
    actor_role: str
    contact_unlocked: bool
    status: str
    reason: Optional[str] = None


class ConsentActionResponse(BaseModel):
    entry_id: str
    timestamp: str
    subject_id: str
    subject_name: Optional[str] = None
    action: str
    actor_role: str
    contact_unlocked: bool
    masked_contact: str
    status: str
    reason: Optional[str] = None
    message: str


class ConsentAuditResponse(BaseModel):
    consent_states: dict[str, bool]
    total_entries: int
    audit_trail: List[ConsentAuditEntryItem]


# ---------------------------------------------------------------------------
# Contact Masking & In-Memory / JSON-Backed Stores
# ---------------------------------------------------------------------------
def mask_contact_token(contact_str: str) -> str:
    """Mask phone/contact string to safe preview (e.g. +91 ••••• ••710)."""
    digits = re.sub(r"\D", "", contact_str)
    if len(digits) >= 4:
        last3 = digits[-3:]
        return f"+91 ••••• ••{last3}"
    return "+91 ••••• •••••"


_builder_profiles_store: dict[str, dict[str, Any]] = {}
_builder_posts_store: List[dict[str, Any]] = []


def load_builder_profiles() -> dict[str, dict[str, Any]]:
    """Load builder profiles from in-memory cache or JSON file."""
    global _builder_profiles_store
    if _builder_profiles_store:
        return _builder_profiles_store
    if BUILDER_PROFILES_FILE.is_file():
        try:
            with open(BUILDER_PROFILES_FILE, "r", encoding="utf-8") as f:
                items = json.load(f)
                _builder_profiles_store = {item["profile_id"]: item for item in items}
                return _builder_profiles_store
        except Exception:
            pass
    # Fallback default synthetic seed
    default_profile = {
        "profile_id": "bp-01",
        "name": "Rameshwar Mistri",
        "email": "rameshwar.build@letsbuild.in",
        "contact": "+91 9823456710",
        "masked_contact": "+91 ••••• ••710",
        "experience_years": 12,
        "expert_in": [
            "Mason / Rajmistri",
            "Tile & Granite Flooring",
            "Scratch Builder (Turnkey)",
        ],
        "address": "Anoopshahr, Bulandshahr / Whitefield, Bengaluru",
        "status": "saved",
        "created_at": "2026-11-28T12:00:00Z",
    }
    _builder_profiles_store = {"bp-01": default_profile}
    save_builder_profiles_to_disk()
    return _builder_profiles_store


def save_builder_profiles_to_disk() -> None:
    """Persist in-memory builder profiles to disk."""
    try:
        with open(BUILDER_PROFILES_FILE, "w", encoding="utf-8") as f:
            json.dump(list(_builder_profiles_store.values()), f, indent=2)
    except Exception:
        pass


def load_builder_posts() -> List[dict[str, Any]]:
    """Load builder work experience posts from in-memory cache or JSON file."""
    global _builder_posts_store
    if _builder_posts_store:
        return _builder_posts_store
    if BUILDER_POSTS_FILE.is_file():
        try:
            with open(BUILDER_POSTS_FILE, "r", encoding="utf-8") as f:
                _builder_posts_store = json.load(f)
                return _builder_posts_store
        except Exception:
            pass
    # Fallback default synthetic seed posts
    _builder_posts_store = [
        {
            "id": "post-1",
            "builder_name": "Rameshwar Mistri",
            "trade": "POP & False Ceiling",
            "city": "Anoopshahr",
            "site_location": "Anoopshahr Site",
            "caption": "Completed 1200 sq.ft gypsum POP false ceiling with concealed warm LED cove lighting and clean edge channels in 5 days. High-density plaster used for moisture resistance.",
            "rate_type": "sqft",
            "rate_amount": 85.0,
            "rate_label": "₹85 / sq.ft",
            "wage_note": "Includes 1 senior mistri + 1 helper",
            "photos": ["/assets/pop-ceiling-ref.jpg"],
            "timestamp": "2 days ago",
            "created_at": "2026-11-26T10:00:00Z",
        },
        {
            "id": "post-2",
            "builder_name": "Rameshwar Mistri",
            "trade": "Mason / Rajmistri",
            "city": "Bengaluru",
            "site_location": "Whitefield Project",
            "caption": "Independent duplex structural brickwork & 9-inch load-bearing exterior walls with M-20 grade RCC lintels. Completed column casting and slab curing on schedule.",
            "rate_type": "day",
            "rate_amount": 850.0,
            "rate_label": "₹850 / day",
            "wage_note": "Master mason wage • 8hr standard shift",
            "photos": ["/assets/family-home.jpg"],
            "timestamp": "1 week ago",
            "created_at": "2026-11-21T14:30:00Z",
        },
    ]
    save_builder_posts_to_disk()
    return _builder_posts_store


def save_builder_posts_to_disk() -> None:
    """Persist in-memory builder posts to disk."""
    try:
        with open(BUILDER_POSTS_FILE, "w", encoding="utf-8") as f:
            json.dump(_builder_posts_store, f, indent=2)
    except Exception:
        pass


_consent_states_store: dict[str, bool] = {}
_consent_audit_trail_store: List[dict[str, Any]] = []


def load_consent_audit_data() -> tuple[dict[str, bool], List[dict[str, Any]]]:
    """Load consent states and audit trail from cache or JSON file."""
    global _consent_states_store, _consent_audit_trail_store
    if _consent_states_store or _consent_audit_trail_store:
        return _consent_states_store, _consent_audit_trail_store
    if CONSENT_AUDIT_FILE.is_file():
        try:
            with open(CONSENT_AUDIT_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                _consent_states_store = data.get("consent_states", {})
                _consent_audit_trail_store = data.get("audit_trail", [])
                return _consent_states_store, _consent_audit_trail_store
        except Exception:
            pass
    _consent_states_store = {"w-01": True, "w-02": True}
    _consent_audit_trail_store = [
        {
            "entry_id": "audit-seed-01",
            "timestamp": "2026-11-28T14:10:00Z",
            "subject_id": "system",
            "subject_name": "System Engine",
            "action": "system_match",
            "actor_role": "system",
            "contact_unlocked": False,
            "status": "System Matched",
            "reason": "Verified rates against active 1200 sq.ft G+2 plan",
        },
        {
            "entry_id": "audit-seed-02",
            "timestamp": "2026-11-28T14:15:00Z",
            "subject_id": "w-01",
            "subject_name": "Rameshwar Yadav",
            "action": "grant",
            "actor_role": "homeowner",
            "contact_unlocked": True,
            "status": "Consent Confirmed",
            "reason": "Homeowner confirmed mutual consent for direct quote inquiry",
        },
    ]
    save_consent_audit_to_disk()
    return _consent_states_store, _consent_audit_trail_store


def save_consent_audit_to_disk() -> None:
    """Persist consent states and audit trail to disk."""
    try:
        with open(CONSENT_AUDIT_FILE, "w", encoding="utf-8") as f:
            json.dump(
                {
                    "consent_states": _consent_states_store,
                    "audit_trail": _consent_audit_trail_store,
                },
                f,
                indent=2,
            )
    except Exception:
        pass


def get_worker_display_name_and_contact(subject_id: str) -> tuple[str, str]:
    """Look up worker name and masked contact token from synthetic workers seed."""
    try:
        workers = load_workers_data()
        for w in workers:
            if w.get("id") == subject_id:
                return w.get("name", subject_id), w.get("masked_contact", "+91 ••••• •••••")
        norm_id = subject_id.replace("w-0", "w-") if "w-0" in subject_id else subject_id.replace("w-", "w-0")
        for w in workers:
            if w.get("id") == norm_id:
                return w.get("name", subject_id), w.get("masked_contact", "+91 ••••• •••••")
    except Exception:
        pass
    return subject_id, "+91 ••••• •••••"



# ---------------------------------------------------------------------------
# Data Loaders
# ---------------------------------------------------------------------------
def load_workers_data() -> List[dict[str, Any]]:
    """Load worker profiles from the local seed JSON file."""
    if not WORKERS_FILE.is_file():
        raise FileNotFoundError(f"Workers seed file missing: {WORKERS_FILE}")
    with open(WORKERS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def load_cost_rules_data() -> dict[str, Any]:
    """Load cost and phased build rules from the local seed JSON file."""
    if not COST_RULES_FILE.is_file():
        raise FileNotFoundError(f"Cost rules file missing: {COST_RULES_FILE}")
    with open(COST_RULES_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


# ---------------------------------------------------------------------------
# FastAPI Application Initialization
# ---------------------------------------------------------------------------
app = FastAPI(
    title="letsBUILD API",
    version="0.1.0",
    description="Backend API powering letsBUILD planner estimation, worker discovery, and consent auditing.",
)

# Configure CORS
default_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://letsbuild.onrender.com",
]
env_origins_str = os.environ.get("CORS_ORIGINS") or os.environ.get("ALLOWED_ORIGINS", "")
custom_origins = [orig.strip() for orig in env_origins_str.split(",") if orig.strip()]
allowed_origins = list(dict.fromkeys(default_origins + custom_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^https://.*\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Helper Extraction Functions
# ---------------------------------------------------------------------------
def parse_floor_count(floors: Optional[int], floors_input: Optional[str]) -> int:
    """Extract integer floor count safely from explicit int or string description."""
    if floors is not None and floors > 0:
        return min(max(floors, 1), 8)

    if floors_input:
        text = floors_input.lower()
        if "ground floor only" in text or "1 floor" in text or "g+0" in text:
            return 1
        if "ground + 1" in text or "2 floor" in text or "g+1" in text:
            return 2
        if "ground + 2" in text or "3 floor" in text or "g+2" in text:
            return 3
        if "ground + 3" in text or "4 floor" in text or "g+3" in text:
            return 4
        num_match = re.search(r"\b(\d+)\b", text)
        if num_match:
            return min(max(int(num_match.group(1)), 1), 8)

    return 3  # Default G+2 (3 floors)


def resolve_city_factor(city: Optional[str], city_factors: dict[str, float]) -> float:
    """Find matching city adjustment factor or fallback to default."""
    if not city:
        return float(city_factors.get("default", 1.0))

    clean_city = city.strip().lower()
    for factor_city, factor in city_factors.items():
        if factor_city.lower() in clean_city or clean_city in factor_city.lower():
            return float(factor)

    return float(city_factors.get("default", 1.0))


# ---------------------------------------------------------------------------
# API Endpoints
# ---------------------------------------------------------------------------
@app.get(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Health Check",
    tags=["Health"],
)
def get_health() -> HealthResponse:
    """Return API health status."""
    return HealthResponse(status="ok", service="letsbuild-api")


health = get_health


@app.get(
    "/api/workers",
    response_model=List[WorkerProfile],
    status_code=status.HTTP_200_OK,
    summary="List Worker Profiles",
    tags=["Workers"],
)
def get_workers(
    trade: Optional[str] = None,
    city: Optional[str] = None,
    max_rate: Optional[int] = None,
) -> List[WorkerProfile]:
    """Return synthetic Indian skilled worker profiles with optional query filters."""
    try:
        workers_raw = load_workers_data()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unable to load worker profiles: {e}",
        )

    results: List[WorkerProfile] = []
    for item in workers_raw:
        # Trade filter
        if trade and isinstance(trade, str):
            target_trade = trade.strip().lower()
            item_trade = item.get("trade", "").lower()
            item_tags = [t.lower() for t in item.get("match_tags", [])]
            if target_trade not in item_trade and not any(target_trade in tag for tag in item_tags):
                continue

        # City / Locality filter
        if city and isinstance(city, str):
            target_city = city.strip().lower()
            item_city = item.get("city", "").lower()
            item_locality = item.get("locality", "").lower()
            if target_city not in item_city and target_city not in item_locality:
                continue

        # Max rate filter
        if max_rate is not None and isinstance(max_rate, (int, float)):
            if int(item.get("rate_amount", 0)) > max_rate:
                continue

        results.append(WorkerProfile(**item))

    return results


@app.get(
    "/api/cost-rules",
    status_code=status.HTTP_200_OK,
    summary="Get Cost & Phased Build Rules",
    tags=["Cost Rules"],
)
def get_cost_rules() -> dict[str, Any]:
    """Return deterministic stage-wise cost rules, built-up area factors, and phased build thresholds."""
    try:
        return load_cost_rules_data()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unable to load cost rules: {e}",
        )


@app.post(
    "/api/plan/research",
    response_model=PlanResearchResponse,
    status_code=status.HTTP_200_OK,
    summary="AI Research & Build Plan Estimation",
    tags=["Planner"],
)
def research_plan(payload: PlanResearchRequest) -> PlanResearchResponse:
    """Calculate deterministic construction cost range, stage breakdown, and phased build feasibility."""
    dim_input = (payload.plot_dimensions_input or "").strip()
    plot_sqft_val = payload.plot_sqft if payload.plot_sqft is not None else 0.0

    # Safe handling for empty, whitespace-only, unparseable, or invalid plot inputs
    if not dim_input or plot_sqft_val <= 0 or dim_input.lower() in ("unknown", "none", "null", "undefined", "custom", "0"):
        return PlanResearchResponse(
            plot_sqft=0.0,
            floor_count=1,
            floor_label="G+0",
            built_up_sqft=0.0,
            baseline_rate_per_sqft=1650.0,
            adjusted_rate_per_sqft=1650.0,
            total_cost_inr=0.0,
            total_cost_lakhs=0.0,
            cost_range_label="Clarification Needed",
            feasibility_status="needs_clarification",
            feasibility_title="Plot Dimensions Clarification Needed",
            feasibility_badge="Clarification needed • Select a preset or enter sq.ft",
            scope_note="Please specify valid plot dimensions (e.g. 30×40 ft / 1200 sq.ft or select a preset chip) to calculate an accurate turn-key AI construction plan.",
            cost_split_summary="Foundation 18% • Structure 32% • MEP 16% • Finish 34%",
            stages=[],
            phased_options=None,
            gap_explanation="Plot dimensions or total area is missing or ambiguous. Select a standard Indian plot size (30×40, 30×50, 40×60) to generate architectural specifications.",
            budget_gap_lakhs=None,
            phase_1_plan=None,
            phase_2_plan=None,
            scope_adjustment_action=ScopeAdjustmentAction(
                action_type="set_preset_plot",
                label="Use Standard 30×40 (1200 sq.ft) Preset",
                target_floors="Ground + 1 • 2 floors",
                target_floors_count=2,
                adjusted_estimated_cost_lakhs=38.0,
                message="Apply standard 30×40 ft (1200 sq.ft) plot preset to instantly generate feasibility.",
            ),
        )

    cost_rules = load_cost_rules_data()
    built_up_rules = cost_rules.get("built_up_area_rules", {})
    ground_coverage_ratio = float(built_up_rules.get("ground_coverage_ratio", 0.75))
    baseline_rate = float(built_up_rules.get("baseline_rate_per_sqft_inr", 1650))
    city_factors = built_up_rules.get("city_adjustment_factors", {})

    floor_count = parse_floor_count(payload.floors, payload.floors_input)
    floor_label = "G+0" if floor_count == 1 else f"G+{floor_count - 1}"

    city_factor = resolve_city_factor(payload.city, city_factors)
    adjusted_rate = round(baseline_rate * city_factor, 2)

    built_up_sqft = round(payload.plot_sqft * ground_coverage_ratio * floor_count, 1)
    total_cost_inr = round(built_up_sqft * adjusted_rate, 2)
    total_cost_lakhs = round(total_cost_inr / 100000.0, 2)

    min_rate_factor = 1650.0 * city_factor
    max_rate_factor = 2050.0 * city_factor
    min_cost_lakhs = max(12, int(round((built_up_sqft * min_rate_factor) / 100000.0)))
    max_cost_lakhs = max(min_cost_lakhs + 4, int(round((built_up_sqft * max_rate_factor) / 100000.0)))
    cost_range_label = f"₹{min_cost_lakhs}–{max_cost_lakhs}L"

    # Stage-wise breakdown items
    stages_data = cost_rules.get("stage_wise_breakdown", {})
    stage_keys = ["Foundation", "Structure", "MEP", "Finish"]
    stages_list: List[StageBreakdownItem] = []

    for key in stage_keys:
        info = stages_data.get(key, {})
        weight = float(info.get("weight", 0.25))
        pct = int(info.get("percentage", int(weight * 100)))
        stage_cost_inr = round(total_cost_inr * weight, 2)
        stage_cost_lakhs = round(stage_cost_inr / 100000.0, 2)

        stages_list.append(
            StageBreakdownItem(
                stage_name=key,
                percentage=pct,
                estimated_cost_inr=stage_cost_inr,
                estimated_cost_lakhs=stage_cost_lakhs,
                description=info.get("description", ""),
                common_cost_traps=info.get("common_cost_traps", []),
                recommended_trades=info.get("trades", []),
            )
        )

    # Feasibility and threshold analysis
    thresholds = cost_rules.get("phased_build_rules", {}).get("budget_thresholds", {})
    phased_ratio = float(thresholds.get("phased_recommended_ratio", 0.80))
    tight_ratio = float(thresholds.get("tight_budget_warning_ratio", 0.90))

    ground_sqft = round(payload.plot_sqft * ground_coverage_ratio, 1)
    phase1_lakhs = round(total_cost_lakhs * 0.50, 2)
    phase2_lakhs = round(total_cost_lakhs - phase1_lakhs, 2)

    has_budget = payload.budget_lakhs is not None and payload.budget_lakhs > 0
    budget = payload.budget_lakhs or 0.0

    is_high_floor = floor_count >= 3
    is_critical_shortfall = has_budget and budget < (phased_ratio * total_cost_lakhs)
    is_tight_shortfall = has_budget and budget < (tight_ratio * total_cost_lakhs)
    is_high_floor_conflict = is_high_floor and has_budget and budget < (total_cost_lakhs * 0.88)

    gap_explanation: Optional[str] = None
    budget_gap_lakhs: Optional[float] = None
    phase_1_plan: Optional[PhasePlanDetail] = None
    phase_2_plan: Optional[PhasePlanDetail] = None
    scope_adjustment_action: Optional[ScopeAdjustmentAction] = None

    if is_critical_shortfall or is_high_floor_conflict:
        feasibility_status = "phased_recommended"
        budget_gap_lakhs = round(total_cost_lakhs - budget, 2)
        gap_pct = round((budget_gap_lakhs / total_cost_lakhs) * 100, 1)

        feasibility_title = "Budget-to-Scope Gap Detected • Phased Build Required"
        feasibility_badge = f"₹{budget_gap_lakhs:g}L Shortfall ({gap_pct}% gap) • Phased Plan Recommended"

        gap_explanation = (
            f"Estimated turn-key construction cost for {built_up_sqft:g} sq.ft ({floor_label}) in {payload.city or 'your city'} "
            f"is {cost_range_label} (avg ₹{total_cost_lakhs:g}L). Your specified budget of ₹{budget:g}L creates an immediate "
            f"shortfall of ₹{budget_gap_lakhs:g}L ({gap_pct}% gap). Attempting all {floor_count} floors simultaneously without adequate funds "
            f"risks contractor halt after the structural slab is poured. A 2-Phase Build strategy protects your capital."
        )

        scope_note = (
            f"Budget Conflict Guard: ₹{budget:g}L budget is insufficient for full turn-key {floor_label} ({cost_range_label}). "
            f"Deploy budget for Phase 1 (Foundation + Ground Floor Living Unit) to avoid stalled construction."
        )

        phase_1_plan = PhasePlanDetail(
            name="Phase 1: Substructure & Ground Living Shell",
            target_stages=["Foundation", "Structure", "MEP", "Finish"],
            target_scope=f"Engineered foundation for full {floor_label} + complete Ground Floor RCC framing, masonry, electrical/plumbing, and livable finishes ({ground_sqft:g} sq.ft).",
            cost_allocation_pct=int(round((phase1_lakhs / total_cost_lakhs) * 100)),
            estimated_cost_lakhs=phase1_lakhs,
            homeowner_benefit=f"Allows immediate move-in or rental yield while staying within or close to your ₹{budget:g}L budget.",
            recommended_action=f"Build complete Ground Floor living unit first with structural column stubbing for {floor_label}.",
            recommended_floors="Ground floor only • 1 floor",
        )

        phase_2_plan = PhasePlanDetail(
            name=f"Phase 2: Upper Floor ({'G+1 to ' + floor_label if floor_count > 2 else floor_label}) & Premium Finishes",
            target_stages=["Structure", "MEP", "Finish"],
            target_scope=f"Upper floor slab casting, brickwork, decorative POP false ceiling, vitrified flooring, exterior paint, and premium fixtures.",
            cost_allocation_pct=100 - int(round((phase1_lakhs / total_cost_lakhs) * 100)),
            estimated_cost_lakhs=phase2_lakhs,
            homeowner_benefit="Funded in 12–24 months from savings or rental yield from the completed Ground unit with zero structural damage.",
            recommended_action=f"Construct remaining {floor_count - 1} upper floor(s) when subsequent capital is secured.",
            recommended_floors=f"Ground + 1 • 2 floors" if floor_count == 3 else f"Ground + {floor_count - 2}",
        )

        target_count = 1 if budget <= phase1_lakhs * 1.15 else max(1, floor_count - 1)
        target_label = "Ground floor only • 1 floor" if target_count == 1 else f"Ground + {target_count - 1} • {target_count} floors"
        target_cost = phase1_lakhs if target_count == 1 else round(total_cost_lakhs * (target_count / floor_count), 2)

        scope_adjustment_action = ScopeAdjustmentAction(
            action_type="adjust_floors",
            label=f"Switch to {target_label.split('•')[0].strip()} (Est. ₹{target_cost:g}L) — Fits ₹{budget:g}L Budget",
            target_floors=target_label,
            target_floors_count=target_count,
            adjusted_estimated_cost_lakhs=target_cost,
            message=f"Adjusting from {floor_label} to {target_label.split('•')[0].strip()} aligns project cost with your ₹{budget:g}L budget for seamless turn-key delivery.",
        )

    elif is_tight_shortfall:
        feasibility_status = "tight_budget_warning"
        budget_gap_lakhs = round(total_cost_lakhs - budget, 2)
        gap_pct = round((budget_gap_lakhs / total_cost_lakhs) * 100, 1)

        feasibility_title = "Tight Budget • Standard Specifications Advised"
        feasibility_badge = f"Feasible with tight buffer • ₹{budget_gap_lakhs:g}L ({gap_pct}%) gap"

        gap_explanation = (
            f"Estimated cost for {built_up_sqft:g} sq.ft ({floor_label}) is {cost_range_label} (avg ₹{total_cost_lakhs:g}L). "
            f"Your ₹{budget:g}L budget covers construction ONLY if you strictly select standard-grade materials "
            f"(vitrified flooring, standard CPVC plumbing, no luxury Italian marble). Maintain at least a 10% contingency buffer."
        )

        scope_note = (
            f"Cost / scope note: ₹{budget:g}L covers {floor_label} with standard vitrified finishes. "
            "Maintain a 10% cash contingency reserve for structural material fluctuations."
        )

        phase_1_plan = PhasePlanDetail(
            name="Phase 1: Complete Core Structure & Livable Envelope",
            target_stages=["Foundation", "Structure", "MEP"],
            target_scope=f"Foundation, structural column casting for {floor_label}, exterior masonry, and plumbing/electrical lines.",
            cost_allocation_pct=66,
            estimated_cost_lakhs=round(total_cost_lakhs * 0.66, 2),
            homeowner_benefit="Guarantees weather-sealed lockup of full structure before committing discretionary interior finishing funds.",
            recommended_action="Execute structure + basic MEP; phase custom woodwork and luxury finishes.",
            recommended_floors=floor_label,
        )

        phase_2_plan = PhasePlanDetail(
            name="Phase 2: Architectural Finishes & Interior Joinery",
            target_stages=["Finish"],
            target_scope="POP false ceiling, modular kitchen, premium emulsion paint, and designer lighting fixtures.",
            cost_allocation_pct=34,
            estimated_cost_lakhs=round(total_cost_lakhs * 0.34, 2),
            homeowner_benefit="Phased execution prevents taking on high-interest personal loans during the construction cycle.",
            recommended_action="Commission finish work room by room.",
            recommended_floors=floor_label,
        )

        scope_adjustment_action = ScopeAdjustmentAction(
            action_type="standard_specs",
            label="Adopt Standard Specifications (Saves ~15%)",
            target_floors=floor_label,
            target_floors_count=floor_count,
            adjusted_estimated_cost_lakhs=round(total_cost_lakhs * 0.88, 2),
            message="Switching from premium to standard vitrified flooring and factory joinery absorbs the budget gap without cutting square footage.",
        )

    else:
        feasibility_status = "feasible"
        if has_budget:
            feasibility_title = "Fully Feasible Within Budget"
            feasibility_badge = f"Fully feasible within ₹{budget:g}L budget • High quality"
            scope_note = (
                f"Cost / scope note: Healthy budget allows upgraded finishes, POP architectural ceilings, "
                f"and teak joinery for your {floor_label} residence."
            )
        else:
            feasibility_title = "Feasibility Validated"
            feasibility_badge = f"{floor_label} allowed • Soil OK • Setbacks met"
            city_note = f"Calibrated for {payload.city} local rates." if payload.city else "Regional rates applied."
            scope_note = (
                f"Cost / scope note: {int(payload.plot_sqft)} sq.ft footprint ({floor_label}). "
                f"Foundation depth optimal for regional strata. {city_note}"
            )

        if floor_count > 1:
            phase_1_plan = PhasePlanDetail(
                name="Phase 1: Structural Framing & Ground Unit",
                target_stages=["Foundation", "Structure"],
                target_scope=f"Engineered foundation for {floor_label} + complete Ground floor RCC frame and brickwork.",
                cost_allocation_pct=50,
                estimated_cost_lakhs=phase1_lakhs,
                homeowner_benefit="Core structural integrity locked with zero foundation rework risk.",
                recommended_action=f"Foundations designed to support full {floor_label}.",
                recommended_floors=floor_label,
            )
            phase_2_plan = PhasePlanDetail(
                name="Phase 2: Upper Floors & Complete Turn-Key Finishes",
                target_stages=["MEP", "Finish"],
                target_scope="Upper floor slabs, joinery, false ceiling, and complete turn-key handover.",
                cost_allocation_pct=50,
                estimated_cost_lakhs=phase2_lakhs,
                homeowner_benefit="Parallel execution or staged handover based on family moving timeline.",
                recommended_action="Execute in single seamless contract or staged milestones.",
                recommended_floors=floor_label,
            )

    # Add architectural style and timeline customization to scope note
    if payload.build_style and payload.build_style.strip():
        scope_note += f" Styled for {payload.build_style.strip()}."
    if payload.timeline and payload.timeline.strip():
        scope_note += f" Targeted timeline: {payload.timeline.strip()}."

    # Generate phased build options
    phased_options: Optional[List[PhasedOption]] = None
    if feasibility_status in ("phased_recommended", "tight_budget_warning") or floor_count > 1:
        phased_options = [
            PhasedOption(
                phase_name="Phase 1: Substructure & Core Structural Shell",
                target_stages=["Foundation", "Structure"],
                target_scope=f"Engineered foundation for full {floor_label} + complete Ground floor RCC structural frame, masonry, and roof slab.",
                cost_allocation_pct=50,
                estimated_cost_lakhs=phase1_lakhs,
                homeowner_benefit="Eliminates the risk of mid-project cash starvation while securing column stubs for upper floors.",
            ),
            PhasedOption(
                phase_name="Phase 2: Upper Floors, MEP & Interior Finishes",
                target_stages=["MEP", "Finish"],
                target_scope="Concealed electrical and sanitary lines, upper floor expansion, gypsum false ceiling, vitrified flooring, and painting.",
                cost_allocation_pct=50,
                estimated_cost_lakhs=phase2_lakhs,
                homeowner_benefit="Can be funded in stages or through rental yield from the completed ground floor unit.",
            ),
        ]

    return PlanResearchResponse(
        plot_sqft=payload.plot_sqft,
        floor_count=floor_count,
        floor_label=floor_label,
        built_up_sqft=built_up_sqft,
        baseline_rate_per_sqft=baseline_rate,
        adjusted_rate_per_sqft=adjusted_rate,
        total_cost_inr=total_cost_inr,
        total_cost_lakhs=total_cost_lakhs,
        cost_range_label=cost_range_label,
        feasibility_status=feasibility_status,
        feasibility_title=feasibility_title,
        feasibility_badge=feasibility_badge,
        scope_note=scope_note,
        cost_split_summary="Foundation 18% • Structure 32% • MEP 16% • Finish 34%",
        stages=stages_list,
        phased_options=phased_options,
        gap_explanation=gap_explanation,
        budget_gap_lakhs=budget_gap_lakhs,
        phase_1_plan=phase_1_plan,
        phase_2_plan=phase_2_plan,
        scope_adjustment_action=scope_adjustment_action,
    )


plan_research = research_plan


# ---------------------------------------------------------------------------
# Trade Category Normalization & Budget Benchmark Helpers
# ---------------------------------------------------------------------------
TRADE_CATEGORY_MAP: dict[str, str] = {
    "scratch builder / mason": "Scratch Builder",
    "scratch builder": "Scratch Builder",
    "mason": "Scratch Builder",
    "mistry": "Skilled Labour",
    "skilled labour": "Skilled Labour",
    "pop & ceiling": "POP",
    "pop": "POP",
    "ceiling": "POP",
    "electrician": "Electrician",
    "carpenter": "Carpenter",
    "plumber": "Plumbing",
    "plumbing": "Plumbing",
    "fabrication": "Fabrication",
    "fabricator": "Fabrication",
}

TRADE_BENCHMARKS: dict[str, dict[str, float]] = {
    "Scratch Builder / Mason": {"baseline": 420.0, "under": 400.0, "above": 435.0},
    "Mistry": {"baseline": 800.0, "under": 780.0, "above": 860.0},
    "POP & Ceiling": {"baseline": 85.0, "under": 80.0, "above": 90.0},
    "Electrician": {"baseline": 35.0, "under": 34.0, "above": 38.0},
    "Carpenter": {"baseline": 280.0, "under": 270.0, "above": 295.0},
    "Plumber": {"baseline": 180.0, "under": 170.0, "above": 195.0},
    "Fabrication": {"baseline": 160.0, "under": 160.0, "above": 175.0},
}


def normalize_trade_category(trade_str: str) -> str:
    """Map a trade string to the standard canonical TradeCategory."""
    key = trade_str.strip().lower()
    for pattern, cat in TRADE_CATEGORY_MAP.items():
        if pattern in key:
            return cat
    return "Scratch Builder"


def compute_budget_fit(
    trade_name: str,
    rate_amount: int,
    budget_lakhs: Optional[float] = None,
    estimated_cost_lakhs: Optional[float] = None,
) -> tuple[str, str]:
    """Calculate deterministic budget-fit badge and type.

    Returns:
        tuple[str, str]: (budget_fit_label, budget_fit_type)
        where budget_fit_label is strictly one of:
        "Within budget", "Under AI estimate", or "Slightly above".
    """
    bench = TRADE_BENCHMARKS.get(trade_name)
    if not bench:
        for t_key, t_bench in TRADE_BENCHMARKS.items():
            if t_key.lower() in trade_name.lower():
                bench = t_bench
                break
    if not bench:
        bench = {"baseline": 100.0, "under": 90.0, "above": 110.0}

    under_thresh = bench["under"]
    above_thresh = bench["above"]

    # Budget pressure adjustment: tighten thresholds if overall project budget is strained
    if budget_lakhs and estimated_cost_lakhs and estimated_cost_lakhs > 0:
        ratio = budget_lakhs / estimated_cost_lakhs
        if ratio < 0.85:
            above_thresh *= 0.96
            under_thresh *= 0.96

    if rate_amount < under_thresh:
        return ("Under AI estimate", "under")
    elif rate_amount > above_thresh:
        return ("Slightly above", "above")
    else:
        return ("Within budget", "within")


def generate_worker_why_matched(
    worker: dict[str, Any],
    plot_sqft: Optional[float] = None,
    floors: Optional[Union[int, str]] = None,
    city: Optional[str] = None,
) -> str:
    """Generate contextual matching rationale for a worker profile."""
    worker_id = worker.get("id", "")
    loc = worker.get("locality") or worker.get("city") or "locality"
    floor_label = f"G+{floors}" if isinstance(floors, int) else (str(floors).split("•")[0].strip() if floors else "G+2")

    if worker_id == "w-01":
        return f"Built 12 similar {floor_label} homes in {loc}, on-time record."
    elif worker_id == "w-02":
        plot_label = f"{int(plot_sqft)} sq.ft" if plot_sqft else "30×40"
        return f"Specialist in {plot_label} plots, cost-optimized column alignments."
    elif worker_id == "w-03":
        return f"Premium structural finish with 5-year structural crack guarantee in {worker.get('city', 'region')}."
    elif worker_id == "w-04":
        return f"Head mistry supervising precise brickwork and level water grading for {floor_label} homes."
    elif worker_id == "w-05":
        return f"Experienced site mistry leading 8-member experienced framing crew in {worker.get('city', 'region')}."
    elif worker_id == "w-06":
        return "Clean gypsum false ceiling with concealed LED cove channels in 4 days."
    elif worker_id == "w-07":
        return "Specialist in budget-smart acoustic ceiling panels and decorative cornices."
    elif worker_id == "w-08":
        return "BESCOM load certification assistance and zero-short-circuit dual conduit wiring."
    elif worker_id == "w-09":
        return "Concealed copper wiring with dedicated appliance line isolation."
    elif worker_id == "w-10":
        return "Handcrafted solid teak main doors and water-resistant ply kitchen carcasses."
    elif worker_id == "w-11":
        return "High-precision edge banding and soft-close cabinet hardware installation."
    elif worker_id == "w-12":
        return f"Hydrostatic pressure testing at 10 bar and concealed multi-bath plumbing in {loc}."
    elif worker_id == "w-13":
        return "Zero-leakage sanitary fittings with slope-aligned waste discharge pipelines."
    elif worker_id == "w-14":
        return "Heavy gauge MS structural welding with zinc chromate anti-rust primer coat."

    note = worker.get("highlight_note")
    projects = worker.get("completed_projects", 20)
    w_city = worker.get("city", "region")
    return f"{note}. Verified {projects} projects in {w_city}."


# ---------------------------------------------------------------------------
# Endpoint: POST /api/match/workers
# ---------------------------------------------------------------------------
@app.post("/api/match/workers", response_model=WorkerMatchResponse)
def match_workers(payload: WorkerMatchRequest) -> WorkerMatchResponse:
    """Rank, filter, and match synthetic workers against homeowner plan parameters.

    Assigns budget-fit badges ("Within budget", "Under AI estimate", "Slightly above"),
    generates contextual why_matched rationales, and maintains masked_contact
    for privacy protection (zero unmasked PII).
    """
    all_workers = load_workers_data()
    matched_items: List[MatchedWorkerItem] = []

    req_trade = payload.trade.strip() if payload.trade else None
    req_city = payload.city.strip().lower() if payload.city else None

    for w in all_workers:
        w_trade = w.get("trade", "")
        w_category = normalize_trade_category(w_trade)
        w_city = (w.get("city") or "").lower()
        w_tags = [t.lower() for t in w.get("match_tags", [])]

        # Trade filtering if specified
        if req_trade:
            req_t_lower = req_trade.lower()
            matches_trade = (
                req_t_lower in w_trade.lower()
                or req_t_lower in w_category.lower()
                or any(req_t_lower in t for t in w_tags)
                or (req_t_lower in ("scratch builder", "scratch builder / mason") and w_category == "Scratch Builder")
                or (req_t_lower in ("mistry", "skilled labour", "labour") and w_category in ("Skilled Labour", "Scratch Builder"))
                or (req_t_lower in ("pop", "ceiling", "false ceiling") and w_category == "POP")
                or (req_t_lower in ("plumbing", "plumber", "sanitary") and w_category == "Plumbing")
                or (req_t_lower in ("carpentry", "carpenter", "woodwork") and w_category == "Carpenter")
                or (req_t_lower in ("electrical", "electrician", "wireman") and w_category == "Electrician")
                or (req_t_lower in ("fabrication", "fabricator", "steel") and w_category == "Fabrication")
            )
            if not matches_trade:
                continue

        # Deterministic scoring
        base_score = 70
        if req_city and (req_city in w_city or req_city in (w.get("locality") or "").lower()):
            base_score += 15

        rating_boost = int((w.get("rating", 4.5) - 4.0) * 15)
        exp_boost = min(int(w.get("experience_years", 5) * 0.5), 8)
        score = min(base_score + rating_boost + exp_boost, 99)

        fit_label, fit_type = compute_budget_fit(
            trade_name=w_trade,
            rate_amount=w.get("rate_amount", 100),
            budget_lakhs=payload.budget_lakhs,
            estimated_cost_lakhs=payload.estimated_cost_lakhs,
        )

        why_matched = generate_worker_why_matched(
            worker=w,
            plot_sqft=payload.plot_sqft,
            floors=payload.floors,
            city=payload.city,
        )

        matched_items.append(
            MatchedWorkerItem(
                id=w["id"],
                name=w["name"],
                trade=w_trade,
                trade_category=w_category,
                experience_years=w.get("experience_years", 0),
                completed_projects=w.get("completed_projects", 0),
                rating=w.get("rating", 4.5),
                reviews_count=w.get("reviews_count", 0),
                rate_text=w.get("rate_label", f"₹{w.get('rate_amount')}/unit"),
                rate_amount=w.get("rate_amount", 0),
                rate_type=w.get("rate_type", "contract"),
                budget_fit=fit_label,
                budget_fit_type=fit_type,
                why_matched=why_matched,
                locality=w.get("locality", ""),
                city=w.get("city", ""),
                availability=w.get("availability", "Available"),
                consent_required=True,
                consent_status="Consent pending",
                masked_contact=w.get("masked_contact", "+91 ••••• •••••"),  # Zero unmasked PII
                match_tags=w.get("match_tags", []),
                highlight_note=w.get("highlight_note", ""),
                match_score=score,
            )
        )

    # Sort primarily by match score, secondary by rating
    matched_items.sort(key=lambda x: (x.match_score, x.rating), reverse=True)

    return WorkerMatchResponse(
        total_matched=len(matched_items),
        applied_trade=req_trade,
        applied_city=payload.city,
        workers=matched_items,
    )


# ---------------------------------------------------------------------------
# Endpoint: POST /api/letsfind/analyze
# ---------------------------------------------------------------------------
@app.post("/api/letsfind/analyze", response_model=LetsFindAnalyzeResponse)
def analyze_letsfind(payload: LetsFindAnalyzeRequest) -> LetsFindAnalyzeResponse:
    """Analyze visual craft references and return closest-craft worker matches.

    Identifies craft type, complexity, estimated rates, and similarity scores.
    Surfaces clear low-clarity warnings, retake tips, and honest confidence discounts
    (e.g., 48–68%) when the input is flagged as blurry, low-res, or has no exact replica.
    """
    all_workers = load_workers_data()
    ref_label = (payload.reference_label or "").strip()
    ref_lower = ref_label.lower()

    # Safe handling for empty, whitespace-only, or ambiguous reference titles/filenames
    is_empty_or_ambiguous = (
        not ref_label
        or ref_lower in ("image", "photo", "upload", "file", "img", "untitled", "unknown", "sample", "test")
        or (any(ref_lower.endswith(ext) for ext in (".png", ".jpg", ".jpeg", ".webp")) and len(ref_lower.split(".")[0]) <= 3)
    )

    if is_empty_or_ambiguous:
        clarity_warning = (
            "Reference Ambiguous: Uploaded image or reference title does not specify a distinct architectural craft. "
            "Please select a craft category chip below (e.g. Floral POP, Teak Staircase, or Front Elevation) "
            "or enter a descriptive title for tailored matching."
        )
        craft_matches: List[LetsFindCraftMatchItem] = []
        for idx, w in enumerate(all_workers[:3]):
            fit_label, _ = compute_budget_fit(w.get("trade", ""), w.get("rate_amount", 0))
            craft_matches.append(
                LetsFindCraftMatchItem(
                    id=f"cm-{w['id']}",
                    worker_name=w["name"],
                    trade=w["trade"],
                    trade_category=normalize_trade_category(w["trade"]),
                    experience_years=w.get("experience_years", 0),
                    completed_count=w.get("completed_projects", 0),
                    rating=w.get("rating", 4.5),
                    reviews_count=w.get("reviews_count", 0),
                    match_score=48,
                    highlight_note="Clarification needed — select craft category chip for tailored matching",
                    rate_text=w.get("rate_label", f"₹{w.get('rate_amount')}/unit"),
                    budget_status=fit_label,
                    consent_status="Consent pending",
                    why_matched="General artisan profile displayed while awaiting distinct craft reference clarification.",
                    masked_contact=w.get("masked_contact", "+91 ••••• •••••"),
                    locality=w.get("locality", ""),
                    city=w.get("city", ""),
                )
            )

        return LetsFindAnalyzeResponse(
            reference_label=ref_label or "Ambiguous Reference",
            craft_type="Clarification Needed • Unspecified Craft",
            complexity="Ambiguous design scope",
            estimated_rate_label="Rate range: ₹80–350/sq.ft",
            similarity_score=48,
            completed_similar_work_count=0,
            is_low_clarity=True,
            clarity_warning=clarity_warning,
            match_mode="closest_craft_fallback",
            confidence_label="Low — Craft Clarification Recommended",
            retake_tips=[
                "Select one of the 1-click sample chips: Floral POP, Teak Staircase, or Elevation.",
                "Capture clear architectural features: ceiling coves, structural joinery, or façade grills.",
                "Ensure image has good contrast and lighting without extreme blur.",
            ],
            matches=craft_matches,
            closest_craft_workers=craft_matches,
        )

    # Detect low clarity from flag or ambiguous keywords
    is_low_clarity = payload.is_blurry or any(
        kw in ref_lower
        for kw in ["blurry", "lowres", "low-res", "low_res", "dark", "unclear", "ambiguous", "ambient", "pixelated", "grainy"]
    )

    if is_low_clarity:
        clarity_warning = (
            "Low Clarity / Ambient Noise: Photo is low-resolution, blurry, or captured in dim/backlit ambient light. "
            "Surface textures and joint details cannot be verified for an exact replica. "
            "Showing closest-craft artisans based on estimated geometry with honest confidence discount."
        )
        craft_type = "Uncertain: Possible Gypsum / Ceiling"
        complexity = "Ambiguous lighting & low resolution"
        estimated_rate_label = "Rate range: ₹75–95/sq.ft"
        similarity_score = 58  # Honest score between 48% and 68%
        completed_similar_work_count = 14
        match_mode = "low_clarity_closest_craft"
        confidence_label = "Low — Clearer Photo Recommended"
        retake_tips = [
            "Capture in bright natural daylight or evenly distributed white room lighting.",
            "Frame straight-on perpendicular to the surface avoiding steep oblique angles.",
            "Keep material textures, wood grain, or ceiling joints sharply in focus.",
            "Avoid harsh backlight from open windows or bare ceiling bulbs directly facing the lens.",
        ]

        craft_matches: List[LetsFindCraftMatchItem] = []
        for idx, w in enumerate(all_workers):
            if w.get("trade") in ("POP & Ceiling", "Scratch Builder / Mason", "Carpenter"):
                fit_label, _ = compute_budget_fit(w.get("trade", ""), w.get("rate_amount", 0))
                score = max(62 - (len(craft_matches) * 6), 48)
                craft_matches.append(
                    LetsFindCraftMatchItem(
                        id=f"cm-{w['id']}",
                        worker_name=w["name"],
                        trade=w["trade"],
                        trade_category=normalize_trade_category(w["trade"]),
                        experience_years=w.get("experience_years", 0),
                        completed_count=w.get("completed_projects", 0),
                        rating=w.get("rating", 4.5),
                        reviews_count=w.get("reviews_count", 0),
                        match_score=score,
                        highlight_note="Closest craft match — experienced in similar geometric profiles (not exact replica)",
                        rate_text=w.get("rate_label", f"₹{w.get('rate_amount')}/unit"),
                        budget_status=fit_label,
                        consent_status="Consent pending",
                        why_matched=(
                            f"Closest craft match with honest confidence discount for low-clarity photo. "
                            f"Verified execution on {w.get('completed_projects', 20)}+ projects in {w.get('locality', 'region')}."
                        ),
                        masked_contact=w.get("masked_contact", "+91 ••••• •••••"),  # Zero unmasked PII
                        locality=w.get("locality", ""),
                        city=w.get("city", ""),
                    )
                )

        craft_matches.sort(key=lambda x: x.match_score, reverse=True)
        top_matches = craft_matches[:4]
        return LetsFindAnalyzeResponse(
            reference_label=ref_label,
            craft_type=craft_type,
            complexity=complexity,
            estimated_rate_label=estimated_rate_label,
            similarity_score=similarity_score,
            completed_similar_work_count=completed_similar_work_count,
            is_low_clarity=True,
            clarity_warning=clarity_warning,
            match_mode=match_mode,
            confidence_label=confidence_label,
            retake_tips=retake_tips,
            matches=top_matches,
            closest_craft_workers=top_matches,
        )

    # High-clarity classification
    retake_tips: List[str] = []
    if any(k in ref_lower for k in ["pop", "ceiling", "cove", "floral", "gypsum"]):
        craft_type = "Gypsum POP"
        complexity = "Medium complexity"
        estimated_rate_label = "~₹85/sq.ft"
        similarity_score = 96
        completed_count = 23
        target_trade = "POP & Ceiling"
        match_mode = "exact_craft_match"
        confidence_label = "High Confidence — Verified Match"
        clarity_warning = None
    elif any(k in ref_lower for k in ["staircase", "teak", "wood", "cantilever", "carpenter"]):
        craft_type = "Wood + Steel Fab"
        complexity = "High complexity"
        estimated_rate_label = "~₹42,000/flight"
        similarity_score = 94
        completed_count = 18
        target_trade = "Carpenter"
        match_mode = "exact_craft_match"
        confidence_label = "High Confidence — Verified Match"
        clarity_warning = None
    elif any(k in ref_lower for k in ["elevation", "facade", "front", "louver", "masonry"]):
        craft_type = "Masonry & Louver Finish"
        complexity = "Architectural grade"
        estimated_rate_label = "~₹350/sq.ft"
        similarity_score = 92
        completed_count = 31
        target_trade = "Scratch Builder / Mason"
        match_mode = "exact_craft_match"
        confidence_label = "High Confidence — Verified Match"
        clarity_warning = None
    else:
        craft_type = payload.trade_hint or "Custom Architectural Craft"
        complexity = "Medium to high complexity"
        estimated_rate_label = "Rate range: ₹80–350/sq.ft"
        similarity_score = 64  # Honest score in 48-68% range
        completed_count = 12
        target_trade = payload.trade_hint or "POP & Ceiling"
        match_mode = "closest_craft_fallback"
        confidence_label = "Moderate — Closest Craft Match"
        clarity_warning = (
            "No Exact Replica in Catalog: Exact design pattern not found in local verified archives. "
            "Showing closest-craft turnkey builders and multi-skill artisans with verified custom fabrication track records."
        )
        retake_tips = [
            "Upload close-up photos of specific joints, material finishes, or structural details.",
            "Select or specify trade category hint (e.g., Carpentry, Masonry, POP) for tighter craft ranking.",
        ]

    craft_matches = []
    for w in all_workers:
        w_trade = w.get("trade", "")
        is_primary = target_trade.lower() in w_trade.lower() or w_trade.lower() in target_trade.lower()
        is_secondary = (craft_type == "Wood + Steel Fab" and w_trade in ("Carpenter", "Fabrication"))
        if is_primary or is_secondary:
            fit_label, _ = compute_budget_fit(w_trade, w.get("rate_amount", 0))
            score = similarity_score if len(craft_matches) == 0 else max(similarity_score - (len(craft_matches) * 5), 52)

            if match_mode == "closest_craft_fallback":
                h_note = "Closest craft match — experienced in custom architectural execution"
                why_note = (
                    f"Closest craft match in {w.get('locality', 'region')}. "
                    f"Versatile custom fabrication specialist with {w.get('completed_projects', 15)}+ completed jobs (not claimed as an exact replica)."
                )
            elif "pop" in craft_type.lower():
                h_note = f"Has done {completed_count} similar ceilings" if len(craft_matches) == 0 else "Fastest — 4 days"
                why_note = f"Exact floral + cove pattern executed in {w.get('locality', 'region')}. Verified photo portfolio."
            elif "wood" in craft_type.lower():
                h_note = "Teak specialist — precision joins" if len(craft_matches) == 0 else "Fabrication & MS frame specialist"
                why_note = f"Expert in cantilevered woodwork and structural steel ties in {w.get('locality', 'region')}."
            else:
                h_note = f"Executed {w.get('completed_projects', 10)} high-spec elevation projects"
                why_note = f"Specialist in stone masonry and modern louver finish in {w.get('city', 'region')}."

            craft_matches.append(
                LetsFindCraftMatchItem(
                    id=f"cm-{w['id']}",
                    worker_name=w["name"],
                    trade=w_trade,
                    trade_category=normalize_trade_category(w_trade),
                    experience_years=w.get("experience_years", 0),
                    completed_count=w.get("completed_projects", 0),
                    rating=w.get("rating", 4.5),
                    reviews_count=w.get("reviews_count", 0),
                    match_score=score,
                    highlight_note=h_note,
                    rate_text=w.get("rate_label", f"₹{w.get('rate_amount')}/unit"),
                    budget_status=fit_label,
                    consent_status="Consented" if match_mode == "exact_craft_match" else "Consent pending",
                    why_matched=why_note,
                    masked_contact=w.get("masked_contact", "+91 ••••• •••••"),  # Zero unmasked PII
                    locality=w.get("locality", ""),
                    city=w.get("city", ""),
                )
            )

    # Fallback to top-rated workers if no exact match found
    if not craft_matches:
        match_mode = "closest_craft_fallback"
        confidence_label = "Moderate — Closest Craft Match"
        clarity_warning = (
            "No Exact Replica in Catalog: Showing closest-craft turnkey builders and multi-skill artisans "
            "with verified custom fabrication track records."
        )
        retake_tips = [
            "Upload close-up photos of specific joints, material finishes, or structural details.",
            "Select or specify trade category hint (e.g., Carpentry, Masonry, POP) for tighter craft ranking.",
        ]
        for idx, w in enumerate(all_workers[:3]):
            fit_label, _ = compute_budget_fit(w.get("trade", ""), w.get("rate_amount", 0))
            craft_matches.append(
                LetsFindCraftMatchItem(
                    id=f"cm-{w['id']}",
                    worker_name=w["name"],
                    trade=w["trade"],
                    trade_category=normalize_trade_category(w["trade"]),
                    experience_years=w.get("experience_years", 0),
                    completed_count=w.get("completed_projects", 0),
                    rating=w.get("rating", 4.5),
                    reviews_count=w.get("reviews_count", 0),
                    match_score=max(64 - (idx * 6), 48),
                    highlight_note=w.get("highlight_note", "Experienced artisan (closest craft fallback)"),
                    rate_text=w.get("rate_label", f"₹{w.get('rate_amount')}/unit"),
                    budget_status=fit_label,
                    consent_status="Consent pending",
                    why_matched=f"High-craft execution specialist in {w.get('city', 'region')} (closest-craft match).",
                    masked_contact=w.get("masked_contact", "+91 ••••• •••••"),  # Zero unmasked PII
                    locality=w.get("locality", ""),
                    city=w.get("city", ""),
                )
            )

    craft_matches.sort(key=lambda x: x.match_score, reverse=True)
    top_matches = craft_matches[:4]

    return LetsFindAnalyzeResponse(
        reference_label=ref_label,
        craft_type=craft_type,
        complexity=complexity,
        estimated_rate_label=estimated_rate_label,
        similarity_score=similarity_score,
        completed_similar_work_count=completed_count,
        is_low_clarity=is_low_clarity,
        clarity_warning=clarity_warning,
        match_mode=match_mode,
        confidence_label=confidence_label,
        retake_tips=retake_tips,
        matches=top_matches,
        closest_craft_workers=top_matches,
    )


# ---------------------------------------------------------------------------
# Builder Profile Endpoints: POST & GET /api/builder/profile
# ---------------------------------------------------------------------------
@app.post("/api/builder/profile", response_model=BuilderProfileResponse)
def save_builder_profile(payload: BuilderProfileCreate) -> BuilderProfileResponse:
    """Save builder profile, returning profile ID, masked contact preview, and confirmation."""
    profiles = load_builder_profiles()
    masked = mask_contact_token(payload.contact)
    profile_id = "bp-01"
    record = {
        "profile_id": profile_id,
        "name": payload.name,
        "email": payload.email,
        "contact": payload.contact,
        "masked_contact": masked,
        "experience_years": payload.experience_years,
        "expert_in": payload.expert_in,
        "address": payload.address,
        "status": "saved",
        "created_at": datetime.utcnow().isoformat() + "Z",
    }
    profiles[profile_id] = record
    save_builder_profiles_to_disk()
    return BuilderProfileResponse(
        profile_id=profile_id,
        name=record["name"],
        email=record["email"],
        contact=record["contact"],
        masked_contact=record["masked_contact"],
        experience_years=record["experience_years"],
        expert_in=record["expert_in"],
        address=record["address"],
        status="saved",
        message="Builder profile saved successfully",
    )


@app.get("/api/builder/profile", response_model=BuilderProfileResponse)
def get_builder_profile(profile_id: Optional[str] = None) -> BuilderProfileResponse:
    """Fetch builder profile by ID or active session profile."""
    profiles = load_builder_profiles()
    pid = profile_id or "bp-01"
    if pid not in profiles:
        pid = next(iter(profiles.keys()), "bp-01")
    record = profiles.get(pid)
    if not record:
        raise HTTPException(status_code=404, detail="Builder profile not found")
    return BuilderProfileResponse(
        profile_id=record["profile_id"],
        name=record["name"],
        email=record["email"],
        contact=record.get("contact", ""),
        masked_contact=record.get("masked_contact", mask_contact_token(record.get("contact", ""))),
        experience_years=record.get("experience_years", 0),
        expert_in=record.get("expert_in", []),
        address=record.get("address", ""),
        status=record.get("status", "saved"),
        message="Builder profile fetched successfully",
    )


# ---------------------------------------------------------------------------
# Builder Posts Endpoints: POST & GET /api/builder/posts
# ---------------------------------------------------------------------------
@app.post("/api/builder/posts", response_model=BuilderPostItem)
def create_builder_post(payload: BuilderPostCreate) -> BuilderPostItem:
    """Create a new builder work experience post with timestamp and generated ID."""
    posts = load_builder_posts()
    now_str = datetime.utcnow().isoformat() + "Z"
    new_id = f"post-{len(posts) + 1}-{uuid.uuid4().hex[:6]}"

    rate_label = payload.rate_label
    if not rate_label:
        unit = "sq.ft" if payload.rate_type == "sqft" else ("day" if payload.rate_type == "day" else "unit")
        rate_label = f"₹{payload.rate_amount:g} / {unit}" if payload.rate_amount is not None else f"₹0 / {unit}"

    post_record = {
        "id": new_id,
        "builder_name": payload.builder_name or "Rameshwar Mistri",
        "trade": payload.trade,
        "city": payload.city or payload.site_location or "Anoopshahr",
        "site_location": payload.site_location or payload.city or "Project Site",
        "caption": payload.caption,
        "rate_type": payload.rate_type,
        "rate_amount": payload.rate_amount,
        "rate_label": rate_label,
        "wage_note": payload.wage_note or "Master mason wage • 8hr standard shift",
        "photos": payload.photos if payload.photos else ["/assets/pop-ceiling-ref.jpg"],
        "timestamp": "Just now",
        "created_at": now_str,
    }
    posts.insert(0, post_record)
    save_builder_posts_to_disk()
    return BuilderPostItem(**post_record)


@app.get("/api/builder/posts", response_model=List[BuilderPostItem])
def get_builder_posts(trade: Optional[str] = None, city: Optional[str] = None) -> List[BuilderPostItem]:
    """List builder work experience posts, with optional trade and city filters."""
    posts = load_builder_posts()
    filtered = posts
    if trade and trade.strip():
        t_lower = trade.strip().lower()
        filtered = [p for p in filtered if t_lower in p.get("trade", "").lower()]
    if city and city.strip():
        c_lower = city.strip().lower()
        filtered = [
            p for p in filtered
            if c_lower in p.get("city", "").lower() or c_lower in (p.get("site_location") or "").lower()
        ]
    return [BuilderPostItem(**p) for p in filtered]


# ---------------------------------------------------------------------------
# Consent & Audit Trail Endpoints: POST /api/consent/action & GET /api/consent/audit
# ---------------------------------------------------------------------------
@app.post("/api/consent/action", response_model=ConsentActionResponse)
def handle_consent_action(payload: ConsentActionRequest) -> ConsentActionResponse:
    """Record consent grant/withdraw action, manage contact unlock state, and log audit trail."""
    consent_states, audit_trail = load_consent_audit_data()
    now_iso = datetime.utcnow().isoformat() + "Z"
    entry_id = f"audit-{int(datetime.utcnow().timestamp())}-{uuid.uuid4().hex[:6]}"

    contact_unlocked = (payload.action == "grant")
    subject_name, masked_contact = get_worker_display_name_and_contact(payload.subject_id)

    if contact_unlocked:
        status_label = "Consent Confirmed"
        default_reason = f"Homeowner confirmed mutual consent for direct quote inquiry with {subject_name}"
        message = f"Direct contact unlocked for {subject_name}. Privacy consent confirmed and audit logged."
    else:
        status_label = "Consent Withdrawn"
        default_reason = f"Consent revoked by homeowner for {subject_name}. Contact re-masked."
        message = f"Consent withdrawn for {subject_name}. Direct contact re-masked."

    reason_str = payload.reason or default_reason

    # Update state
    consent_states[payload.subject_id] = contact_unlocked

    # Append to chronological audit log (newest entry first)
    entry_dict = {
        "entry_id": entry_id,
        "timestamp": now_iso,
        "subject_id": payload.subject_id,
        "subject_name": subject_name,
        "action": payload.action,
        "actor_role": payload.actor_role,
        "contact_unlocked": contact_unlocked,
        "status": status_label,
        "reason": reason_str,
    }
    audit_trail.insert(0, entry_dict)
    save_consent_audit_to_disk()

    return ConsentActionResponse(
        entry_id=entry_id,
        timestamp=now_iso,
        subject_id=payload.subject_id,
        subject_name=subject_name,
        action=payload.action,
        actor_role=payload.actor_role,
        contact_unlocked=contact_unlocked,
        masked_contact=masked_contact,  # Never raw personal phone/email
        status=status_label,
        reason=reason_str,
        message=message,
    )


@app.get("/api/consent/audit", response_model=ConsentAuditResponse)
def retrieve_consent_audit() -> ConsentAuditResponse:
    """Return current consent states and chronological audit trail."""
    consent_states, audit_trail = load_consent_audit_data()
    return ConsentAuditResponse(
        consent_states=consent_states,
        total_entries=len(audit_trail),
        audit_trail=[ConsentAuditEntryItem(**e) for e in audit_trail],
    )


# Exported function aliases for direct programmatic Python invocation
workers_match = match_workers
letsfind_analyze = analyze_letsfind
post_builder_profile = save_builder_profile
fetch_builder_profile = get_builder_profile
post_builder_post = create_builder_post
fetch_builder_posts = get_builder_posts
consent_action = handle_consent_action
action_consent = handle_consent_action
get_consent_audit = retrieve_consent_audit
audit_consent = retrieve_consent_audit


