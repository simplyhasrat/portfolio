import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Terminal, BookOpen, Heart, Compass, CheckCircle2 } from 'lucide-react';

const HIGHLIGHT_CARDS = [
  {
    number: '01',
    title: 'Creativity',
    description: 'Turning ideas into engaging experiences.',
    icon: Sparkles,
    accentBg: 'bg-dustypink/25',
    accentText: 'text-rose-muted',
    borderHover: 'hover:border-dustypink',
  },
  {
    number: '02',
    title: 'Development',
    description: 'Building websites with clean and structured code.',
    icon: Terminal,
    accentBg: 'bg-sage-light/50',
    accentText: 'text-sage-deep',
    borderHover: 'hover:border-sage-deep',
  },
  {
    number: '03',
    title: 'Learning',
    description: 'Always exploring new tools and technologies.',
    icon: BookOpen,
    accentBg: 'bg-cream-300/40',
    accentText: 'text-charcoal-soft',
    borderHover: 'hover:border-sage-medium',
  },
];

export default function About() {
  return (
    <section id="about" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-sage-light/20 paper-texture overflow-hidden">
      {/* Decorative ambient gradients */}
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-sage-light/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-dustypink/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Heading & Subtitle */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-100/90 border border-sage-light text-xs font-medium uppercase tracking-widest text-sage-dark mb-4 shadow-xs"
          >
            <Compass className="w-3.5 h-3.5 text-sage-deep" />
            <span>Introduction</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-serif text-charcoal-soft font-normal tracking-tight"
          >
            A little <span className="font-editorial italic text-rose-muted">about me.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-3 text-sm sm:text-base text-sage-deep font-medium tracking-wide uppercase"
          >
            Curious mind. Creative thinking. Continuous learning.
          </motion.p>
        </div>

        {/* Grid: Profile Presentation & Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-16">
          {/* Left: Botanical Profile Frame Placeholder */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative group max-w-sm w-full">
              {/* Outer decorative offset frame */}
              <div className="absolute -inset-2.5 rounded-[2rem] border border-sage-deep/30 bg-gradient-to-br from-cream via-sage-light/30 to-dustypink/25 -rotate-2 group-hover:rotate-0 transition-transform duration-500 -z-10" />

              {/* Profile Card Container */}
              <div className="relative rounded-[1.8rem] overflow-hidden glass-card p-6 border border-sage-light/80 shadow-card-elevated">
                {/* Profile Visual (Tasteful botanical editorial avatar that can be replaced with user's photo) */}
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-b from-cream-100 via-sage-light/40 to-dustypink/30 flex flex-col items-center justify-center p-6 text-center border border-sage-light/60">
                  {/* Decorative organic background curves */}
                  <svg className="absolute inset-0 w-full h-full opacity-30 text-sage-deep" viewBox="0 0 200 250" fill="none">
                    <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
                    <path d="M20 220 C60 160, 140 160, 180 220" stroke="currentColor" strokeWidth="1.5" />
                  </svg>

                  {/* Botanical Monogram Icon / Photo Placeholder */}
                  <div className="w-24 h-24 rounded-full bg-cream-100 border-2 border-sage-light flex items-center justify-center shadow-soft-botanical mb-4 group-hover:scale-105 transition-transform duration-300">
                    <span className="font-serif text-3xl font-normal text-charcoal-soft">HM</span>
                  </div>

                  <h3 className="font-serif text-xl text-charcoal-soft font-medium">Hasrat Marwaha</h3>
                  <p className="text-xs uppercase tracking-widest text-sage-deep mt-1 font-sans">Creative Developer</p>

                  <div className="mt-4 px-3 py-1.5 rounded-full bg-cream/90 border border-sage-light/80 text-[11px] text-charcoal-muted flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sage-deep" />
                    <span>Python &bull; Modern Web</span>
                  </div>

                  <div className="absolute bottom-2.5 text-[10px] text-charcoal-faint italic font-serif">
                    Photo placeholder &bull; Replace anytime
                  </div>
                </div>

                {/* Bottom Card Footer */}
                <div className="mt-4 flex items-center justify-between text-xs text-charcoal-muted px-1">
                  <span>Based in India</span>
                  <span className="font-editorial italic text-rose-muted text-sm">Building with care</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Personal Narrative Description */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <div className="glass-card p-8 sm:p-10 rounded-3xl border border-sage-light/70 shadow-soft-botanical">
              <span className="text-xs font-semibold tracking-[0.2em] uppercase text-rose-muted block mb-3">
                Philosophy &amp; Focus
              </span>

              <p className="text-base sm:text-lg text-charcoal-soft font-normal leading-relaxed mb-6 font-sans">
                "I'm Hasrat Marwaha, someone who enjoys exploring technology and creating things for the web. I work with Python, HTML, and CSS, and I enjoy learning new technologies while building creative digital experiences. I believe good design and good functionality should work together."
              </p>

              <div className="pt-6 border-t border-sage-light/60 flex flex-wrap items-center gap-6 text-sm text-charcoal-muted">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sage-deep" />
                  <span className="font-medium text-charcoal-soft">Clean Code Structure</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-dustypink" />
                  <span className="font-medium text-charcoal-soft">Aesthetic Sensitivity</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-muted" />
                  <span className="font-medium text-charcoal-soft">Continuous Growth</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Highlight Cards: 01 Creativity, 02 Development, 03 Learning */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HIGHLIGHT_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.number}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 * idx }}
                whileHover={{ y: -6, transition: { duration: 0.25 } }}
                className={`glass-card p-6 sm:p-8 rounded-3xl border border-sage-light/70 transition-all duration-300 ${card.borderHover}`}
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-2xl font-light text-sage-deep tracking-wider">
                    {card.number}
                  </span>
                  <div className={`w-10 h-10 rounded-2xl ${card.accentBg} flex items-center justify-center ${card.accentText}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <h4 className="font-serif text-xl sm:text-2xl text-charcoal-soft font-medium mb-3">
                  {card.title}
                </h4>

                <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed font-sans">
                  "{card.description}"
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
