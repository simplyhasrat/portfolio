import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Music, Sparkles } from 'lucide-react';

export default function AudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.3); // default 30% subtle volume
  const [isExpanded, setIsExpanded] = useState(false);
  const [bars, setBars] = useState([20, 45, 70, 35, 55]);

  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  const isPlayingRef = useRef(false);
  const synthTimerRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);

  // Initialize saved volume from session
  useEffect(() => {
    try {
      const savedVol = sessionStorage.getItem('hasrat_audio_volume');
      if (savedVol !== null) {
        setVolume(parseFloat(savedVol));
      }
    } catch (e) {
      // Ignore sessionStorage restrictions if any
    }
  }, []);

  // Update master gain when volume or mute changes
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const targetGain = isMuted ? 0 : volume * 0.18; // soft ambient ceiling
      masterGainRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.08);
    }
    try {
      sessionStorage.setItem('hasrat_audio_volume', volume.toString());
    } catch (e) {}
  }, [volume, isMuted]);

  // Dreamy Lo-Fi Generative Web Audio Synthesizer
  const initAudioEngine = () => {
    if (audioCtxRef.current) return;

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGainRef.current = masterGain;

    // Analyser node for real-time visualizer
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyserRef.current = analyser;

    masterGain.connect(analyser);
    analyser.connect(ctx.destination);
  };

  // Play a dreamy ambient chord with gentle attack & decay
  const playAmbientChord = (frequencies, duration = 5.5) => {
    if (!audioCtxRef.current || !isPlayingRef.current) return;
    const ctx = audioCtxRef.current;

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      // Warm lo-fi tape filter
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(550 + idx * 80, ctx.currentTime);
      filter.Q.setValueAtTime(1.5, ctx.currentTime);

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      // Subtle detune for lush tape chorusing
      osc.detune.setValueAtTime((Math.random() - 0.5) * 12, ctx.currentTime);

      // Envelope: gentle fade-in, long dreamy sustain, soft release
      const now = ctx.currentTime;
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.12 / frequencies.length, now + 1.2);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(masterGainRef.current);

      osc.start(now);
      osc.stop(now + duration + 0.1);
    });
  };

  // Ambient chord progression: F#maj7 -> Bmaj7 -> D#m7 -> C#sus
  const chordProgression = [
    [185.00, 233.08, 277.18, 349.23, 440.00], // F#maj9
    [246.94, 311.13, 369.99, 440.00, 493.88], // Bmaj7
    [155.56, 233.08, 277.18, 369.99, 466.16], // D#m9
    [138.59, 207.65, 277.18, 329.63, 415.30], // C#sus
  ];

  const startMusicLoop = () => {
    let chordIdx = 0;
    const scheduleNext = () => {
      if (!isPlayingRef.current) return;
      const chord = chordProgression[chordIdx % chordProgression.length];
      playAmbientChord(chord, 6.0);
      chordIdx++;
      synthTimerRef.current = setTimeout(scheduleNext, 4800);
    };

    scheduleNext();
  };

  // Visualizer loop reading frequency data
  const updateVisualizer = () => {
    if (analyserRef.current && isPlayingRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);

      const newBars = [
        Math.max(15, (dataArray[1] || 20) * 0.4),
        Math.max(25, (dataArray[3] || 40) * 0.45),
        Math.max(35, (dataArray[5] || 60) * 0.5),
        Math.max(20, (dataArray[7] || 35) * 0.45),
        Math.max(15, (dataArray[9] || 25) * 0.4),
      ];
      setBars(newBars);
    } else {
      setBars([15, 20, 25, 20, 15]);
    }
    animFrameRef.current = requestAnimationFrame(updateVisualizer);
  };

  const handleTogglePlay = async () => {
    initAudioEngine();

    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }

    if (!isPlaying) {
      isPlayingRef.current = true;
      setIsPlaying(true);

      // Smooth fade-in
      const targetGain = isMuted ? 0 : volume * 0.18;
      masterGainRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.4);

      startMusicLoop();
      animFrameRef.current = requestAnimationFrame(updateVisualizer);
    } else {
      isPlayingRef.current = false;
      setIsPlaying(false);

      // Smooth fade-out
      if (masterGainRef.current && audioCtxRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.3);
      }

      clearTimeout(synthTimerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      setBars([12, 12, 12, 12, 12]);
    }
  };

  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      clearTimeout(synthTimerRef.current);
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
          aria-label={isPlaying ? 'Pause background music' : 'Play dreamy ambient background music'}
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
              <span>Ambient Soundscape</span>
              {isPlaying && <Sparkles className="w-2.5 h-2.5 text-rose-muted animate-pulse" />}
            </span>
            <span className="text-[9px] uppercase tracking-wider text-charcoal-muted font-mono">
              {isPlaying ? 'Dreamy Lo-fi • Playing' : 'Ambient Music • Off'}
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
