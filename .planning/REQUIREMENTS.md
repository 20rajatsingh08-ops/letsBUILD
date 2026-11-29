# System Requirements & Specifications

This document outlines the functional and non-functional requirements for the workspace.

## 1. GSD Execution System Requirements
- **REQ-001 [Atomic Execution]:** Tasks must be broken into discrete, single-objective steps. The agent must never attempt multiple complex steps in one turn.
- **REQ-002 [Spec Before Code]:** Every task must specify its preconditions, target files, expected outputs, and verification methods before code edits are executed.
- **REQ-003 [Empirical Verification]:** Every atomic edit or implementation step must be verified by running commands, test suites, or syntax/diff checks. Assumptions are prohibited.
- **REQ-004 [Single Source of State]:** Project state and progress must be recorded in `.planning/STATE.md` to prevent context rot.
- **REQ-005 [Zero Half-Done Work]:** If an error occurs, it must be diagnosed and resolved immediately or rolled back before proceeding.
- **REQ-006 [Antigravity IDE Integration]:** The workflow must hook cleanly into Antigravity rules (`GEMINI.md`, `AGENTS.md`, `.agent/rules`) and live tracking tools (`update_steps`, `update_focus`).

## 2. Project-Specific Requirements (User to populate for new tasks)
<!-- When starting a new project or milestone, define functional requirements here -->
- [ ] **FR-1:** [Define functional requirement 1]
- [ ] **FR-2:** [Define functional requirement 2]
