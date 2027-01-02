import type { Note } from "../domain/note";
type Event = {
  tick: number;
  track: number;
  channel: number;
  kind: "tempo" | "on" | "off" | "pedal";
  value: number;
  pitch: number;
};

function requireValid(
  valid: boolean,
  message = "Invalid or truncated MIDI file.",
): asserts valid {
  if (!valid) throw Error(message);
}

// A bounded reader keeps malformed event lengths inside their track.
function reader(bytes: Uint8Array) {
  let pos = 0;
  function byte() {
    requireValid(pos < bytes.length);
    return bytes[pos++];
  }
  function number(count: number) {
    let n = 0;
    while (count--) n = n * 256 + byte();
    return n;
  }
  function take(size: number) {
    requireValid(pos + size <= bytes.length);
    pos += size;
    return bytes.subarray(pos - size, pos);
  }
  function delta() {
    let n = 0;
    for (let i = 0; i < 4; i++) {
      const b = byte();
      n = n * 128 + (b & 127);
      if (b < 128) return n;
    }
    throw Error("Invalid MIDI variable length.");
  }
  return { byte, number, take, delta, done: () => pos === bytes.length };
}

function readTrack(bytes: Uint8Array, track: number, events: Event[]) {
  const r = reader(bytes);
  let tick = 0,
    status = 0;
  while (!r.done()) {
    requireValid(
      events.length < 250000,
      "Preview supports fewer than 250,000 note, tempo and pedal events.",
    );
    tick += r.delta();
    let first = r.byte();
    if (first === 255) {
      status = 0;
      const type = r.byte();
      const data = r.take(r.delta());
      if (type === 47) {
        requireValid(data.length === 0 && r.done());
        return;
      }
      if (type === 81) {
        requireValid(data.length === 3);
        const value = reader(data).number(3);
        requireValid(value > 0);
        events.push({
          tick,
          track,
          kind: "tempo",
          value,
          channel: 0,
          pitch: 0,
        });
      }
      continue;
    }
    if (first === 240 || first === 247) {
      status = 0;
      r.take(r.delta());
      continue;
    }
    if (first >= 128) {
      status = first;
      first = r.byte();
    }
    requireValid(status >= 128 && status < 240 && first < 128);
    const command = status >> 4;
    if (command === 12 || command === 13) continue;
    const value = r.byte();
    requireValid(value < 128);
    const base = { tick, track, channel: status & 15, pitch: first, value };
    if (command === 8 || command === 9)
      events.push({ ...base, kind: command === 9 && value ? "on" : "off" });
    if (command === 11 && first === 64) events.push({ ...base, kind: "pedal" });
  }
  throw Error("Missing end of MIDI track.");
}

export function parseMidi(bytes: Uint8Array) {
  const r = reader(bytes);
  requireValid(r.number(4) === 0x4d546864 && r.number(4) === 6);
  const format = r.number(2),
    tracks = r.number(2),
    ppq = r.number(2);
  requireValid(
    (format === 0 && tracks === 1) || (format === 1 && tracks > 0),
    "Choose a format 0 or 1 MIDI file.",
  );
  requireValid(
    ppq > 0 && ppq < 32768,
    "Only pulses-per-quarter MIDI timing is supported.",
  );
  const events: Event[] = [];
  for (let track = 0; track < tracks; track++) {
    requireValid(r.number(4) === 0x4d54726b);
    readTrack(r.take(r.number(4)), track, events);
  }
  requireValid(r.done());
  events.sort((a, b) => a.tick - b.tick);
  let last = 0,
    time = 0,
    tempo = 500000,
    duration = 0,
    hidden = 0;
  const tempos = [{ tick: 0, time: 0, tempo }];
  const pedals: {
    track: number;
    channel: number;
    tick: number;
    time: number;
    value: number;
  }[] = [];
  const notes: Note[] = [];
  const active = new Map<number, { items: Note[]; head: number }>();
  for (const event of events) {
    const { tick, track, channel, pitch, value, kind } = event;
    time += ((tick - last) * tempo) / (ppq * 1e6);
    last = tick;
    if (kind === "tempo") {
      tempo = value;
      tempos.push({ tick, time, tempo });
    } else if (kind === "pedal") {
      pedals.push({ track, channel, tick, time, value });
    } else {
      const key = (track * 16 + channel) * 128 + pitch;
      const queue = active.get(key) ?? { items: [], head: 0 };
      if (kind === "on") {
        const note = {
          track,
          channel,
          pitch,
          velocity: value,
          start: time,
          end: time,
          tick,
          endTick: tick,
        };
        notes.push(note);
        if (pitch < 21 || pitch > 108) hidden++;
        queue.items.push(note);
        active.set(key, queue);
      } else if (queue.head < queue.items.length) {
        const note = queue.items[queue.head++];
        note.end = time;
        note.endTick = tick;
        if (pitch >= 21 && pitch <= 108 && time > note.start) duration = time;
        if (queue.head === queue.items.length) active.delete(key);
      }
    }
  }
  requireValid(!active.size, "MIDI contains notes without a release.");
  requireValid(
    notes.length > hidden && duration > 0,
    "No playable piano notes found.",
  );
  return { format, ppq, notes, tempos, pedals, duration, hidden };
}
