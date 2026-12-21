// Makes the sounds around you with the browser's sound tools (Web Audio):
// no sound files, every sound is built from simple waves and noise, so it is
// all original to Ternissa. The rules (what plays, how loud, when) are in
// ambience.ts; this file only turns them into sound.
//
// Browsers only allow sound after a key press or click, so nothing starts
// before `start()` is called.

import {
  BIRD_WAIT,
  CRICKET_WAIT,
  PAGE_WAIT,
  birdChirp,
  waitBetween,
  type AmbientLevels,
  type Surface,
} from "./ambience";

const MASTER = 0.5; // the loudness of all these sounds together
const SMOOTH = 0.8; // seconds to fade between levels (day to night, inside to outside)

// How each floor sounds: a short burst of noise shaped by a filter, and for
// hard floors a soft low knock.
const STEPS: Record<Surface, { filter: BiquadFilterType; freq: number; q: number; ms: number; volume: number; knock: number }> = {
  wood: { filter: "bandpass", freq: 700, q: 1.2, ms: 70, volume: 0.35, knock: 0.25 },
  stone: { filter: "highpass", freq: 1800, q: 0.7, ms: 45, volume: 0.3, knock: 0.12 },
  grass: { filter: "bandpass", freq: 3200, q: 0.6, ms: 110, volume: 0.22, knock: 0 },
  dirt: { filter: "lowpass", freq: 1400, q: 0.8, ms: 90, volume: 0.3, knock: 0.05 },
  carpet: { filter: "lowpass", freq: 450, q: 0.5, ms: 80, volume: 0.25, knock: 0.04 },
  dance: { filter: "bandpass", freq: 1100, q: 2, ms: 55, volume: 0.3, knock: 0.2 },
};

export class SoundEngine {
  private audio: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private levels: AmbientLevels = { birds: 0, crickets: 0, pages: 0 };
  private on = true; // the Sound button
  private hushed = false; // a song plays in the Listening Room
  private timers: number[] = [];

  // Call on the first key press or click.
  start(): void {
    if (this.audio) {
      void this.audio.resume();
      return;
    }
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return; // a very old browser: no sounds, the game still works
    this.audio = new Context();
    this.master = this.audio.createGain();
    this.master.gain.value = this.loudness();
    this.master.connect(this.audio.destination);
    this.noise = this.makeNoise();
    this.loop(() => this.levels.birds, BIRD_WAIT, () => this.bird());
    this.loop(() => this.levels.crickets, CRICKET_WAIT, () => this.cricket());
    this.loop(() => this.levels.pages, PAGE_WAIT, () => this.page());
  }

  // The Sound button (together with the music).
  setOn(on: boolean): void {
    this.on = on;
    this.fadeMaster();
  }

  // Quiet while a song plays in the Listening Room.
  setHushed(hushed: boolean): void {
    this.hushed = hushed;
    this.fadeMaster();
  }

  // How loud birds, crickets and pages are now (see ambientLevels).
  setLevels(levels: AmbientLevels): void {
    this.levels = levels;
  }

  // One footstep on a floor.
  footstep(surface: Surface): void {
    const audio = this.audio;
    if (!audio || !this.master || !this.noise || this.loudness() === 0) return;
    const step = STEPS[surface];
    const now = audio.currentTime;
    const seconds = step.ms / 1000;
    const source = audio.createBufferSource();
    source.buffer = this.noise;
    source.playbackRate.value = 0.9 + Math.random() * 0.2; // no two steps the same
    const filter = audio.createBiquadFilter();
    filter.type = step.filter;
    filter.frequency.value = step.freq * (0.9 + Math.random() * 0.2);
    filter.Q.value = step.q;
    const gain = this.envelope(now, seconds, step.volume);
    source.connect(filter).connect(gain).connect(this.master);
    source.start(now, Math.random() * 1.5, seconds + 0.05);

    if (step.knock > 0) {
      const knock = audio.createOscillator();
      knock.frequency.setValueAtTime(150, now);
      knock.frequency.exponentialRampToValueAtTime(70, now + 0.06);
      const knockGain = this.envelope(now, 0.07, step.knock);
      knock.connect(knockGain).connect(this.master);
      knock.start(now);
      knock.stop(now + 0.1);
    }
  }

  // ---------- The background sounds ----------

  // Plays `make` again and again with random waits, when its level is above 0.
  private loop(level: () => number, wait: readonly [number, number], make: (volume: number) => void): void {
    const next = () => {
      const volume = level();
      if (volume > 0.02 && this.loudness() > 0) make(volume);
      this.timers.push(window.setTimeout(next, waitBetween(wait, Math.random())));
    };
    this.timers.push(window.setTimeout(next, waitBetween(wait, Math.random())));
  }

  // A bird: a few quick rising whistles, somewhere to the left or right.
  private bird(volume = this.levels.birds): void {
    const audio = this.audio;
    if (!audio || !this.master) return;
    const chirp = birdChirp(Math.random);
    const pan = audio.createStereoPanner();
    pan.pan.value = chirp.pan;
    pan.connect(this.master);
    let at = audio.currentTime;
    for (let i = 0; i < chirp.notes; i++) {
      const seconds = chirp.noteMs / 1000;
      const whistle = audio.createOscillator();
      whistle.type = "sine";
      whistle.frequency.setValueAtTime(chirp.from, at);
      whistle.frequency.exponentialRampToValueAtTime(chirp.to, at + seconds);
      const gain = this.envelope(at, seconds, 0.07 * volume);
      whistle.connect(gain).connect(pan);
      whistle.start(at);
      whistle.stop(at + seconds + 0.02);
      at += seconds + chirp.gapMs / 1000;
    }
  }

  // A cricket: a fast trill of tiny high pulses.
  private cricket(volume = this.levels.crickets): void {
    const audio = this.audio;
    if (!audio || !this.master) return;
    const pan = audio.createStereoPanner();
    pan.pan.value = Math.random() * 1.4 - 0.7;
    pan.connect(this.master);
    const pitch = 4200 + Math.random() * 600;
    const pulses = 3 + Math.floor(Math.random() * 3);
    let at = audio.currentTime;
    for (let i = 0; i < pulses; i++) {
      const tone = audio.createOscillator();
      tone.frequency.value = pitch;
      const gain = this.envelope(at, 0.025, 0.035 * volume);
      tone.connect(gain).connect(pan);
      tone.start(at);
      tone.stop(at + 0.04);
      at += 0.045;
    }
  }

  // A page turning: a soft paper swish that rises.
  private page(volume = this.levels.pages): void {
    const audio = this.audio;
    if (!audio || !this.master || !this.noise) return;
    const now = audio.currentTime;
    const source = audio.createBufferSource();
    source.buffer = this.noise;
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(5000, now + 0.28);
    const gain = this.envelope(now, 0.3, 0.12 * volume);
    source.connect(filter).connect(gain).connect(this.master);
    source.start(now, Math.random(), 0.35);
  }

  // ---------- Helpers ----------

  // A gain that rises quickly and fades out over `seconds`.
  private envelope(at: number, seconds: number, peak: number): GainNode {
    const gain = this.audio!.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + Math.min(0.01, seconds / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    return gain;
  }

  // Two seconds of soft random noise, reused for steps and pages.
  private makeNoise(): AudioBuffer {
    const audio = this.audio!;
    const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private loudness(): number {
    return this.on && !this.hushed ? MASTER : 0;
  }

  private fadeMaster(): void {
    if (!this.audio || !this.master) return;
    this.master.gain.setTargetAtTime(this.loudness(), this.audio.currentTime, SMOOTH / 3);
  }
}
