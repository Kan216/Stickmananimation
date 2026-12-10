# Stickman Video Engine

Audio in, animated stick-figure explainer out.

```
audio + transcript --> analyze --> scenes --> storyboard.json --> Remotion --> MP4
                       (ffprobe,    (pause/     (keyword planner,    (React/SVG,
                        whisper)     length)     editable JSON)       30 fps)
```

The storyboard JSON is the only contract between the pipeline and the renderer.
Edit it by hand to change a scene, then re-render without touching the audio.

## Requirements

- Node 22+, and ffmpeg/ffprobe on PATH
- Transcription: either a transcript JSON (`--transcript`) or `openai-whisper` on PATH
- Chrome/Chromium for Remotion. Set `REMOTION_BROWSER_EXECUTABLE` if Remotion can't download one.

## Usage

```bash
npm install

# 1. Build a storyboard (writes public/projects/<name>/storyboard.json)
npm run pipeline -- my-narration.mp3 --name my-video --transcript transcript.json --title "My Video"

# 2. Preview and edit scenes in Remotion Studio
npm run studio

# 3. Render the MP4 (writes out/my-video.mp4)
npm run pipeline -- my-narration.mp3 --name my-video --render
```

Options: `--music <file>` adds background music (volume is set in `storyboard.json`).
Re-running without `--transcript` reuses the existing storyboard, so hand edits survive.

Transcript format:

```json
{ "segments": [ { "start": 0.5, "end": 4.0, "text": "...", "words": [ { "start": 0.5, "end": 0.9, "word": "Every" } ] } ] }
```

`words` is optional. When present, captions highlight the word being spoken.

Try the bundled sample (tone track, not speech):

```bash
python3 examples/sample/make_placeholder.py
npm run pipeline -- examples/sample/narration-placeholder.wav --name sample \
  --transcript examples/sample/transcript.json --title "Sam's Coffee Walk" --render
```

## Layout

- `src/pipeline/`: `analyze.ts` (duration, transcript), `scenes.ts` (split on pauses and length), `storyboard.ts` (planner), `cli.ts` (entry point)
- `src/remotion/`: `Explainer.tsx` (timeline), `components/SceneView.tsx` (camera, transitions), `components/StickFigure.tsx` (rig and poses), `shapes/` (backgrounds and prop library), `components/Subtitles.tsx`
- `src/types.ts`: storyboard schema shared by both halves
- `examples/sample/`: test transcript and a tone-based placeholder generator

## Status and limits

- The storyboard planner is keyword-based and deterministic, so it needs no API keys. It is the seam for an LLM planner: any tool that writes the same JSON works.
- Poses: stand, walk, point, think, wave, sad, happy, sit. 10 prop kinds, 5 backgrounds, 5 camera moves, 4 transitions.
- Transitions overlap the outgoing scene, so cuts never show an empty frame.
- Not yet implemented: speech synthesis, character art beyond stick figures, automatic music selection, and sound effects.
- The reference video could not be fetched from this environment (`youtu.be` is not reachable), so the visual style is based on the brief rather than on frames from it.
