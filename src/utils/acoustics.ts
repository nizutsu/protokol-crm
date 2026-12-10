"use client";

import { useProtokolStore } from '../lib/store';

// Lazy initialization of AudioContext to comply with browser autoplay policies
let audioCtx: AudioContext | null = null;

const getAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
};

/**
 * A deep, short low-frequency click.
 * Used for Drag-and-Drop drops.
 */
export const playSnap = () => {
  if (!useProtokolStore.getState().isAudioEnabled) return;
  
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  
  // Frequency drops from 100Hz to 40Hz in 0.05s
  osc.frequency.setValueAtTime(100, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.05);

  // Gain envelope for a sharp click
  gain.gain.setValueAtTime(1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.05);
};

/**
 * A sharp, high-precision double-pulse.
 * Used for Judicial Scout live notifications.
 */
export const playAlert = () => {
  if (!useProtokolStore.getState().isAudioEnabled) return;

  const ctx = getAudioContext();
  
  const playPulse = (timeOffset: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, ctx.currentTime + timeOffset);

    gain.gain.setValueAtTime(0, ctx.currentTime + timeOffset);
    gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + timeOffset + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + timeOffset + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + timeOffset);
    osc.stop(ctx.currentTime + timeOffset + 0.08);
  };

  playPulse(0);
  playPulse(0.12); // Second pulse slightly after
};

/**
 * A heavy, metallic thud.
 * Used when entering the Security Perimeter or locking a contract.
 */
export const playLock = () => {
  if (!useProtokolStore.getState().isAudioEnabled) return;

  const ctx = getAudioContext();
  
  // Complex oscillator combination
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'square';
  osc2.type = 'sawtooth';

  osc1.frequency.setValueAtTime(60, ctx.currentTime);
  osc1.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.15);
  
  osc2.frequency.setValueAtTime(90, ctx.currentTime);
  osc2.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.15);

  gain.gain.setValueAtTime(0.8, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(ctx.currentTime);
  osc2.start(ctx.currentTime);
  osc1.stop(ctx.currentTime + 0.15);
  osc2.stop(ctx.currentTime + 0.15);
};

/**
 * A stark, atonal buzz.
 * Used for validation failures.
 */
export const playError = () => {
  if (!useProtokolStore.getState().isAudioEnabled) return;

  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(150, ctx.currentTime);
  // Slight frequency modulation for a "buzz" feel
  osc.frequency.linearRampToValueAtTime(140, ctx.currentTime + 0.2);

  gain.gain.setValueAtTime(0.5, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.2);
};
