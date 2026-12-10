# Generates a tone track timed to examples/sample/transcript.json so the
# pipeline can be exercised end to end without a speech model. It is NOT speech.
import json, math, struct, wave, os

HERE = os.path.dirname(os.path.abspath(__file__))
SR, DUR = 22050, 30.0
segments = json.load(open(os.path.join(HERE, "transcript.json")))["segments"]
n = int(SR * DUR)
samples = [0.0] * n
for seg in segments:
    a, b = int(seg["start"] * SR), int(seg["end"] * SR)
    for i in range(a, min(b, n)):
        env = min(1.0, (i - a) / 800, (b - i) / 800)
        samples[i] += 0.25 * env * math.sin(2 * math.pi * 330 * i / SR)
with wave.open(os.path.join(HERE, "narration-placeholder.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 32767)) for s in samples))
print("wrote narration-placeholder.wav")
