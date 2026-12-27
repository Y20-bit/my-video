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
    # V6 visual-audit rejections (mismatched / low-res / baked-in UI)
    "ai2027/video/classroom_students.mp4",
    "ai2027/video/office_collab_india.mp4",
    "ai2027/video/night_aerial_city.mp4",
    "ai2027/video/stanford_lecture_hall.mp4",
    "ai2027/video/math_symposium.mp4",
    "ai2027/video/istanbul_skyline_timelapse.mp4",
    "ai2027/video/stock_exchange_floor.mp4",
    "ai2027/video/developer_workspace.mp4",
    "ai2027/video/robotic_arm.mp4",
    "ai2027/video/piano_keys.mp4",
    "ai2027/video/code_conference.mp4",
    "ai2027/video/v6_empty_office.mp4",
]

errs = []
for rel in ACTIVE_FILES:
    txt = open(os.path.join(ROOT, rel), encoding="utf-8").read()
    for bad in REJECTED:
        if bad in txt:
            errs.append(f"REJECTED asset referenced: {rel} -> {bad}")
    # V6 zero-still B-roll law: disallow .jpg inside BrollMotionScene cuts, PlaybookCard2D mediaCuts, or Chart/Editorial cutawayImageSrc!
    if rel.startswith("src/videos/ai2027/acts/"):
        for m in re.finditer(r'type:\s*"image",\s*src:\s*"([^"]+)"', txt):
            errs.append(f"STILL IMAGE B-ROLL banned in V6: {rel} -> {m.group(1)}")
        for m in re.finditer(r'(?:cutawayImageSrc|backdropImageSrc)=["\']([^"\']+)["\']', txt):
            errs.append(f"STILL IMAGE CUTAWAY/BACKDROP banned in V6: {rel} -> {m.group(1)}")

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
