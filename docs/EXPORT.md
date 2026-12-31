# M1 export investigation

After `npm ci`, `CHROMIUM_PATH=/usr/bin/chromium npm run smoke` on Debian 13 headless Chromium 156.0.8078.79 reported the following from WebCodecs on localhost.

| Encoder | Configuration                        | isConfigSupported |
| ------- | ------------------------------------ | ----------------- |
| H.264   | avc1.42001f, 640×360, 30 fps, 1 Mbps | true              |
| AAC-LC  | mp4a.40.2, stereo, 48 kHz, 128 kbps  | false             |

The smoke suite reports capabilities without requiring particular codecs. This browser lacks the requested native AAC path. No encoding, muxing, download or playback was attempted. Firefox, WebKit and physical iPad Safari remain untested.

## Decision

[WebCodecs](https://github.com/w3c/webcodecs/blob/main/index.src.html) provides configuration checks and encoded chunks. Direct integration requires microsecond timestamps, queue management, frame cleanup and a separate container writer. Prefer a small trial of [Mediabunny's writing API](https://github.com/Vanilagy/mediabunny/blob/main/docs/guide/writing-media-files.md) to handle encoding and MP4 muxing together. A muxer alone cannot supply an unavailable native encoder. Defer adding Mediabunny (npm 1.66.8, MPL-2.0) until the trial and review distribution notices and source obligations then. React, React DOM and scheduler use MIT licenses.

## Trial protocol and follow-up

1. On a browser passing both probes, check muxer support and start an Mp4OutputFormat output with a BufferTarget for this tiny case only. Report missing codecs and handle initialization or encoding failures cleanly.
2. Generate 60 canvas frames with flashes at frames 15 and 45. Await CanvasSource writes at index / 30 seconds. Feed two seconds of original stereo PCM with short clicks at samples 24000 and 72000 via AudioBufferSource. Finalize and download locally. Repeat with a +0.5 s source offset and equivalently delayed source clicks to verify trimming.
3. Inspect streams, presentation timestamps, dimensions, frame count and two-second duration with ffprobe. Decode to measure both click-to-flash errors within one frame plus separately measured AAC delay. Verify independent playback and record browser, OS and player versions.
4. Repeat on physical iPad Safari including save/share and backgrounding. Before adopting production settings measure peak memory and drift over 3–5 minutes at 1080p, assess streaming output, backpressure and cancellation. A buffered two-second success cannot establish those limits.

## M1 desktop results

Run `npm run dev` and open `/spike.html` to generate, play or download each synthetic fixture. This separate development page is excluded from the production build. It draws a moving marker and flashes, and generates isolated 1 kHz decaying clicks from a formula in src/export/trial.ts. No external media or uploads are involved.

The native AAC limitation above justified testing the small AAC-only WebAssembly fallback from @mediabunny/aac-encoder. Both packages are development dependencies at 1.66.8 (MPL-2.0). The extension includes FFmpeg code under LGPL-2.1-or-later. See the [package build instructions and provenance](https://github.com/Vanilagy/mediabunny/tree/main/packages/aac-encoder). Review notices, corresponding sources, replacement/relinking and codec licensing before distributing a production fallback.

After `CHROMIUM_PATH=/usr/bin/chromium npm run smoke`, run `python3 tests/verify_export.py` with FFmpeg and ffprobe installed. The verifier requires both downloads. On browsers without AVC the download test skips and verification is unavailable.

On the same Chromium configuration both software AAC downloads passed. Each started at zero with 60 H.264 frames at 640×360 and 30 fps (2.000 s), and stereo 48 kHz AAC (2.005333 s). The 5.33 ms audio overhang needs consideration for exact end trimming. Decoded flashes occurred at frames 15 and 45. The first absolute mono amplitude above 0.1 occurred at samples 24002 and 72002 in both files, 0.042 ms after each flash. The original waveform also crosses that threshold two samples after onset, so no additional delay was observed at this threshold. FFplay 7.1.5 completed headless playback with dummy audio and video drivers. Audible playback and visual inspection on hardware remain unverified.

Next, repeat on physical iPad Safari and a native AAC desktop browser. Capture device details, memory and download behavior before choosing a production encoder. The trial buffers the complete file and has no progress or cancellation UI.
