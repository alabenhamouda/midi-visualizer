# Product specification

## Vision

A privacy-first, browser-based piano video editor for creating shareable falling-note videos with high-quality sound from the user's own piano. It is an open-source project, not a clone of an existing product.

## Primary workflow

1. Record MIDI on a digital piano.
2. Replay exactly that MIDI through the piano and record its audio to WAV or MP3.
3. Import the MIDI and audio into the editor; either can include leading silence.
4. Align the first audible attack with the corresponding MIDI note automatically. Allow manual adjustment and auditioning.
5. Preview falling notes, the illuminated keyboard and recorded sound.
6. Customize colors and export a synchronized video.

The audio and MIDI describe the same performance. The alignment model assumes a constant time offset, not different interpretations or tempo changes between recordings.

## MVP

- Standard MIDI files (SMF format 0 and 1); retain tempo map, note pitch, onset, duration, velocity and sustain events. Validate malformed files and unsupported pitches or formats.
- Accurate full 88-key keyboard (MIDI pitches 21–108), falling notes and key highlights. Gracefully handle notes outside this range.
- Play/pause, seek, time display, timeline, waveform and responsive preview. Importing custom audio replaces rather than layers over synthesized sound.
- Optional MIDI-only synthesized piano playback, subject to legally distributable samples or original synthesis.
- WAV and MP3 import; decode supported media with clear errors. Keep original signal and stereo channels where practical.
- Automatic initial-offset estimation from note attacks, with confidence/uncertainty; manual adjustment in milliseconds, including reset and re-run detection. Do not silently time-stretch recordings.
- Adjustable note colors and falling speed. Include configurable visual lead-in and preserve the recording's audible tail after the last note.
- Frame-accurate MP4 export targeting 1920×1080 at 30/60 FPS on supported devices, with progress, cancel and clear capability/error feedback. Exact feasible settings depend on technical validation.
- Desktop and iPad-responsive editor; target Safari/iPadOS but do not promise all codecs or devices.
- Entirely local processing; no accounts, server uploads or database.

## Interface

A large 16:9 preview, playback/timeline controls below, an import/sync/settings panel, and an export action. Narrow widths may use tabs or collapsible panels. Show empty, loading, error, running and completion states. Do not present nonfunctional actions as working.

## Not in the MVP

Complex performance matching, dynamic time warping, automatic transcription, editing MIDI notes, audio effects, particles, 4K or vertical export, accounts, cloud storage, monetization, and native mobile apps.

## Acceptance

A user can import a matching pair, correct the recording start offset, preview audio and visuals together, and save a playable video whose note hits match the audio. The application never sends imported files to a server. See TESTING.md for measurable checks.
