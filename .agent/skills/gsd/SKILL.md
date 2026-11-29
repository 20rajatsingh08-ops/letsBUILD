---
name: gsd
description: >-
  Use this skill whenever planning, executing, verifying, or tracking tasks in this workspace using the Get Shit Done (GSD) spec-driven workflow.
---

# Get Shit Done (GSD) Workflow Skill

This skill guides the agent through disciplined, spec-driven development to prevent context rot and ensure high-integrity software delivery.

## Workflow Phases

### 1. Planning & Specification
1. Inspect `.planning/STATE.md` and `.planning/ROADMAP.md` to identify current context.
2. If starting a new milestone, create or update `.planning/STATE.md` with:
   - Milestone ID and Goal
   - Active Task ID and Title
   - Sequenced atomic steps with clear verification commands
3. Keep specifications compact, focused, and testable.

### 2. Atomic Step Execution
1. Pick the first incomplete step from the active task.
2. Execute the required file changes or command.
3. Immediately run the verification command (e.g. `python -m unittest`, `python script.py`, syntax check).
4. Inspect the command output and exit code.
5. If errors occur:
   - Diagnose root cause.
   - Apply targeted fix.
   - Re-verify.
   - Do NOT proceed to next step until verified.

### 3. State & Milestone Advancement
1. Update `.planning/STATE.md` checklist: mark completed step with `[x]`.
2. Append progress log using:
   ```bash
   python gsd.py note "Completed and verified <step-name>"
   ```
3. Transition to the next atomic step.
4. When all tasks in a milestone are verified, update `.planning/ROADMAP.md` to reflect milestone completion.

## CLI Quick Reference
- Show current state: `python gsd.py status`
- Verify planning files: `python gsd.py check`
- Add execution note: `python gsd.py note "<message>"`
