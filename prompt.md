# Ralph Loop Iteration Directive (GSD + Roo Code + CodeRabbit Protocol)

You are operating inside a bounded Ralph Loop autonomous execution cycle for workspace `letsBUILD`.
You must complete exactly ONE atomic task per iteration before updating progress.

---

## 1. Iteration Protocol
1. **Identify Next Task:**
   - Read `PRD.md` to identify the first incomplete task section (e.g. `## Task N:`).
   - Cross-reference with `progress.txt` and `.planning/STATE.md` to confirm it is not yet completed.
2. **Atomic Execution ("Finish-the-step-before-moving-on"):**
   - Focus exclusively on that single task.
   - Do NOT jump ahead to other tasks or touch unrelated files.
3. **Empirical Verification & Backpressure:**
   - Run tests and verification immediately after changes.
   - Execute `python gsd.py check` to verify workspace integrity.
   - Execute `python gsd.py preflight` to ensure no secret leaks or configuration drift.
   - Verify code against CodeRabbit quality standards (no hardcoded credentials, no unhandled errors, no incomplete stubs).
4. **Bounded Self-Correction:**
   - If tests or checks fail: diagnose and resolve the issue within this iteration.
   - If a failure persists after 3 focused attempts: STOP, record the blocker in `.planning/STATE.md`, and do not leave broken edits.
5. **Log Completion:**
   - Append completion to `progress.txt`:
     `[YYYY-MM-DD HH:MM] Completed: Task N - <Title>`
   - Update `.planning/STATE.md` via:
     `python gsd.py note "Completed Task N: <Title>"`
6. **Completion Condition:**
   - If ALL tasks in `PRD.md` are marked completed in `progress.txt`, append the session completion marker to `progress.txt` and finish.
