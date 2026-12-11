import type { CameraPresetId, VenueThemeId, WeatherId } from './types';

export type ScareStingKind =
  | 'wheelchair'
  | 'icu'
  | 'linen'
  | 'archive_flash'
  | 'blackout'
  | 'morgue_cabinet'
  | 'manor_candle'
  | 'lab_alarm'
  | 'intercom'
  | 'combo'
  | 'cash_register'
  | 'award_fanfare'
  | 'door_chime'
  | 'camera_shutter'
  | 'level_up_chord'
  | 'vault_unlock'
  | 'taxi_horn'
  | 'relic_discover'
  | 'policy_switch'
  | 'cinema_curtain'
  | 'boat_knock'
  | 'baby_cries'
  | 'circus_chorus';

/**
 * 100% Procedural Web Audio API synthesizer for 驚魂館 Tycoon v1.0.
 * Supports 4 distinct venue ambient soundscapes (hospital / morgue / manor / lab)
 * and zero external MP3/WAV dependencies; safely initializes on first user gesture.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private masterVolume = 0.8;
  private ambientGain: GainNode | null = null;
  private ambientOsc: OscillatorNode | null = null;
  private ambientSubOsc: OscillatorNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private currentTheme: VenueThemeId = 'hospital';
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private outsideWeather: WeatherId = 'clear';
  private activeCamera: CameraPresetId = 'overview';
  private knockStreak = 0;
  /** 並發一次性音效來源上限；超過則靜音回退（不再新建節點），避免瞬間大量敲擊堆疊。 */
  private static readonly MAX_TRANSIENT = 20;
  private transientCount = 0;

  /** 防禦性音量兜底：NaN／Infinity 一律回落預設 0.8，並夾到 [0,1]。 */
  private safeVolume(): number {
    const v = Number(this.masterVolume);
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.8;
  }

  private beginTransient(): boolean {
    if (this.transientCount >= SoundEngine.MAX_TRANSIENT) return false;
    this.transientCount += 1;
    return true;
  }

  private endTransient(): void {
    if (this.transientCount > 0) this.transientCount -= 1;
  }

  /** 以安全時限釋放計數；覆蓋最長分支餘音，避免未啟動的主 Oscillator 永遠不觸發 onended。 */
  private queueTransientRelease(ms: number): void {
    const release = () => this.endTransient();
    if (typeof window !== 'undefined') {
      window.setTimeout(release, ms);
    } else {
      setTimeout(release, ms);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.masterVolume;
  }

  public setVolume(v: number): void {
    const n = Number(v);
    this.masterVolume = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0.8;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.022 * this.masterVolume,
        this.ctx.currentTime,
        0.1,
      );
    }
    this.setOutsideWeatherAndCamera(this.outsideWeather, this.activeCamera);
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(
        mute ? 0 : 0.022 * this.masterVolume,
        this.ctx.currentTime,
        0.15,
      );
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private applyThemeToAmbient(theme: VenueThemeId): void {
    if (!this.ctx || !this.ambientOsc || !this.ambientFilter) return;
    const now = this.ctx.currentTime;
    const profiles: Record<
      VenueThemeId,
      { type: OscillatorType; freq: number; subFreq: number; cutoff: number }
    > = {
      hospital: { type: 'sawtooth', freq: 60, subFreq: 120, cutoff: 140 },
      morgue: { type: 'triangle', freq: 44, subFreq: 88, cutoff: 110 },
      manor: { type: 'sine', freq: 72, subFreq: 108, cutoff: 190 },
      lab: { type: 'sawtooth', freq: 52, subFreq: 156, cutoff: 165 },
      cinema: { type: 'triangle', freq: 48, subFreq: 96, cutoff: 150 },
      subway: { type: 'sawtooth', freq: 42, subFreq: 84, cutoff: 130 },
      cruise: { type: 'sine', freq: 36, subFreq: 72, cutoff: 110 },
      observatory: { type: 'triangle', freq: 54, subFreq: 108, cutoff: 170 },
      amusement: { type: 'sawtooth', freq: 58, subFreq: 116, cutoff: 150 },
    };
    const p = profiles[theme] ?? profiles.hospital;
    this.ambientOsc.type = p.type;
    this.ambientOsc.frequency.setTargetAtTime(p.freq, now, 0.35);
    if (this.ambientSubOsc) {
      this.ambientSubOsc.frequency.setTargetAtTime(p.subFreq, now, 0.35);
    }
    this.ambientFilter.frequency.setTargetAtTime(p.cutoff, now, 0.35);
  }


  /** v2.1: Outside-only city rain ambience; audible at street front & faintly at hub door, silent deep indoors */
  public setOutsideWeatherAndCamera(weather: WeatherId, cam: CameraPresetId): void {
    this.outsideWeather = weather;
    this.activeCamera = cam;
    const isRain = weather === 'rain' || weather === 'storm';
    const ctx = this.ctx;
    if (!ctx) return;

    if (isRain && !this.rainSource) {
      try {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        filter.Q.value = 0.7;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start();
        this.rainSource = src;
        this.rainGain = gain;
        this.rainFilter = filter;
      } catch {
        // ignore in headless
      }
    }

    if (this.rainGain) {
      let level = 0;
      if (!this.muted && isRain) {
        const base = weather === 'storm' ? 0.026 : 0.015;
        if (cam === 'cam_street_front') level = base;
        else if (cam === 'cam_hub' || cam === 'overview') level = base * 0.35;
        else level = 0; // Deep indoors: completely insulated from outside weather
      }
      this.rainGain.gain.setTargetAtTime(level, ctx.currentTime, 0.25);
    }
  }

  public setVenueTheme(theme: VenueThemeId): void {
    if (this.currentTheme === theme) return;
    this.currentTheme = theme;
    this.applyThemeToAmbient(theme);
  }

  public startAmbientHum(theme?: VenueThemeId): void {
    if (theme) this.currentTheme = theme;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.ambientOsc) {
      this.applyThemeToAmbient(this.currentTheme);
      if (this.ambientGain) {
        this.ambientGain.gain.setTargetAtTime(this.muted ? 0 : 0.018, ctx.currentTime, 0.15);
      }
      return;
    }
    try {
      const osc = ctx.createOscillator();
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = 60;
      subOsc.type = 'sine';
      subOsc.frequency.value = 120;
      subGain.gain.value = 0.35;

      filter.type = 'lowpass';
      filter.frequency.value = 140;
      gain.gain.value = this.muted ? 0 : 0.018;

      osc.connect(filter);
      subOsc.connect(subGain);
      subGain.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      subOsc.start();
      this.ambientOsc = osc;
      this.ambientSubOsc = subOsc;
      this.ambientFilter = filter;
      this.ambientGain = gain;
      this.applyThemeToAmbient(this.currentTheme);
    } catch {
      // Ignore audio init errors in headless browsers
    }
  }

  public stopAmbientHum(): void {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    }
  }

  public resetKnockStreak(): void {
    this.knockStreak = 0;
  }

  public playClick(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.beginTransient()) return;
    this.queueTransientRelease(600);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playScareSting(kind: ScareStingKind): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.beginTransient()) return;
    this.queueTransientRelease(1600);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === 'cash_register' || kind === 'award_fanfare' || kind === 'door_chime' || kind === 'camera_shutter' || kind === 'level_up_chord' || kind === 'vault_unlock' || kind === 'taxi_horn' || kind === 'relic_discover' || kind === 'policy_switch' || kind === 'cinema_curtain') {
      const freqMap = {
        cash_register: [1174, 1568],
        award_fanfare: [523, 659, 784, 1046],
        door_chime: [659, 523],
        camera_shutter: [980, 320],
        level_up_chord: [440, 554, 659, 880],
        vault_unlock: [220, 330, 440],
        taxi_horn: [392, 494],
        relic_discover: [587, 740, 880, 1175],
        policy_switch: [660, 880],
        cinema_curtain: [196, 233, 293, 392],
      }[kind];
      const vol = this.safeVolume();
      freqMap.forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = kind === 'camera_shutter' ? 'square' : 'triangle';
        o.frequency.setValueAtTime(f, now + idx * 0.06);
        g.gain.setValueAtTime(0.045 * vol, now + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.18);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + idx * 0.06);
        o.stop(now + idx * 0.06 + 0.2);
      });
      return;
    }

    if (kind === 'intercom') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(660, now + 0.09);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
      return;
    }

    if (kind === 'combo') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.22);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
      return;
    }

    if (kind === 'boat_knock') {
      // AMU-07 幽靈船：低沉木質敲擊；連續呼叫時次數累進，音色漸沉、力度漸強
      this.knockStreak += 1;
      const streak = Math.min(this.knockStreak, 12);
      const baseFreq = 150 - streak * 3;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.18);
      const thumpGain = 0.05 + streak * 0.004;
      gain.gain.setValueAtTime(thumpGain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
      return;
    }

    if (kind === 'baby_cries') {
      // AMU-09 嬰兒房：多聲部同步啼哭合唱，帶顫音與下滑音
      const voices = [620, 740, 880];
      voices.forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, now);
        o.frequency.exponentialRampToValueAtTime(f * 0.7, now + 0.5);
        lfo.type = 'sine';
        lfo.frequency.value = 7 + idx;
        lfoGain.gain.value = f * 0.06;
        lfo.connect(lfoGain);
        lfoGain.connect(o.frequency);
        g.gain.setValueAtTime(0.028, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now);
        lfo.start(now);
        o.stop(now + 0.58);
        lfo.stop(now + 0.58);
      });
      return;
    }

    if (kind === 'circus_chorus') {
      // AMU-10 午夜馬戲團：低沉不諧和人聲合唱 drone，單一冷光下襯底
      const voices = [110, 116.5, 130.8];
      voices.forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.018, now + idx * 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + idx * 0.05);
        o.stop(now + 1.45);
      });
      return;
    }

    if (kind === 'icu' || kind === 'lab_alarm') {
      osc.type = kind === 'lab_alarm' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(kind === 'lab_alarm' ? 920 : 1040, now);
      if (kind === 'lab_alarm') {
        osc.frequency.linearRampToValueAtTime(620, now + 0.35);
      }
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
      return;
    }

    if (kind === 'wheelchair' || kind === 'morgue_cabinet') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(kind === 'morgue_cabinet' ? 160 : 210, now);
      osc.frequency.linearRampToValueAtTime(kind === 'morgue_cabinet' ? 82 : 145, now + 0.35);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
      return;
    }

    if (kind === 'manor_candle') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(392, now);
      osc.frequency.exponentialRampToValueAtTime(196, now + 0.65);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
      return;
    }

    // Mechanical pop-up, archive flash, or blackout stinger
    osc.type = 'square';
    osc.frequency.setValueAtTime(kind === 'blackout' ? 95 : 170, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.45);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  public playSettlementChime(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.beginTransient()) return;
    this.queueTransientRelease(500);
    const now = ctx.currentTime;
    const freqs = [440, 554.37, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);
      gain.gain.setValueAtTime(0.05, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.35);
    });
  }

  /** v16.2: Blackout surge — deep relay clunk + descending power hum */
  public playBlackoutSurge(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.beginTransient()) return;
    this.queueTransientRelease(680);
    const now = ctx.currentTime;
    const vol = this.safeVolume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.55);
    gain.gain.setValueAtTime(0.11 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  /** v16.2: Cryo fog overdrive — filtered pressurized hiss */
  public playFogOverdrive(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.beginTransient()) return;
    this.queueTransientRelease(820);
    const now = ctx.currentTime;
    const vol = this.safeVolume();

    const bufLen = Math.floor(ctx.sampleRate * 0.72);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.45));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + 0.7);
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.085 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  /** v16.2: Phantom anomaly capture — ethereal resonant triad */
  public playAnomalyCapture(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.beginTransient()) return;
    this.queueTransientRelease(720);
    const now = ctx.currentTime;
    const vol = this.safeVolume();
    [523.25, 659.25, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.055 * vol, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.45);
    });
  }

  /** v16.2: Tactical director skill / blueprint confirm pulse */
  public playDirectorSkill(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.beginTransient()) return;
    this.queueTransientRelease(460);
    const now = ctx.currentTime;
    const vol = this.safeVolume();
    [293.66, 440.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.06 * vol, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.3);
    });
  }


  /** v16.4: Ascending dark synth pulse on Director Showtime Chain tier-up */
  public playShowtimeStep(tier: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.beginTransient()) return;
    this.queueTransientRelease(420);
    const now = ctx.currentTime;
    const baseFreq = 240 + Math.min(4, Math.max(0, tier)) * 72;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.18);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08 * this.safeVolume(), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  /** v16.4: Climax Burst resonant low impact + crystalline shimmer */
  public playShowtimeBurst(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.beginTransient()) return;
    this.queueTransientRelease(750);
    const now = ctx.currentTime;
    const freqs = [110, 330, 523.25];
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = f < 200 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + 0.52);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.065 * this.safeVolume(), now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.68);
    }
  }

  /** v16.4: Cursed Relic Forge & Socket crystalline anvil resonance */
  public playRelicForge(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.beginTransient()) return;
    this.queueTransientRelease(680);
    const now = ctx.currentTime;
    for (const [idx, f] of [392, 587.33, 783.99].entries()) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + idx * 0.07;
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.06 * this.safeVolume(), t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    }
  }

  /** v16.4: Night Crisis double-beat low warning pulse */
  public playCrisisAlert(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.beginTransient()) return;
    this.queueTransientRelease(560);
    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t0 = now + i * 0.22;
      osc.frequency.setValueAtTime(165, t0);
      osc.frequency.linearRampToValueAtTime(130, t0 + 0.16);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.05 * this.safeVolume(), t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.2);
    }
  }


  /** v16.5: Grand Finale Encore pipe-organ + shimmering major-7th cathedral chord */
  public setSymphonyAcousticProfile(movementId: string, grandFinaleActive: boolean): void {
    const ctx = this.ctx;
    if (!ctx || !this.ambientFilter || !this.ambientOsc) return;
    const freqMap: Record<string, [number, number]> = {
      serene_overture: [58, 145],
      blood_moon_concerto: [72, 230],
      cyber_neon_fugue: [66, 280],
      vip_waltz: [54, 175],
      void_requiem: [46, 130],
    };
    const [baseF, cutoff] = freqMap[movementId] ?? [60, 140];
    const mult = grandFinaleActive ? 1.25 : 1.0;
    try {
      this.ambientOsc.frequency.setTargetAtTime(baseF * mult, ctx.currentTime, 0.35);
      this.ambientFilter.frequency.setTargetAtTime(cutoff * mult, ctx.currentTime, 0.35);
    } catch {
      // ignore in headless
    }
  }

  public playRiftBossDefeated(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const freqs = [293.66, 369.99, 440, 587.33, 880];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(0.001, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.055 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.055 + 0.48);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.52);
      });
    } catch {
      // ignore in headless
    }
  }

  public playGrandFinale(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.beginTransient()) return;
    this.queueTransientRelease(1100);
    const now = ctx.currentTime;
    const notes = [130.81, 261.63, 329.63, 392.0, 493.88];
    for (const [idx, f] of notes.entries()) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      const t0 = now + idx * 0.045;
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime((idx === 0 ? 0.045 : 0.05) * this.safeVolume(), t0 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.88);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.92);
    }
  }

  public dispose(): void {
    for (const node of [this.ambientOsc, this.ambientSubOsc]) {
      if (node) {
        try {
          node.stop();
        } catch {
          // ignore
        }
      }
    }
    if (this.rainSource) {
      try {
        this.rainSource.stop();
      } catch {
        // ignore
      }
    }
    // 解除並清空所有被追蹤的持續性節點連線，避免圖形殘留。
    const tracked: Array<AudioNode | null> = [
      this.ambientOsc,
      this.ambientSubOsc,
      this.ambientFilter,
      this.ambientGain,
      this.rainFilter,
      this.rainGain,
    ];
    for (const node of tracked) {
      if (node) {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      }
    }
    this.ambientOsc = null;
    this.ambientSubOsc = null;
    this.ambientFilter = null;
    this.ambientGain = null;
    this.rainSource = null;
    this.rainFilter = null;
    this.rainGain = null;
    this.transientCount = 0;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
