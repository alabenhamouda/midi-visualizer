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

Planning and technical validation. The application is not implemented yet; browser export capability and iPad compatibility must be validated before we commit to an implementation.

## Documentation

- [Product specification](docs/PRODUCT.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Testing and acceptance criteria](docs/TESTING.md)
- [First Codex task](docs/CODEX-BOOTSTRAP.md)
- [Development agent instructions](AGENTS.md)

## License

MIT. See [LICENSE](LICENSE). Third-party software, samples and media retain their respective licenses.
