import React, { useEffect, useState, useRef } from 'react';
import { Heart, Star } from 'lucide-react';

// Helper to get random int in range
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export default function BunnyPet() {
  const bunnyRef = useRef(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isTickled, setIsTickled] = useState(false);
  const [showCarrot, setShowCarrot] = useState(false);
  const [showHeart, setShowHeart] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Track cursor for eye/head follow
  useEffect(() => {
    const handleMove = e => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  // Detect reduced‑motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const listener = e => setReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  // Idle behaviours (blink, ear twitch, breathing, carrot)
  useEffect(() => {
    if (reducedMotion) return;
    let blinkTimeout, earTimeout, breathTimeout, carrotTimeout;
    const scheduleBlink = () => {
      blinkTimeout = setTimeout(() => {
        bunnyRef.current?.classList.add('blink');
        setTimeout(() => bunnyRef.current?.classList.remove('blink'), 200);
        scheduleBlink();
      }, rand(3000, 7000));
    };
    const scheduleEar = () => {
      earTimeout = setTimeout(() => {
        bunnyRef.current?.classList.add('ear-twitch');
        setTimeout(() => bunnyRef.current?.classList.remove('ear-twitch'), 300);
        scheduleEar();
      }, rand(4000, 9000));
    };
    const scheduleBreath = () => {
      breathTimeout = setTimeout(() => {
        bunnyRef.current?.classList.add('breathe');
        setTimeout(() => bunnyRef.current?.classList.remove('breathe'), 1500);
        scheduleBreath();
      }, rand(5000, 10000));
    };
    const scheduleCarrot = () => {
      carrotTimeout = setTimeout(() => {
        setShowCarrot(true);
        // chew for 3–4 sec
        setTimeout(() => setShowCarrot(false), rand(3000, 4000));
        scheduleCarrot();
      }, rand(12000, 20000));
    };
    scheduleBlink();
    scheduleEar();
    scheduleBreath();
    scheduleCarrot();
    return () => {
      clearTimeout(blinkTimeout);
      clearTimeout(earTimeout);
      clearTimeout(breathTimeout);
      clearTimeout(carrotTimeout);
    };
  }, [reducedMotion]);

  // Ticklish interaction (hover / tap)
  const handleTickle = () => {
    if (reducedMotion) return;
    setIsTickled(true);
    setShowHeart(true);
    // wiggle animation class
    bunnyRef.current?.classList.add('wiggle');
    // show hearts for a short burst
    setTimeout(() => setShowHeart(false), 1500);
    setTimeout(() => {
      bunnyRef.current?.classList.remove('wiggle');
      setIsTickled(false);
    }, 1200);
  };

  // Make eyes follow cursor – simple trigonometry
  const eyeStyle = (eye) => {
    const rect = bunnyRef.current?.getBoundingClientRect();
    if (!rect) return {};
    const cx = rect.left + (eye === 'left' ? 0.35 : 0.65) * rect.width;
    const cy = rect.top + 0.45 * rect.height;
    const dx = cursorPos.x - cx;
    const dy = cursorPos.y - cy;
    const angle = Math.atan2(dy, dx);
    const offset = 2; // px movement radius
    return {
      transform: `translate(${Math.cos(angle) * offset}px, ${Math.sin(angle) * offset}px)`,
    };
  };

  return (
    <div
      className="fixed bottom-4 right-4 z-50 pointer-events-none"
      onClick={handleTickle}
      onTouchStart={handleTickle}
    >
      {/* Optional floating hearts during tickle */}
      {showHeart && (
        <div className="absolute -bottom-8 -right-8 animate-pulse">
          <Heart className="w-5 h-5 text-pink-400" />
        </div>
      )}
      {/* Bunny SVG */}
      <svg
        ref={bunnyRef}
        width={80}
        height={80}
        viewBox="0 0 200 200"
        className="pointer-events-auto cursor-pointer"
        style={{ userSelect: 'none' }}
      >
        {/* Body */}
        <ellipse cx="100" cy="120" rx="50" ry="30" fill="#000" />
        {/* Head */}
        <circle cx="100" cy="80" r="30" fill="#000" />
        {/* Ears */}
        <g className="ear" fill="#000">
          <ellipse cx="80" cy="40" rx="8" ry="30" />
          <ellipse cx="120" cy="40" rx="8" ry="30" />
        </g>
        {/* Eyes */}
        <g fill="#fff">
          <circle cx="90" cy="75" r="5" style={eyeStyle('left')} />
          <circle cx="110" cy="75" r="5" style={eyeStyle('right')} />
        </g>
        {/* Pupils */}
        <g fill="#000">
          <circle cx="90" cy="75" r="2" style={eyeStyle('left')} />
          <circle cx="110" cy="75" r="2" style={eyeStyle('right')} />
        </g>
        {/* Nose */}
        <polygon points="100,85 95,95 105,95" fill="#fff" />
        {/* Mouth (happy smile) */}
        <path d="M92,100 Q100,110 108,100" stroke="#fff" strokeWidth="2" fill="none" />
        {/* Paws */}
        <g fill="#000">
          <ellipse cx="70" cy="140" rx="10" ry="6" />
          <ellipse cx="130" cy="140" rx="10" ry="6" />
        </g>
        {/* Carrot (conditionally rendered) */}
        {showCarrot && (
          <g fill="#FF7F00">
            <polygon points="100,130 95,140 105,140" />
            {/* Carrot greens */}
            <path d="M100,130 L98,125" stroke="#4CAF50" strokeWidth="2" />
            <path d="M100,130 L102,125" stroke="#4CAF50" strokeWidth="2" />
          </g>
        )}
      </svg>
      {/* Inline styles for animations */}
      <style jsx>{`
        .blink {
          animation: blinkAnim 0.2s forwards;
        }
        @keyframes blinkAnim {
          0% { transform: scaleY(1); }
          50% { transform: scaleY(0.1); }
          100% { transform: scaleY(1); }
        }
        .ear-twitch {
          animation: earTwitch 0.3s forwards;
        }
        @keyframes earTwitch {
          0% { transform: rotate(0deg); }
          50% { transform: rotate(15deg); }
          100% { transform: rotate(0deg); }
        }
        .breathe {
          animation: breatheAnim 1.5s forwards;
        }
        @keyframes breatheAnim {
          0% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
          100% { transform: translateY(0); }
        }
        .wiggle {
          animation: wiggleAnim 0.8s linear;
        }
        @keyframes wiggleAnim {
          0% { transform: rotate(0deg); }
          25% { transform: rotate(10deg); }
          50% { transform: rotate(-10deg); }
          75% { transform: rotate(6deg); }
          100% { transform: rotate(0deg); }
        }
        /* Allow reduced motion to disable animations */
        @media (prefers-reduced-motion: reduce) {
          .blink, .ear-twitch, .breathe, .wiggle { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

