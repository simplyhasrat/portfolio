import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [isOpen, setIsOpen] = useState(true);
  const hasDismissedRef = useRef(false);

  useEffect(() => {
    let start = null;
    const duration = 1400; // 1.4s silky smooth cinematic progress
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
      } else {
        setTimeout(() => handleDismiss(), 300);
      }
    };

    reqId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(reqId);
  }, []);

  const handleDismiss = () => {
    if (hasDismissedRef.current) return;
    hasDismissedRef.current = true;
    setIsOpen(false);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 950);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ 
            y: '-100%',
            transition: { 
              duration: 1.05, 
              ease: [0.77, 0, 0.175, 1], // Smooth editorial curtain easing
            } 
          }}
          className="fixed inset-0 z-[150] bg-[#96A590] text-[#242A24] flex flex-col justify-between overflow-hidden select-none cursor-pointer"
          onClick={handleDismiss}
        >
          {/* Subtle Vertical Pinstripes Background (matches screenshot) */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-40"
            style={{
              backgroundImage: 'repeating-linear-gradient(to right, transparent, transparent 31px, rgba(247, 241, 229, 0.3) 31px, rgba(247, 241, 229, 0.3) 32px)'
            }}
          />

          {/* Top Pill Navigation Bar (matches screenshot) */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15, transition: { duration: 0.3 } }}
            transition={{ duration: 0.6, delay: 0.1 }}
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
                  handleDismiss();
                }}
                className="px-4 py-1.5 rounded-full bg-[#353B35] text-cream flex items-center gap-1.5 hover:bg-sage-deep transition-colors shadow-xs"
              >
                <span>Enter</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-dustypink" />
              </button>
            </div>
          </motion.header>

          {/* Center Composition: Textured Sage Circle + Majestic Editorial Typography */}
          <motion.div 
            exit={{ opacity: 0, y: -25, scale: 0.97, transition: { duration: 0.45, ease: 'easeIn' } }}
            className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4"
          >
            <div className="relative flex items-center justify-center">
              {/* Botanical Moss/Sage Textured Disc (exact centerpiece from screenshot) */}
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                className="w-72 h-72 sm:w-96 sm:h-96 md:w-[440px] md:h-[440px] rounded-full shadow-2xl relative overflow-hidden"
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
              className="mt-6 flex items-center gap-2 px-3.5 py-1 rounded-full bg-cream/70 backdrop-blur-md border border-white/40 text-[11px] sm:text-xs font-mono uppercase tracking-widest text-[#242A24]"
            >
              <span>Cybersecurity</span>
              <span>&bull;</span>
              <span>Product Management</span>
              <span>&bull;</span>
              <span>Creative Code</span>
            </motion.div>
          </motion.div>

          {/* Bottom Crescent Vessel (from screenshot) & Progress Indicator */}
          <motion.div 
            exit={{ opacity: 0, y: 20, transition: { duration: 0.35 } }}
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
                Tap anywhere to enter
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
