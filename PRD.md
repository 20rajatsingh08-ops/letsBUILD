# Product Requirements Document (PRD)

> **Workspace:** letsBUILD  
> **Framework:** Get Shit Done (GSD) + Roo Code + CodeRabbit + Ralph Loop  
> **Active Milestone:** M1 - Frontend Core Interfaces & Workspaces  

---

## Overview
This PRD defines the active task sequence for the workspace. Ralph Loop and GSD execute strictly one atomic task at a time.

---

## Task 1: GSD Framework Initialization [COMPLETED]
Set up planning structure, execution rules, and tracking system.

## Task 2: Roo Code Extension & Workspace Integration [COMPLETED]
Integrate Roo Code autonomous coding assistant with GSD.

## Task 3: CodeRabbit Configuration & Pre-Review Guidelines [COMPLETED]
Set up automated code quality, secret leak prevention, and pre-PR review.

## Task 4: Ralph Loop Iterative Execution & 4-Way Integration [COMPLETED]
Configure bounded autonomous self-correction loop in Antigravity.

---

## Milestone M1: Core Frontend Interfaces

## Task 5: Frontend Step F1 — Responsive Role Selection Page with Official Logo [COMPLETED]
- Save/place official letsBUILD transparent logo asset at `frontend/public/assets/letsbuild-logo.png` and `frontend/src/assets/letsbuild-logo.png`.
- Render logo in place of generic helmet icon and separate text in `RoleSelection.tsx`.
- Implement responsive layout: centered container (`max-w-md` mobile, `max-w-3xl` desktop 2-column grid).
- Theme & colors: pure white background, warm tint `#FFF8F3`, warm border `#F5D6C0`, orange `#FF6B00` primary accent.
- Interactive role cards (Homeowner default selected, Builder/Worker selectable, CTA routing).
- Trust banner with consent-first messaging and shield icon.
- Interactive Hindi / English localization toggle.

## Task 6: Frontend Step F2 — Responsive Homeowner Workspace Shell, Left Rail & Home View [COMPLETED]
- Build `HomeownerLayout.tsx` with persistent left navigation rail (`w-16 sm:w-20 lg:w-24`).
- Top orange "L" badge routing back to Role Selection.
- 6 stacked navigation items: `Home`, `letsBUILD`, `Connect`, `letsfind`, `Profile`, `Setting` with active pill and white dot indicator.
- Floating circular notification bell button at bottom of rail.
- Top header with official `letsbuild-logo.png` and circular search button.
- Build `HomeownerHome.tsx` view with Hero card, dual CTAs, "How it works" modal, local family photo banner, quotes, 3 trust badges, and bottom scroll transition cue.
- Provide clean placeholder shells for tabs 2 through 6.
- Wire into `App.tsx`.

## Task 7: Frontend Step F3 — letsBUILD Planner, AI Research Panel & Gated CTA [COMPLETED]
- Build `LetsBuildPlanner.tsx` matching `03letsBUILDPlanner.png`.
- Builder quote card with orange 99 badge and warm guidance.
- Plot details form with only plot dimensions required, rest optional.
- Tip banner for plot-only automatic research.
- Dark charcoal `#1C1917` AI Research & Build Plan panel with status, refresh action, and area badge.
- 2x2 grid of light summary tiles (Feasibility, Estimated Cost, Stages, Trades) and bottom cost/scope note.
- Lower row: Est. breakdown segmented bar and Recommended trades pill chips.
- Gated `"letsBUILD — Find my workers →"` CTA passing planner context into `Connect` tab.

## Task 8: Frontend Step F4 — Connect Workers Screen with Trade Sections, Worker Profiles & Consent Gate [COMPLETED]
- Build `ConnectWorkers.tsx` matching `04ConnectWorkers.png`.
- Search bar with live matching count badge.
- Trade category tabs (`Scratch Builder`, `Skilled Labour`, `POP`, `Electrician`, `Carpenter`, `Plumbing`, `Fabrication`).
- Sort controls (`Budget fit first`, `Highest rated`, `Most experienced`).
- Worker cards with avatars, ratings, rates, budget fit badges, consent indicators, and "Why matched" boxes.
- Privacy-first consent gate modal with masked vs. unmasked phone numbers and live timestamped audit log.
- Bottom "More Trades Ready" banner.
- Wire into `HomeownerLayout.tsx` under `3. Connect` tab.

## Task 9: Frontend Step F5 — letsfind Visual Reference Upload & Best Craft Matching [COMPLETED]
- Extracted and placed local visual reference image `pop-ceiling-ref.jpg` in `frontend/public/assets/` and `frontend/src/assets/`.
- Build `LetsFindMatch.tsx` matching `05letsfindMatch.png`.
- Header with official `letsbuild-logo.png` and subtitle `"Build from a photo you love"`.
- Dashed orange dropzone card (`#FFF8F3`, `2px dashed #FF6B00`) supporting file upload, camera capture, and 1-click sample reference test pills (POP ceiling, staircase, elevation, and low-res/blurry warning).
- Reference analysis card with `"ANALYSED"` badge, detected craft style, specification tags, and ambient/low-clarity warning.
- Best craft matches list with AI similarity match scores (e.g., 96%, 91%), craft match rationale, synthetic worker profiles, and consent-gated phone number unlock modal.
- Wire into `HomeownerLayout.tsx` under `4. letsfind` tab.

## Task 10: Frontend Step F6 — Profile & Settings Screen [COMPLETED]
- Extracted and placed local avatar image `priya-sharma.jpg` in `frontend/public/assets/` and `frontend/src/assets/`.
- Extended TypeScript types with `SavedPlotProject`, `ConsentPreferences`, and `HomeownerProfileData`.
- Extended SVG icon suite with `PencilIcon`, `FolderIcon`, `FoldedMapIcon`, `HelpCircleIcon`, and `TrashIcon`.
- Built `HomeownerProfileSettings.tsx` matching `06ProfileSettings.png`:
  - Profile summary card with local Priya Sharma avatar, "Phone verified" mint badge, dynamic plot count pill, and edit/mode modal (DIY Self Mode vs. Assisted Mode).
  - Saved plots / projects section synced with `PlannerState`, dark folded map icon, orange progress bar, and "+ Add another plot" action.
  - Consent preferences section (Compulsory Privacy Pillar) with 3 interactive switches for strict consent-first, phone number sharing, and AI photo usage with quick Delete/Reset action.
  - Settings list with Language toggle (English / हिन्दी), Notifications alert toggle, City/Locality cycler, and Help & support modal with role switching.
- Wired cleanly into both `5. Profile` and `6. Setting` tabs inside `HomeownerLayout.tsx` with smooth scroll/focus to relevant sections.

## Task 11: Frontend Branding & Icon Refinement — Replace Top-Left 'L' with Black Engineer Cap Icon & Remove letsbuild-logo.png [COMPLETED]
- Replaced the top-left orange "L" badge in `HomeownerLayout.tsx` with a crisp, clean SVG black (`#18181B`) engineer safety helmet / hard-hat icon (`HardHatIcon`, `w-6 h-6 sm:w-7 sm:h-7`).
- Removed all `letsbuild-logo.png` image usage across `frontend/src`:
  - `RoleSelection.tsx`: Replaced image with clean typographic brand header (`lets` in `#18181B`, `BUILD` in `#FF6B00`) and subtitle `"Plan Smarter. Build with Confidence."`.
  - `HomeownerLayout.tsx`: Removed logo image from the top header bar so each tab displays its clean section title and subtitle directly.
  - `App.tsx`: Replaced logo image in builder workspace fallback with typographic brand header.
- Verified 0 broken imports, 0 unused variables, and production build passing in 1.40s.

## Task 12: Frontend Layout & Scale Refinement — Expanded Rail, Scaled Content & Tightened Margins [COMPLETED]
- Upgraded left navigation rail in `HomeownerLayout.tsx` to `w-20 sm:w-24 md:w-28 lg:w-32` with matching content offset `pl-20 sm:pl-24 md:pl-28 lg:pl-32`.
- Placed solid black `#111111` engineer hard hat icon in `w-12 h-12 sm:w-14 sm:h-14` orange button.
- Expanded container width across all pages to `w-[94%] sm:w-[92%] lg:w-[90%] max-w-[1600px] mx-auto` leaving ~5–10% side margins on desktop.
- Converted narrow single-column layouts to responsive multi-column desktop grids in `HomeownerHome`, `LetsBuildPlanner`, `ConnectWorkers`, `LetsFindMatch`, and `HomeownerProfileSettings`.
- Scaled typography, card padding, buttons, and avatars across all pages.
- Enforced horizontal scroll containment with `overflow-x-hidden`.

## Task 13: Frontend Home Refinement — Add About Section Below Scroll-Down Cue in HomeownerHome.tsx [COMPLETED]
- Added responsive "About letsBUILD" card directly below the scroll-down cue in `HomeownerHome.tsx`.
- Top pill badge `"About letsBUILD"` with bold headline `"Built for first-time builders, backed by honest math and local trust."` and heartfelt 2–3 sentence mission story.
- 3-column pillar grid (`grid-cols-1 md:grid-cols-3`):
  1. **Clarity Before Construction** with `TapeRulerIcon`
  2. **Direct Local Craftsmanship** with `HammerIcon`
  3. **100% Consent-First Privacy** with `ShieldCheckIcon`
- Bottom strip with `"Made for Indian families • Tier-2 & Tier-3 ready"` and secondary orange `"Start your plan →"` button navigating to the `letsBUILD` planner.
- Complete localization support in both English and Hindi.
- Clean production build verified (`tsc && vite build` in 1.11s).

## Task 14: Frontend Planner Refinement — Custom Manual Input Alongside Presets in LetsBuildPlanner.tsx [COMPLETED]
- Upgraded all 6 fields in `"Your plot details"` (`LetsBuildPlanner.tsx`) to support both quick standard presets and custom manual entry:
  1. **Plot Dimensions:** Quick presets plus custom Length × Width (ft) with live area auto-calculation and direct sq.ft override mode.
  2. **Floors to Build:** Quick presets plus custom text/number entry and 1-click chip shortcuts (`Ground only`, `G+1`, `G+2`, `G+3`, `G+4`).
  3. **Available Budget:** Quick presets plus custom numeric entry in Lakhs with ₹L chip shortcuts (`₹15L`, `₹22L`, `₹32L`, `₹45L`, `₹60L`, `₹85L`).
  4. **City / Locality:** Quick presets plus free-text custom city/locality input.
  5. **Timeline:** Quick presets plus custom duration/timeline text.
  6. **Build Style:** Quick presets plus custom style text entry.
- Connected dynamic rule-based AI Research calculation engine to parse custom sq.ft, floor counts, and custom budgets:
  - Dynamically computes cost range, stage breakdown, feasibility status, phased plan warnings if budget is tight, and summary badge (`${sqFt} sq.ft | G+${floors-1}`).
  - Passes full custom state into `PlannerState` across `Connect` and `Profile` tabs.
  - Gated `"letsBUILD — Find my workers →"` CTA unlocks cleanly for any valid custom plot dimension.
- Clean production build verified (`tsc && vite build` in 1.23s).

## Task 15: Frontend Planner Label Refinement — Replace "Type manually" with "Custom" Only [COMPLETED]
- Replaced all `"Type manually"` and `"Custom / Type manually"` labels, dropdown options, and toggle button text across all 6 plot detail fields in `LetsBuildPlanner.tsx` with strictly `"Custom"` (and `"कस्टम"` in Hindi).
- Preserved 100% of custom manual input functionality, live auto-calculations, and AI Research engine integrations.
- Verified 0 broken imports, 0 unused variables, and production build passing in 1.09s.

## Task 16: Frontend Step W1 — Builder / Worker Landing View with No Left Rail, Inspirational Quotes & "Build Your Profile" CTA [COMPLETED]
- Built dedicated `BuilderWorkspace.tsx` and wired into `App.tsx` when entering as "Builder / Worker" from `RoleSelection.tsx`.
- **Top Header Bar (No Left Rail):** Orange rounded badge with black (`#111111`) hard-hat icon, typographic `letsBUILD` wordmark + `"Builder & Craft Partner Workspace"`, English / हिन्दी language toggle, and "Switch Role" button.
- **Hero Banner:** Honors Indian karigars and craftspeople with zero middlemen messaging and 3 stat tiles (0% Broker Fee, 100% Consent-First, Stage Payments).
- **Inspirational Quotes Grid:** 3-column responsive layout (`grid-cols-1 md:grid-cols-3`) with `3.5px` solid orange left accent border, featuring quotes from senior masons, carpenters, and ceiling specialists, plus consent-first trust strip.
- **"Build your profile" CTA:** Primary orange button revealing the Step W2 profile setup scaffold with trade specialty preview chips, online status badge, and 4-step setup cards.
- Clean production build verified (`tsc && vite build` in 1.06s).

## Task 17: Frontend Step W2 — Builder Profile Form with 6 Fields, Scrollable "Expert In" Skill Picker & Save Action [COMPLETED]
- Built responsive 6-field Builder Profile Form in `BuilderWorkspace.tsx` (`md:grid-cols-2` desktop grid, stacked on mobile):
  1. **Name:** Full name text input with synthetic placeholder.
  2. **E-mail:** Email input with format validation.
  3. **Contact:** Phone input with privacy indicator badge ("Masked until you accept a homeowner request").
  4. **Year of experience:** Stepper input with 1-click chip shortcuts (`2+ yrs`, `5+ yrs`, `10+ yrs`, `15+ yrs`).
  5. **Expert in:** Scrollable skill picker (`max-h-48 overflow-y-auto`) with search filter and multi-select orange pills covering 10 Indian construction trades.
  6. **Address:** Locality / City / Pin text input.
- Added "Save Profile" flow with validation (Name, Contact, and at least 1 trade required).
- Implemented "Saved Builder Profile Card" with verified craft partner badge, masked phone toggle (`Show/Hide full number for demo`), email, location, experience pill, selected trade tags, and "Edit Profile" action.
- Scaffolded unlocked Step W3 container ("Post Work Experience & Site Photos").
- Clean production build verified (`tsc && vite build` in 1.12s).

## Task 18: Frontend Step W3 — Builder "Post" Work Experience Composer & Portfolio Feed with Photos, Caption, Pricing & Wages [COMPLETED]
- Upgraded `BuilderWorkspace.tsx` to include an interactive **"Post Work Experience" Composer** and **Live Work Showcase Feed** below the saved profile:
  1. **Interactive Composer (Opens via `+ Post Work Experience`):**
     - Work photos upload supporting drag-and-drop / file picker (`accept="image/*"`, `multiple`) plus 1-click sample presets (`pop-ceiling-ref.jpg`, `family-home.jpg`) for 100% offline-safe demo, thumbnail previews, and remove controls.
     - Work caption textarea detailing site work, square-footage, materials, timeline, and quality finish.
     - Pricing & wage details with 3 rate types (`Per Sq.Ft Rate`, `Per Day Wage`, `Fixed Estimate`), transparent numeric rate input, and helper/crew wage note.
     - Trade category selector synced with builder profile.
     - Primary orange `"Publish Post →"` action.
  2. **Live Work Showcase Feed:**
     - Responsive 2-column desktop grid (`grid-cols-1 lg:grid-cols-2 gap-6`) showing published work posts.
     - Pre-seeded with 2 authentic sample posts (POP False Ceiling and Mason Duplex Brickwork) plus newly published builder posts.
     - Work photo banners, verified karigar badges, timestamps, captions, highlighted pricing pills, like applauds, and delete controls.
- Clean production build verified (`tsc && vite build` in 1.11s).

## Task 19: Frontend Builder Label Refinement — Remove Extra Text After "Expert in" [COMPLETED]
- Removed all trailing text, parentheses, and descriptors after `"Expert in"` in `BuilderWorkspace.tsx` and its localization dictionaries.
- Label cleanly formatted as `"5. Expert in"` for numbered form field (and `"५. विशेषज्ञता"` in Hindi).
- Section heading on saved profile card cleanly reads `"Expert in"` (and `"विशेषज्ञता"` in Hindi).
- Preserved 100% of the scrollable trade picker, search filter, and multi-select pill functionality.
- Clean production build verified (`tsc && vite build` in 1.15s).

## Task 20: Frontend Left Rail Refinement — Replace letsBUILD Tab Icon with a Hammer Icon [COMPLETED]
- Replaced and verified the `letsBUILD` navigation tab icon in `HomeownerLayout.tsx` left navigation rail with a crisp `HammerIcon` (`w-6 h-6 sm:w-7 sm:h-7`).
- Configured with `currentColor` stroke, rendering in dark charcoal (`#18181B`) when inactive and crisp pure white (`#FFFFFF`) inside the active vibrant orange (`#FF6B00`) pill.
- Verified zero broken imports, zero unused variables, and clean TypeScript compilation (`tsc && vite build` in 1.47s).

## Task 21: Frontend Planner & Connect Sync — Explicit "Apply" Action & Worker Suggestions Sync [COMPLETED]
- Separated draft plot details form inputs from the committed/applied `PlannerState` in `LetsBuildPlanner.tsx`.
- Rendered prominent primary orange `"Apply"` action button (`bg-[#FF6B00] text-white font-semibold`) directly below `"Your plot details"`:
  - Dynamically indicates `"Apply changes"` with highlight/pulse when draft inputs are modified.
  - Dynamically indicates `"Applied ✓"` in calm green state when inputs match the active plan.
  - Shows AI Research recalculating state when actively scanning.
  - Validates that plot dimensions are specified before applying.
- On clicking `"Apply"`:
  - Runs AI Research & Build Plan recalculation animation and updates the dark `#1C1917` panel (feasibility, cost range, stages, recommended trades, scope note, and progress bars).
  - Persists the new plan into shared workspace state in `HomeownerLayout.tsx` immediately.
- Synchronized `ConnectWorkers.tsx` strictly with the applied plan:
  - Dynamic subtitle: `<N> trades from your <Floors> plan • <City>`.
  - Reordered and highlighted trade tabs with `★ Rec` badge for recommended trades.
  - Dynamically evaluated worker budget fit (`Within budget`, `Under budget`, `Slightly above`) against user's applied budget.
  - Added authentic verified workers for Plumbing and Fabrication.
  - Prioritized local/locality matches and synced privacy audit log.
- Verified clean TypeScript compilation and production build (`tsc && vite build` in 1.11s).

## Task 22: Backend Step B1a — Synthetic Indian Worker Profiles Seed Data in backend/app/data/workers.json [COMPLETED]
- Created `backend/app/__init__.py`, `backend/app/data/__init__.py`, and `backend/app/data/workers.json`.
- Seeded with 14 synthetic, anonymized Indian skilled worker profiles across all 7 trade categories:
  - `Scratch Builder / Mason` (3 profiles: Rameshwar Yadav, Suresh Mistri, Anil Kumar Prajapati)
  - `Mistry` (2 profiles: Babu Lal Prajapat, Munna Lal Mistri)
  - `POP & Ceiling` (2 profiles: Mukesh Kumar Plaster Arts, Imran Khan POP Works)
  - `Electrician` (2 profiles: Deepak Sharma Electrical, Govind Verma Licensed Wireman)
  - `Carpenter` (2 profiles: Satish Kumar Woodcraft, Harish Vishwakarma)
  - `Plumber` (2 profiles: Naresh Kumar Sanitary & Plumbing, Shambhu Nath Plumbing Services)
  - `Fabrication` (1 profile: Rajesh Steel & MS Fabricators)
- Each profile includes: `id`, `name`, `trade`, `city`, `locality`, `experience_years`, `completed_projects`, `rate_type`, `rate_amount`, `rate_label`, `rating`, `reviews_count`, `availability`, `consent_required`, `masked_contact`, `match_tags`, and `highlight_note`.
- Zero real PII, zero committed secrets, valid JSON format verified with Python.

## Task 23: Backend Step B1b — Stage-Wise Cost Rules, Built-Up Area & Phased Build Thresholds in backend/app/data/cost_rules.json [COMPLETED]
- Created `backend/app/data/cost_rules.json` defining deterministic, rule-based construction estimation data:
  - **Built-Up Area Estimation Rules:** Base ground coverage ratio (`0.75`), floor multiplier mapping (Ground through G+4), baseline rate (`₹1,650 / sq.ft`), and city adjustment factors (Bengaluru, Delhi NCR, Mumbai, Pune, Hyderabad, Jaipur, Lucknow, Budaun, Anoopshahr, default).
  - **Stage-Wise Cost Breakdown:** `Foundation` (`0.18`), `Structure` (`0.32`), `MEP` (`0.16`), `Finish` (`0.34`) summing to `1.0` with stage descriptions, common cost traps, and trade assignments.
  - **Phased Build & Feasibility Thresholds:** Budget-to-cost classification triggers (`phased_recommended`, `tight_budget_warning`, `fully_feasible`), structured `Phase 1` and `Phase 2` definitions with homeowner benefits, and trade-to-stage mapping.
- Verified valid JSON parsing and exact 1.0 weight sum via Python script.

## Task 24: Backend Step B1c-1 — Create backend/requirements.txt and minimal FastAPI app with GET /health [COMPLETED]
- Created `backend/requirements.txt` containing `fastapi`, `uvicorn`, and `pydantic`.
- Created minimal `backend/app/main.py` with:
  - `FastAPI(title="letsBUILD API", version="0.1.0")`
  - `CORSMiddleware` configured for `http://localhost:3000` and `http://127.0.0.1:3000` (plus `ALLOWED_ORIGINS` environment variable support, zero hardcoded secrets).
  - `GET /health` endpoint returning typed `HealthResponse(status="ok", service="letsbuild-api")`.
- Verified clean Python syntax via `python -m py_compile backend/app/main.py` without starting uvicorn server or running pip install.

## Task 25: Backend Step B1c-2 — Add GET /api/workers and GET /api/cost-rules to backend/app/main.py [COMPLETED]
- Updated `backend/app/main.py` to dynamically load `backend/app/data/workers.json` and `backend/app/data/cost_rules.json` using `pathlib.Path`.
- Implemented `GET /api/workers`:
  - Typed Pydantic `WorkerProfile` response models.
  - Optional query parameter filtering: `trade: str | None`, `city: str | None`, `max_rate: int | None`.
  - Case-insensitive substring matching against trades, match tags, cities, and localities.
- Implemented `GET /api/cost-rules`:
  - Returns deterministic stage-wise cost breakdown, built-up area rules, and phased build thresholds.
- Verified route registration without starting uvicorn server: `['/openapi.json', '/docs', '/docs/oauth2-redirect', '/redoc', '/health', '/api/workers', '/api/cost-rules']`.

## Task 26: Backend Step B1c-3 — Verify FastAPI Dependencies and Direct Endpoint Execution [COMPLETED]
- Verified `fastapi` (0.165.0) and `pydantic` (2.14.4) installed in active Python environment.
- Configured `health` alias and clean default parameters in `backend/app/main.py` allowing direct Python execution.
- Empirically tested endpoint functions directly via Python:
  - `health()` returned `status='ok' service='letsbuild-api'`.
  - `get_workers(trade='POP & Ceiling')` returned 2 filtered synthetic worker profiles.
  - `get_cost_rules()` returned all 4 stage keys: `['Foundation', 'Structure', 'MEP', 'Finish']`.
- Verified 0 errors without starting any blocking uvicorn server process.

## Task 27: Backend Step B2-1 — Add POST /api/plan/research Endpoint in backend/app/main.py [COMPLETED]
- Added typed Pydantic models: `PlanResearchRequest`, `StageBreakdownItem`, `PhasedOption`, `PlanResearchResponse`.
- Implemented `POST /api/plan/research` and `research_plan` calculation engine using `backend/app/data/cost_rules.json`.
- Computes built-up area (0.75 ground coverage ratio), regional city rate adjustment, total cost (INR and Lakhs), realistic cost range label (`₹X–YL`), 4-stage breakdown (`Foundation`, `Structure`, `MEP`, `Finish`), and stage cost traps.
- Computes deterministic feasibility status (`feasible`, `tight_budget_warning`, `phased_recommended`, `needs_clarification`) and generates structured `Phase 1` / `Phase 2` phased build options.
- Empirically verified via direct Python invocation across standard, tight-budget, and zero-sqft cases without starting uvicorn.

## Task 28: Backend Step B2-2 — Add POST /api/match/workers and POST /api/letsfind/analyze Endpoints in backend/app/main.py [COMPLETED]
- Added typed Pydantic models: `WorkerMatchRequest`, `MatchedWorkerItem`, `WorkerMatchResponse`, `LetsFindAnalyzeRequest`, `LetsFindCraftMatchItem`, `LetsFindAnalyzeResponse`.
- Implemented `POST /api/match/workers` and `match_workers` engine:
  - Ranks and filters synthetic workers based on trade, city, budget, plot sqft, and floors.
  - Computes deterministic budget-fit badges (`Within budget`, `Under AI estimate`, `Slightly above`).
  - Generates contextual `why_matched` rationales tied to plot parameters and worker track record.
  - Enforces zero unmasked PII with masked contact tokens (`masked_contact`).
- Implemented `POST /api/letsfind/analyze` and `analyze_letsfind` engine:
  - Classifies visual references into craft types (Gypsum POP, Wood + Steel Fab, Masonry & Louver Finish, Custom Craft) with realistic complexity and rate benchmarks.
  - Automatically flags low-clarity/blurry inputs with honest confidence scoring (68%), completed counts, and explicit ambient warning guidance.
  - Returns ranked closest-craft worker matches with honest match notes and masked contact tokens.
- Empirically verified via direct Python invocation across both endpoints without starting uvicorn.

## Task 29: Backend Step B2-3 — Add Builder Profile and Work Experience Post Endpoints in backend/app/main.py [COMPLETED]
- Added typed Pydantic models: `BuilderProfileCreate`, `BuilderProfileResponse`, `BuilderPostCreate`, `BuilderPostItem`.
- Implemented in-memory and JSON-backed data stores (`backend/app/data/builder_profiles.json` and `backend/app/data/builder_posts.json`) seeded with safe synthetic builder profiles and work experience posts.
- Implemented `POST /api/builder/profile` and `GET /api/builder/profile`:
  - Saves and retrieves builder profile details (`name`, `email`, `contact`, `experience_years`, `expert_in`, `address`).
  - Supports model aliases (`years_of_experience`, `yearsOfExperience`, `expertIn`).
  - Returns `profile_id`, safe masked contact preview (`masked_contact`), and confirmation status (`saved`).
- Implemented `POST /api/builder/posts` and `GET /api/builder/posts`:
  - Creates and lists builder work posts (`builder_name`, `trade`, `city`, `site_location`, `caption`, `rate_type`, `rate_amount`, `rate_label`, `wage_note`, `photos`).
  - Returns generated unique post ID (`post-N-xxxxxx`), formatted rate label, and creation timestamp.
  - Supports query parameter filtering by `trade` and `city`.
- Empirically verified via direct Python invocation across all 4 endpoints without starting uvicorn.

## Task 30: Backend Step B2-4 — Add Consent Action and Timestamped Audit Trail Endpoints in backend/app/main.py [COMPLETED]
- Added typed Pydantic models: `ConsentActionRequest`, `ConsentAuditEntryItem`, `ConsentActionResponse`, `ConsentAuditResponse`.
- Implemented in-memory and JSON-backed consent store (`backend/app/data/consent_audit.json`) tracking active consent states per worker/subject and maintaining a chronological audit trail.
- Implemented `POST /api/consent/action` (`handle_consent_action`):
  - Accepts `subject_id`, `action: Literal["grant", "withdraw"]`, `actor_role: str = "homeowner"`, and optional `reason`.
  - Updates subject consent state (`contact_unlocked: bool`).
  - Previews privacy-safe masked phone tokens (`masked_contact`, e.g. `+91 ••••• ••210`) with zero exposure of real personal phone numbers or emails.
  - Appends an audit entry with unique `entry_id`, ISO-8601 UTC timestamp, actor role, action, and confirmation status.
- Implemented `GET /api/consent/audit` (`retrieve_consent_audit`):
  - Returns current consent status map and full chronological audit trail entries.
- Empirically verified via direct Python tests covering both `"grant"` and `"withdraw"` flows and audit log retrieval without starting uvicorn.

## Task 31: Frontend Step B3-1 — Create Typed API Client with Automatic Local Fallback in frontend/src/services/api.ts [COMPLETED]
- Created `frontend/src/services/api.ts` configured with `VITE_API_BASE_URL` (defaulting to `http://127.0.0.1:8000`) and a strict 2.5s request timeout.
- Implemented typed API functions matching all FastAPI endpoints:
  - `checkBackendHealth()`: Checks backend status with local fallback.
  - `fetchWorkers(filters?)`: Fetches/filters workers from live API or 14-profile synthetic seed.
  - `fetchCostRules()`: Loads construction rules and stage breakdowns.
  - `researchPlan(payload)`: Estimates built-up area, regional rates, 4-stage split, feasibility, and phased options.
  - `matchWorkers(payload)`: Ranks synthetic workers with budget-fit badges and contextual `why_matched`.
  - `analyzeLetsFind(payload)`: Classifies craft references and handles low-clarity/blurry inputs with honest score discounts (68%) and ambient warning notices.
  - `saveBuilderProfileApi(payload)` & `fetchBuilderProfileApi()`: Manages builder profile persistence with masked contact previews.
  - `createBuilderPostApi(payload)` & `fetchBuilderPostsApi()`: Manages builder work experience posts.
  - `submitConsentActionApi(payload)` & `fetchConsentAuditApi()`: Manages consent grant/withdraw and audit logging.
- Guaranteed zero UI freezes via automatic fallback on network error/timeout, returning `fromFallback: true`, zero real PII, and zero hardcoded secrets.
- Verified TypeScript build with `npm run build` passing with 0 errors.

## Task 32: Frontend Step B3-2 — Add Offline / Weak-Network Action Queue and Sync Engine [COMPLETED]
- Created `frontend/src/services/offlineQueue.ts` and re-exported seamlessly through `frontend/src/services/api.ts`.
- Manages queued write actions (`consent_action`, `builder_profile`, `builder_post`, `plan_snapshot`) in `localStorage` with `id`, `kind`, `payload`, `createdAt`, `status` (`"queued"` | `"synced"`), and retry attempts.
- Enforces strict zero-PII storage via `sanitizePayloadForStorage` replacing raw phone numbers with masked contact tokens (`+91 ••••• ••xxx`).
- Implemented queue helpers:
  - `getQueuedActions()`: Retrieves queued actions from storage with in-memory fallback.
  - `enqueueOfflineAction(kind, payload)`: Generates unique ID, timestamps, and persists queued action.
  - `flushOfflineQueue()`: Checks backend reachability via `checkBackendHealth()`, replays queued actions against live FastAPI endpoints, marks items `synced`, and keeps a 24-hour audit retention window.
  - `isWeakNetworkMode()` & `setWeakNetworkMode(enabled)`: Manages weak-network mode toggle and dispatches custom UI events.
  - Automatic `window.addEventListener('online')` reconnect trigger.
- Verified TypeScript build with `npm run build` passing cleanly (0 errors).

## Task 33: Frontend Step B3-3 — Connect Homeowner Screens to FastAPI Client & Offline/Weak-Network Sync [COMPLETED]
- Wired all homeowner screens to `frontend/src/services/api.ts` with transparent offline/local fallbacks and queue sync:
  - `LetsBuildPlanner.tsx`: Wired `researchPlan(...)` to both `handleApplyPlan` and `handleRefreshResearch`, seamlessly preserving presets, custom plot sq.ft, floor numbers, budget, stage splits, and phased recommendations.
  - `ConnectWorkers.tsx`: Wired `matchWorkers(...)` on plan and trade filter changes to synchronize worker rankings, budget-fit tags (`Within budget`, `Under AI estimate`, `Slightly above`), and match rationales. Wired worker contact unlock and withdraw to `submitConsentActionApi(...)` maintaining audit trail entries.
  - `LetsFindMatch.tsx`: Wired `analyzeLetsFind(...)` to reference photo selection and image upload, providing honest confidence scores, craft classifications, low-clarity warnings, and closest-craft worker cards. Wired worker unlock/withdraw to `submitConsentActionApi(...)`.
  - `HomeownerProfileSettings.tsx`: Wired consent preferences to `submitConsentActionApi(...)` and `fetchConsentAuditApi(...)`. Added real-time "Verified Consent Audit Log" card displaying chronological actions and masked contact states. Added "Weak Network / Offline Mode" row with toggle switch, pending queue counter, and "Sync Now" button powered by `flushOfflineQueue()`.
  - `HomeownerLayout.tsx`: Added an ambient header indicator badge reflecting weak-network status and pending queued actions count with direct shortcut to Settings.
- Verified zero real PII exposure (masked contacts only), zero secrets, zero blocking uvicorn calls.
- Verified TypeScript build with `npm run build` passing with 0 errors across all modules.

## Task 34: Frontend Step B3-4 — Connect BuilderWorkspace Profile Save and Work Experience Posts to FastAPI [COMPLETED]
- Wired `frontend/src/pages/BuilderWorkspace.tsx` to `frontend/src/services/api.ts` with offline queue support:
  - Added initial data loading (`useEffect`) pulling existing builder profile (`fetchBuilderProfileApi`) and work experience posts (`fetchBuilderPostsApi`), merging them cleanly with local synthetic demo posts.
  - Wired 6-field builder profile save (`handleSaveProfile`) to `saveBuilderProfileApi(...)`:
    * Persists `name`, `email`, `contact`, `experience_years`, `expert_in`, `address`.
    * If offline or in weak network mode, automatically enqueues action to `localStorage` via `enqueueOfflineAction('builder_profile', ...)`.
    * Enforces contact privacy masking (`+91 98 •••••• 10`), revealing unmasked phone only upon explicit homeowner contract acceptance.
  - Wired work experience post publishing (`handlePublishPost`) to `createBuilderPostApi(...)`:
    * Persists `builder_name`, `trade`, `city`, `site_location`, `caption`, `rate_type`, `rate_amount`, `rate_label`, `wage_note`, `photos`.
    * If offline or in weak network mode, enqueues action via `enqueueOfflineAction('builder_post', ...)`.
    * Merges created post into feed state with unique ID, verified craft badges, and site timestamp.
  - Added ambient `Offline Queue Mode` indicator pill in navigation header when weak network simulation is active.
- Verified TypeScript build with `npm run build` passing with 0 errors across all 45 modules.

## Task 35: Failure Drill Step F1 — Unrealistic Budget, Plot Size & High-Floor Conflict Guard [COMPLETED]
- Strengthened `POST /api/plan/research` in `backend/app/main.py` with multi-floor & budget conflict detection:
  - Added structured models `PhasePlanDetail`, `ScopeAdjustmentAction`, and extended `PlanResearchResponse`.
  - When budget is tight/unrealistic for plot size and floor count (e.g. `G+2` / `G+3` / `G+4` against constrained budgets), detects conflict, rejects fake feasibility, and returns:
    * `gap_explanation`: Detailed breakdown of estimated turn-key cost vs available budget shortfall in Lakhs and percentage, explaining the risk of mid-project construction stall after bare RCC framing.
    * `budget_gap_lakhs`: Exact deficit in Lakhs.
    * `phase_1_plan`: Core substructure and ground living shell (~50% cost allocation) with column stubbing for planned upper floors.
    * `phase_2_plan`: Upper floor expansion and finish/upgrade scope (~50% cost allocation) to be funded 12-24 months later via savings or rental returns.
    * `scope_adjustment_action`: 1-click concrete scope adjustment (e.g. adjust to Ground floor G+0 fitting within budget).
  - Extended `frontend/src/services/api.ts` with matching TypeScript interfaces and local fallback parity.
- Enhanced `frontend/src/pages/LetsBuildPlanner.tsx`:
  - When a budget gap or high-floor conflict is detected, prominently renders the **Risk Guard: Budget-to-Scope Gap Analysis** card.
  - Renders side-by-side **Phase 1 vs. Phase 2** build comparison cards with cost allocations, stages, and benefits.
  - Added a 1-click **⚡ Apply Recommended Conflict Resolution** button that instantly adjusts the floor selection and recalculates feasibility.
- Verified empirical tests: direct Python endpoint execution confirms `phased_recommended` status with exact shortfall and action; `npm run build` succeeds cleanly with 0 errors across 45 modules.

## Task 36: Failure Drill Step F2 — Blurry / Low-Clarity Image & No-Exact-Match Guard in letsfind [COMPLETED]
- Strengthened `POST /api/letsfind/analyze` in `backend/app/main.py`:
  - When `is_blurry` is true, image resolution is low, or no exact photo/design match exists in catalog:
    * Rejects false high similarity scores and returns an honest `similarity_score` (58% for blurry, 64% for catalog fallback).
    * Returns explicit `clarity_warning` detailing why exact surface replication is not possible with low-res/backlit inputs.
    * Returns structured `match_mode` (`"low_clarity_closest_craft"` or `"closest_craft_fallback"`) and `confidence_label` (`"Low — Clearer Photo Recommended"` or `"Moderate — Closest Craft Match"`).
    * Provides 4 actionable `retake_tips` (bright natural daylight, straight-on perpendicular framing, sharp material focus, no window backlight).
    * Returns ranked `closest_craft_workers` with explicit non-replica `why_matched` rationales so the homeowner is never left at a dead end.
- Extended `frontend/src/services/api.ts` with matching typed fields in `LetsFindResult` and deterministic parity in local fallback.
- Enhanced `frontend/src/pages/LetsFindMatch.tsx`:
  - Dynamically updates matched worker cards from API responses with honest confidence scores.
  - Renders prominent amber Low Clarity Warning Banner with actionable photo retake tips checklist.
  - Displays visual similarity and confidence badges (`58% Visual Similarity • Low — Clearer Photo Recommended`).
  - Added non-replica notice banner inside worker cards and updated headers to `"Closest Craft Matches (Approximate • Not Replica)"`.
  - Added full bilingual support in English and Hindi (`t.en` and `t.hi`).
- Verified empirical tests: direct Python endpoint execution confirms `low_clarity_closest_craft` status, score 58, 4 retake tips, and 4 closest craft matches; `npm run build` succeeds cleanly with 0 errors across 45 modules.

## Task 37: Failure Drill Step F3 — Immediate Contact Lock/Revocation & Audit Log Update on Consent Withdrawal [COMPLETED]
- Verified and tightened `POST /api/consent/action` and `GET /api/consent/audit` in `backend/app/main.py`:
  - Withdrawing consent (`action="withdraw"`) strictly sets `contact_unlocked=False`, updates consent state map, and returns privacy-safe `masked_contact` (`+91 ••••• ••xxx`).
  - Records an immutable timestamped audit entry with status `"Consent Withdrawn"` and `contact_unlocked=False`.
  - Zero raw personal phone numbers or emails are ever exposed in responses or stored state.
- Updated `frontend/src/pages/ConnectWorkers.tsx`:
  - Enforced zero raw PII in worker profiles (replaced raw test numbers with masked preview tokens).
  - Wired `handleWithdrawConsent` to immediately set `withdrawnWorkers[worker.id] = true` and `unlockedWorkers[worker.id] = false`.
  - Immediately re-masks and locks contact preview to `worker.maskedPhone` in both the worker card and the contact modal.
  - Updates status badge on the card and in the modal to `"Consent Withdrawn"` with rose styling.
  - Appends timestamped withdrawal event to the visible in-modal and page audit log.
- Updated `frontend/src/pages/HomeownerProfileSettings.tsx`:
  - Added "Active Worker Contact Consents" card with live consented workers and 1-click `"Withdraw Consent"` action.
  - In the "Verified Consent Audit Log", highlighted withdrawn entries with `"WITHDRAWN"` badge, `"Consent Withdrawn"` status, and `"Masked (Locked)"` contact indicator.
- Verified empirical tests: direct Python test confirms `grant` -> `withdraw` lock cycle; `npm run build` succeeds cleanly with 0 errors across 45 modules.

## Task 38: Failure Drill Step F4 — Ambiguous/Missing Input Clarification & Weak-Network Queue Guard [COMPLETED]
- Strengthened `backend/app/main.py` against ambiguous, empty, or whitespace inputs:
  - In `POST /api/plan/research`: `PlanResearchRequest` optional defaults prevent 422 errors. Missing or ambiguous plot inputs return `feasibility_status="needs_clarification"`, `cost_range_label="Clarification Needed"`, helpful clarification `scope_note`, and 1-click `scope_adjustment_action` with standard 30×40 preset without 500 errors.
  - In `POST /api/letsfind/analyze`: `LetsFindAnalyzeRequest` optional default for `reference_label`. Empty or ambiguous titles/filenames return `craft_type="Clarification Needed • Unspecified Craft"`, `similarity_score=48`, explicit `clarity_warning`, actionable sample chips retake tips, and fallback artisan cards without crashing.
- Updated `frontend/src/pages/LetsBuildPlanner.tsx`:
  - Refined `isPlotValid` to ensure custom plot dimensions (length/width or sqft) are valid positive numbers.
  - Renders a dedicated Clarification Prompt Card with 1-click quick preset chips (`[30 × 40 ft • 1200 sq.ft]`, `[30 × 50 ft • 1500 sq.ft]`, `[40 × 60 ft • 2400 sq.ft]`) when custom inputs are missing or ambiguous.
  - In the AI Research results area, renders a Clarification Guard card whenever `feasibility_status === 'needs_clarification'` with 1-click preset resolution buttons.
- Updated `frontend/src/pages/LetsFindMatch.tsx`:
  - Renders a dedicated Reference Clarification Banner when `craftType.includes('Clarification Needed')` or `similarityScore < 50`.
  - Provides 1-click sample reference chips (`[🌸 Floral POP Ceiling]`, `[🪵 Teak Staircase]`, `[🏛️ Front Elevation]`) allowing 1-click resolution.
- Updated `frontend/src/pages/HomeownerProfileSettings.tsx`:
  - In Weak Network / Offline Mode, renders an itemized list of all queued actions in browser localStorage.
  - Displays a prominent `"Queued for Sync"` badge for each queued write action (`consent_action`, `builder_profile`, `builder_post`, `plan_snapshot`).
  - Added 1-click `"Sync Now"` queue replay action that flushes offline actions against FastAPI and removes synced items.
- Verified empirical tests: synchronous Python check verifies `needs_clarification` and `Clarification Needed • Unspecified Craft` responses; `npm run build` succeeds cleanly with 0 errors across 45 modules; `python gsd.py check` passes 100%.

## Task 39: End-to-End Integration Smoke Test & Final Build/Toolchain Verification for letsBUILD [COMPLETED]
- Verified `backend/app/main.py` live server startup and non-blocking teardown on `http://127.0.0.1:8000`.
- Verified all 10 core API flows return HTTP 200 with typed responses:
  * Health check: `GET /health` -> `{"status": "ok", "service": "letsbuild-api"}`
  * Data rules & workers: `GET /api/cost-rules` and `GET /api/workers` (14 synthetic profiles returned)
  * Plan & Apply: `POST /api/plan/research` (feasible, budget-gap conflict guard, and ambiguous input clarification)
  * Connect: `POST /api/match/workers` (trade & city matching with privacy-masked contacts)
  * letsfind: `POST /api/letsfind/analyze` (clear craft match, low-clarity guard with 58% score & retake tips, and ambiguous file handling)
  * Builder Workspace: `POST /api/builder/profile` and `POST /api/builder/posts` (profile save & portfolio work post publish)
  * Consent & Audit: `POST /api/consent/action` (grant unlocks contact, withdraw immediately locks & masks contact) and `GET /api/consent/audit` (chronological audit entries)
- Finalized `frontend/src/services/api.ts` with 3500ms `AbortController` timeout, `checkIsWeakNetwork()` bypass, and `fallbackReason` across all fallbacks.
- Verified production build: `cd frontend && npm run build` compiles cleanly (0 errors, 45 modules, 1.21s).
- Verified 4-way GSD toolchain integrity (`gsd check`) and preflight scan (`gsd preflight`).

## Task 40: Create Judge-Ready README.md for Code Relay 5.0 Submission [COMPLETED]
- Created comprehensive, judge-ready `README.md` in workspace root tailored for **Code Relay 5.0 (IIT Bhubaneswar) — Web2 Track: AI for Bharat, Sub-Track 04: Mobility, Trade & Infrastructure** by **Team: The Accelerators** (Jaypee University Anoopshahr — Rajat Chaudhary, Lakshya Sharma, Saurabh Kumar, Bhuvnesh Kumar).
- Documented problem statement, tier-2/3 homeowner and worker challenges, and mid-build stall prevention.
- Detailed all 5 core prototype feature flows (Planner, Connect, letsfind, Builder Workspace, Consent Shield).
- Documented 4 Design Pillars Map (Privacy & Consent, Inclusive Access & Assisted Mode, Low-Bandwidth & Offline Resilience, Auditability & Human Oversight).
- Formatted 3-Case Failure Drill Matrix with exact runtime behaviors.
- Added copy-paste local setup commands, architecture breakdown, security/PII zero-leakage declaration, and team contribution matrix.

## Task 41: Connect Frontend to Deployed Render Backend (https://letsbuild.onrender.com) [COMPLETED]
- Updated `frontend/src/services/api.ts` to sanitize and use `import.meta.env.VITE_API_BASE_URL` with automatic trailing slash removal and fallback to `https://letsbuild.onrender.com`.
- Preserved offline queue (`offlineQueue.ts`), weak-network mode toggle, and deterministic local fallback handling.
- Created `frontend/.env.production` configuring `VITE_API_BASE_URL=https://letsbuild.onrender.com`.
- Created `frontend/.env.example` documenting `VITE_API_BASE_URL` with zero secrets.
- Updated `backend/app/main.py` CORS middleware: merged default dev origins (`localhost:3000`, `127.0.0.1:3000`, `localhost:5173`, `127.0.0.1:5173`, `https://letsbuild.onrender.com`), added support for `CORS_ORIGINS` / `ALLOWED_ORIGINS` env vars, and added `allow_origin_regex=r"^https://.*\.vercel\.app$"` for Vercel deployments.
- Verified production build: `cd frontend && npm run build` compiles cleanly (0 errors, 45 modules, 1.22s).
- Verified 4-way GSD toolchain integrity (`gsd check`) and preflight scan (`gsd preflight`).












