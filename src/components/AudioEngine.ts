/**
 * Realistic Indian Railways Web Audio API Sound Generator.
 * Zero external audio load failures, highly realistic and performant.
 */

class RailwayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterVolume: GainNode | null = null;
  private chugInterval: any = null;
  private ambientSource: AudioWorkletNode | ScriptProcessorNode | null = null;
  private isMuted: boolean = false;
  private currentChugRate: number = 200; // ms between pulses

  constructor() {
    // Lazy initialized when user first interacts to satisfy autoplay criteria
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.masterVolume = this.ctx.createGain();
      this.masterVolume.gain.setValueAtTime(0.3, this.ctx.currentTime); // Standard comfortable volume
      this.masterVolume.connect(this.ctx.destination);
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  }

  setVolume(normalizedValue: number) {
    this.init();
    if (!this.masterVolume || !this.ctx) return;
    this.masterVolume.gain.setValueAtTime(normalizedValue * 0.4, this.ctx.currentTime);
  }

  isInitialized() {
    return !!this.ctx;
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Synthesize Indian Railways Platform Announcer Chime (Ding Dong Ding)
   */
  playPlatformChime() {
    this.init();
    this.resume();
    if (!this.ctx || !this.masterVolume) return;

    const chimeFrequencies = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const delay = 0.35;
    const now = this.ctx.currentTime;

    chimeFrequencies.forEach((freq, idx) => {
      const xOsc = this.ctx!.createOscillator();
      const xGain = this.ctx!.createGain();
      
      xOsc.type = 'sine';
      xOsc.frequency.setValueAtTime(freq, now + idx * delay);
      
      xGain.gain.setValueAtTime(0, now);
      xGain.gain.linearRampToValueAtTime(0.15, now + idx * delay + 0.02);
      xGain.gain.exponentialRampToValueAtTime(0.001, now + idx * delay + 0.6);

      xOsc.connect(xGain);
      xGain.connect(this.masterVolume!);

      xOsc.start(now + idx * delay);
      xOsc.stop(now + idx * delay + 0.7);
    });
  }

  /**
   * Play majestic dual-tone Indian Locomotive Horn
   * WAP-7 / WAP-4 style horn (blend of 311Hz and 370Hz / Sawtooth + Sine for full acoustic volume)
   */
  playHorn(lengthSeconds: number = 1.8) {
    this.init();
    this.resume();
    if (!this.ctx || !this.masterVolume) return;

    const now = this.ctx.currentTime;
    
    // Primary horn frequency tones (classical dissonance of train horns)
    const tones = [311, 370, 622, 740]; // Base frequencies and their natural octaves
    const oscillators: OscillatorNode[] = [];
    
    const hornGain = this.ctx.createGain();
    hornGain.gain.setValueAtTime(0, now);
    hornGain.gain.linearRampToValueAtTime(0.25, now + 0.1); // Quick attack wave
    hornGain.gain.setValueAtTime(0.25, now + lengthSeconds - 0.2);
    hornGain.gain.exponentialRampToValueAtTime(0.001, now + lengthSeconds);

    // Filter to make it sound slightly vintage and localized
    const biquadFilter = this.ctx.createBiquadFilter();
    biquadFilter.type = 'bandpass';
    biquadFilter.frequency.setValueAtTime(600, now);
    biquadFilter.Q.setValueAtTime(2.0, now);

    biquadFilter.connect(hornGain);
    hornGain.connect(this.masterVolume);

    tones.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      // Indian train horns are air trumpets, so sawtooth represents them best
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      
      // Add slight detune for a rich, raw chorus feel
      osc.frequency.setValueAtTime(freq + (idx === 0 ? 0.8 : -0.8), now);
      
      // Vibrato to simulate wind resonance
      const vibrato = this.ctx!.createOscillator();
      const vibratoGain = this.ctx!.createGain();
      vibrato.frequency.value = 6; // 6 Hz vibrato
      vibratoGain.gain.setValueAtTime(freq * 0.008, now); // subtle vibrato depth
      vibrato.connect(vibratoGain);
      vibratoGain.connect(osc.frequency);
      vibrato.start(now);

      osc.connect(biquadFilter);
      osc.start(now);
      osc.stop(now + lengthSeconds);
      
      vibrato.stop(now + lengthSeconds);
    });
  }

  /**
   * Start dynamic locomotive engine chugging simulation (steam/diesel/electric motor hum)
   */
  startChugging() {
    this.init();
    this.resume();
    if (!this.ctx || !this.masterVolume) return;
    if (this.chugInterval) clearInterval(this.chugInterval);

    // We generate low-frequency noise bursts in the pattern of a moving train
    let isHeavyBeat = true;

    const playChugPulse = () => {
      if (!this.ctx || !this.masterVolume || this.isMuted) return;
      const now = this.ctx.currentTime;
      
      // Noise buffer for the hiss
      const bufferSize = this.ctx.sampleRate * 0.12; // short 120ms sound
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = buffer;

      // Filter noise to low-mid spectrum of pressure release
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isHeavyBeat ? 220 : 150, now);

      // Low bass thud oscillator
      const thudOsc = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thudOsc.type = 'sine';
      thudOsc.frequency.setValueAtTime(isHeavyBeat ? 55 : 45, now);
      // Sweeping frequency down to ground it
      thudOsc.frequency.exponentialRampToValueAtTime(30, now + 0.1);

      thudGain.gain.setValueAtTime(isHeavyBeat ? 0.35 : 0.2, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      thudOsc.connect(thudGain);
      thudGain.connect(this.masterVolume);

      const chugGain = this.ctx.createGain();
      chugGain.gain.setValueAtTime(isHeavyBeat ? 0.08 : 0.04, now);
      chugGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      noiseNode.connect(filter);
      filter.connect(chugGain);
      chugGain.connect(this.masterVolume);

      thudOsc.start(now);
      thudOsc.stop(now + 0.1);

      noiseNode.start(now);
      noiseNode.stop(now + 0.12);

      isHeavyBeat = !isHeavyBeat;
    };

    // Begin interval loops
    const runLoop = () => {
      playChugPulse();
      this.chugInterval = setTimeout(runLoop, this.currentChugRate);
    };

    runLoop();
    this.playElectricHum();
  }

  /**
   * Set the speed/tempo of the chugging train.
   * @param normalizedSpeed 0 (stopped) to 1 (full speed)
   */
  adjustEngineSpeed(normalizedSpeed: number) {
    if (normalizedSpeed <= 0.01) {
      this.currentChugRate = 999999; // effectively stop chugs
      return;
    }
    // High speed = fast chugs (e.g., 100ms interval). Slow speed = slow chugs (e.g., 600ms interval)
    this.currentChugRate = Math.max(70, 600 - (normalizedSpeed * 500)); 
  }

  private playElectricHum() {
    if (!this.ctx || !this.masterVolume) return;
    const now = this.ctx.currentTime;
    
    // Indian electric trains feature a distinctive cooling blower motor hum (about 100Hz and 200Hz harmonic)
    const hum1 = this.ctx.createOscillator();
    const hum2 = this.ctx.createOscillator();
    const humGain = this.ctx.createGain();

    hum1.type = 'sine';
    hum1.frequency.setValueAtTime(100, now);
    
    hum2.type = 'triangle';
    hum2.frequency.setValueAtTime(200, now);

    humGain.gain.setValueAtTime(0.03, now); // low background hum

    hum1.connect(humGain);
    hum2.connect(humGain);
    humGain.connect(this.masterVolume);

    hum1.start(now);
    hum2.start(now);

    // Slowly fade off or persist
    humGain.gain.setValueAtTime(0.03, now);
  }

  stopChugging() {
    if (this.chugInterval) {
      clearTimeout(this.chugInterval);
      this.chugInterval = null;
    }
  }

  playClickClackSound() {
    this.init();
    this.resume();
    if (!this.ctx || !this.masterVolume) return;
    const now = this.ctx.currentTime;

    // A double click-clack sound when wheels cross a track joint
    const times = [0, 0.08, 0.25, 0.33];
    times.forEach(delay => {
      const bufferSize = this.ctx!.sampleRate * 0.02;
      const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 150);
      }

      const source = this.ctx!.createBufferSource();
      source.buffer = buffer;

      const filter = this.ctx!.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(280, now + delay);

      const gain = this.ctx!.createGain();
      gain.gain.setValueAtTime(0.04, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.02);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterVolume!);

      source.start(now + delay);
      source.stop(now + delay + 0.02);
    });
  }
}

export const audioSystem = new RailwayAudioEngine();
