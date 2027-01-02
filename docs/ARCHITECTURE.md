# Technical architecture (proposed)

## Technology candidates

React + TypeScript strict mode + Vite; Canvas 2D for visualization; @tonejs/midi (evaluate MIDI coverage); Web Audio API for playback and decoding; WebCodecs + Mediabunny for frame-by-frame encoding/muxing; Vitest and Playwright; ESLint, Prettier, GitHub Actions. Evaluate waveform dependencies only if needed. Validate current API/codec support, license and maintenance before adoption. Avoid FFmpeg.wasm or WebGL until an evidenced limitation warrants their complexity.

## Module boundaries

Proposed source layout: domain/ (types and time mapping), midi/ (parse and normalize), audio/ (decode, onset detection, playback and waveform), render/ (keyboard geometry and deterministic frames), export/ (capability checks, encoding/muxing, cancellation), ui/ (editor and controls), tests/ (fixtures and integration). Keep dependencies inward; domain modules do not import React or browser globals. Browser-specific adapters can implement narrow interfaces.

## Shared timeline

Normalize MIDI note times to seconds using the full tempo map; retain original MIDI information. Let tMidi be absolute MIDI time and tAudio source time. Define offset = first matched audio attack time minus corresponding MIDI onset time. At any musical time tMidi, read audio at tAudio = tMidi + offset. Positive offset therefore means the recording starts later relative to MIDI, and initial recording silence is skipped when aligning. Negative offset means audio could begin before the first MIDI note; insert silence where source data is unavailable. Use this same mapping for seeking, playback, preview and export.

Let video time zero be the earliest needed timeline time, including configurable visual lead-in. Ensure audio before/after its available interval is silence and preserve recorded resonance. Define output duration from aligned audio extent, MIDI note extent, and lead-in/tail choices. Store timeline seconds as explicit numeric units; derive frame timestamps by index / fps and convert to encoder integer microseconds deliberately. Do not increment timestamps using rounded frame durations.

## Synchronization

Begin with energy/spectral onset detection on decoded audio, using short windows and a noise-floor-aware threshold. Compare candidate offsets against several distinct MIDI note-on groups and detected attacks when possible to reject noise and ambiguous repeated notes. Return estimated offset, confidence and diagnostics. If audio is too quiet or the estimate is ambiguous, prompt manual adjustment. Never time-stretch or infer missing music; verify against sample data. Waveform display may use a decimated envelope.

## Playback and renderer

Use an audio-clock anchored transport (not requestAnimationFrame as the clock); preview reads current musical time from transport. Handle pause/resume, seeking, audio-context user gesture restrictions and file replacement. A pure renderFrame(time, model, settings, surface) draws keys, visible notes and highlights. Map pitch accurately, draw black keys over whites, make velocity/sustain behavior explicit, and use time-window indexing to avoid scanning large files per frame. Use the same render path for preview and export, with independent resolution.

## Export proof of concept (early gate)

Probe VideoEncoder/AudioEncoder and actual H.264/AAC configuration plus muxer support rather than checking user agent. Evaluate using Mediabunny input/output APIs versus explicit WebCodecs encoding and muxing. Render frames at exact timestamps on a canvas; encode audio with aligned samples, silence padding and the intended duration. Respect encoder backpressure, release VideoFrame/AudioData and other resources, do not retain all decoded/encoded frames, and report progress/cancellation. Use workers and streaming output if supported and justified. Preserve quality through sensible bitrates; MP4 AAC may require lossy re-encoding, so do not claim bit-exact source audio.

Test a tiny synthetic file first, then a multi-minute stereo recording and memory on iPad. Validate actual downloaded MP4 duration, streams, timestamps and playback. Unsupported configurations need an honest message or a documented alternative; do not silently screen-record or send recordings to a server.

## Deployment and privacy

Static build, HTTPS hosting (GitHub Pages or another approved static host), no backend. Bundled assets must be licensed. No remote media processing or telemetry; dependencies and optional samples should not disclose user content. If static hosting or cross-origin isolation creates browser-specific constraints, document them and keep the first deployment simple.

## Open decisions

- Exact demux/mux implementation and supported codec combinations.
- Supported minimum OS/browser versions, tested limits and fallback.
- Synthesized piano sample/source license and playback approach.
- Memory/output streaming strategy and appropriate export defaults.
- Hosting target after proof of concept.

## M2 implementation

A small bounded SMF reader handles formats 0 and 1 directly to preserve raw ticks, channel, track, velocity, CC64 and tempo values with explicit validation. It skips unrelated events and rejects SMPTE timing. Events are merged by tick before integrating seconds, starting at 500,000 microseconds per quarter. Repeated notes pair FIFO within each track, channel and pitch. Unmatched releases are ignored. The UI limits bytes and retained event count to bound synchronous parsing on the main thread. These are provisional guardrails, not measured device capacities.

Canvas frames use a three-second lookahead and blocks of 128 notes indexed by earliest start and latest release. Velocity controls opacity. Highlights end on note release, regardless of pedal. Silent preview ends at the last visible release and reads absolute elapsed time from performance.now(). M3 should replace this temporary clock with the shared audio transport. Tests use synthetic isolated events defined in tests/fixture.ts.
