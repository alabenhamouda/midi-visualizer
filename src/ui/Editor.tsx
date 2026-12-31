export function Editor() {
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
        </section>
        <aside>
          <h2>Project</h2>
          <p>Early preview. Import, playback and export are unavailable.</p>
          <h3>Source files</h3>
          <button disabled>＋ MIDI performance</button>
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
