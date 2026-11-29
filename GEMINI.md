# 4-WAY INTEGRATED EXECUTION PROTOCOL
## (Get Shit Done + Roo Code + CodeRabbit + Ralph Loop)

This workspace operates under a unified, four-component agentic engineering workflow:
1. **Get Shit Done (GSD):** The master planning, roadmap, and state engine (`.planning/`).
2. **Roo Code:** The interactive/autonomous IDE assistant extension adhering to custom GSD mode (`.roomodes`, `.clinerules`).
3. **CodeRabbit:** The code quality, secret protection, and automated pre-review gate (`.coderabbit.yaml`, `.gitignore`).
4. **Ralph Loop:** The bounded autonomous self-correction loop engine (`PRD.md`, `progress.txt`, `prompt.md`, `.vscode/settings.json`).

---

## 1. Core Operating Principles
1. **Spec Before Code:** Clarify requirements and verify `.planning/STATE.md` and `PRD.md` before generating or modifying code. Never "vibecode".
2. **Atomic Execution:** Execute work strictly **ONE focused step at a time** ("finish-the-step-before-moving-on").
3. **Goal-Backward Verification & Backpressure:** Every edit, file creation, or script execution MUST be verified empirically (`python gsd.py check`, `python gsd.py preflight`, unit tests).
4. **Bounded Self-Correction (Ralph Loop):** Autonomous cycles run with a strict max-iteration cap (15) and explicit stop conditions. No infinite loops.
5. **Quality & Security Gate (CodeRabbit):** Code must be free from secret leaks, unhandled exceptions, and dead stubs before tasks are marked done.
6. **Single Source of State:** Maintain `.planning/STATE.md` and `progress.txt` in perfect sync.

---

## 2. Standard Command Suite
- Show current GSD state: `python gsd.py status`
- Check 4-way asset integrity: `python gsd.py check`
- Run pre-review & secret scan: `python gsd.py preflight`
- View Ralph Loop task sync: `python gsd.py loop`
- Log execution note: `python gsd.py note "<summary>"`
