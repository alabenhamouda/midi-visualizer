# Development instructions

## Source of truth

Read docs/PRODUCT.md, docs/ARCHITECTURE.md, docs/ROADMAP.md and docs/TESTING.md before implementing features. Follow the first task in docs/CODEX-BOOTSTRAP.md when bootstrapping the application. When a decision changes, document why; do not silently expand the agreed MVP.

## Engineering principles

- Build incrementally with strict TypeScript and small reviewable changes. Prefer straightforward code and composition to premature abstractions.
- Keep domain logic, MIDI parsing, synchronization, timeline, audio, renderer and export independent of React. UI orchestrates those modules.
- One timeline governs preview, seek and export. Render each frame deterministically from the time and configuration, not from accumulated animation state.
- Keep user music local. No analytics, telemetry, backend, authentication, or media upload in the MVP. Never commit user recordings, secrets, or protected music/sample assets. Use synthetic, original or appropriately licensed fixtures and record their provenance.
- Respect the existing MIT license; verify dependency and asset licensing separately.
- Be explicit about unsupported codecs and devices. Check capabilities at runtime and never assert that Safari or iPad works solely because a Chromium test passed.
- Use accessible controls, keyboard navigation and a touch-friendly layout; do not clone proprietary visualizer interfaces.

## Quality gates

Use a lockfile, documented runtime version, lint, formatting checks, TypeScript checks, unit tests and a production build. Configure GitHub Actions for repeatable CI. Add targeted browser integration tests for critical workflows, mocked only where necessary. Test error and cancellation paths. Never weaken a test to hide a failure.

## Workflow

Inspect the repository and current branch. Make focused changes on a feature branch, do not merge to main without explicit authorization, and avoid unrelated changes. Run checks, report the exact commands and their outcomes (including skipped checks), and explain remaining risks. Update docs whenever behavior or architecture changes.
