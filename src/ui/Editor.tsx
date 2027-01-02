import { useState, useRef } from "react";
import { parseMidi } from "../midi/parse";
import { indexNotes } from "../render/piano";
import { Preview } from "./Preview";

export function Editor() {
  const input = useRef<HTMLInputElement>(null);
  const [project, setProject] = useState<{
    name: string;
    index: ReturnType<typeof indexNotes>;
    duration: number;
    hidden: number;
    count: number;
    id: number;
  }>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function load(file: File) {
    setLoading(true);
    setError("");
    try {
      if (file.size > 8 * 1024 * 1024)
        throw Error("Choose a MIDI file up to 8 MiB.");
      const { notes, duration, hidden } = parseMidi(
        new Uint8Array(await file.arrayBuffer()),
      );
      setProject({
        name: file.name,
        index: indexNotes(notes),
        duration,
        hidden,
        count: notes.length,
        id: (project?.id ?? 0) + 1,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read MIDI file.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header>
        <strong>
          <span aria-hidden="true">▮▥</span> MIDI Visualizer
        </strong>
        <button disabled>Export MP4 ↗</button>
      </header>
      <main>
        <section aria-label="Preview">
          {project ? (
            <Preview key={project.id} {...project} />
          ) : (
            <>
              <div className="screen">
                <small>PREVIEW</small>
                <svg
                  aria-hidden="true"
                  width="92"
                  height="66"
                  viewBox="0 0 92 66"
                  fill="currentColor"
                >
                  <rect x="4" y="34" width="17" height="28" rx="4" />
                  <rect x="26" y="12" width="17" height="34" rx="4" />
                  <rect x="48" y="26" width="17" height="29" rx="4" />
                  <rect x="70" y="1" width="17" height="21" rx="4" />
                </svg>
                <h1>No performance loaded</h1>
                <p>Your piano roll will appear here.</p>
                <div aria-hidden="true" className="keys" />
              </div>
              <footer>
                <button disabled aria-label="Play">
                  ▶
                </button>
                00:00
                <div className="track" />
                00:00
              </footer>
            </>
          )}
        </section>
        <aside>
          <h2>Project</h2>
          <p>Silent MIDI preview. Audio and export are unavailable.</p>
          <h3>Source files</h3>
          <input
            hidden
            ref={input}
            type="file"
            accept=".mid,.midi,audio/midi"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void load(file);
            }}
          />
          <button disabled={loading} onClick={() => input.current?.click()}>
            {loading
              ? "Reading…"
              : project
                ? "Replace MIDI"
                : "＋ MIDI performance"}
          </button>
          {error && <p role="alert">{error}</p>}
          {project && (
            <p role="status">
              {project.name} · {project.count} notes{" "}
              {project.hidden > 0 &&
                " · " + project.hidden + " outside piano range"}
            </p>
          )}
          <button disabled>＋ Audio recording</button>
          <details>
            <summary>Synchronization</summary>
            <p>Audio offset adjustments are planned for matching recordings.</p>
          </details>
          <details>
            <summary>Appearance</summary>
            <p>Note colors and falling speed will be adjustable.</p>
          </details>
        </aside>
      </main>
    </>
  );
}
