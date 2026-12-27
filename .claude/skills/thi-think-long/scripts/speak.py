# Reads an episode's script aloud with Nara Mini v1, a free Burmese voice that runs on this machine.
#   python3 .claude/skills/thi-think-long/scripts/speak.py <slug> --voice ko-banyar [--pace 1.0] [--pause 0.4]
#
# Voices: ko-banyar, htet-myat (low), shoon, thazin (high).
# Reads episodes/<slug>/script-my.txt (blank line between paragraphs) and writes
# public/mystery/<slug>/voice.wav and timings.json, so align.py is not needed.
# Words it reads wrongly go in references/say.tsv, or episodes/<slug>/say.tsv for one episode.
# Each sentence is kept, so after an edit only the changed ones are spoken again.
# The model (about 760 MB, pinned and checked) goes to .cache/nara/, which is not committed.
import argparse, hashlib, inspect, json, os, re, subprocess, sys, urllib.request, venv
from concurrent.futures import ThreadPoolExecutor

REPO = 'https://huggingface.co/YeeNyunn/nara-mini-v1/resolve/3bb67349a64aa700c48964687f02c69635d4eeb9'
SUMS = 'SHA256SUMS'
HOME, HERE = '.cache/nara', os.path.dirname(os.path.abspath(__file__))
R = 24000

ap = argparse.ArgumentParser()
ap.add_argument('slug')
ap.add_argument('--voice', default='ko-banyar', choices=['ko-banyar', 'htet-myat', 'shoon', 'thazin'])
ap.add_argument('--pace', type=float, default=1.0, help='over 1 is faster, at the same pitch')
ap.add_argument('--pause', type=float, default=0.4, help='seconds between sentences; paragraphs get more')
a = ap.parse_args()

py = f'{HOME}/venv/bin/python'
if os.path.abspath(sys.prefix) != os.path.abspath(f'{HOME}/venv'):
    if not os.path.exists(f'{HOME}/venv/ready'):
        venv.create(f'{HOME}/venv', with_pip=True)
        pip = [py, '-m', 'pip', 'install', '-q', '--disable-pip-version-check']
        subprocess.run([*pip, 'numpy>=1.26,<3', 'onnxruntime>=1.23.2', 'phonemizer-fork==3.3.2', 'espeakng-loader==0.2.4'], check=True)
        # Reads English words. It names an older Python, but the part used here runs on any.
        subprocess.run([*pip, '--no-deps', '--ignore-requires-python', 'misaki==0.9.4'], check=True)
        open(f'{HOME}/venv/ready', 'w').close()
    os.execv(py, [py, os.path.abspath(__file__), *sys.argv[1:]])


def get(name):
    path = f'{HOME}/{name}'
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        data = urllib.request.urlopen(f'{REPO}/{name}', timeout=300).read()
        if name != SUMS and hashlib.sha256(data).hexdigest() != sums[name]:
            raise SystemExit(f'{name} does not match its checksum; not used')
        open(path, 'wb').write(data)


get(SUMS)
sums = {n: h for h, n in (line.split(maxsplit=1) for line in open(f'{HOME}/{SUMS}').read().splitlines())}
want = [n for n in sums if n.startswith('frontend/')] + [f'onnx/{a.voice}/{f}' for f in ('voice.json', 'encoder.onnx', 'decoder.onnx')]
with ThreadPoolExecutor(4) as pool:
    list(pool.map(get, want))

import numpy as np
import onnxruntime as ort
sys.path.insert(0, HOME)
from frontend import g2p_my as my
from frontend import nara_frontend
from frontend import my_numbers as num
from frontend.english import to_tokens
from frontend.nara_frontend import LEX, MINED, phonemize, prepare_names


# Its word list may match the start of a longer syllable: ငါးပိ (fish paste) inside ငါးပိဿာ (five viss).
# Words must end where a syllable ends.
source, loose = inspect.getsource(my.g2p), 'if j < n and text[j] in _MIDSYL:'
assert source.count(loose) == 1
exec(source.replace(loose, "if j < n and (text[j] in _MIDSYL or text[j] == '\ue001' or text[j + 1:j + 2] == ASAT):"), my.__dict__)
nara_frontend.g2p = my.g2p


def spoken_form(text):
    return my.normalize(text).replace('ော်', '\ue001').replace('ေါ်', '\ue001')


# The list's right side is either phonemes (g-ə b-a-˧) or simply another Burmese spelling.
respell = []
for path in (f'{HERE}/../references/say.tsv', f'episodes/{a.slug}/say.tsv'):
    for line in open(path, encoding='utf-8') if os.path.exists(path) else []:
        if line.strip() and not line.startswith('#'):
            word, say = line.rstrip('\n').split('\t')[:2]
            if re.search('[က-႟]', say):
                respell.append((word, say))
            else:
                LEX[spoken_form(word)] = say
respell.sort(key=lambda x: -len(x[0]))
NUMBER = re.compile(r'(?:' + num._NUM.pattern + r')\s*')
# A space before a number is a pause, except after a unit or a label: တန် ၉၀, နှစ် ၂၀၀.
LABEL = re.compile(r'(ပုဒ်မ|အပိုင်း|ည|တန်|နှစ်|ပေ|လက်မ|မိုင်|ကြေး|ကျပ်|ဒေါ်လာ|ဂဏန်း|အမှတ်|နံပါတ်|ပေါင်း|အား|အကောင်|အသက်|အခန်း|အမြင့်|အချင်း)\s+(?=[0-9၀-၉])')
# နှစ် and ခုနစ် weaken before a unit: ၂၀ is hna-hse, ၇၀ is khun-na-hse.
LEX['\ue010'], LEX['\ue011'] = 'n̥-ə', 'kʰ-ʊɴ-˧ n̥-ə'
WEAK = re.compile('(ခုနစ်|နှစ်)(?=ဆယ|ရာ|ထောင|သောင်း|သိန်း)')
skipped = {}


def number(m):
    words = num._say(m).replace(' ', '')  # inside a number, a space would be read as a pause
    return WEAK.sub(lambda w: '\ue010' if w[1] == 'နှစ်' else '\ue011', words)


def prepare(text):
    for word, say in respell:
        text = text.replace(word, say)
    text = re.sub('[:;–—]', '၊', text)
    text = re.sub('မ,(?=[က-အ])', 'မ', text)  # မ,တင် (to lift) is written with a comma but said as one word
    text = num._WA_RUN.sub(lambda m: m[0].replace('ဝ', '၀') if re.search('[၀-၉]', m[0]) else m[0], text)
    text = NUMBER.sub(number, LABEL.sub(r'\1', text))
    text = my.normalize(prepare_names(text))
    for bad in set(my.g2p(text, LEX, MINED)[1]):  # borrowed spellings such as ရပ်စ်: say the part that can be said
        whole = bad.replace('\ue001', 'ော်')
        for n in range(len(whole) - 1, -1, -1):
            if not re.search('[ါာိီုူေဲံ့း်]', whole[:n]):  # a lone letter such as ချ် is not a syllable
                n = 0
                break
            try:
                my.parse_syllable(whole[:n].replace('ော်', 'ော'))
                break
            except my.SylParseError:
                pass
        skipped[whole] = whole[:n]
        if n:
            text = text.replace(whole, whole[:n])
    return text


def pieces(text, limit=200):
    """The model reads up to about 200 letters in one breath; longer sentences are cut at a comma or space."""
    while len(text) > limit:
        cut = max(text.rfind('၊', 0, limit), text.rfind(' ', limit // 2, limit)) + 1 or limit
        yield text[:cut]
        text = text[cut:].strip()
    if text:
        yield text


meta = json.load(open(f'{HOME}/onnx/{a.voice}/voice.json', encoding='utf-8'))
opt = ort.SessionOptions()
opt.intra_op_num_threads = opt.inter_op_num_threads = 1
encoder, decoder = (ort.InferenceSession(f'{HOME}/onnx/{a.voice}/{k}.onnx', opt, providers=['CPUExecutionProvider']) for k in ('encoder', 'decoder'))


def say(phonemes):
    """The sound, and the second at which each syllable starts in it."""
    kept = f'{HOME}/said/{hashlib.sha1(f"{a.voice}|{a.pace}|{phonemes}".encode()).hexdigest()}'
    if os.path.exists(f'{kept}.npy') and os.path.exists(f'{kept}-t.npy'):
        return np.load(f'{kept}.npy'), np.load(f'{kept}-t.npy')
    tokens = [meta['vocab'][c] for c in phonemes if c in meta['vocab']]
    if not 0 < len(tokens) <= 508:
        raise SystemExit(f'cannot read this in one piece ({len(tokens)} sounds): {phonemes[:80]}')
    style = np.asarray([meta['styles'][int(np.argmin(np.abs(np.asarray(meta['centers']) - len(tokens))))]], np.float32)
    length, prosody, words = encoder.run(['durations', 'prosody', 'text'], {'tokens': np.asarray([[0, *tokens, 0]], np.int64), 'style': style})
    ends = np.round(np.cumsum(length[0]) / a.pace).astype(int)
    length = np.maximum(1, np.diff(ends, prepend=0))
    x = decoder.run(None, {'prosody': np.repeat(prosody, length, axis=2), 'text': np.repeat(words, length, axis=2), 'style': style})[0].reshape(-1)
    if not np.isfinite(x).all() or np.abs(x).max() < 0.02:
        raise SystemExit(f'the model returned no sound for: {phonemes[:80]}')
    loud = np.flatnonzero(np.abs(x) > 0.012)
    begin = np.cumsum([0, *length])[1:-1] * len(x) / length.sum()  # where each sound starts; the first and last are padding
    n, at = 0, []
    for syllable in phonemes.split(' '):
        if syllable.strip(',.?!;:'):
            at.append(begin[n])
        n += sum(c in meta['vocab'] for c in syllable + ' ')
    at = np.maximum(0, np.asarray(at) - max(0, loud[0] - int(0.03 * R))) / R
    x = x[max(0, loud[0] - int(0.03 * R)):loud[-1] + int(0.06 * R)].astype(np.float32)
    k = int(0.008 * R)
    x[:k] *= np.linspace(0, 1, k)
    x[-k:] *= np.linspace(1, 0, k)
    os.makedirs(f'{HOME}/said', exist_ok=True)
    np.save(f'{kept}.npy', x)
    np.save(f'{kept}-t.npy', at)
    return x, at


SPLIT = r'(?<=[။?!])\s*|(?<=\.\.\.)\s+'  # the same as align.py
paras = [p.strip() for p in open(f'episodes/{a.slug}/script-my.txt', encoding='utf-8').read().split('\n\n') if p.strip()]
sents = [(pi, s.strip()) for pi, p in enumerate(paras) for s in re.split(SPLIT, p) if s.strip()]
sounds_of = lambda text: [phonemize(to_tokens(piece)) for piece in pieces(prepare(text))]
jobs = [(i, p) for i, (_, s) in enumerate(sents) for p in sounds_of(s)]
jobs = [(i, p) for i, p in jobs if p.strip(' ,.?!')]
silent = sorted(set(range(len(sents))) - {i for i, _ in jobs})
if silent:
    raise SystemExit('nothing to say in: ' + ' / '.join(sents[i][1][:40] for i in silent))
with ThreadPoolExecutor(os.cpu_count()) as pool:
    sound = list(pool.map(say, [p for _, p in jobs]))

sound, begins = zip(*sound)
track, t, marks = [np.zeros(int(0.25 * R), np.float32)], 0.25, []
for n, ((i, _), x) in enumerate(zip(jobs, sound)):
    marks.append((i, t, t + len(x) / R))
    if n + 1 == len(jobs):
        gap = 0.6
    elif jobs[n + 1][0] == i:
        gap = 0.2
    elif sents[jobs[n + 1][0]][0] != sents[i][0]:
        gap = a.pause * 2.2
    else:
        gap = a.pause * (1.5 if sents[i][1].endswith('?') else 1)
    track += [x, np.zeros(int(gap * R), np.float32)]
    t += len(x) / R + int(gap * R) / R
audio = np.concatenate(track)
total = len(audio) / R

out = f'public/mystery/{a.slug}'
os.makedirs(out, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', 'highpass=f=60', '-ar', '48000', '-c:a', 'pcm_s24le', f'{out}/voice.wav'], input=(audio * 0.9).tobytes(), check=True)
hop, runs = R // 100, []
talk = np.sqrt((audio[:len(audio) // hop * hop].reshape(-1, hop) ** 2).mean(1)) > 0.008
for k in np.flatnonzero(talk):
    if runs and k * 0.01 - runs[-1][1] < 0.15:
        runs[-1][1] = k * 0.01 + 0.01
    else:
        runs.append([k * 0.01, k * 0.01 + 0.01])
syllables, word_at = {}, []
for (i, start, _), at in zip(marks, begins):
    syllables.setdefault(i, []).extend(start + at)
for i, (_, s) in enumerate(sents):  # a word starts after the syllables of the words before it
    words = s.split(' ')
    before = [sum(bool(x.strip(',.?!;:')) for p in sounds_of(' '.join(words[:j])) for x in p.split(' ')) if j else 0 for j in range(len(words))]
    word_at.append([round(float(syllables[i][min(k, len(syllables[i]) - 1)]), 3) for k in before])
first = {i: next(m[1] for m in marks if m[0] == i) for i in range(len(sents))}
last = {i: [m[2] for m in marks if m[0] == i][-1] for i in range(len(sents))}
cuts = [0.0] + [(last[i] + first[i + 1]) / 2 for i in range(len(sents) - 1)] + [total]
json.dump({'voice': f'{out}/voice.wav', 'durationSec': round(total, 3), 'runs': [[round(x, 3), round(y, 3)] for x, y in runs],
           'sentences': [{'i': i, 'para': p, 'text': s, 'start': round(cuts[i], 3), 'end': round(cuts[i + 1], 3), 'words': word_at[i]} for i, (p, s) in enumerate(sents)]},
          open(f'{out}/timings.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
letters = [max(1, len(re.sub(r'\s', '', s))) for _, s in sents]
rate = sum(last[i] - first[i] for i in first) / sum(letters)
odd = [i for i in first if letters[i] > 12 and not 0.6 < (last[i] - first[i]) / letters[i] / rate < 1.7]
print(f'{out}/voice.wav: {len(sents)} sentences, {total:.1f} s, {a.voice}, {rate:.3f} s a letter')
if skipped:
    print('borrowed spellings, shortened to what can be said:', ', '.join(f'{k} as {v or "nothing"}' for k, v in sorted(skipped.items())))
for i in odd:
    print(f'  listen to {i} at {first[i]:.1f} s: {sents[i][1][:50]}')
