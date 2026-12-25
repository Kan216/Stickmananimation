# Writes a draft Burmese transcript of the voice-over with Whisper.
#   python3 .claude/skills/burmese-mystery-video/scripts/transcribe.py <slug> <voice file> [--model medium]
#
# Use this only when there is no written script. Whisper makes many mistakes in Burmese, so
# the draft must be corrected before anything is built from it. Needs huggingface.co once, to
# download the model.
# Writes episodes/<slug>/draft-transcript.txt (with times), for correcting into script-my.txt.
import os, sys
from faster_whisper import WhisperModel

slug, voice = sys.argv[1], sys.argv[2]
model = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else 'medium'
os.makedirs(f'episodes/{slug}', exist_ok=True)
w = WhisperModel(model, device='cpu', compute_type='int8', cpu_threads=os.cpu_count())
segs, info = w.transcribe(voice, language='my', task='transcribe', vad_filter=True, beam_size=5, condition_on_previous_text=False)
low = n = 0
with open(f'episodes/{slug}/draft-transcript.txt', 'w', encoding='utf-8') as f:
    for s in segs:
        n += 1
        unsure = s.avg_logprob < -0.8 or s.compression_ratio > 2.4
        low += unsure
        f.write(f'[{s.start:7.2f}-{s.end:7.2f}]{" ??" if unsure else ""} {s.text.strip()}\n')
        f.flush()
print(f'{n} segments, {low} marked ?? as unsure, {info.duration:.0f} s of audio')
