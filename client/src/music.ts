// The background music: one song that loops forever, the same for everyone.
// The server keeps the music clock (see server/src/music.ts) and tells us,
// when we join, which second of the song is playing. We count on from there.
//
// Browsers only allow sound after the player presses a key or clicks,
// so the music starts at the first key press or click.

export interface MusicInfo {
  src: string; // where to download the song
  durationSeconds: number; // how long the song is
  position: number; // which second was playing when the server sent this
}

// If our song is more than this many seconds off, jump back on time.
export const MAX_DRIFT_SECONDS = 2;

// Which second of the song should be playing now: the second the server told
// us, plus the time since we heard it (in milliseconds). Loops at the end.
export function expectedPosition(info: MusicInfo, receivedAt: number, now: number): number {
  const since = Math.max(0, now - receivedAt) / 1000;
  return (info.position + since) % info.durationSeconds;
}

// How many seconds apart two places in the song are, the short way around
// the loop (second 1 and the last second are only a little apart).
export function drift(actual: number, expected: number, durationSeconds: number): number {
  const gap = Math.abs(actual - expected) % durationSeconds;
  return Math.min(gap, durationSeconds - gap);
}

// The invisible player. It has no picture: it only plays the sound.
export class MusicPlayer {
  private audio = new Audio();
  private info: MusicInfo | null = null;
  private receivedAt = 0;
  private wanted = false; // the player pressed a key or clicked, so we may play
  private hushed = false; // a song is playing in the Listening Room

  constructor() {
    this.audio.loop = true;
    setInterval(() => this.keepInTime(), 5000); // check now and then that we are on time
  }

  // The server told us about the music (when we join or reconnect).
  setMusic(info: MusicInfo): void {
    if (this.info?.src !== info.src) this.audio.src = info.src;
    this.info = info;
    this.receivedAt = performance.now();
    this.keepInTime(true);
    this.play();
  }

  // Call on the first key press or click.
  start(): void {
    this.wanted = true;
    this.play();
  }

  // The Music button: sound off or back on. Returns true if the sound is on.
  toggleMuted(): boolean {
    this.audio.muted = !this.audio.muted;
    return !this.audio.muted;
  }

  // Quiet while a song plays in the Listening Room, then back on time.
  setHushed(hushed: boolean): void {
    this.hushed = hushed;
    if (hushed) this.audio.pause();
    else this.play();
  }

  private play(): void {
    if (!this.wanted || this.hushed || !this.info || !this.audio.paused) return;
    this.keepInTime(true);
    // If the browser still blocks the sound, try again at the next key or click.
    this.audio.play().catch(() => {});
  }

  // Jump to the right second if we drifted too far (or always, if `force`).
  private keepInTime(force = false): void {
    if (!this.info) return;
    const expected = expectedPosition(this.info, this.receivedAt, performance.now());
    const off = drift(this.audio.currentTime, expected, this.info.durationSeconds);
    if (force || off > MAX_DRIFT_SECONDS) this.audio.currentTime = expected;
  }
}
