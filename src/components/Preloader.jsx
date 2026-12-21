import React, { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import SilkCanvas from './SilkCanvas';

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [isOpen, setIsOpen] = useState(true);
  const [isDropping, setIsDropping] = useState(false);
  const [dropOrigin, setDropOrigin] = useState(null);
  const [useFallback, setUseFallback] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const hasDismissedRef = useRef(false);
  const discRef = useRef(null);

  useEffect(() => {
    let start = null;
    const duration = 3800; // 3.8s slow cinematic progress — never auto-dismisses
    let reqId;

    const step = (timestamp) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const t = Math.min(1, elapsed / duration);

      // Smooth cubic-out easing curve
      const eased = Math.floor((1 - Math.pow(1 - t, 2.8)) * 100);
      setProgress(eased);

      if (t < 1) {
        reqId = requestAnimationFrame(step);
      }
    };

    reqId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(reqId);
  }, []);

  // Prevent background scrolling while the opening silk curtain is closed
  useEffect(() => {
    if (!isOpen || isDropping) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen, isDropping]);

  const finishOpen = useCallback(() => {
    setIsOpen(false);
    if (onComplete) onComplete();
  }, [onComplete]);

  const handleDismiss = (e) => {
    if (hasDismissedRef.current) return;
    hasDismissedRef.current = true;

    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    const clickX = e && typeof e.clientX === 'number' ? Math.max(0, Math.min(1, e.clientX / w)) : 0.5;
    const clickY = e && typeof e.clientY === 'number' ? Math.max(0, Math.min(1, 1 - e.clientY / h)) : 0.5;
    setDropOrigin({ x: clickX, y: clickY });

    // Reduced motion or no WebGL: use graceful Framer Motion curtain drop / fade
    if (useFallback || prefersReducedMotion) {
      setIsOpen(false);
      setTimeout(() => {
        if (onComplete) onComplete();
      }, prefersReducedMotion ? 450 : 1150);
      return;
    }

    // Trigger WebGL silk curtain fall animation
    setIsDropping(true);
  };

  const isReady = progress >= 100;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: 0, opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.4 } }
              : useFallback
                ? {
                  y: '105%',
                  transition: {
                    duration: 1.15,
                    ease: [0.55, 0, 0.85, 0.36], // Falling silk gravity easing
                  },
                }
                : { opacity: 0, transition: { duration: 0.05 } }
          }
          className={`fixed inset-0 z-[150] text-[#242A24] flex flex-col justify-between overflow-hidden select-none touch-none ${useFallback ? 'bg-[#96A590]' : 'bg-transparent'
            } ${isDropping ? 'pointer-events-none cursor-default' : 'cursor-pointer'}`}
          onClick={handleDismiss}
        >
          {/* Interactive WebGL Silk Fabric Backdrop & Falling Curtain */}
          {!useFallback ? (
            <SilkCanvas
              discRef={discRef}
              isDropping={isDropping}
              dropOrigin={dropOrigin}
              onDropComplete={finishOpen}
              onFallback={setUseFallback}
            />
          ) : (
            /* Subtle Vertical Pinstripes Fallback when WebGL is unavailable */
            <div
              className="absolute inset-0 pointer-events-none opacity-40"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to right, transparent, transparent 31px, rgba(247, 241, 229, 0.3) 31px, rgba(247, 241, 229, 0.3) 32px)',
              }}
            />
          )}

          {/* Top Pill Navigation Bar */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={
              isDropping
                ? { opacity: 0, y: 52, transition: { duration: 0.6, ease: [0.42, 0, 0.85, 0.35] } }
                : { opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.1 } }
            }
            exit={{ opacity: 0, y: 30, transition: { duration: 0.3 } }}
            className="relative z-20 w-full px-6 sm:px-10 pt-6 sm:pt-8 flex items-center justify-between pointer-events-auto"
          >
            {/* Top-Left Pill Badge */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-cream/95 backdrop-blur-md shadow-xs border border-white/40">
              <span className="font-editorial italic text-base font-bold text-sage-dark">HM</span>
              <span className="text-xs font-serif tracking-wider uppercase font-medium text-charcoal-soft">
                Hasrat Marwaha
              </span>
            </div>

            {/* Top-Right Pill Nav Buttons */}
            <div className="flex items-center gap-1.5 p-1 rounded-full bg-cream/90 backdrop-blur-md border border-white/40 text-xs font-medium shadow-xs">
              <span className="hidden md:inline-block px-3 py-1.5 text-charcoal-muted">
                Cybersecurity
              </span>
              <span className="hidden sm:inline-block px-3 py-1.5 text-charcoal-muted">
                Product
              </span>
              <span className="hidden sm:inline-block px-3 py-1.5 text-charcoal-muted">
                Frontend
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDismiss(e);
                }}
                className={`px-4 py-1.5 rounded-full bg-[#353B35] text-cream flex items-center gap-1.5 hover:bg-sage-deep transition-all shadow-xs ${isReady && !isDropping ? 'ring-2 ring-dustypink/70 ring-offset-1 ring-offset-cream/80' : ''
                  }`}
              >
                <span>Enter</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-dustypink" />
              </button>
            </div>
          </motion.header>

          {/* Center Composition: Textured Sage Circle + Editorial Typography */}
          <motion.div
            animate={
              isDropping
                ? {
                  opacity: 0,
                  y: 165,
                  scale: 0.96,
                  transition: { duration: 1.12, delay: 0.14, ease: [0.45, 0, 0.82, 0.35] },
                }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={{ opacity: 0, y: 80, scale: 0.97, transition: { duration: 0.45, ease: 'easeIn' } }}
            className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4"
          >
            <div className="relative flex items-center justify-center">
              {/* Stable sizing anchor so the WebGL silk disc aligns pixel-for-pixel */}
              <div
                ref={discRef}
                className="w-72 h-72 sm:w-96 sm:h-96 md:w-[440px] md:h-[440px] rounded-full relative overflow-hidden"
              >
                {useFallback && (
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full rounded-full shadow-2xl relative overflow-hidden"
                    style={{
                      background: 'radial-gradient(circle at 35% 35%, #7F937B 0%, #5C7058 60%, #435440 100%)',
                    }}
                  >
                    {/* Organic botanical moss texture overlay */}
                    <div
                      className="absolute inset-0 opacity-45 mix-blend-overlay"
                      style={{
                        backgroundImage: `radial-gradient(#C8D7C4 1px, transparent 1px), radial-gradient(#3E4E3C 1px, transparent 1px)`,
                        backgroundSize: '8px 8px',
                        backgroundPosition: '0 0, 4px 4px',
                      }}
                    />
                    {/* Soft lighting highlight */}
                    <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-white/20 blur-2xl pointer-events-none" />
                  </motion.div>
                )}
              </div>

              {/* Massive Editorial Typography: Hasrat \n Marwaha */}
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
              >
                <h1 className="font-serif text-6xl sm:text-7xl md:text-8xl lg:text-[7rem] font-normal tracking-tight text-[#212620] leading-[0.92]">
                  <span className="block drop-shadow-sm">Hasrat</span>
                  <span className="block font-editorial italic font-normal text-[#212620] mt-1 drop-shadow-sm">
                    Marwaha
                  </span>
                </h1>
              </motion.div>
            </div>

            {/* Sub-badge: Expertise Pillars */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-6 flex items-center gap-2 px-3.5 py-1 rounded-full bg-cream/70 backdrop-blur-md border border-wnhite/40 text-[11px] sm:text-xs font-mono uppercase tracking-widest text-[#242A24]"
            >
              <span>Cybersecurity</span>
              <span>&bull;</span>
              <span>Product Management</span>
              <span>&bull;</span>
              <span>Creative Code</span>
            </motion.div>
          </motion.div>

          {/* Bottom Crescent Vessel & Progress / Enter Prompt */}
          <motion.div
            animate={
              isDropping
                ? {
                  opacity: 0,
                  y: 150,
                  transition: { duration: 1.05, delay: 0.32, ease: [0.45, 0, 0.82, 0.35] },
                }
                : { opacity: 1, y: 0 }
            }
            exit={{ opacity: 0, y: 60, transition: { duration: 0.35 } }}
            className="relative z-20 w-full flex flex-col items-center"
          >
            {/* Enter / Progress Bar */}
            <div className="mb-4 flex items-center gap-3 px-4 py-1.5 rounded-full bg-cream/90 backdrop-blur-md border border-white/40 shadow-xs">
              <div className="w-16 h-1 rounded-full bg-sage-light overflow-hidden">
                <div
                  className="h-full bg-dustypink transition-all duration-75 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-xs text-charcoal-soft font-semibold min-w-[32px]">
                {progress}%
              </span>
              <span className="text-[11px] text-charcoal-muted tracking-wider uppercase font-medium">
                {isReady ? 'Click anywhere to open' : 'Tap anywhere to enter'}
              </span>
            </div>

            {/* Bottom Cream Crescent Vessel Container */}
            <div className="w-full max-w-4xl h-14 sm:h-20 bg-cream rounded-t-[100px] sm:rounded-t-[180px] border-t border-white/60 shadow-lg flex items-center justify-center">
              <div className="w-12 h-1 rounded-full bg-sage-light/80" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
