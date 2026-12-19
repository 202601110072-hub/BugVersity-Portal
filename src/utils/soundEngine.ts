// Synthesized Web Audio API sound effects — zero external files.
// Every cue is strictly under 500ms and stops any previously playing cue so sounds never overlap.

type SoundCue =
  | 'tab'
  | 'fake'
  | 'arrow'
  | 'horn'
  | 'nope'
  | 'discovery'
  | 'modal'
  | 'download'
  | 'reset'
  | 'bell';

let audioCtx: AudioContext | null = null;
let activeNodes: Array<{ stop: (when?: number) => void; disconnect?: () => void }> = [];
let activeGain: GainNode | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay blocks gracefully
    });
  }
  return audioCtx;
}

function stopActiveSound() {
  for (const node of activeNodes) {
    try {
      node.stop();
    } catch {
      // Already stopped
    }
    try {
      node.disconnect?.();
    } catch {
      // Already disconnected
    }
  }
  activeNodes = [];
  if (activeGain) {
    try {
      activeGain.disconnect();
    } catch {
      // Already disconnected
    }
    activeGain = null;
  }
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function playSound(cue: SoundCue, enabled: boolean): void {
  if (!enabled) return;
  const ctx = ensureContext();
  if (!ctx) return;

  stopActiveSound();

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.18, now);
  master.connect(ctx.destination);
  activeGain = master;

  switch (cue) {
    case 'tab': {
      // Soft woody tick (~140ms)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(290, now + 0.12);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.45, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now + 0.15);
      activeNodes.push(osc);
      break;
    }

    case 'fake': {
      // Coin jingle deflating into a sad kazoo (~460ms)
      const coin = ctx.createOscillator();
      const coinGain = ctx.createGain();
      coin.type = 'sine';
      coin.frequency.setValueAtTime(1240, now);
      coin.frequency.setValueAtTime(1660, now + 0.055);
      coinGain.gain.setValueAtTime(0.001, now);
      coinGain.gain.linearRampToValueAtTime(0.36, now + 0.01);
      coinGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      coin.connect(coinGain).connect(master);
      coin.start(now);
      coin.stop(now + 0.15);

      const kazoo = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const kazooFilter = ctx.createBiquadFilter();
      const kazooGain = ctx.createGain();

      kazoo.type = 'sawtooth';
      kazoo.frequency.setValueAtTime(390, now + 0.12);
      kazoo.frequency.exponentialRampToValueAtTime(135, now + 0.45);

      // Nasal kazoo buzz vibrato
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(36, now + 0.12);
      lfoGain.gain.setValueAtTime(18, now + 0.12);
      lfo.connect(lfoGain).connect(kazoo.frequency);

      kazooFilter.type = 'bandpass';
      kazooFilter.frequency.setValueAtTime(860, now + 0.12);
      kazooFilter.Q.setValueAtTime(3.2, now + 0.12);

      kazooGain.gain.setValueAtTime(0.001, now + 0.12);
      kazooGain.gain.linearRampToValueAtTime(0.42, now + 0.15);
      kazooGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

      kazoo.connect(kazooFilter).connect(kazooGain).connect(master);
      kazoo.start(now + 0.12);
      lfo.start(now + 0.12);
      kazoo.stop(now + 0.47);
      lfo.stop(now + 0.47);
      activeNodes.push(coin, kazoo, lfo);
      break;
    }

    case 'arrow': {
      // Playful reverse two-note chirp (~180ms)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(560, now);
      osc.frequency.linearRampToValueAtTime(380, now + 0.08);
      osc.frequency.linearRampToValueAtTime(480, now + 0.16);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.35, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now + 0.19);
      activeNodes.push(osc);
      break;
    }

    case 'horn': {
      // Tiny bicycle horn (~270ms double honk)
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(920, now);
      filter.Q.setValueAtTime(4.5, now);
      filter.connect(master);

      [0, 0.13].forEach((offset) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(offset === 0 ? 440 : 470, now + offset);
        osc.frequency.linearRampToValueAtTime(offset === 0 ? 405 : 430, now + offset + 0.1);
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.55, now + offset + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
        osc.connect(g).connect(filter);
        osc.start(now + offset);
        osc.stop(now + offset + 0.12);
        activeNodes.push(osc);
      });
      break;
    }

    case 'nope': {
      // Short "nope" blip (~150ms)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.13);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now + 0.16);
      activeNodes.push(osc);
      break;
    }

    case 'discovery': {
      // Soft two-step discovery chime (~300ms)
      [523.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const start = now + idx * 0.09;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.38, start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.21);
        osc.connect(g).connect(master);
        osc.start(start);
        osc.stop(start + 0.22);
        activeNodes.push(osc);
      });
      break;
    }

    case 'modal': {
      // Soft amber knock (~130ms)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.11);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.4, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now + 0.14);
      activeNodes.push(osc);
      break;
    }

    case 'download': {
      // Rubber stamp thud + paper tear (~430ms)
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(145, now);
      thud.frequency.exponentialRampToValueAtTime(48, now + 0.16);
      thudGain.gain.setValueAtTime(0.001, now);
      thudGain.gain.linearRampToValueAtTime(0.85, now + 0.008);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      thud.connect(thudGain).connect(master);
      thud.start(now);
      thud.stop(now + 0.19);

      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, 0.22);
      const tearFilter = ctx.createBiquadFilter();
      tearFilter.type = 'bandpass';
      tearFilter.frequency.setValueAtTime(1900, now + 0.17);
      tearFilter.frequency.linearRampToValueAtTime(3100, now + 0.39);
      tearFilter.Q.setValueAtTime(1.6, now + 0.17);

      const tearGain = ctx.createGain();
      tearGain.gain.setValueAtTime(0.001, now + 0.17);
      tearGain.gain.linearRampToValueAtTime(0.45, now + 0.2);
      tearGain.gain.exponentialRampToValueAtTime(0.001, now + 0.41);

      noise.connect(tearFilter).connect(tearGain).connect(master);
      noise.start(now + 0.17);
      noise.stop(now + 0.42);
      activeNodes.push(thud, noise);
      break;
    }

    case 'reset': {
      // Rewind sweep + clean pop (~360ms)
      const sweep = ctx.createOscillator();
      const sweepGain = ctx.createGain();
      sweep.type = 'triangle';
      sweep.frequency.setValueAtTime(660, now);
      sweep.frequency.exponentialRampToValueAtTime(180, now + 0.24);
      sweepGain.gain.setValueAtTime(0.001, now);
      sweepGain.gain.linearRampToValueAtTime(0.35, now + 0.02);
      sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      sweep.connect(sweepGain).connect(master);
      sweep.start(now);
      sweep.stop(now + 0.27);

      const pop = ctx.createOscillator();
      const popGain = ctx.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(520, now + 0.27);
      pop.frequency.exponentialRampToValueAtTime(920, now + 0.34);
      popGain.gain.setValueAtTime(0.001, now + 0.27);
      popGain.gain.linearRampToValueAtTime(0.42, now + 0.28);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      pop.connect(popGain).connect(master);
      pop.start(now + 0.27);
      pop.stop(now + 0.37);
      activeNodes.push(sweep, pop);
      break;
    }

    case 'bell': {
      // Warm three-note campus bell chord (~470ms)
      const chord = [392.0, 493.88, 587.33]; // G4 - B4 - D5 warm triad
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const start = now + idx * 0.045;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.32, start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
        osc.connect(g).connect(master);
        osc.start(start);
        osc.stop(now + 0.47);
        activeNodes.push(osc);
      });
      break;
    }
  }
}
