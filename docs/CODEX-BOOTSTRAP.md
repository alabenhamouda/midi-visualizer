# First Codex task

Use this as the initial implementation task after the documentation has been reviewed and merged.

> Read AGENTS.md and all docs/*.md, then inspect the repository. Implement only M0 (bootstrap) and prepare or perform a minimal M1 technical spike if feasible within a focused change. Do not build the complete editor yet.
>
> Initialize React + strict TypeScript + Vite, install a minimal dependency set, lock dependencies, add documented runtime and scripts, lint/format/check/test/build tooling, basic CI via GitHub Actions, and a minimal responsive editor shell. Add a small deterministic unit test and basic smoke test. Keep modules organized according to the proposed architecture without introducing unnecessary framework layers.
>
> Investigate the browser MP4 export pipeline using current official documentation and tested capability probes. Evaluate WebCodecs and Mediabunny for synchronizing a short synthetic visual track with original test audio. If implementing the spike, generate a tiny original fixture, produce an actual downloadable MP4 where the environment supports it, validate timing/streams, and explicitly report what cannot be tested. No screenshot/real-time recording workaround, uploads, or unlicensed assets.
>
> Record decisions and unresolved risks, especially iPad Safari, codec support, memory and audio alignment. If the spike requires substantial separate work, propose its narrowly scoped follow-up and acceptance criteria. Run all available quality checks and report exact outcomes, including unavailable capabilities. Create a reviewable feature branch/pull request; do not merge directly into main.
>
> Stop after bootstrap and the bounded spike or spike plan, and recommend the next task.

## Expected deliverables

- A reproducible starter application with setup instructions and lockfile.
- Working local checks and CI configuration.
- Clear export feasibility evidence, limitations and a next step.
- No unsupported claim of iPad compatibility.
