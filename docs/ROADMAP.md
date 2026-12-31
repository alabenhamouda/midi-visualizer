# Roadmap

Each milestone should be delivered as a small pull request with verifiable acceptance criteria. The initial ordering deliberately tests video export early, before expensive UI work.

| Milestone | Outcome | Completion gate |
|---|---|---|
| M0 — Bootstrap | Vite + React + TypeScript, quality tooling, CI, minimal editor shell | Clean install, typecheck, lint, unit tests and build pass |
| M1 — Export spike | Synthetic notes/animation plus original test audio to downloadable MP4 | Real output checked for streams, duration, sync and playback; documented browser capabilities and risks |
| M2 — MIDI and visualization | Import SMF, tempo-aware notes, accurate keyboard and falling notes | Parser/geometry tests and deterministic rendering |
| M3 — Shared transport | Import custom audio, play/pause/seek, waveform and manual offset | Timeline mapping tests and audible/visual sync confirmed |
| M4 — Auto sync | Estimated offset, confidence and manual correction | Attack detection passes synthetic fixtures; false/ambiguous inputs handled |
| M5 — Production export | Integrate same deterministic renderer, aligned audio and export settings | Download playable video; progress, cancel, resource cleanup and error handling |
| M6 — UI and compatibility | Responsive polish, MIDI-only playback if licensed, desktop and iPad checks | End-to-end workflow and real-device validation where available |
| M7 — First release | Static HTTPS site and release notes | CI/build clean, known limitations documented, deployment verified |

Later: vertical videos, richer themes/particles, 4K, expanded settings, optional advanced alignment. Do not begin these until MVP quality is established.

First actionable task: docs/CODEX-BOOTSTRAP.md. M0/M1 are the immediate priorities.
