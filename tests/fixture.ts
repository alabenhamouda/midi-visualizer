// Original isolated test events, 100 ticks per quarter.
export function midi(...tracks: number[][]) {
  return Uint8Array.from([
    77,
    84,
    104,
    100,
    0,
    0,
    0,
    6,
    0,
    tracks.length === 1 ? 0 : 1,
    0,
    tracks.length,
    0,
    100,
    ...tracks.flatMap((track) => [
      77,
      84,
      114,
      107,
      0,
      0,
      0,
      track.length + 4,
      ...track,
      0,
      255,
      47,
      0,
    ]),
  ]);
}
export const single = midi([0, 144, 60, 100, 0x83, 16, 128, 60, 0]);
