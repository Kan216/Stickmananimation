#!/bin/bash
# Gets a new session ready: packages, fonts, the sound library. Safe to run again.
#   bash .claude/skills/thi-think-long/scripts/setup.sh
set -e
cd "$(git rev-parse --show-toplevel)"
[ -d node_modules/remotion ] || npm ci --no-audit --no-fund
python3 -c 'import numpy, PIL' 2>/dev/null || pip install -q numpy pillow
python3 -c 'import parselmouth' 2>/dev/null || pip install -q praat-parselmouth       # the narrator's pitch and speed
python3 -c 'import cv2' 2>/dev/null || pip install -q opencv-python-headless           # thumbnails
python3 -c 'from PIL import features; assert features.check("raqm")' || { echo 'Pillow has no raqm: Burmese would be drawn wrongly in thumbnails'; exit 1; }
command -v ffmpeg >/dev/null || { echo 'ffmpeg is missing'; exit 1; }
[ -f .cache/mystery-sounds/library.json ] || python3 .claude/skills/thi-think-long/scripts/get_sounds.py
echo "ready; $(df -h . | awk 'NR==2{print $4}') of disk free (an episode needs about 5 GB)"
