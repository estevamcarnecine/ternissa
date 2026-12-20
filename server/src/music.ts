// The background music: one song that loops forever, the same for everyone.
// The server keeps the music clock: it notes when the music started, and tells
// each new player which second of the song is playing right now. So everyone
// hears the same part of the song at the same time.
//
// The file itself lives in client/public/music/ (it is too big for git,
// see the README).
// Music: "Chill Morning" mix by Settle (settle.fm), used with permission.

export interface Music {
  src: string; // where the browser downloads the file
  durationSeconds: number; // how long the song is
}

export const MUSIC: Music = {
  src: "/music/lofi.m4a",
  durationSeconds: 4061.87,
};

// Which second of the song is playing at time `now`, if it started at
// `startedAt` (both in milliseconds). The song loops: after the last second
// it starts again from 0.
export function musicPosition(startedAt: number, now: number, durationSeconds: number): number {
  const elapsed = Math.max(0, now - startedAt) / 1000;
  return elapsed % durationSeconds;
}
