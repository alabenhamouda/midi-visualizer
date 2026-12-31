# Testing strategy

## Automated

- Unit: SMF tempo changes, overlapping notes and chords, velocity, sustain events, invalid files, keyboard geometry, out-of-range pitches, time-to-pixel mapping, deterministic frame calculations.
- Timeline: positive and negative offsets, first note not at MIDI zero, leading silence, tail, seek/pause/resume and end conditions. Example: first MIDI note at 0.3 s, first audio peak at 0.8 s → offset +0.5 s; at MIDI time 0.3 s read source audio at 0.8 s.
- Synchronization: synthetic impulses/short original piano-like tones with known offsets, noise, silence, low levels, repeated attacks, and incomplete recordings. Aim for within 20 ms for clean fixtures; ambiguous data must not report false high confidence. Manual fine adjustment should resolve uncertain estimates.
- Export: small deterministic original fixture; verify video and audio tracks, dimensions, frame count/timing, duration and expected note/attack alignment. Aim for sync within one output frame plus measured codec delay; investigate deviations rather than masking them.
- Browser end-to-end: import matching fixtures, adjust offset, play/seek, change settings, export/download, cancel and recover from unsupported media. Record exactly what is actually tested. No personal recordings in public test fixtures.
- CI: locked dependency install, formatting check, lint, strict typecheck, unit tests and build; add browser tests as suitable. Pin runtime and use repeatable commands.

## Browser/device matrix

Test current stable Chromium desktop, Firefox desktop and Safari/WebKit where available. Playwright WebKit is useful but not equivalent to real Safari on an iPad. Runtime probe the actual codecs, and distinguish supported preview from supported MP4 export. Test real iPad Safari early, including orientation/resize, user-gesture audio unlock, file picker, download/share, backgrounding, memory pressure and completion of a multi-minute export. Document device/OS/browser versions, settings, outcome and playback tool.

## Performance checks

Run a small synthetic case, a 3–5 minute representative MIDI/audio pair and a complex note-dense case. Observe export elapsed time, memory, UI responsiveness, cancel behavior and repeat exports. Set feasible resolution/FPS limits using evidence from the spike. Avoid asserting arbitrary speed guarantees.

## Privacy and licensing

Confirm imported media remains local (inspect requests during the workflow). Use generated test fixtures with simple isolated tones/notes, or material with documented appropriate rights. Never bundle personal MIDI/audio recordings, copyrighted songs or unlicensed piano samples. Verify third-party notices and licenses.

## Manual acceptance

On at least one supported desktop and target iPad device if possible, verify first and last note align with recorded attacks, natural audio tail is preserved, keyboard matches MIDI pitches, video plays in a separate media player, and sync does not drift through the performance.
