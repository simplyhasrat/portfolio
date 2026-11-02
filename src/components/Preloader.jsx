import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader({ onComplete }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      if (onComplete) onComplete();
    }, 1100);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20, transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
          className="fixed inset-0 z-[120] bg-cream flex flex-col items-center justify-center pointer-events-auto"
        >
          <div className="relative flex flex-col items-center text-center">
            {/* Animated Botanical Ring */}
            <motion.div
              initial={{ scale: 0.8, rotate: 0 }}
              animate={{ scale: 1, rotate: 180 }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
              className="w-16 h-16 rounded-full border-2 border-dashed border-sage-deep mb-6 flex items-center justify-center"
            >
              <div className="w-6 h-6 rounded-full bg-dustypink" />
            </motion.div>

            {/* Name Reveal */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="font-serif text-2xl sm:text-3xl font-medium tracking-[0.2em] uppercase text-charcoal-soft mb-2"
            >
              HASRAT MARWAHA
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-xs font-mono uppercase tracking-widest text-sage-deep"
            >
              Creative Developer &bull; Digital Experiences
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

