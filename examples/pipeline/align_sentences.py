# Times every script sentence against the narration, without speech recognition.
#
# The narration is split at its pauses into speech runs. Each sentence takes one or more
# consecutive runs, and a sentence boundary is only allowed at a pause. The grouping chosen is
# the one whose durations best fit the sentences' character counts (Burmese speech runs at a
# steady rate; the fit is measured on the log ratio so short and long sentences count alike).
# A sentence starts and ends at the middle of the pause before and after it.
#
# Writes public/projects/<PROJECT>/timings.json: one entry per sentence with paragraph,
# text, start and end (seconds).
# Run from the repo root:  PROJECT=<name> python3 examples/pipeline/align_sentences.py <narration.wav>
import json, math, os, re, subprocess, sys

PROJECT = os.environ.get('PROJECT', 'burmese-animals')  # examples/<PROJECT>/ and public/projects/<PROJECT>/

WAV = sys.argv[1]
SCRIPT = f'examples/{PROJECT}/script-my.txt'
OUT = f'public/projects/{PROJECT}/timings.json'
SILENCE_DB = -40
MIN_PAUSE = 0.15
MAX_RUNS = 12          # most speech runs one sentence may cover
SPLIT = r'(?<=[။?!])\s+|(?<=\.\.\.)\s+'

# --- sentences ---
paras = [p.strip() for p in open(SCRIPT, encoding='utf-8').read().split('\n\n') if p.strip()]
sents = []  # (paragraph index, text)
for pi, p in enumerate(paras):
    for s in [x.strip() for x in re.split(SPLIT, p) if x.strip()]:
        sents.append((pi, s))
chars = [max(1, len(re.sub(r'\s', '', s))) for _, s in sents]
N = len(sents)

# --- pauses from the audio ---
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', WAV, '-af', f'silencedetect=noise={SILENCE_DB}dB:d={MIN_PAUSE}', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
p_starts = [float(m.group(1)) for m in re.finditer(r'silence_start: ([\d.]+)', log)]
p_ends = [float(m.group(1)) for m in re.finditer(r'silence_end: ([\d.]+)', log)]
total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', WAV],
                             capture_output=True, text=True).stdout)

# speech runs are the gaps between pauses; leading and trailing silence is not speech
runs = []
cur = 0.0
for s, e in zip(p_starts, p_ends):
    if s - cur > 0.05:
        runs.append((cur, s))
    cur = e
if total - cur > 0.05:
    runs.append((cur, total))
M = len(runs)
if M < N:
    raise SystemExit(f'only {M} speech runs for {N} sentences; lower MIN_PAUSE or check the audio')

speech = runs[-1][1] - runs[0][0]
rate = speech / sum(chars)  # seconds per character

def cost(i, j0, j1):
    # sentence i covers speech runs j0..j1-1
    span = runs[j1 - 1][1] - runs[j0][0]
    exp = rate * chars[i]
    return (math.log(span) - math.log(exp)) ** 2

INF = float('inf')
best = [[INF] * (M + 1) for _ in range(N + 1)]
back = [[None] * (M + 1) for _ in range(N + 1)]
best[0][0] = 0.0
for i in range(N):
    for j0 in range(M):
        if best[i][j0] == INF:
            continue
        for j1 in range(j0 + 1, min(M, j0 + MAX_RUNS) + 1):
            c = best[i][j0] + cost(i, j0, j1)
            if c < best[i + 1][j1]:
                best[i + 1][j1] = c
                back[i + 1][j1] = j0
if best[N][M] == INF:
    raise SystemExit('no grouping fits; check the pauses and the script')

# recover the run range of each sentence
spans = []
j1 = M
for i in range(N, 0, -1):
    j0 = back[i][j1]
    spans.append((j0, j1))
    j1 = j0
spans.reverse()

out = []
for i, (j0, j1) in enumerate(spans):
    # a sentence starts in the middle of the pause before its first run and ends in the middle of the pause after its last run
    start = runs[0][0] if j0 == 0 else (runs[j0 - 1][1] + runs[j0][0]) / 2
    end = total if j1 == M else (runs[j1 - 1][1] + runs[j1][0]) / 2
    out.append({'para': sents[i][0], 'text': sents[i][1], 'start': round(start, 2), 'end': round(end, 2)})

json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
ratios = [(o['end'] - o['start']) / chars[n] for n, o in enumerate(out)]
print(f'speech runs {M}, sentences {N}, seconds per character {rate:.3f}, last end {out[-1]["end"]} s of {total:.2f} s')
print('sentences using more than one run:', sum(1 for a, b in spans if b - a > 1))
print('slowest (index, s/char):', sorted(((n, round(r, 3)) for n, r in enumerate(ratios)), key=lambda x: -x[1])[:3])
print('fastest (index, s/char):', sorted(((n, round(r, 3)) for n, r in enumerate(ratios)), key=lambda x: x[1])[:3])
print('sentences outside 0.02-0.09 s/char:', sum(1 for r in ratios if r < 0.02 or r > 0.09), 'of', len(ratios))
