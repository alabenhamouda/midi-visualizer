# MIDI Visualizer

An open-source, browser-based piano video editor that turns a MIDI performance into an animated piano-roll video synchronized with your own audio recording.

## What we are building

- Import MIDI and optionally a matching WAV or MP3 recording.
- Preview falling notes over an accurate 88-key piano keyboard.
- Automatically estimate the recording's initial offset, with manual fine adjustment.
- Customize colors and preview the result.
- Export a synchronized MP4 without uploading your music.

The primary workflow is recording MIDI from a digital piano, playing that same MIDI back through the instrument, and recording its audio. The note timing is shared; only the initial offset should normally need adjustment.

## Project status

M0 provides a responsive empty editor shell. The keyboard is decorative. Import, playback and export are disabled. See the [export investigation](docs/EXPORT.md) for codec results and the next milestone.
For the M1 synthetic MP4 trial, open `/spike.html` on the development server. See [trial results and verification](docs/EXPORT.md#m1-desktop-results).

## Local development

Use Node.js 24.22.3 (see .nvmrc) with npm 11.19.1. Run `npm ci`, then `npm run dev` and open the local URL printed by Vite.

- `npm run check` runs `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` (static output in dist/).
- `npm run format` applies Prettier.
- Run `npx playwright install --with-deps chromium` once, then `npm run smoke`. Alternatively set CHROMIUM_PATH to an installed Chromium executable.

## Documentation

- [Product specification](docs/PRODUCT.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Testing and acceptance criteria](docs/TESTING.md)
- [First Codex task](docs/CODEX-BOOTSTRAP.md)
- [Development agent instructions](AGENTS.md)

## License

MIT. See [LICENSE](LICENSE). Third-party software, samples and media retain their respective licenses.
