import { expect, it } from "vitest";
import { parseMidi } from "../src/midi/parse";
import { frame, indexNotes, keys } from "../src/render/piano";
import { midi, single } from "./fixture";

it("applies conductor tempo changes across held notes and retains pedal timing", () => {
  const song = parseMidi(
    midi(
      [100, 255, 81, 3, 15, 66, 64],
      [0, 144, 60, 90, 100, 176, 64, 127, 100, 128, 60, 0],
    ),
  );
  expect(song.notes[0]).toMatchObject({
    pitch: 60,
    start: 0,
    end: 1.5,
    velocity: 90,
    track: 1,
    endTick: 200,
  });
  expect(song.pedals[0]).toMatchObject({ time: 0.5, value: 127 });
  expect(song.tempos[1].tempo).toBe(1000000);
});

it("pairs running-status overlaps FIFO and counts out-of-range notes", () => {
  const song = parseMidi(
    midi([
      0, 144, 60, 99, 0, 15, 80, 10, 60, 70, 10, 60, 0, 0, 15, 0, 10, 60, 0,
    ]),
  );
  expect(song.hidden).toBe(1);
  expect(song.notes.map((n) => n.endTick)).toEqual([20, 20, 30]);
  expect(frame(indexNotes(song.notes), 0).bars).toHaveLength(2);
});

it("rejects truncation, missing releases, invalid running status and unsupported timing", () => {
  for (let i = 0; i < single.length; i++)
    expect(() => parseMidi(single.slice(0, i))).toThrow();
  for (const file of [
    midi([0, 144, 60, 100]),
    midi([0, 60, 100]),
    midi([]),
    single.slice().fill(128, 12, 13),
    single.slice().fill(2, 9, 10),
  ])
    expect(() => parseMidi(file)).toThrow();
});

it("centers black keys over white boundaries from A0 through C8", () => {
  expect(keys.filter((k) => !k.black)).toHaveLength(52);
  expect(keys.filter((k) => k.black)).toHaveLength(36);
  expect(keys[0]).toMatchObject({ pitch: 21, x: 0 });
  expect(keys[87]).toMatchObject({ pitch: 108, x: 51 });
  for (const k of keys.filter((k) => k.black))
    expect(k.x + k.width / 2).toBeCloseTo(Math.round(k.x + k.width / 2));
});

it("reconstructs chords and key release deterministically after seeking", () => {
  const index = indexNotes(
    parseMidi(midi([100, 144, 60, 100, 0, 61, 90, 100, 60, 0, 0, 61, 0])).notes,
  );
  const before = frame(index, 0);
  expect(before.bars[0].bottom).toBeCloseTo(1 - 0.5 / 3);
  expect(before.active.size).toBe(0);
  expect(frame(index, 0.5).active).toEqual(new Set([60, 61]));
  expect(frame(index, 1).bars).toEqual([]);
  expect(frame(index, 0)).toEqual(before);
});
