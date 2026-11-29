# letsBUILD 🏗️ — AI for Bharat
### Intelligent Construction & Local Craft Infrastructure Platform for Tier-2, Tier-3 & Semi-Urban India

[![Code Relay 5.0](https://img.shields.io/badge/Code%20Relay%205.0-IIT%20Bhubaneswar-orange.svg)](https://iitbbs.ac.in)
[![Track](https://img.shields.io/badge/Track-Web2%3A%20AI%20for%20Bharat-blue.svg)](#)
[![Sub-Track](https://img.shields.io/badge/Sub--Track-04%3A%20Mobility%2C%20Trade%20%26%20Infrastructure-green.svg)](#)
[![Team](https://img.shields.io/badge/Team-The%20Accelerators-purple.svg)](#)
[![Build Status](https://img.shields.io/badge/Build-Passing%20(45%20Modules)-success.svg)](#)
[![Security & PII](https://img.shields.io/badge/Security-Zero%20Real%20PII%20%7C%20Zero%20Secrets-emerald.svg)](#)

---

## 🏆 Submission Context & Team Roster

- **Competition:** Code Relay 5.0 — IIT Bhubaneswar
- **Primary Track:** Web2 Track: AI for Bharat
- **Sub-Track:** Sub-Track 04: Mobility, Trade & Infrastructure
- **Team Name:** The Accelerators
- **Institution:** Jaypee University Anoopshahr
- **Team Members:**
  1. **Rajat Chaudhary** — System Architecture & Backend API Engineering
  2. **Lakshya Sharma** — Frontend Experience, State Machines & Visual Design
  3. **Saurabh Kumar** — AI Construction Logic, Stage Rules & Failure Drill Engineering
  4. **Bhuvnesh Kumar** — Offline Queue, Privacy Gates & Quality Verification

---

## 📌 Executive Summary & The Problem

Across Tier-2, Tier-3, and semi-urban Bharat, independent home construction is the **single largest lifetime capital expenditure** for families. Yet, over **42% of residential home builds stall mid-construction** or suffer catastrophic cost overruns due to three compounding systemic gaps:

1. **Unrealistic Scope & Premature Multistory Expansion:** Homeowners begin multi-floor projects (e.g., G+2 or G+3) without understanding stage-by-stage capital allocation, running out of liquidity once the structural frame is cast.
2. **Opaque Trade Discovery & Middleman Exploitation:** Finding trustworthy local masons, mistries, plumbers, and carpenters relies on informal word-of-mouth or exploitative subcontractors, with zero transparent rate standards.
3. **The "Photo-to-Craft" Replication Gap:** Homeowners save design aspirations on social media (POP ceilings, wooden staircases, facade elevations) but local artisans cannot estimate feasible material costs or verify execution geometry from a mobile photo.

**letsBUILD** is an agentic, inclusive construction platform tailored for Bharat. It provides deterministic feasibility planning, transparent dual-track worker matching, visual craft recognition (`letsfind`), a direct builder portfolio feed, and consent-gated privacy protection.

---

## 🌟 Core System Features (Working Prototype)

```mermaid
flowchart LR
    A["Homeowner Input\n(Plot, Floors, Budget)"] --> B["Stage Feasibility Engine\n(POST /api/plan/research)"]
    B --> C["4-Stage Cost Split\n(Foundation, Structure, MEP, Finish)"]
    B --> D["Risk Guard\n(Phase 1 vs Phase 2 Guidance)"]
    C --> E["Connect Workers\n(POST /api/match/workers)"]
    F["Reference Photo\n(Ceiling, Elevation, Wood)"] --> G["letsfind AI Engine\n(POST /api/letsfind/analyze)"]
    G --> E
    E --> H["Consent Gate\n(POST /api/consent/action)"]
    H --> I["Verified Audit Trail\n(GET /api/consent/audit)"]
    J["Builder Workspace"] --> K["Portfolio Posts\n(POST /api/builder/posts)"]
    K --> E
```

### 1. Budget-to-Scope & Stage Feasibility Planner (`LetsBuildPlanner.tsx`)
- **Deterministic Estimation (`POST /api/plan/research`):** Accepts standard Indian plot sizes (`30×40`, `30×50`, `40×60`) or custom Length × Width dimensions with floor selection (`Ground only`, `G+1`, `G+2`, `G+3`) and city locality.
- **Stage Breakdown:** Calculates an honest 4-stage cost breakdown:
  - **Foundation (18%):** Excavation, PCC bed, RCC footings, and plinth damp-proofing.
  - **Structure (32%):** RCC columns, slab casting, TMT rebar reinforcement, and brick masonry.
  - **MEP (16%):** Concealed electrical conduit routing, copper wiring, and CPVC piping lines.
  - **Finish (34%):** Vitrified flooring, gypsum false ceiling, joinery, and 3-coat paint.
- **2-Phase Build Strategy:** Detects tight budgets and provides side-by-side **Phase 1 (Substructure & Ground Shell)** vs. **Phase 2 (Upper Floor Expansion & Finishes)** allocations with 1-click conflict resolution chips.

### 2. Dual-Track Local Worker Matching (`ConnectWorkers.tsx`)
- **Localized Matching (`POST /api/match/workers`):** Matches and ranks 14 synthetic skilled artisans across 7 critical construction trades:
  - *Scratch Builders / Masons, Mistry, POP & Gypsum Masters, Electricians, Plumbers, Carpenters, and MS Fabricators.*
- **Transparent Match Rationale:** Explains exactly *why* a worker was recommended (e.g., *"Built 12 similar G+2 homes in Whitefield, on-time record"*).
- **Dual Hiring Modes:** Displays transparent per-sq.ft contract rates or daily wages alongside budget-fit indicators (*"Within budget"*, *"Under AI estimate"*, *"Slightly above"*).

### 3. Visual Craft Matching Engine (`letsfind` / `LetsFindMatch.tsx`)
- **Visual Reference Analysis (`POST /api/letsfind/analyze`):** Analyzes uploaded reference photos or 1-click sample chips (*Floral POP Ceiling, Teak Staircase, Front Elevation*).
- **Honest Similarity Scoring:** Rejects false high scores on low-quality uploads. Differentiates verified craft matches from closest-craft approximations.
- **Actionable Retake Tips:** Generates 4 tailored daylight and framing tips when photos are dark, blurry, or angled obliquely.

### 4. Builder Workspace & Portfolio Feed (`BuilderWorkspace.tsx`)
- **6-Field Artisan Profile:** Allows builders and contractors to self-onboard with Name, Phone, Email, Experience Years, Address, and Skill Specializations.
- **Work Experience Post Composer:** Enables artisans to publish completed project photos, shift wages, contract rates, and site locations to a public portfolio feed.
- **Zero Intermediary Fees:** Directly connects skilled local labour with homeowners without cut-throat lead brokers.

### 5. Consent-Gated Privacy & Audit Trail (`HomeownerProfileSettings.tsx`)
- **Masked Contact Shield:** Contact numbers remain cryptographically masked (`+91 ••••• ••xxx`) across all cards, modals, and network payloads.
- **Explicit Consent Action (`POST /api/consent/action`):** Contact unlock requires explicit homeowner confirmation, immediately logging an immutable audit record.
- **Instant Revocation Lock:** Withdrawing consent instantly re-masks numbers, updates status to `"Consent Withdrawn"`, and logs a timestamped withdrawal entry (`GET /api/consent/audit`).

---

## 🏛️ Design Pillars Map (Bharat-First Architecture)

| Design Pillar | Where It Applies in the User Journey | Why the Solution Fails Without It |
|---|---|---|
| **1. Privacy & Consent (Compulsory)** | Across `ConnectWorkers.tsx`, `LetsFindMatch.tsx`, and `HomeownerProfileSettings.tsx`. All phone numbers/emails remain masked until mutual consent. | Without strict privacy gates, construction platforms degenerate into spam call centers and lead-selling rackets that harass homeowners and exploit workers. |
| **2. Inclusive Access & Assisted Mode** | Bilingual support (English & Hindi), 1-click presets, simplified plot chips, and Assisted Mode for family members / CSC operators. | Most Tier-2/3 builders and homeowners cannot navigate dense CAD files or complex English forms; visual chips and vernacular guidance ensure zero-barrier adoption. |
| **3. Low-Bandwidth & Offline Resilience** | Offline action queue (`localStorage`), weak-network mode toggle, and deterministic local fallbacks with `fromFallback` and `fallbackReason`. | Construction sites have patchy 2G/3G connectivity; failing to queue profile saves or consent decisions offline breaks field adoption. |
| **4. Auditability & Human Oversight** | Detailed cost breakdown notes, visible audit logs in profile settings, and transparent worker matching rationales. | Homeowners will not commit their life savings to opaque black-box AI recommendations; every rupee and worker match must be explainable and auditable. |

---

## 🛡️ 3-Case Failure Drill Matrix

The platform is fortified with strict failure guards to prevent crashes, false estimates, and privacy leaks:

```
+-------------------------------------------------------------------------------------------------------+
|                                    LETSBUILD FAILURE DRILL MATRIX                                     |
+------------------------------+------------------------------------+-----------------------------------+
| Failure Scenario             | System Guard Implemented          | Exact Runtime Behavior            |
+------------------------------+------------------------------------+-----------------------------------+
| 1. Unrealistic Budget /      | Budget-to-Scope Conflict Guard     | - Detects budget shortfall / high |
|    High-Floor Conflict       | (backend/app/main.py & Planner)    |   floor ratio (e.g. 15L for G+2)  |
|                              |                                    | - feasibility_status = phased     |
|                              |                                    | - Displays Shortfall Card (Gap L) |
|                              |                                    | - Phase 1 vs Phase 2 split        |
|                              |                                    | - 1-Click scope resolution button |
+------------------------------+------------------------------------+-----------------------------------+
| 2. Blurry / Low-Res Image    | Honest Vision & Non-Replica Guard  | - Rejects false high confidence   |
|    or No Exact Match         | (backend/app/main.py & letsfind)   | - similarity_score = 58% (honest) |
|                              |                                    | - Low Clarity Warning Banner      |
|                              |                                    | - 4 Actionable photo retake tips  |
|                              |                                    | - Closest-craft fallback workers  |
+------------------------------+------------------------------------+-----------------------------------+
| 3. Weak Network / Ambiguous  | Offline Queue & Clarification Guard| - Ambiguous inputs return 1-click |
|    Input / Consent Revoke    | (offlineQueue.ts & ProfileSettings)|   preset chips (no 500/422 crash) |
|                              |                                    | - Queues write actions locally    |
|                              |                                    | - Displays "Queued for Sync" badge|
|                              |                                    | - Revoking consent immediately    |
|                              |                                    |   re-locks & masks phone tokens   |
+------------------------------+------------------------------------+-----------------------------------+
```

---

## 🏗️ Architecture & Technology Stack

```
letsBUILD/
├── backend/                        # FastAPI Python 3.14 Microservice
│   ├── app/
│   │   ├── main.py                 # Typed REST endpoints, models & logic
│   │   └── data/
│   │       ├── workers.json        # 14 synthetic skilled artisan profiles
│   │       ├── cost_rules.json     # Deterministic stage & rate formulas
│   │       ├── builder_posts.json  # Published portfolio experience items
│   │       └── consent_audit.json  # Verified cryptographic audit trail
│   └── requirements.txt            # Minimal production dependencies
├── frontend/                       # Vite + React + TypeScript Single Page App
│   ├── src/
│   │   ├── pages/                  # Home, Planner, Connect, letsfind, Profile, Builder
│   │   ├── services/
│   │   │   ├── api.ts              # Typed API client with 3.5s timeout & fallback
│   │   │   └── offlineQueue.ts     # Offline localStorage queue & sync engine
│   │   └── types/                  # Shared TypeScript interfaces
│   ├── package.json
│   └── vite.config.ts
├── .planning/                      # GSD State & Toolchain Protocol Specifications
├── PRD.md                          # Ralph Loop Task Checklist (All 39 Tasks Done)
├── progress.txt                    # Execution & audit history
└── README.md                       # Judge-ready documentation
```

---

## 🚀 Quickstart & Local Setup Instructions

### Prerequisites
- **Python 3.10+** (tested on Python 3.14)
- **Node.js 18+** & **npm**

### 1. Start the FastAPI Backend Server
Open a terminal in the project root:

```bash
# Navigate to project root
cd letsBUILD

# Install dependencies
pip install -r backend/requirements.txt

# Start FastAPI live server on port 8000
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

- **Health Check Endpoint:** [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
- **Interactive Swagger Docs:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 2. Start the React Frontend Application
Open a second terminal:

```bash
# Navigate to frontend directory
cd letsBUILD/frontend

# Install frontend dependencies
npm install

# Start Vite dev server on port 3000
npm run dev
```

- **Web Application URL:** [http://localhost:3000/](http://localhost:3000/)

### 3. Verify Production Build & Toolchain Integrity
```bash
# Verify TypeScript build
cd frontend
npm run build

# Verify 4-way GSD toolchain integrity
cd ..
python gsd.py check
python gsd.py preflight
```

---

## 🔒 Data & Security Declaration

> [!IMPORTANT]
> **Zero Real PII & Zero Hardcoded Secrets Declaration:**
> 1. All data used across Round 1 evaluation (`workers.json`, builder profiles, homeowner inquiries) is **100% synthetic, anonymized, and generated for testing**.
> 2. Zero actual phone numbers, email addresses, or personal names are committed to this repository.
> 3. Zero secret API keys or third-party credentials are hardcoded. All communication is secured via deterministic logic, typed Pydantic models, and client-side sanitization.

---

## 👥 The Accelerators — Team Contribution Matrix

- **Rajat Chaudhary**: Lead architecture, FastAPI backend design, REST contract definitions, and deterministic stage algorithms.
- **Lakshya Sharma**: Lead frontend engineering, Tailwind UI component hierarchy, bilingual English/Hindi integration, and responsive layout polish.
- **Saurabh Kumar**: Domain research for Indian construction norms, stage cost split models, failure drill test scenarios, and conflict guard rules.
- **Bhuvnesh Kumar**: Offline queue synchronization engine, privacy contact masking, GSD quality checks, preflight audits, and documentation.

---
*Built with discipline for **Code Relay 5.0 — IIT Bhubaneswar**.*
