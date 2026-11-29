#!/usr/bin/env python3
"""
Get Shit Done (GSD) & 4-Way Toolchain Orchestrator for Antigravity IDE
Zero-dependency command-line utility to inspect and maintain project planning state,
preflight checks, and Ralph Loop execution status.
"""

import sys
import os
import re
import shutil
import argparse
from pathlib import Path
from datetime import datetime

WORKSPACE_ROOT = Path(__file__).resolve().parent
PLANNING_DIR = WORKSPACE_ROOT / ".planning"
STATE_FILE = PLANNING_DIR / "STATE.md"
ROADMAP_FILE = PLANNING_DIR / "ROADMAP.md"
PROJECT_FILE = PLANNING_DIR / "PROJECT.md"
REQUIREMENTS_FILE = PLANNING_DIR / "REQUIREMENTS.md"
CODERABBIT_FILE = WORKSPACE_ROOT / ".coderabbit.yaml"
GITIGNORE_FILE = WORKSPACE_ROOT / ".gitignore"
PRD_FILE = WORKSPACE_ROOT / "PRD.md"
PROGRESS_FILE = WORKSPACE_ROOT / "progress.txt"
PROMPT_FILE = WORKSPACE_ROOT / "prompt.md"
SETTINGS_FILE = WORKSPACE_ROOT / ".vscode" / "settings.json"


def cmd_status(args):
    """Print the current execution state."""
    if not STATE_FILE.exists():
        print(f"[GSD Error] {STATE_FILE} not found. Run 'python gsd.py init' first.")
        sys.exit(1)

    content = STATE_FILE.read_text(encoding="utf-8")
    print("=" * 65)
    print("          GET SHIT DONE (GSD) - WORKSPACE STATE")
    print("=" * 65)
    
    lines = content.splitlines()
    for line in lines:
        if line.startswith("# "):
            continue
        elif line.startswith("## "):
            header = line.replace("## ", "").strip()
            print(f"\n>> {header.upper()}:")
        elif line.strip().startswith("- ") or line.strip().startswith("* "):
            print(f"   {line.strip()}")
        elif line.strip() and not line.startswith("---"):
            print(f"   {line.strip()}")

    print("\n" + "=" * 65)


def cmd_check(args):
    """Validate the integrity of all GSD, Roo Code, CodeRabbit, and Ralph Loop assets."""
    print("[GSD] Checking 4-Way toolchain structure...")
    required_files = [
        ("GSD Project Spec", PROJECT_FILE),
        ("GSD Roadmap", ROADMAP_FILE),
        ("GSD State", STATE_FILE),
        ("GSD Requirements", REQUIREMENTS_FILE),
        ("Task Template", PLANNING_DIR / "templates" / "TASK_TEMPLATE.md"),
        ("Milestone Template", PLANNING_DIR / "templates" / "MILESTONE_TEMPLATE.md"),
        ("CodeRabbit Config", CODERABBIT_FILE),
        ("Git Ignore Rules", GITIGNORE_FILE),
        ("Ralph Task File (PRD)", PRD_FILE),
        ("Ralph Progress Log", PROGRESS_FILE),
        ("Ralph Iteration Prompt", PROMPT_FILE),
        ("VS Code Settings", SETTINGS_FILE),
        ("Roo Code Modes", WORKSPACE_ROOT / ".roomodes"),
        ("Roo Code Rules", WORKSPACE_ROOT / ".clinerules"),
    ]
    all_ok = True
    for label, f in required_files:
        if f.exists():
            print(f"  [OK] {label:<24} -> {f.relative_to(WORKSPACE_ROOT)}")
        else:
            print(f"  [MISSING] {label:<20} -> {f.relative_to(WORKSPACE_ROOT)}")
            all_ok = False

    if all_ok:
        print("\nAll 4 toolchain assets (GSD, Roo Code, CodeRabbit, Ralph Loop) are 100% verified.")
    else:
        print("\nSome toolchain assets are missing.")
        sys.exit(1)


def cmd_preflight(args):
    """Run pre-review security and sanity check before committing/reviewing."""
    print("=" * 65)
    print("          PRE-REVIEW & DIFF PREFLIGHT CHECK (CodeRabbit + GSD)")
    print("=" * 65)
    
    # 1. Check configs
    print("[1/4] Checking configuration files...")
    if CODERABBIT_FILE.exists():
        print("  [OK] .coderabbit.yaml is configured.")
    else:
        print("  [WARN] .coderabbit.yaml is missing.")

    if GITIGNORE_FILE.exists():
        print("  [OK] .gitignore is configured.")
    else:
        print("  [WARN] .gitignore is missing.")

    # 2. Secret leak scan
    print("\n[2/4] Scanning for potential uncommitted secret files...")
    secret_patterns = [".env", ".env.local", "secrets.json", "credentials.json", "id_rsa", "*.pem"]
    leaks_found = []
    for pattern in secret_patterns:
        for p in WORKSPACE_ROOT.glob(pattern):
            if p.is_file():
                leaks_found.append(p.name)

    if leaks_found:
        print(f"  [ALERT] Potentially sensitive files found: {', '.join(leaks_found)}")
        print("          Ensure these are NOT committed to Git.")
    else:
        print("  [OK] No sensitive secret files detected in workspace root.")

    # 3. Git status check
    print("\n[3/4] Checking Git environment...")
    git_bin = shutil.which("git")
    if git_bin:
        print(f"  [OK] Git executable found at: {git_bin}")
        git_dir = WORKSPACE_ROOT / ".git"
        if git_dir.exists():
            print("  [OK] Git repository is initialized.")
        else:
            print("  [INFO] Git repository not yet initialized. Run 'git init' when ready.")
    else:
        print("  [INFO] Git is not installed in system PATH.")
        print("         Install Git for Windows to enable repository tracking and PR reviews.")

    # 4. Ralph Loop & GSD State Check
    print("\n[4/4] Verifying Ralph Loop & GSD sync...")
    if PRD_FILE.exists() and PROGRESS_FILE.exists():
        print("  [OK] Ralph Loop PRD.md and progress.txt are active.")
    else:
        print("  [WARN] Ralph Loop tracking files missing.")

    print("\nPreflight check completed.")
    print("=" * 65)


def cmd_loop(args):
    """Inspect Ralph Loop status and sync progress with GSD STATE.md."""
    print("=" * 65)
    print("              RALPH LOOP STATUS & GSD SYNC")
    print("=" * 65)

    if not PRD_FILE.exists():
        print(f"[Error] {PRD_FILE} not found.")
        sys.exit(1)

    prd_text = PRD_FILE.read_text(encoding="utf-8")
    progress_text = PROGRESS_FILE.read_text(encoding="utf-8") if PROGRESS_FILE.exists() else ""

    # Parse tasks from PRD.md: "## Task <num>: <title>"
    task_matches = re.findall(r"^##\s+Task\s+(\d+):\s*(.*)$", prd_text, re.MULTILINE)
    if not task_matches:
        print("  [INFO] No '## Task N:' headings found in PRD.md.")
        return

    # Parse completed tasks from progress.txt
    completed_matches = re.findall(r"Completed:\s*Task\s+(\d+)", progress_text)
    completed_set = set(completed_matches)

    print(f"Total Tasks Defined in PRD.md: {len(task_matches)}")
    print(f"Completed Tasks in progress.txt: {len(completed_set)}")
    print("-" * 65)

    next_task = None
    for task_num, title in task_matches:
        is_done = task_num in completed_set
        status_box = "[DONE]" if is_done else "[TODO]"
        print(f"  {status_box} Task {task_num}: {title.strip()}")
        if not is_done and next_task is None:
            next_task = (task_num, title.strip())

    print("-" * 65)
    if next_task:
        print(f"Next Actionable Ralph Loop Task: Task {next_task[0]} - {next_task[1]}")
    else:
        print("All tasks in PRD.md are completed!")
    print("=" * 65)


def cmd_note(args):
    """Append a timestamped progress note to STATE.md and progress.txt."""
    if not STATE_FILE.exists():
        print(f"[GSD Error] {STATE_FILE} not found.")
        sys.exit(1)

    text = " ".join(args.text).strip()
    if not text:
        print("[GSD Error] Note text cannot be empty.")
        sys.exit(1)

    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    formatted_note = f"\n- **[{timestamp}]** {text}"

    content = STATE_FILE.read_text(encoding="utf-8")
    content += formatted_note
    STATE_FILE.write_text(content, encoding="utf-8")

    # Also log to progress.txt
    if PROGRESS_FILE.exists():
        with open(PROGRESS_FILE, "a", encoding="utf-8") as pf:
            pf.write(f"[{timestamp[:16]}] Note: {text}\n")

    print(f"[GSD] Logged note: {text}")


def main():
    parser = argparse.ArgumentParser(description="Get Shit Done (GSD) & 4-Way Toolchain Orchestrator")
    subparsers = parser.add_subparsers(dest="command")

    # Status command
    subparsers.add_parser("status", help="Show current execution state and active task")

    # Check command
    subparsers.add_parser("check", help="Verify integrity of all 4 toolchain assets")

    # Preflight command
    subparsers.add_parser("preflight", help="Run pre-review security and sanity check")

    # Loop command
    subparsers.add_parser("loop", help="Inspect Ralph Loop status and task progression")

    # Note command
    note_parser = subparsers.add_parser("note", help="Add a progress note to STATE.md")
    note_parser.add_argument("text", nargs="+", help="Note content to append")

    args = parser.parse_args()

    if args.command == "status" or args.command is None:
        cmd_status(args)
    elif args.command == "check":
        cmd_check(args)
    elif args.command == "preflight":
        cmd_preflight(args)
    elif args.command == "loop":
        cmd_loop(args)
    elif args.command == "note":
        cmd_note(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
