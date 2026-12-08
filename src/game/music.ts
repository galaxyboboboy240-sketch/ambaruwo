export interface MusicTrackInfo {
  id: string;
  title: string;
  mood: string;
  bpm: number;
}

export const MUSIC_TRACKS: MusicTrackInfo[] = [
  {
    id: 'awan-pagi',
    title: 'Awan Pagi',
    mood: 'Tenang & ceria',
    bpm: 84,
  },
  {
    id: 'taman-batu',
    title: 'Taman Batu',
    mood: 'Ringan & playful',
    bpm: 92,
  },
  {
    id: 'menara-langit',
    title: 'Menara Langit',
    mood: 'Waltz melayang',
    bpm: 78,
  },
  {
    id: 'cahaya-senja',
    title: 'Cahaya Senja',
    mood: 'Hangat & epik lembut',
    bpm: 96,
  },
];

// Default track index mapped to each game level (0..4)
const LEVEL_TRACK_MAP = [0, 1, 2, 0, 3];

export function getDefaultTrackForLevel(levelIndex: number): number {
  return LEVEL_TRACK_MAP[levelIndex % LEVEL_TRACK_MAP.length] ?? 0;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface ChordBar {
  bass: number;
  pad: number[];
  arp: number[];
}

interface TrackScore {
  bpm: number;
  stepsPerBar: number; // 8 = 8th notes in 4/4, 6 = 8th notes in 3/4
  bars: ChordBar[];
  // Melody indexed by bar (wraps if shorter) -> array of MIDI notes or null (rest)
  melodyA: Array<Array<number | null>>;
  melodyB: Array<Array<number | null>>;
  leadVoice: 'kalimba' | 'marimba' | 'celesta' | 'bellpiano';
  padCutoff: number;
  softPulse: boolean;
}

const TRACK_SCORES: TrackScore[] = [
  // 0: Awan Pagi — F major (Fmaj7 - Dm9 - Bbmaj7 - C6add9)
  {
    bpm: 84,
    stepsPerBar: 8,
    padCutoff: 920,
    leadVoice: 'kalimba',
    softPulse: false,
    bars: [
      { bass: 41, pad: [53, 57, 60, 64], arp: [65, 69, 72, 76, 72, 69, 65, 69] },
      { bass: 38, pad: [50, 53, 57, 64], arp: [62, 65, 69, 72, 76, 72, 69, 65] },
      { bass: 46, pad: [58, 62, 65, 69], arp: [70, 74, 77, 81, 77, 74, 70, 74] },
      { bass: 48, pad: [55, 60, 64, 69], arp: [67, 72, 76, 79, 76, 74, 72, 67] },
      { bass: 41, pad: [53, 57, 60, 64], arp: [65, 72, 69, 76, 72, 69, 67, 65] },
      { bass: 45, pad: [52, 57, 60, 64], arp: [64, 69, 72, 76, 72, 69, 64, 69] },
      { bass: 43, pad: [55, 58, 62, 65], arp: [67, 70, 74, 77, 74, 70, 67, 70] },
      { bass: 48, pad: [55, 60, 62, 67], arp: [67, 72, 74, 79, 76, 74, 72, 67] },
    ],
    melodyA: [
      [72, null, 76, 77, 76, null, 72, null],
      [74, null, 72, 69, 69, null, null, null],
      [70, null, 74, 77, 81, null, 77, 74],
      [76, null, 74, 72, 72, null, null, null],
      [77, null, 76, 72, 74, null, 72, 69],
      [72, null, 76, 79, 76, null, null, null],
      [74, null, 77, 74, 72, null, 70, 69],
      [72, null, 74, null, 76, null, null, null],
    ],
    melodyB: [
      [81, null, 79, 77, 76, null, 72, 74],
      [76, null, 72, 69, 72, null, null, null],
      [74, 77, 81, null, 79, 77, 74, null],
      [79, null, 76, 74, 72, null, 69, 72],
      [77, null, 81, 79, 77, 76, 72, null],
      [76, null, 74, 72, 69, null, 72, null],
      [74, null, 70, 74, 77, null, 74, 72],
      [72, null, null, 74, 72, null, null, null],
    ],
  },

  // 1: Taman Batu — C major (Cmaj9 - Am7 - Fmaj7 - G6) playful puzzle groove
  {
    bpm: 92,
    stepsPerBar: 8,
    padCutoff: 1050,
    leadVoice: 'marimba',
    softPulse: true,
    bars: [
      { bass: 48, pad: [60, 64, 67, 71], arp: [72, 76, 79, 76, 83, 79, 76, 72] },
      { bass: 45, pad: [57, 60, 64, 67], arp: [69, 72, 76, 72, 79, 76, 72, 69] },
      { bass: 41, pad: [53, 57, 60, 64], arp: [65, 69, 72, 76, 72, 69, 65, 69] },
      { bass: 43, pad: [55, 59, 62, 64], arp: [67, 71, 74, 76, 74, 71, 67, 71] },
      { bass: 40, pad: [52, 55, 59, 62], arp: [64, 67, 71, 74, 76, 74, 71, 67] },
      { bass: 45, pad: [57, 60, 64, 67], arp: [69, 72, 76, 79, 76, 72, 69, 72] },
      { bass: 41, pad: [53, 57, 60, 62], arp: [65, 69, 72, 74, 72, 69, 65, 67] },
      { bass: 43, pad: [55, 60, 62, 67], arp: [67, 71, 74, 79, 76, 74, 71, 67] },
    ],
    melodyA: [
      [76, null, 79, null, 76, 74, 72, null],
      [72, 74, 76, null, 79, null, 76, null],
      [77, null, 76, 74, 72, null, 69, null],
      [74, null, 76, 74, 71, null, 67, null],
      [76, null, 79, 83, 79, null, 76, null],
      [72, null, 76, 79, 76, 74, 72, null],
      [74, 76, 77, null, 76, null, 72, null],
      [74, null, 79, null, 74, null, null, null],
    ],
    melodyB: [
      [84, null, 83, 79, 76, null, 79, null],
      [81, null, 79, 76, 72, null, 76, null],
      [77, 81, 79, null, 76, 74, 72, null],
      [74, 76, 79, null, 76, 74, 71, null],
      [79, null, 76, 79, 83, null, 79, null],
      [81, null, 79, 76, 74, null, 72, null],
      [69, 72, 74, 76, 77, null, 76, 74],
      [72, null, 74, 76, 72, null, null, null],
    ],
  },

  // 2: Menara Langit — G major dreamy 3/4 waltz (6 eighth-note steps per bar)
  {
    bpm: 78,
    stepsPerBar: 6,
    padCutoff: 840,
    leadVoice: 'celesta',
    softPulse: false,
    bars: [
      { bass: 43, pad: [55, 59, 62, 66], arp: [67, 71, 74, 78, 74, 71] },
      { bass: 40, pad: [52, 55, 59, 66], arp: [64, 67, 71, 74, 78, 74] },
      { bass: 48, pad: [55, 60, 64, 67], arp: [67, 72, 76, 79, 76, 72] },
      { bass: 50, pad: [57, 62, 66, 69], arp: [69, 74, 78, 81, 78, 74] },
      { bass: 47, pad: [54, 59, 62, 66], arp: [66, 71, 74, 78, 74, 71] },
      { bass: 40, pad: [52, 55, 59, 62], arp: [64, 67, 71, 76, 71, 67] },
      { bass: 45, pad: [52, 57, 60, 64], arp: [64, 69, 72, 76, 72, 69] },
      { bass: 50, pad: [57, 60, 62, 66], arp: [69, 72, 74, 78, 74, 72] },
    ],
    melodyA: [
      [79, null, 78, 74, null, null],
      [76, null, 74, 71, null, null],
      [72, null, 74, 76, null, 79],
      [78, null, null, 74, null, null],
      [83, null, 81, 78, null, null],
      [79, null, 76, 74, null, null],
      [76, null, 79, 76, 74, 72],
      [74, null, null, null, null, null],
    ],
    melodyB: [
      [83, null, 86, 83, 79, null],
      [81, null, 79, 76, 74, null],
      [76, 79, 83, null, 79, 76],
      [81, null, 78, 74, null, null],
      [78, null, 81, 83, null, 78],
      [79, null, 83, 79, 76, null],
      [72, null, 76, 79, null, 76],
      [78, null, 74, 79, null, null],
    ],
  },

  // 3: Cahaya Senja — D major warm, uplifting finale
  {
    bpm: 96,
    stepsPerBar: 8,
    padCutoff: 1120,
    leadVoice: 'bellpiano',
    softPulse: true,
    bars: [
      { bass: 38, pad: [50, 54, 57, 61], arp: [62, 66, 69, 73, 74, 73, 69, 66] },
      { bass: 47, pad: [54, 59, 62, 66], arp: [66, 71, 74, 78, 74, 71, 66, 71] },
      { bass: 43, pad: [55, 59, 62, 66], arp: [67, 71, 74, 78, 79, 78, 74, 71] },
      { bass: 45, pad: [57, 61, 64, 69], arp: [69, 73, 76, 81, 76, 73, 69, 73] },
      { bass: 40, pad: [52, 55, 59, 62], arp: [64, 67, 71, 74, 76, 74, 71, 67] },
      { bass: 42, pad: [54, 57, 61, 64], arp: [66, 69, 73, 76, 73, 69, 66, 69] },
      { bass: 43, pad: [55, 59, 62, 66], arp: [67, 71, 74, 78, 74, 71, 67, 71] },
      { bass: 45, pad: [57, 62, 64, 69], arp: [69, 74, 76, 81, 79, 76, 73, 69] },
    ],
    melodyA: [
      [78, null, 76, 74, 73, null, 69, null],
      [74, null, 78, 81, 78, null, null, null],
      [79, null, 78, 74, 71, null, 74, null],
      [76, null, 74, 73, 69, null, null, null],
      [71, null, 74, 76, 79, null, 76, 74],
      [78, null, 76, 73, 69, null, null, null],
      [74, null, 78, 79, 81, null, 78, 74],
      [76, null, null, 74, 76, null, null, null],
    ],
    melodyB: [
      [86, null, 85, 81, 78, null, 74, 76],
      [78, null, 81, 83, 81, null, 78, null],
      [79, 83, 81, null, 78, 74, 71, null],
      [81, null, 76, 73, 76, null, null, null],
      [76, null, 79, 83, 81, null, 79, 76],
      [81, null, 78, 73, 76, null, 78, null],
      [79, null, 78, 74, 78, null, 81, null],
      [78, null, 76, 73, 74, null, null, null],
    ],
  },
];

export class MusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetInput: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private timerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private currentBar = 0;
  private phraseCycle = 0;

  private trackIndex = 0;
  private autoTrack = true;
  private enabled = true;
  private muted = false;
  private volume = 0.42;
  private running = false;

  public bindContext(ctx: AudioContext) {
    if (this.ctx === ctx) return;
    this.ctx = ctx;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;

    const master = ctx.createGain();
    master.gain.value = 0.0001;

    const dry = ctx.createGain();
    dry.gain.value = 0.85;

    // Gentle filtered stereo-feel echo/reverb bus for dreamy sky-island bloom
    const wetIn = ctx.createGain();
    wetIn.gain.value = 0.34;

    const delayL = ctx.createDelay(1.0);
    delayL.delayTime.value = 0.28;
    const delayR = ctx.createDelay(1.0);
    delayR.delayTime.value = 0.41;

    const fbL = ctx.createGain();
    fbL.gain.value = 0.32;
    const fbR = ctx.createGain();
    fbR.gain.value = 0.28;

    const dampFilter = ctx.createBiquadFilter();
    dampFilter.type = 'lowpass';
    dampFilter.frequency.value = 2200;

    wetIn.connect(dampFilter);
    dampFilter.connect(delayL);
    dampFilter.connect(delayR);

    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(dampFilter);

    delayL.connect(master);
    delayR.connect(master);
    dry.connect(master);

    master.connect(comp);
    comp.connect(ctx.destination);

    this.masterGain = master;
    this.dryGain = dry;
    this.wetInput = wetIn;

    // Soft filtered white noise buffer for gentle shaker pulse
    const len = Math.floor(ctx.sampleRate * 0.08);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    this.noiseBuffer = buf;

    this.applyGainSmooth(0.6);
    if (this.enabled && !this.running) {
      this.startLoop();
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (enabled && this.ctx && !this.running) {
      this.startLoop();
    }
    this.applyGainSmooth(0.35);
    if (!enabled && this.running) {
      this.stopLoop();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.applyGainSmooth(0.2);
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.applyGainSmooth(0.15);
  }

  public getVolume(): number {
    return this.volume;
  }

  public setAutoTrack(auto: boolean, currentLevelIndex?: number) {
    this.autoTrack = auto;
    if (auto && typeof currentLevelIndex === 'number') {
      this.setTrack(getDefaultTrackForLevel(currentLevelIndex));
    }
  }

  public isAutoTrack(): boolean {
    return this.autoTrack;
  }

  public getTrackIndex(): number {
    return this.trackIndex;
  }

  public syncLevel(levelIndex: number) {
    if (!this.autoTrack) return;
    const desired = getDefaultTrackForLevel(levelIndex);
    if (desired !== this.trackIndex) {
      this.setTrack(desired);
    }
  }

  public setTrack(index: number) {
    const safe = ((index % MUSIC_TRACKS.length) + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    if (safe === this.trackIndex && this.running) return;
    this.trackIndex = safe;
    this.currentStep = 0;
    this.currentBar = 0;
    this.phraseCycle = 0;

    if (this.ctx && this.masterGain && this.enabled && !this.muted) {
      const now = this.ctx.currentTime;
      const target = this.getTargetGain();
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.14);
      this.masterGain.gain.setTargetAtTime(target, now + 0.3, 0.25);
      this.nextStepTime = now + 0.28;
    }
  }

  public nextTrack(): number {
    this.autoTrack = false;
    const next = (this.trackIndex + 1) % MUSIC_TRACKS.length;
    this.setTrack(next);
    return next;
  }

  public pauseForVisibility(hidden: boolean) {
    if (!this.ctx || !this.masterGain) return;
    if (hidden) {
      this.applyGainSmooth(0.12, true);
    } else {
      this.nextStepTime = this.ctx.currentTime + 0.08;
      this.applyGainSmooth(0.4, false);
    }
  }

  private getTargetGain(forceSilence = false): number {
    if (forceSilence || !this.enabled || this.muted || this.volume <= 0.001) {
      return 0.0001;
    }
    return this.volume * 0.55;
  }

  private applyGainSmooth(timeConst: number, forceSilence = false) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(
      this.getTargetGain(forceSilence),
      now,
      timeConst,
    );
  }

  private startLoop() {
    if (!this.ctx || this.running) return;
    this.running = true;
    this.nextStepTime = this.ctx.currentTime + 0.08;
    const schedule = () => {
      if (!this.running || !this.ctx) return;
      if (this.ctx.state === 'running' && !document.hidden) {
        const lookAhead = 0.18;
        while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
          this.scheduleCurrentStep(this.nextStepTime);
          this.advanceStep();
        }
      } else {
        this.nextStepTime = this.ctx.currentTime + 0.1;
      }
      this.timerId = window.setTimeout(schedule, 60);
    };
    schedule();
  }

  private stopLoop() {
    this.running = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private advanceStep() {
    const score = TRACK_SCORES[this.trackIndex] ?? TRACK_SCORES[0];
    const stepDur = 60 / score.bpm / 2; // 8th note duration
    this.nextStepTime += stepDur;
    this.currentStep++;
    if (this.currentStep >= score.stepsPerBar) {
      this.currentStep = 0;
      this.currentBar++;
      if (this.currentBar >= score.bars.length) {
        this.currentBar = 0;
        this.phraseCycle = (this.phraseCycle + 1) % 3;
      }
    }
  }

  private scheduleCurrentStep(time: number) {
    if (!this.ctx || !this.dryGain || !this.wetInput) return;
    if (!this.enabled || this.muted) return;

    const score = TRACK_SCORES[this.trackIndex] ?? TRACK_SCORES[0];
    const bar = score.bars[this.currentBar % score.bars.length];
    const stepDur = 60 / score.bpm / 2;
    const barDur = stepDur * score.stepsPerBar;

    // 1. Warm pad & soft bass at the start of each bar
    if (this.currentStep === 0) {
      this.playPadChord(bar.pad, time, barDur * 1.05, score.padCutoff);
      this.playBass(bar.bass, time, barDur * 0.82);
    } else if (score.stepsPerBar === 8 && this.currentStep === 4) {
      // Gentle bass re-articulation on beat 3
      this.playBass(bar.bass, time, stepDur * 3.2, 0.14);
    } else if (score.stepsPerBar === 6 && this.currentStep === 3) {
      // Soft waltz heartbeat on beat 2.5 feel (gentle fifth)
      this.playBass(bar.bass + 7, time, stepDur * 2.2, 0.08);
    }

    // 2. Flowing arpeggio (gentle harp/celesta shimmer)
    const arpNote = bar.arp[this.currentStep % bar.arp.length];
    if (arpNote !== undefined) {
      const accent = this.currentStep === 0 ? 0.068 : 0.044;
      this.playArpNote(arpNote, time, stepDur * 1.9, accent);
    }

    // 3. Expressive melody (alternates A -> B -> quiet breathing cycle with sparse bells)
    if (this.phraseCycle < 2) {
      const bank = this.phraseCycle === 0 ? score.melodyA : score.melodyB;
      const row = bank[this.currentBar % bank.length];
      const note = row?.[this.currentStep];
      if (typeof note === 'number') {
        this.playLeadNote(note, time, stepDur * 2.4, score.leadVoice);
      }
    } else if (this.currentStep === 0 || this.currentStep === 4) {
      // Breathing ambient interlude: single shimmering high harmonic
      const topNote = bar.pad[bar.pad.length - 1] + 12;
      this.playLeadNote(topNote, time, stepDur * 3.8, 'celesta', 0.065);
    }

    // 4. Optional soft brushed shaker pulse for playful/finale tracks
    if (score.softPulse && (this.currentStep % 2 === 1 || this.currentStep === 0)) {
      this.playSoftShaker(time, this.currentStep === 0 ? 0.022 : 0.014);
    }
  }

  private playPadChord(
    notes: number[],
    time: number,
    duration: number,
    cutoff: number,
  ) {
    const ctx = this.ctx!;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 0.65, time);
    filter.frequency.linearRampToValueAtTime(cutoff, time + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(cutoff * 0.6, time + duration);

    const env = ctx.createGain();
    const peak = 0.14 / Math.max(1, notes.length);
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + Math.min(0.45, duration * 0.25));
    env.gain.setValueAtTime(peak * 0.9, time + duration * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration + 0.18);

    filter.connect(env);
    env.connect(this.dryGain!);
    env.connect(this.wetInput!);

    for (let i = 0; i < notes.length; i++) {
      const freq = midiToFreq(notes[i]);
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(i % 2 === 0 ? -4 : 4, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.22);
    }
  }

  private playBass(midi: number, time: number, duration: number, peak = 0.2) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    const harmonic = ctx.createOscillator();
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(midiToFreq(midi + 12), time);

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.14;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(this.dryGain!);

    osc.start(time);
    harmonic.start(time);
    osc.stop(time + duration + 0.05);
    harmonic.stop(time + duration + 0.05);
  }

  private playArpNote(
    midi: number,
    time: number,
    duration: number,
    peak: number,
  ) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(env);
    env.connect(this.dryGain!);
    env.connect(this.wetInput!);

    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  private playLeadNote(
    midi: number,
    time: number,
    duration: number,
    voice: TrackScore['leadVoice'],
    peakOverride?: number,
  ) {
    const ctx = this.ctx!;
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const overGain = ctx.createGain();
    const env = ctx.createGain();

    let peak = peakOverride ?? 0.13;
    let attack = 0.012;
    let decay = duration;

    if (voice === 'kalimba') {
      osc.type = 'sine';
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, time);
      overGain.gain.setValueAtTime(0.28, time);
      overGain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
      decay = Math.min(duration, 0.85);
    } else if (voice === 'marimba') {
      osc.type = 'triangle';
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 4, time);
      overGain.gain.setValueAtTime(0.18, time);
      overGain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
      decay = Math.min(duration, 0.45);
      peak = peakOverride ?? 0.14;
    } else if (voice === 'celesta') {
      osc.type = 'sine';
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 3, time);
      overGain.gain.setValueAtTime(0.15, time);
      overGain.gain.exponentialRampToValueAtTime(0.001, time + 0.32);
      attack = 0.008;
      decay = duration * 1.25;
      peak = peakOverride ?? 0.105;
    } else {
      // bellpiano
      osc.type = 'triangle';
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, time);
      overGain.gain.setValueAtTime(0.22, time);
      overGain.gain.exponentialRampToValueAtTime(0.001, time + 0.42);
      decay = duration * 1.1;
      peak = peakOverride ?? 0.115;
    }

    osc.frequency.setValueAtTime(freq, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(voice === 'celesta' ? 4200 : 2800, time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(env);
    env.connect(this.dryGain!);
    env.connect(this.wetInput!);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + decay + 0.06);
    overtone.stop(time + decay + 0.06);
  }

  private playSoftShaker(time: number, peak: number) {
    if (!this.noiseBuffer || !this.ctx || !this.dryGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 5400;
    filter.Q.value = 1.4;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.065);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.dryGain);
    src.start(time);
  }
}

export const music = new MusicEngine();
