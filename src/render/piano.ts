import type { Note } from "../domain/note";

function keyboard() {
  let white = 0;
  return Array.from({ length: 88 }, (_, i) => {
    const pitch = i + 21;
    const black = [1, 3, 6, 8, 10].includes(pitch % 12);
    return {
      pitch,
      black,
      x: black ? white - 0.31 : white++,
      width: black ? 0.62 : 1,
    };
  });
}
export const keys = keyboard();
const paintOrder = [...keys].sort((a, b) => Number(a.black) - Number(b.black));

// Each block holds a contiguous slice of the onset-sorted performance.
export function indexNotes(notes: Note[]) {
  const blocks = [];
  for (let i = 0; i < notes.length; i += 128) {
    const chunk = notes.slice(i, i + 128);
    blocks.push({
      start: chunk[0].start,
      end: Math.max(...chunk.map((n) => n.end)),
      chunk,
    });
  }
  return blocks;
}
export function frame(index: ReturnType<typeof indexNotes>, time: number) {
  const active = new Set<number>();
  const bars = [];
  for (const block of index) {
    if (block.start > time + 3) break;
    if (block.end <= time) continue;
    for (const note of block.chunk) {
      const key = keys[note.pitch - 21];
      if (!key || note.end <= time || note.start > time + 3) continue;
      if (note.start <= time) active.add(note.pitch);
      bars.push({
        key,
        top: Math.max(0, 1 - (note.end - time) / 3),
        bottom: Math.min(1, 1 - (note.start - time) / 3),
        velocity: note.velocity,
      });
    }
  }
  return { active, bars };
}

export function draw(
  ctx: CanvasRenderingContext2D,
  index: ReturnType<typeof indexNotes>,
  time: number,
) {
  const { width, height } = ctx.canvas;
  const unit = width / 52,
    line = height * 0.82;
  const { active, bars } = frame(index, time);
  ctx.fillStyle = "#11121c";
  ctx.fillRect(0, 0, width, height);
  for (const key of keys) {
    if (key.pitch % 12 === 0) {
      ctx.fillStyle = "#28283a";
      ctx.fillRect(key.x * unit, 0, 2, line);
    }
  }
  for (const { key, top, bottom, velocity } of bars) {
    ctx.globalAlpha = 0.55 + (0.45 * velocity) / 127;
    ctx.fillStyle = key.black ? "#63e4d7" : "#b49aff";
    ctx.fillRect(
      key.x * unit + 1,
      top * line,
      key.width * unit - 2,
      (bottom - top) * line,
    );
  }
  ctx.globalAlpha = 1;
  for (const key of paintOrder) {
    ctx.fillStyle = active.has(key.pitch)
      ? key.black
        ? "#63e4d7"
        : "#b49aff"
      : key.black
        ? "#171822"
        : "#ecebf5";
    ctx.fillRect(
      key.x * unit + 1,
      line,
      key.width * unit - 2,
      (height - line) * (key.black ? 0.62 : 1),
    );
  }
}
