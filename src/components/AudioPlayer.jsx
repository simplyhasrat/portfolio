import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Music, Sparkles } from 'lucide-react';

export default function AudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1.0); // default 100% volume
  const [isExpanded, setIsExpanded] = useState(false);
  const [bars, setBars] = useState([20, 45, 70, 35, 55]);
  const hasAutostartedRef = useRef(false);

  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const isPlayingRef = useRef(false);
  const synthTimerRef = useRef(null);
  const arpTimerRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);

  // Initialize saved volume from session
  useEffect(() => {
    try {
      const savedVol = sessionStorage.getItem('hasrat_audio_volume');
      if (savedVol !== null) setVolume(parseFloat(savedVol));
    } catch (e) {}
  }, []);

  // Auto-start on first user interaction (preloader click unlocks AudioContext)
  useEffect(() => {
    const tryAutostart = async () => {
      if (hasAutostartedRef.current) return;
      hasAutostartedRef.current = true;
      // Small delay so the page is settled after preloader exits
      await new Promise(r => setTimeout(r, 800));
      await startPlayback();
    };
    window.addEventListener('click', tryAutostart, { once: true });
    window.addEventListener('keydown', tryAutostart, { once: true });
    return () => {
      window.removeEventListener('click', tryAutostart);
      window.removeEventListener('keydown', tryAutostart);
    };
  }, []);

  // Update master gain when volume or mute changes
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const targetGain = isMuted ? 0 : volume * 0.22;
      masterGainRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.08);
    }
    try {
      sessionStorage.setItem('hasrat_audio_volume', volume.toString());
    } catch (e) {}
  }, [volume, isMuted]);

  // ── Audio Engine ──────────────────────────────────────────────────────────
  const initAudioEngine = () => {
    if (audioCtxRef.current) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGainRef.current = masterGain;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyserRef.current = analyser;

    masterGain.connect(analyser);
    analyser.connect(ctx.destination);
  };

  // Play a bright chord pad — sine + square mix for sparkle
  const playChordPad = (freqs, duration = 3.8) => {
    if (!audioCtxRef.current || !isPlayingRef.current) return;
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;

    freqs.forEach((freq, idx) => {
      // Sparkly sine note
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator(); // octave up for shimmer
      const noteGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800 + idx * 200, now);
      filter.Q.setValueAtTime(0.6, now);

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc1.detune.setValueAtTime((Math.random() - 0.5) * 6, now);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now); // octave shimmer
      osc2.detune.setValueAtTime((Math.random() - 0.5) * 10, now);

      // Bright, snappy attack — cheerful!
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.13 / freqs.length, now + 0.18);
      noteGain.gain.setValueAtTime(0.10 / freqs.length, now + 0.6);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(masterGainRef.current);

      osc1.start(now); osc1.stop(now + duration + 0.1);
      osc2.start(now); osc2.stop(now + duration + 0.1);
    });
  };

  // Play a single bright pluck note (for arpeggio feel)
  const playPluck = (freq, delaySeconds = 0) => {
    if (!audioCtxRef.current || !isPlayingRef.current) return;
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime + delaySeconds;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 2, now);
    filter.Q.setValueAtTime(2.0, now);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime((Math.random() - 0.5) * 5, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.04); // punchy attack
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGainRef.current);

    osc.start(now);
    osc.stop(now + 1.0);
  };

  // ── Cheerful progression: C → G → Am → F (I–V–vi–IV, the "happy" progression)
  // Notes pitched upward for brightness and energy
  const chordProgression = [
    { pad: [261.63, 329.63, 392.00, 523.25], arp: [261.63, 329.63, 392.00, 523.25, 659.25] }, // C  (C E G C5 E5)
    { pad: [196.00, 246.94, 293.66, 392.00], arp: [392.00, 493.88, 587.33, 392.00, 293.66] }, // G  (G B D G4)
    { pad: [220.00, 261.63, 329.63, 440.00], arp: [220.00, 261.63, 329.63, 440.00, 523.25] }, // Am (A C E A4)
    { pad: [174.61, 220.00, 261.63, 349.23], arp: [349.23, 440.00, 523.25, 349.23, 261.63] }, // F  (F A C F4)
  ];

  // Schedule one full chord: pad + cheerful ascending arpeggio
  const scheduleChord = (chordData) => {
    if (!isPlayingRef.current) return;
    playChordPad(chordData.pad, 3.6);
    // Staggered arpeggio notes for a bouncy, engaging feel
    chordData.arp.forEach((freq, i) => {
      playPluck(freq, i * 0.14);
    });
  };

  const startMusicLoop = () => {
    let chordIdx = 0;
    const scheduleNext = () => {
      if (!isPlayingRef.current) return;
      scheduleChord(chordProgression[chordIdx % chordProgression.length]);
      chordIdx++;
      // 2.8 seconds per chord — upbeat and engaging, not slow or sleepy
      synthTimerRef.current = setTimeout(scheduleNext, 2800);
    };
    scheduleNext();
  };

  // ── Visualizer ────────────────────────────────────────────────────────────
  const updateVisualizer = () => {
    if (analyserRef.current && isPlayingRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);
      setBars([
        Math.max(15, (dataArray[1] || 20) * 0.45),
        Math.max(25, (dataArray[3] || 45) * 0.5),
        Math.max(40, (dataArray[5] || 65) * 0.55),
        Math.max(25, (dataArray[7] || 40) * 0.5),
        Math.max(15, (dataArray[9] || 25) * 0.45),
      ]);
    } else {
      setBars([15, 20, 25, 20, 15]);
    }
    animFrameRef.current = requestAnimationFrame(updateVisualizer);
  };

  // ── Shared start logic (used by autostart AND toggle button) ───────────────
  const startPlayback = async () => {
    initAudioEngine();
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
    if (isPlayingRef.current) return; // already playing
    isPlayingRef.current = true;
    setIsPlaying(true);
    const targetGain = isMuted ? 0 : volume * 0.22;
    masterGainRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.5);
    startMusicLoop();
    animFrameRef.current = requestAnimationFrame(updateVisualizer);
  };

  const stopPlayback = () => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.3);
    }
    clearTimeout(synthTimerRef.current);
    clearTimeout(arpTimerRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setBars([12, 12, 12, 12, 12]);
  };

  const handleTogglePlay = async () => {
    if (!isPlaying) {
      await startPlayback();
    } else {
      stopPlayback();
    }
  };

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      clearTimeout(synthTimerRef.current);
      clearTimeout(arpTimerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch (e) {}
      }
    };
  }, []);

  return (
    <div className="fixed bottom-6 left-6 z-40 select-none font-sans">
      <div 
        className={`flex items-center gap-3 p-2.5 rounded-full glass-card border border-sage-light/80 shadow-card-elevated backdrop-blur-xl transition-all duration-300 ${
          isExpanded ? 'pr-4 bg-cream/95' : 'bg-cream/85 hover:bg-cream'
        }`}
      >
        {/* Play/Pause Main Button */}
        <button
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play cheerful background music'}
          className="relative w-9 h-9 rounded-full bg-dustypink hover:bg-dustypink-hover text-charcoal-soft flex items-center justify-center transition-transform hover:scale-105 active:scale-95 shadow-soft-botanical"
          title={isPlaying ? 'Pause ambient music' : 'Play ambient music'}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 text-charcoal-soft fill-charcoal-soft" />
          ) : (
            <Play className="w-4 h-4 text-charcoal-soft fill-charcoal-soft ml-0.5" />
          )}

          {/* Glowing pulse ring when playing */}
          {isPlaying && (
            <span className="absolute -inset-1 rounded-full border border-dustypink animate-ping pointer-events-none opacity-40" />
          )}
        </button>

        {/* Animated Visualizer Bars & Status */}
        <div 
          className="flex items-center gap-2.5 cursor-pointer py-1"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-end gap-1 h-5 w-6 px-0.5 justify-center">
            {bars.map((h, i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-sage-deep transition-all duration-150"
                style={{
                  height: `${Math.min(100, Math.max(15, h))}%`,
                  opacity: isPlaying ? 0.9 : 0.35,
                }}
              />
            ))}
          </div>

          <div className="hidden sm:flex flex-col text-left">
            <span className="text-[11px] font-semibold text-charcoal-soft tracking-tight flex items-center gap-1">
              <span>Cheerful Vibes ✦</span>
              {isPlaying && <Sparkles className="w-2.5 h-2.5 text-rose-muted animate-pulse" />}
            </span>
            <span className="text-[9px] uppercase tracking-wider text-charcoal-muted font-mono">
              {isPlaying ? 'Upbeat Mix • Playing' : 'Music • Click to Play'}
            </span>
          </div>
        </div>

        {/* Expandable Controls: Volume Slider & Mute Toggle */}
        <div className={`flex items-center gap-2 overflow-hidden transition-all duration-300 ${isExpanded ? 'max-w-[160px] opacity-100 ml-1' : 'max-w-0 opacity-0'}`}>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-1.5 rounded-full hover:bg-sage-light/60 text-charcoal-muted hover:text-charcoal-soft transition-colors"
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-muted" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-sage-deep" />
            )}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            aria-label="Background music volume"
            className="w-16 h-1 bg-sage-light rounded-lg appearance-none cursor-pointer accent-sage-deep"
          />

          <span className="text-[10px] font-mono text-charcoal-faint min-w-[24px]">
            {isMuted ? '0%' : `${Math.round(volume * 100)}%`}
          </span>
        </div>
      </div>
    </div>
  );
}
