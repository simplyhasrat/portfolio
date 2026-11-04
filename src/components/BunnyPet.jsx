import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Heart, Sparkles, Star } from 'lucide-react';

// Random helper
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export default function BunnyPet() {
  const containerRef = useRef(null);
  const animFrameRef = useRef(null);
  const targetPosRef = useRef({ x: 0, y: 0 });
  const currentPosRef = useRef({ x: 0, y: 0 });

  // States
  const [isBlinking, setIsBlinking] = useState(false);
  const [twitchEar, setTwitchEar] = useState(null); // 'left' | 'right' | null
  const [isTickled, setIsTickled] = useState(false);
  const [isEatingCarrot, setIsEatingCarrot] = useState(false);
  const [particles, setParticles] = useState([]);
  const [speechBubble, setSpeechBubble] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [gaze, setGaze] = useState({ headX: 0, headY: 0, eyeX: 0, eyeY: 0, rot: 0 });

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Track cursor position smoothly with Lerp in RAF
  useEffect(() => {
    const handleMouseMove = (e) => {
      targetPosRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let running = true;
    const updateGaze = () => {
      if (!running) return;

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const bunnyCenterX = rect.left + rect.width / 2;
        const bunnyCenterY = rect.top + rect.height * 0.4;

        // Smooth Lerp towards target cursor
        currentPosRef.current.x += (targetPosRef.current.x - currentPosRef.current.x) * 0.1;
        currentPosRef.current.y += (targetPosRef.current.y - currentPosRef.current.y) * 0.1;

        const dx = currentPosRef.current.x - bunnyCenterX;
        const dy = currentPosRef.current.y - bunnyCenterY;
        const dist = Math.hypot(dx, dy) || 1;

        // Angle in radians
        const angle = Math.atan2(dy, dx);
        // Normalized gaze radius
        const maxEyeOffset = 3.5;
        const eyeOffset = Math.min(dist / 60, 1) * maxEyeOffset;

        // Head tilt and slight translation towards gaze
        const headMaxTilt = 7; // degrees
        const headTilt = Math.max(-headMaxTilt, Math.min(headMaxTilt, (dx / window.innerWidth) * 20));
        const headShiftX = Math.cos(angle) * Math.min(dist / 100, 3);
        const headShiftY = Math.sin(angle) * Math.min(dist / 100, 2);

        setGaze({
          headX: headShiftX,
          headY: headShiftY,
          eyeX: Math.cos(angle) * eyeOffset,
          eyeY: Math.sin(angle) * eyeOffset,
          rot: headTilt,
        });
      }

      animFrameRef.current = requestAnimationFrame(updateGaze);
    };

    // Center target initially
    targetPosRef.current = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.5 };
    currentPosRef.current = { ...targetPosRef.current };
    animFrameRef.current = requestAnimationFrame(updateGaze);

    return () => {
      running = false;
      window.removeEventListener('mousemove', handleMouseMove);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Idle behaviors: blinking, ear twitching, eating carrot
  useEffect(() => {
    if (reducedMotion) return;

    let blinkTimer;
    let earTimer;
    let carrotTimer;

    const scheduleBlink = () => {
      blinkTimer = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 160);
        scheduleBlink();
      }, rand(2800, 6500));
    };

    const scheduleEarTwitch = () => {
      earTimer = setTimeout(() => {
        setTwitchEar(Math.random() > 0.5 ? 'left' : 'right');
        setTimeout(() => setTwitchEar(null), 350);
        scheduleEarTwitch();
      }, rand(4000, 8500));
    };

    const scheduleCarrot = () => {
      carrotTimer = setTimeout(() => {
        // Only eat if not currently being tickled
        if (!isTickled) {
          setIsEatingCarrot(true);
          // Spawn little cute munch sparkles
          triggerParticles(['🥕', '✨'], 3);
          setTimeout(() => {
            setIsEatingCarrot(false);
            scheduleCarrot();
          }, rand(3800, 4800));
        } else {
          scheduleCarrot();
        }
      }, rand(15000, 26000));
    };

    scheduleBlink();
    scheduleEarTwitch();
    scheduleCarrot();

    return () => {
      clearTimeout(blinkTimer);
      clearTimeout(earTimer);
      clearTimeout(carrotTimer);
    };
  }, [reducedMotion, isTickled]);

  // Spawn floating particles (hearts, stars, carrots)
  const triggerParticles = useCallback((emojis = ['💖', '✨', '⭐'], count = 4) => {
    if (reducedMotion) return;
    const newItems = Array.from({ length: count }).map((_, i) => ({
      id: Date.now() + i + Math.random(),
      emoji: emojis[rand(0, emojis.length - 1)],
      left: rand(10, 80),
      driftX: rand(-25, 25),
      driftY: rand(-60, -90),
      duration: rand(1200, 1800),
      scale: (rand(85, 125) / 100).toFixed(2),
    }));

    setParticles((prev) => [...prev.slice(-6), ...newItems]);

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !newItems.some((n) => n.id === p.id)));
    }, 2000);
  }, [reducedMotion]);

  // Tickle / Interaction Handler
  const tickleTimeoutRef = useRef(null);
  const bubbleTimeoutRef = useRef(null);

  const handleTickle = useCallback(() => {
    setIsTickled(true);
    setIsEatingCarrot(false); // Stop eating carrot when tickled

    // Playful speech bubbles
    const cutePhrases = [
      'Hehehe! 💕',
      'That tickles! 🥰',
      '*giggle* ✨',
      'Squeak! 💖',
      'Yay bunny love! 🌸',
      'Aww! (*^ω^*)',
    ];
    setSpeechBubble(cutePhrases[rand(0, cutePhrases.length - 1)]);

    // Trigger burst of floating hearts and stars
    triggerParticles(['💖', '✨', '💕', '⭐'], 5);

    if (tickleTimeoutRef.current) clearTimeout(tickleTimeoutRef.current);
    if (bubbleTimeoutRef.current) clearTimeout(bubbleTimeoutRef.current);

    tickleTimeoutRef.current = setTimeout(() => {
      setIsTickled(false);
    }, 1400);

    bubbleTimeoutRef.current = setTimeout(() => {
      setSpeechBubble(null);
    }, 2200);
  }, [triggerParticles]);

  // Mobile or Click handler to feed / interact
  const handleClick = () => {
    if (!isTickled && !isEatingCarrot) {
      // 30% chance to pull out a carrot on click, otherwise tickle giggle
      if (Math.random() < 0.35) {
        setIsEatingCarrot(true);
        setSpeechBubble('*crunch crunch* 🥕');
        triggerParticles(['🥕', '✨'], 3);
        setTimeout(() => setIsEatingCarrot(false), 3600);
        setTimeout(() => setSpeechBubble(null), 2000);
      } else {
        handleTickle();
      }
    } else {
      handleTickle();
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 select-none pointer-events-none"
      aria-label="Interactive Virtual Pet Bunny"
    >
      {/* Interactive Bunny Wrapper */}
      <div
        className="relative group pointer-events-auto cursor-pointer"
        onMouseEnter={handleTickle}
        onClick={handleClick}
        onTouchStart={handleTickle}
        title="Tickle the cute bunny!"
      >
        {/* Playful Floating Speech Bubble */}
        {speechBubble && (
          <div
            className="absolute -top-10 right-0 sm:right-2 transform -translate-y-1 bg-cream/95 backdrop-blur-md px-3 py-1 rounded-2xl shadow-card-elevated border border-dustypink/40 text-[11px] font-sans font-medium text-charcoal-soft whitespace-nowrap animate-bounce pointer-events-none z-50 flex items-center gap-1"
            style={{ animationDuration: '1.2s' }}
          >
            {speechBubble}
            {/* Triangle tail */}
            <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-cream/95 border-b border-r border-dustypink/40 transform rotate-45" />
          </div>
        )}

        {/* Floating Particle Emojis (Hearts, Stars, Carrots) */}
        <div className="absolute inset-0 pointer-events-none overflow-visible">
          {particles.map((p) => (
            <span
              key={p.id}
              className="absolute text-sm particle-float select-none"
              style={{
                left: `${p.left}%`,
                bottom: '40px',
                '--drift-x': `${p.driftX}px`,
                '--drift-y': `${p.driftY}px`,
                '--duration': `${p.duration}ms`,
                '--scale': p.scale,
              }}
            >
              {p.emoji}
            </span>
          ))}
        </div>

        {/* Cute Bunny SVG */}
        <svg
          width="96"
          height="108"
          viewBox="0 0 160 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`filter drop-shadow-md transition-transform duration-200 ${
            isTickled ? 'bunny-tickle-active' : ''
          }`}
          style={{
            transformOrigin: 'bottom center',
          }}
        >
          {/* Subtle Ground Shadow */}
          <ellipse cx="80" cy="168" rx="46" ry="7" fill="rgba(36, 42, 36, 0.15)" />

          {/* Fluffy Round Cotton Tail */}
          <circle cx="28" cy="142" r="13" fill="#2E3330" />
          <circle cx="27" cy="140" r="10" fill="#3D4440" />
          <circle cx="25" cy="138" r="4" fill="#58605B" />

          {/* Back Paws / Base Feet */}
          <ellipse cx="50" cy="163" rx="14" ry="8" fill="#1C201E" />
          <ellipse cx="110" cy="163" rx="14" ry="8" fill="#1C201E" />
          {/* Paw pads (soft pink) */}
          <ellipse cx="50" cy="163" rx="6" ry="3.5" fill="#F4A8B9" opacity="0.6" />
          <ellipse cx="110" cy="163" rx="6" ry="3.5" fill="#F4A8B9" opacity="0.6" />

          {/* Plump Bunny Body */}
          <g className={!reducedMotion && !isTickled ? 'bunny-breathe' : ''}>
            <ellipse cx="80" cy="128" rx="46" ry="34" fill="#222624" />
            {/* Soft Chest Highlight */}
            <ellipse cx="80" cy="126" rx="36" ry="26" fill="#292E2B" />
            {/* Cute Soft Tummy Patch */}
            <ellipse cx="80" cy="132" rx="22" ry="17" fill="#343A37" />
          </g>

          {/* HEAD & EARS GROUP (Follows Cursor Gaze) */}
          <g
            style={{
              transform: `translate(${gaze.headX}px, ${gaze.headY}px) rotate(${gaze.rot}deg)`,
              transformOrigin: '80px 95px',
              transition: 'transform 0.08s ease-out',
            }}
          >
            {/* LEFT EAR */}
            <g
              className={
                isTickled
                  ? 'ear-wiggle-left'
                  : twitchEar === 'left'
                  ? 'ear-twitch-left'
                  : ''
              }
              style={{ transformOrigin: '56px 65px' }}
            >
              {/* Outer Ear */}
              <path
                d="M58 68 C42 45 42 12 55 5 C66 -1 76 25 66 65 Z"
                fill="#222624"
              />
              {/* Inner Ear (Rose Pink) */}
              <path
                d="M58 60 C48 42 48 18 55 12 C62 8 68 28 62 58 Z"
                fill="#F7B2C2"
              />
            </g>

            {/* RIGHT EAR */}
            <g
              className={
                isTickled
                  ? 'ear-wiggle-right'
                  : twitchEar === 'right'
                  ? 'ear-twitch-right'
                  : ''
              }
              style={{ transformOrigin: '104px 65px' }}
            >
              {/* Outer Ear */}
              <path
                d="M102 68 C118 45 118 12 105 5 C94 -1 84 25 94 65 Z"
                fill="#222624"
              />
              {/* Inner Ear (Rose Pink) */}
              <path
                d="M102 60 C112 42 112 18 105 12 C98 8 92 28 98 58 Z"
                fill="#F7B2C2"
              />
            </g>

            {/* Bunny Head Circle / Chubby Cheeks */}
            <ellipse cx="80" cy="88" rx="38" ry="32" fill="#222624" />
            {/* Subtle Forehead Depth */}
            <ellipse cx="80" cy="85" rx="34" ry="27" fill="#282D2A" />

            {/* Cute Rosy Cheeks Blush */}
            <ellipse cx="54" cy="98" rx="8" ry="5" fill="#FFAAA6" opacity="0.65" />
            <ellipse cx="106" cy="98" rx="8" ry="5" fill="#FFAAA6" opacity="0.65" />

            {/* Whiskers */}
            <g stroke="#E8E2D5" strokeWidth="1.2" strokeLinecap="round" opacity="0.5">
              {/* Left Whiskers */}
              <line x1="50" y1="96" x2="28" y2="92" />
              <line x1="49" y1="99" x2="27" y2="102" />
              {/* Right Whiskers */}
              <line x1="110" y1="96" x2="132" y2="92" />
              <line x1="111" y1="99" x2="133" y2="102" />
            </g>

            {/* EYES */}
            {isTickled ? (
              /* Joyful Squinting Eyes when tickled (^ ^) */
              <g stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none">
                <path d="M57 88 Q65 79 73 88" />
                <path d="M87 88 Q95 79 103 88" />
              </g>
            ) : isBlinking ? (
              /* Blink closed curved line */
              <g stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none">
                <path d="M58 87 Q65 91 72 87" />
                <path d="M88 87 Q95 91 102 87" />
              </g>
            ) : (
              /* Big Expressive Cartoon Eyes with Gaze Follow & Catchlights */
              <g>
                {/* Left Eye Socket */}
                <ellipse cx="65" cy="85" rx="9" ry="11" fill="#141715" />
                {/* Right Eye Socket */}
                <ellipse cx="95" cy="85" rx="9" ry="11" fill="#141715" />

                {/* Left Pupil + Iris */}
                <g style={{ transform: `translate(${gaze.eyeX}px, ${gaze.eyeY}px)` }}>
                  <ellipse cx="65" cy="85" rx="7.5" ry="9.5" fill="#0C0E0D" />
                  {/* Eye sparkle highlights (Anime / Cartoon look) */}
                  <circle cx="63" cy="81.5" r="3.2" fill="#FFFFFF" />
                  <circle cx="67.5" cy="87.5" r="1.6" fill="#FFFFFF" />
                </g>

                {/* Right Pupil + Iris */}
                <g style={{ transform: `translate(${gaze.eyeX}px, ${gaze.eyeY}px)` }}>
                  <ellipse cx="95" cy="85" rx="7.5" ry="9.5" fill="#0C0E0D" />
                  {/* Eye sparkle highlights */}
                  <circle cx="93" cy="81.5" r="3.2" fill="#FFFFFF" />
                  <circle cx="97.5" cy="87.5" r="1.6" fill="#FFFFFF" />
                </g>
              </g>
            )}

            {/* Cute Pink Heart/Triangular Nose */}
            <path
              d="M77 94 C77 92.5 78.5 91 80 91 C81.5 91 83 92.5 83 94 C83 95.8 80 98 80 98 C80 98 77 95.8 77 94 Z"
              fill="#F48FB1"
            />

            {/* MOUTH & EXPRESSIONS */}
            {isTickled ? (
              /* Open laughing mouth with tongue */
              <g>
                <path
                  d="M74 100 Q80 112 86 100 Z"
                  fill="#8B263E"
                  stroke="#222624"
                  strokeWidth="1.2"
                />
                {/* Cute tongue */}
                <path
                  d="M76 104 Q80 111 84 104 Q80 102 76 104 Z"
                  fill="#FF8DA1"
                />
              </g>
            ) : isEatingCarrot ? (
              /* Chewing mouth animation */
              <g className="mouth-chew">
                <path
                  d="M75 99 Q80 104 85 99"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            ) : (
              /* Classic adorable cat/bunny smile (ω) */
              <path
                d="M73 99 Q77 103 80 99 Q83 103 87 99"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </g>

          {/* FRONT PAWS & CARROT */}
          {isEatingCarrot ? (
            /* Holding Carrot Eating State */
            <g className="carrot-holding">
              {/* Carrot Body */}
              <g className="carrot-munch">
                {/* Carrot Foliage (Green Tops) */}
                <path
                  d="M73 135 C68 142 62 144 58 143 C65 138 69 135 73 134"
                  fill="#589B55"
                />
                <path
                  d="M74 135 C70 145 66 148 61 149 C67 141 71 136 74 134"
                  fill="#458342"
                />
                {/* Carrot Root (Crisp Orange with Ridges) */}
                <polygon
                  points="73,116 87,116 83,142 77,142"
                  fill="#FF7E29"
                  stroke="#E86210"
                  strokeWidth="1"
                />
                {/* Carrot detail ridges */}
                <line x1="75" y1="122" x2="81" y2="122" stroke="#D35400" strokeWidth="1" />
                <line x1="79" y1="128" x2="85" y2="128" stroke="#D35400" strokeWidth="1" />
                <line x1="76" y1="134" x2="82" y2="134" stroke="#D35400" strokeWidth="1" />
              </g>

              {/* Both Paws Clasping the Carrot */}
              <ellipse cx="68" cy="124" rx="8" ry="6" fill="#1C201E" />
              <ellipse cx="92" cy="124" rx="8" ry="6" fill="#1C201E" />
              <circle cx="68" cy="124" r="3" fill="#F4A8B9" opacity="0.5" />
              <circle cx="92" cy="124" r="3" fill="#F4A8B9" opacity="0.5" />
            </g>
          ) : (
            /* Normal Resting Front Paws */
            <g className={!reducedMotion && !isTickled ? 'bunny-breathe' : ''}>
              <ellipse cx="67" cy="133" rx="7" ry="5.5" fill="#1C201E" />
              <ellipse cx="93" cy="133" rx="7" ry="5.5" fill="#1C201E" />
              {/* Pink paw tips */}
              <circle cx="67" cy="134" r="2.5" fill="#F4A8B9" opacity="0.5" />
              <circle cx="93" cy="134" r="2.5" fill="#F4A8B9" opacity="0.5" />
            </g>
          )}
        </svg>

        {/* Tiny "Pet Me" Hint Badge on Initial Hover */}
        <div className="absolute -top-1 right-1/2 translate-x-1/2 opacity-0 group-hover:opacity-80 transition-opacity duration-300 pointer-events-none">
          <span className="text-[10px] tracking-wide text-charcoal-muted bg-cream/90 backdrop-blur-xs px-2 py-0.5 rounded-full border border-dustypink/30 shadow-xs whitespace-nowrap">
            tap / tickle ✨
          </span>
        </div>
      </div>

      {/* Embedded Animations and Keyframes */}
      <style>{`
        /* Gentle natural breathing animation */
        .bunny-breathe {
          animation: bunnyBreatheAnim 3.8s ease-in-out infinite;
          transform-origin: 80px 140px;
        }
        @keyframes bunnyBreatheAnim {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.025, 0.985); }
        }

        /* Tickle Wiggle / Bounce */
        .bunny-tickle-active {
          animation: bunnyTickleBounce 0.4s ease-in-out infinite alternate;
        }
        @keyframes bunnyTickleBounce {
          0% {
            transform: scale(1.08, 0.94) rotate(-3.5deg) translateY(-2px);
          }
          100% {
            transform: scale(0.95, 1.07) rotate(3.5deg) translateY(-8px);
          }
        }

        /* Ear twitches */
        .ear-twitch-left {
          animation: earTwitchLeftAnim 0.35s ease-in-out;
        }
        @keyframes earTwitchLeftAnim {
          0%, 100% { transform: rotate(0deg); }
          30% { transform: rotate(-12deg); }
          60% { transform: rotate(6deg); }
        }

        .ear-twitch-right {
          animation: earTwitchRightAnim 0.35s ease-in-out;
        }
        @keyframes earTwitchRightAnim {
          0%, 100% { transform: rotate(0deg); }
          30% { transform: rotate(12deg); }
          60% { transform: rotate(-6deg); }
        }

        /* Ears shake wildly when tickled */
        .ear-wiggle-left {
          animation: earWiggleLeftAnim 0.25s ease-in-out infinite alternate;
        }
        @keyframes earWiggleLeftAnim {
          0% { transform: rotate(-14deg); }
          100% { transform: rotate(8deg); }
        }

        .ear-wiggle-right {
          animation: earWiggleRightAnim 0.25s ease-in-out infinite alternate;
        }
        @keyframes earWiggleRightAnim {
          0% { transform: rotate(14deg); }
          100% { transform: rotate(-8deg); }
        }

        /* Carrot chewing animation */
        .mouth-chew {
          animation: mouthChewAnim 0.25s ease-in-out infinite alternate;
          transform-origin: 80px 100px;
        }
        @keyframes mouthChewAnim {
          0% { transform: scaleY(0.7); }
          100% { transform: scaleY(1.3); }
        }

        .carrot-munch {
          animation: carrotMunchAnim 0.35s ease-in-out infinite alternate;
          transform-origin: 80px 120px;
        }
        @keyframes carrotMunchAnim {
          0% { transform: rotate(-3deg) translateY(0); }
          100% { transform: rotate(3deg) translateY(-2px); }
        }

        /* Floating particles (hearts, stars, carrots) */
        .particle-float {
          animation: floatUpFade var(--duration) ease-out forwards;
          transform-origin: center;
        }
        @keyframes floatUpFade {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.6);
          }
          40% {
            opacity: 1;
            transform: translate(calc(var(--drift-x) * 0.5), calc(var(--drift-y) * 0.5)) scale(var(--scale));
          }
          100% {
            opacity: 0;
            transform: translate(var(--drift-x), var(--drift-y)) scale(calc(var(--scale) * 1.2));
          }
        }

        /* Accessibility: Prefers reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .bunny-breathe,
          .bunny-tickle-active,
          .ear-twitch-left,
          .ear-twitch-right,
          .ear-wiggle-left,
          .ear-wiggle-right,
          .mouth-chew,
          .carrot-munch,
          .particle-float {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
}
