import { assets } from './assets';

class AudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;
  private buffers: Record<string, AudioBuffer> = {};
  private activeSources: Record<string, AudioBufferSourceNode> = {};

  constructor() {
    try {
      // Defer initialization
    } catch (e) {
      console.error('Web Audio API not supported', e);
    }
  }

  private init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.masterGain.gain.value = 0.3; // Default volume
    
    // Preload known sounds
    this.loadSound('honk', '/assets/sounds/honk.mp3');
    // Add other custom sounds here if provided
  }

  public async loadSound(key: string, url: string) {
    if (!this.ctx) return;
    try {
        const response = await fetch(url);
        if (!response.ok) return; // File not found?
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
        this.buffers[key] = audioBuffer;
    } catch (e) {
        console.warn(`Failed to load sound: ${url}`, e);
    }
  }

  public stop(type: string) {
      if (this.activeSources[type]) {
          try {
              this.activeSources[type].stop();
          } catch (e) {
              // Ignore if already stopped
          }
          delete this.activeSources[type];
      }
  }

  public play(type: 'grab' | 'score' | 'smash' | 'spawn' | 'victory' | 'honk' | 'bgm') {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;

    // Resume context if suspended (common browser policy)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;

    // If BGM, stop previous if any
    if (type === 'bgm') {
        this.stop('bgm');
    }

    // Try playing buffer first if available
    if (this.buffers[type]) {
        this.playBuffer(this.buffers[type], t, type, type === 'bgm'); // Loop if BGM
        return;
    }
    
    // Also check for 'honk' if type is 'spawn' for extra fun? 
    // Or if user provided specific replacement sounds.
    // For now, if we have a buffer for the type, we play it.
    // If user provides 'honk.mp3', we map 'spawn' to it? Or just play random honks?
    
    if (type === 'spawn' && this.buffers['honk'] && Math.random() < 0.3) {
        this.playBuffer(this.buffers['honk'], t, 'honk');
        // Also play the pop?
        this.playSpawn(t);
        return;
    }

    switch (type) {
      case 'grab':
        this.playGrab(t);
        break;
      case 'score':
        this.playScore(t);
        break;
      case 'smash':
        this.playSmash(t);
        break;
      case 'spawn':
        this.playSpawn(t);
        break;
      case 'victory':
        this.playVictory(t);
        break;
    }
  }

  private playBuffer(buffer: AudioBuffer, t: number, type: string, loop: boolean = false) {
      const source = this.ctx!.createBufferSource();
      source.buffer = buffer;
      source.loop = loop;
      source.connect(this.masterGain!);
      source.start(t);
      
      // Store source to allow stopping
      this.activeSources[type] = source;
      
      source.onended = () => {
          if (this.activeSources[type] === source) {
              delete this.activeSources[type];
          }
      };
  }

  private playGrab(t: number) {
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();

    osc.connect(gain);
    gain.connect(this.masterGain!);

    // Quick high-pitched "whoop"
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.1);

    gain.gain.setValueAtTime(1, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

    osc.start(t);
    osc.stop(t + 0.1);
  }

  private playScore(t: number) {
    // Cheerful major chord arpeggio or ding
    const frequencies = [523.25, 659.25, 783.99]; // C Major (C5, E5, G5)
    
    frequencies.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.type = 'triangle';
      osc.frequency.value = freq;
      
      // Stagger slightly
      const startTime = t + i * 0.05;
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.5, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

      osc.start(startTime);
      osc.stop(startTime + 0.3);
    });
  }

  private playSmash(t: number) {
    // White noise burst + low thud
    const bufferSize = this.ctx!.sampleRate * 0.2; // 0.2 seconds
    const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx!.createBufferSource();
    noise.buffer = buffer;
    
    const noiseGain = this.ctx!.createGain();
    noise.connect(noiseGain);
    noiseGain.connect(this.masterGain!);

    noiseGain.gain.setValueAtTime(0.8, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    
    noise.start(t);

    // Add a low thud oscillator
    const osc = this.ctx!.createOscillator();
    const oscGain = this.ctx!.createGain();
    osc.connect(oscGain);
    oscGain.connect(this.masterGain!);
    
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    
    oscGain.gain.setValueAtTime(1, t);
    oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
    
    osc.start(t);
    osc.stop(t + 0.2);
  }

  private playSpawn(t: number) {
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();

    osc.connect(gain);
    gain.connect(this.masterGain!);

    // Soft "pop"
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(500, t + 0.05);

    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);

    osc.start(t);
    osc.stop(t + 0.05);
  }

  private playVictory(t: number) {
    // Fanfare: C G E C (high)
    const notes = [
      { f: 523.25, d: 0.15, s: 0 },    // C5
      { f: 659.25, d: 0.15, s: 0.15 }, // E5
      { f: 783.99, d: 0.15, s: 0.3 },  // G5
      { f: 1046.50, d: 0.4, s: 0.45 }  // C6
    ];

    notes.forEach(note => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.connect(gain);
      gain.connect(this.masterGain!);

      osc.type = 'square'; // 8-bit style
      osc.frequency.value = note.f;
      
      const startTime = t + note.s;
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + note.d);

      osc.start(startTime);
      osc.stop(startTime + note.d + 0.1);
    });
  }
}

export const audio = new AudioController();
