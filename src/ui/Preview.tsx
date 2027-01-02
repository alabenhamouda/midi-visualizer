import { useEffect, useRef, useState } from "react";
import { draw, indexNotes } from "../render/piano";

export function Preview({
  index,
  duration,
}: {
  index: ReturnType<typeof indexNotes>;
  duration: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [time, setTime] = useState(0);
  const [anchor, setAnchor] = useState<number | null>(null);
  useEffect(() => {
    if (anchor === null) return;
    const started = anchor;
    let id: number;
    function tick() {
      const now = (performance.now() - started) / 1000;
      setTime(Math.min(duration, now));
      if (now >= duration) setAnchor(null);
      else id = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(id);
  }, [anchor, duration]);
  useEffect(() => {
    draw(canvas.current!.getContext("2d")!, index, time);
  }, [time, index]);
  return (
    <>
      <canvas
        ref={canvas}
        width="1920"
        height="1080"
        aria-label="Silent 88-key piano preview"
      />
      <footer>
        <button
          onClick={() =>
            setAnchor(
              anchor === null
                ? performance.now() - (time >= duration ? 0 : time * 1000)
                : null,
            )
          }
        >
          {anchor === null ? "Play" : "Pause"}
        </button>
        {time.toFixed(2)}s
        <input
          type="range"
          aria-label="Preview time"
          min="0"
          max={duration}
          step="any"
          value={time}
          onChange={(e) => {
            const value = e.currentTarget.valueAsNumber;
            setTime(value);
            if (anchor !== null) setAnchor(performance.now() - value * 1000);
          }}
        />
        {duration.toFixed(2)}s
      </footer>
    </>
  );
}
