# 4-WAY INTEGRATED EXECUTION PROTOCOL
## (Get Shit Done + Roo Code + CodeRabbit + Ralph Loop)

This workspace operates under a unified, four-component agentic engineering workflow:
1. **Get Shit Done (GSD):** The master planning, roadmap, and state engine (`.planning/`).
2. **Roo Code:** The interactive/autonomous IDE assistant extension adhering to custom GSD mode (`.roomodes`, `.clinerules`).
3. **CodeRabbit:** The code quality, secret protection, and automated pre-review gate (`.coderabbit.yaml`, `.gitignore`).
4. **Ralph Loop:** The bounded autonomous self-correction loop engine (`PRD.md`, `progress.txt`, `prompt.md`, `.vscode/settings.json`).

---

## 1. Core Operating Principles
1. **Spec Before Code:** Clarify requirements and verify `.planning/STATE.md` and `PRD.md` before generating or modifying code.
2. **Atomic Execution:** Execute work strictly **ONE focused step at a time**.
3. **Goal-Backward Verification:** Every edit MUST be verified empirically before moving to the next task.
4. **Bounded Self-Correction:** Autonomous loops are capped at 15 iterations with strict completion conditions.
5. **Quality & Security Gate:** Zero committed secrets, no unhandled errors, no half-done placeholder code.
6. **Single Source of State:** Maintain `.planning/STATE.md` and `progress.txt`.
