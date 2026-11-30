import os, subprocess
os.makedirs("src/videos/skinnyhouse", exist_ok=True)
open("src/videos/skinnyhouse/lights.ts", "w", encoding="utf-8").write(r"""type C3 = [number, number, number];
