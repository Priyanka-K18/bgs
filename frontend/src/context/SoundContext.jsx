import React, { createContext, useContext, useState, useRef } from 'react';

export const SoundContext = createContext();

export const SoundProvider = ({ children }) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioCtxRef = useRef(null);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const playBeep = () => {
    if (!soundEnabled) return;
    initAudio();
    const ctx = audioCtxRef.current;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  };

  const playSiren = () => {
    if (!soundEnabled) return;
    initAudio();
    const ctx = audioCtxRef.current;
    
    let now = ctx.currentTime;
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    
    osc.type = 'square';
    
    // Simulate a wailing siren
    for(let i = 0; i < 5; i++) {
        osc.frequency.setValueAtTime(500, now + i);
        osc.frequency.linearRampToValueAtTime(1000, now + i + 0.5);
        osc.frequency.linearRampToValueAtTime(500, now + i + 1);
    }
    
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 4.9);
    gain.gain.linearRampToValueAtTime(0.01, now + 5);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 5);
  };

  return (
    <SoundContext.Provider value={{ soundEnabled, setSoundEnabled, playBeep, playSiren }}>
      {children}
    </SoundContext.Provider>
  );
};
