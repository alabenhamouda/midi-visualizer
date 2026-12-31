# M1 export investigation

After `npm ci`, `CHROMIUM_PATH=/usr/bin/chromium npm run smoke` on Debian 13 headless Chromium 156.0.8078.79 reported the following from WebCodecs on localhost.

| Encoder | Configuration                        | isConfigSupported |
| ------- | ------------------------------------ | ----------------- |
| H.264   | avc1.42001f, 640×360, 30 fps, 1 Mbps | true              |
| AAC-LC  | mp4a.40.2, stereo, 48 kHz, 128 kbps  | false             |

The smoke suite reports capabilities without requiring particular codecs. This browser lacks the requested native AAC path. No encoding, muxing, download or playback was attempted. Firefox, WebKit and physical iPad Safari remain untested.

## Decision

[WebCodecs](https://github.com/w3c/webcodecs/blob/main/index.src.html) provides configuration checks and encoded chunks. Direct integration requires microsecond timestamps, queue management, frame cleanup and a separate container writer. Prefer a small trial of [Mediabunny's writing API](https://github.com/Vanilagy/mediabunny/blob/main/docs/guide/writing-media-files.md) to handle encoding and MP4 muxing together. A muxer alone cannot supply an unavailable native encoder. Defer adding Mediabunny (npm 1.66.8, MPL-2.0) until the trial and review distribution notices and source obligations then. React, React DOM and scheduler use MIT licenses.

## Next PR acceptance criteria

1. On a browser passing both probes, check muxer support and start an Mp4OutputFormat output with a BufferTarget for this tiny case only. Report missing codecs and handle initialization or encoding failures cleanly.
2. Generate 60 canvas frames with flashes at frames 15 and 45. Await CanvasSource writes at index / 30 seconds. Feed two seconds of original stereo PCM with short clicks at samples 24000 and 72000 via AudioBufferSource. Finalize and download locally. Repeat with a +0.5 s source offset and equivalently delayed source clicks to verify trimming.
3. Inspect streams, presentation timestamps, dimensions, frame count and two-second duration with ffprobe. Decode to measure both click-to-flash errors within one frame plus separately measured AAC delay. Verify independent playback and record browser, OS and player versions.
4. Repeat on physical iPad Safari including save/share and backgrounding. Before adopting production settings measure peak memory and drift over 3–5 minutes at 1080p, assess streaming output, backpressure and cancellation. A buffered two-second success cannot establish those limits.
