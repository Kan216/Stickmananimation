# Times every sentence of the script against the voice-over.
#   python3 .claude/skills/burmese-mystery-video/scripts/align.py <slug> <voice file>
#
# Reads episodes/<slug>/script-my.txt (blank line between paragraphs). The voice is cut at its
# pauses, and the way of sharing those stretches of speech between the sentences that best
# matches the sentences' lengths wins. Burmese is read at a steady pace, so this is more
# dependable than Whisper's Burmese word times.
# Writes public/mystery/<slug>/voice.wav (48 kHz) and timings.json.
import json, math, os, re, subprocess, sys

slug, voice = sys.argv[1], sys.argv[2]
OUT = f'public/mystery/{slug}'
os.makedirs(OUT, exist_ok=True)
MIN_PAUSE, MAX_RUNS = 0.15, 14
SPLIT = r'(?<=[။?!])\s*|(?<=\.\.\.)\s+'

paras = [p.strip() for p in open(f'episodes/{slug}/script-my.txt', encoding='utf-8').read().split('\n\n') if p.strip()]
sents = [(pi, s.strip()) for pi, p in enumerate(paras) for s in re.split(SPLIT, p) if s.strip()]
chars = [max(1, len(re.sub(r'\s', '', s))) for _, s in sents]
N = len(sents)

wav = f'{OUT}/voice.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-ac', '1', '-ar', '48000', wav], check=True)
total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
level = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
mean = float(re.search(r'mean_volume: (-?[\d.]+)', level).group(1))
floor = min(-34, mean - 18)  # follow the recording's own level instead of a fixed threshold
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', f'silencedetect=noise={floor}dB:d={MIN_PAUSE}', '-f', 'null', '-'], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
runs, cur = [], 0.0
for s, e in zip(starts, ends + [total]):
    if s - cur > 0.05:
        runs.append((cur, s))
    cur = e
if total - cur > 0.05:
    runs.append((cur, total))
M = len(runs)
if M < N:
    raise SystemExit(f'only {M} stretches of speech for {N} sentences: the voice does not pause between sentences, or the script does not match it')
rate = sum(b - a for a, b in runs) / sum(chars)
said = [0.0]
for a, b in runs:
    said.append(said[-1] + b - a)

# A step takes 1-4 sentences and gives them 1-MAX_RUNS stretches of speech. Several sentences in
# one step means the narrator did not pause between them; they are then divided by length.
JOIN, MAX_JOIN = 0.12, 4
INF = float('inf')
best = [[INF] * (M + 1) for _ in range(N + 1)]
back = [[None] * (M + 1) for _ in range(N + 1)]
best[0][0] = 0.0
upto = [0]
for c in chars:
    upto.append(upto[-1] + c)
for i in range(N):
    for j0 in range(M):
        if best[i][j0] == INF:
            continue
        for k in range(1, min(MAX_JOIN, N - i) + 1):
            want = math.log(rate * (upto[i + k] - upto[i]))
            for j1 in range(j0 + 1, min(M, j0 + MAX_RUNS) + 1):
                c = best[i][j0] + k * (math.log(said[j1] - said[j0]) - want) ** 2 + JOIN * (k - 1)
                if j1 < M:  # sentences end at longer pauses than commas do
                    c += 0.05 * max(0, 0.45 - (runs[j1][0] - runs[j1 - 1][1])) / 0.45
                if c < best[i + k][j1]:
                    best[i + k][j1], back[i + k][j1] = c, (i, j0)
if best[N][M] == INF:
    raise SystemExit('the script does not fit the voice; check that the text is what was recorded')


def clock(sec):
    """Time at which this many seconds of speech have been said."""
    for q, (x, y) in enumerate(runs):
        if sec <= said[q + 1] + 1e-6:
            return x + sec - said[q]
    return total


marks, i, j1 = [None] * (N + 1), N, M
marks[N] = total
joined = 0
while i > 0:
    i0, j0 = back[i][j1]
    marks[i0] = 0.0 if j0 == 0 else (runs[j0 - 1][1] + runs[j0][0]) / 2
    for q in range(i0 + 1, i):
        marks[q] = clock(said[j0] + (said[j1] - said[j0]) * (upto[q] - upto[i0]) / (upto[i] - upto[i0]))
        joined += 1
    i, j1 = i0, j0

out, odd = [], []
for i in range(N):
    start, end = marks[i], marks[i + 1]
    ratio = sum(max(0, min(end, y) - max(start, x)) for x, y in runs) / chars[i] / rate
    out.append({'i': i, 'para': sents[i][0], 'text': sents[i][1], 'start': round(start, 3), 'end': round(end, 3)})
    if not 0.65 < ratio < 1.5:
        odd.append(f'  {i}: {start:.1f}-{end:.1f} s, {ratio:.2f}x the usual pace: {sents[i][1][:50]}')
json.dump({'voice': wav, 'durationSec': round(total, 3), 'runs': [[round(a, 3), round(b, 3)] for a, b in runs], 'sentences': out},
          open(f'{OUT}/timings.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{N} sentences, {len(paras)} paragraphs, {total:.1f} s, {rate:.3f} s a character, {joined} sentences joined to the one before, {len(odd)} to listen to')
print('\n'.join(odd[:20]))
