import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Code2, ChevronDown } from 'lucide-react';
import Hero3DScene from './Hero3DScene';

export default function Hero() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative min-h-[92vh] pt-32 pb-20 px-4 sm:px-6 lg:px-8 flex items-center overflow-hidden">
      {/* Background ambient color blooms */}
      <div className="absolute top-16 right-10 w-[520px] h-[520px] bg-dustypink/20 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-[480px] h-[480px] bg-sage-light/35 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Column: Editorial Typography & Actions */}
        <motion.div 
          className="lg:col-span-7 flex flex-col items-start z-10"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Small Intro Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-100/95 border border-sage-light shadow-xs mb-6">
            <span className="w-2 h-2 rounded-full bg-dustypink animate-pulse" />
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-charcoal-muted">
              HELLO, I'M HASRAT
            </span>
          </div>

          {/* Main Heading - Editorial & Contemporary */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-[4.25rem] font-serif font-normal text-charcoal-soft leading-[1.12] tracking-tight mb-6">
            Building digital experiences with{' '}
            <span className="font-editorial italic text-rose-muted font-normal relative inline-block">
              creativity
              <svg className="absolute -bottom-1 left-0 w-full h-2 text-dustypink/60 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="3" fill="none" />
              </svg>
            </span>{' '}
            &amp; <span className="font-editorial italic text-sage-deep">code.</span>
          </h1>

          {/* Description */}
          <p className="text-base sm:text-lg md:text-xl text-charcoal-muted leading-relaxed max-w-2xl mb-8 font-sans">
            I'm Hasrat Marwaha, a developer and problem-solver with a multidisciplinary focus across modern web development, product management, and cybersecurity (Kali Linux &amp; networking). I love transforming ideas into secure, interactive digital experiences.
          </p>

          {/* Call to Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 mb-8">
            <button
              onClick={() => scrollTo('projects')}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-dustypink hover:bg-dustypink-hover text-charcoal-soft font-semibold text-sm tracking-wider uppercase transition-all duration-300 shadow-soft-botanical hover:shadow-pink-glow hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Explore My Work</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => scrollTo('contact')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-cream-100/90 hover:bg-sage-light text-charcoal-soft font-medium text-sm tracking-wider uppercase border border-sage-light transition-all duration-300 hover:-translate-y-0.5"
            >
              <span>Let's Connect</span>
              <ArrowRight className="w-4 h-4 text-sage-deep" />
            </button>
          </div>

          {/* Availability Indicator */}
          <div className="inline-flex items-center gap-2.5 py-1 text-xs sm:text-sm font-sans text-charcoal-muted">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sage-deep opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-sage-deep"></span>
            </span>
            <span className="font-medium">Available for opportunities</span>
            <span className="text-sage-deep font-mono">/ 2026</span>
          </div>
        </motion.div>

        {/* Right Column: Interactive 3D Canvas */}
        <motion.div
          className="lg:col-span-5 relative w-full h-[460px] sm:h-[520px] lg:h-[580px] flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Decorative frame elements around 3D canvas */}
          <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-tr from-sage-light/20 via-cream/30 to-dustypink/20 p-2 pointer-events-none">
            <div className="w-full h-full rounded-[2.2rem] border border-sage-light/60 border-dashed" />
          </div>

          {/* Floating Pill Badges (Positioned cleanly at top corners) */}
          <div className="absolute top-6 left-6 z-20 hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card border border-sage-light/70 text-xs text-charcoal-soft shadow-xs pointer-events-none animate-soft-float">
            <Sparkles className="w-3.5 h-3.5 text-dustypink" />
            <span className="font-medium">Tactile 3D Aesthetics</span>
          </div>

          <div className="absolute top-6 right-6 z-20 hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card border border-sage-light/70 text-xs text-charcoal-soft shadow-xs pointer-events-none">
            <Code2 className="w-3.5 h-3.5 text-sage-deep" />
            <span className="font-medium">Modern Creative Frontend</span>
          </div>

          {/* Actual 3D Scene */}
          <div className="w-full h-full">
            <Hero3DScene />
          </div>
        </motion.div>
      </div>

      {/* Subtle Scroll Down Prompt */}
      <div 
        className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-charcoal-faint hover:text-charcoal-soft transition-colors cursor-pointer select-none" 
        onClick={() => scrollTo('about')}
      >
        <span className="text-[10px] uppercase tracking-[0.2em] font-medium">Scroll to explore</span>
        <ChevronDown className="w-4 h-4 animate-bounce text-sage-deep" />
      </div>
    </section>
  );
}
