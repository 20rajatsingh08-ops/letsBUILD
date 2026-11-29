# 4-WAY INTEGRATED EXECUTION RULES
## (GSD + Roo Code + CodeRabbit + Ralph Loop)

## Operational Directives
- **Spec-Before-Code:** Every task begins with a defined spec in `.planning/STATE.md` and `PRD.md`.
- **Atomic Execution Gate:** Complete and verify Step N before starting Step N+1.
- **Verification Rule:** Every code change must be empirically validated via `python gsd.py check` and tests.
- **Bounded Ralph Loop:** Autonomous loops are capped at 15 iterations with explicit stop conditions.
- **CodeRabbit Standards:** Changes must pass security checks (zero leaks) and code quality standards.
- **Unified State:** Keep `.planning/STATE.md` and `progress.txt` synchronized.
