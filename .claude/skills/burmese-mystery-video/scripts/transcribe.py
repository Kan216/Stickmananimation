# Writes a draft Burmese transcript of the voice-over with Whisper.
#   python3 .claude/skills/burmese-mystery-video/scripts/transcribe.py <slug> <voice file> [--model medium]
#
# Use this only when there is no written script. In a test on clear Burmese narration even
# large-v3 wrote Latin letters ("Manaa khin taku"), and a Burmese prompt made it worse. The
# draft shows roughly what is said and when; the Burmese text has to be written from it. Needs huggingface.co once, to
# download the model (large files come from us.aws.cdn.hf.co).
# Writes episodes/<slug>/draft-transcript.txt (with times), for correcting into script-my.txt.
import os, subprocess, sys
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')  # the ordinary download uses fewer hosts
os.environ.setdefault('HF_HUB_DISABLE_TELEMETRY', '1')
import numpy as np
from faster_whisper import WhisperModel

slug, voice = sys.argv[1], sys.argv[2]
model = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else 'medium'
os.makedirs(f'episodes/{slug}', exist_ok=True)
w = WhisperModel(model, device='cpu', compute_type='int8', cpu_threads=os.cpu_count())
# FFmpeg opens the file, because faster-whisper's own reader breaks with newer versions of PyAV.
sound = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', voice, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
segs, info = w.transcribe(sound, language='my', task='transcribe', vad_filter=True, beam_size=5, condition_on_previous_text=False)
low = n = 0
with open(f'episodes/{slug}/draft-transcript.txt', 'w', encoding='utf-8') as f:
    for s in segs:
        n += 1
        unsure = s.avg_logprob < -0.8 or s.compression_ratio > 2.4
        low += unsure
        f.write(f'[{s.start:7.2f}-{s.end:7.2f}]{" ??" if unsure else ""} {s.text.strip()}\n')
        f.flush()
print(f'{n} segments, {low} marked ?? as unsure, {info.duration:.0f} s of audio')
