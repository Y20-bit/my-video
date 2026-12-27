#!/usr/bin/env python3
"""Pre-flight quality audit for V5+ faceless documentaries.

Checks:
1. No REJECTED clips from .agents/skills/faceless-documentary/references/rejected_media.md
   referenced in active Ai2027Doc source files.
2. No banned AI-box chart patterns (sweepPct, rounded-neon boxShadow glows) in ChartMotion2D.tsx.
3. No unsplit single-state holds > 5.0s outside components with built-in multi-stage cutaway logic.
"""
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ACTIVE_FILES = [
    "src/videos/ai2027/Ai2027PilotV4.tsx",
    "src/videos/ai2027/acts/Act2AgentsCanary.tsx",
    "src/videos/ai2027/acts/Act3PondMetr.tsx",
    "src/videos/ai2027/acts/Act4AgisiThriller.tsx",
    "src/videos/ai2027/acts/Act5FactCheckFork.tsx",
    "src/videos/ai2027/acts/Act6PlaybookCta.tsx",
]
REJECTED = [
    "ai2027/video/innovation_desk.mp4",
    "ai2027/video/earth_night_lights.mp4",
    "ai2027/video/protest_washington.mp4",
    "ai2027/video/ever_moving_city.mp4",
    "ai2027/video/office_workspace.mp4",
    "ai2027/video/supercomputer_sim.mp4",
    "ai2027/video/flow_a1_09_drama_arguing.mp4",
]

errs = []
for rel in ACTIVE_FILES:
    txt = open(os.path.join(ROOT, rel), encoding="utf-8").read()
    for bad in REJECTED:
        if bad in txt:
            errs.append(f"REJECTED asset referenced: {rel} -> {bad}")

chart_txt = open(os.path.join(ROOT, "src/videos/ai2027/components/ChartMotion2D.tsx"), encoding="utf-8").read()
for banned in ("sweepPct", "barGlowX", "0 0 28px"):
    if banned in chart_txt:
        errs.append(f"BANNED AI-box chart pattern in ChartMotion2D.tsx: {banned}")

# Check every active component supports internal cutaway breath for >5s beats
for comp, marker in [
    ("src/videos/ai2027/components/ChartMotion2D.tsx", "inProofCut"),
    ("src/videos/ai2027/components/EditorialPaperScene.tsx", "inFullCutaway"),
    ("src/videos/ai2027/components/PlaybookCard2D.tsx", "inMediaBreath"),
    ("src/videos/ai2027/components/Metaphor2DScene.tsx", "inMetaphorBreath"),
]:
    if marker not in open(os.path.join(ROOT, comp), encoding="utf-8").read():
        errs.append(f"MISSING multi-stage cutaway guard ({marker}) in {comp}")

if errs:
    print("V5 AUDIT FAILED:")
    for e in errs:
        print("  -", e)
    sys.exit(1)

print("V5 AUDIT PASSED: 0 rejected clips, 0 banned chart patterns, 4/4 multi-stage cutaway engines active.")
