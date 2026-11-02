import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Terminal, BookOpen, Compass, CheckCircle2, Github, Linkedin, ArrowUpRight } from 'lucide-react';

const HIGHLIGHT_CARDS = [
  {
    number: '01',
    title: 'Product & Creativity',
    description: 'Translating user needs and ideas into engaging experiences.',
    icon: Sparkles,
    accentBg: 'bg-dustypink/25',
    accentText: 'text-rose-muted',
    borderHover: 'hover:border-dustypink',
  },
  {
    number: '02',
    title: 'Development & Security',
    description: 'Building robust systems with clean code, networking logic, and Kali Linux security awareness.',
    icon: Terminal,
    accentBg: 'bg-sage-light/50',
    accentText: 'text-sage-deep',
    borderHover: 'hover:border-sage-deep',
  },
  {
    number: '03',
    title: 'Continuous Growth',
    description: 'Always exploring new tools, product methodologies, and interactive technologies.',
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
          {/* Left: Real Botanical Profile Frame */}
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
              <div className="relative rounded-[1.8rem] overflow-hidden glass-card p-5 border border-sage-light/80 shadow-card-elevated">
                {/* Real Photograph with Elegant Scrim */}
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-sm border border-sage-light/70 group bg-cream-200">
                  <img
                    src="/images/hasrat.png"
                    alt="Hasrat Marwaha — Creative Developer"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="eager"
                  />

                  {/* Soft botanical gradient scrim overlay for contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-soft/85 via-charcoal-soft/20 to-transparent pointer-events-none" />

                  {/* Bottom info banner overlaid on photo */}
                  <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-col items-start text-left">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cream/90 backdrop-blur-md text-[11px] font-sans font-medium text-charcoal-soft mb-1.5 border border-white/60 shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-sage-deep" />
                      <span>Product &bull; Cyber &amp; Kali &bull; Web</span>
                    </div>
                    <h3 className="font-serif text-2xl text-cream font-medium tracking-tight leading-tight drop-shadow-sm">
                      Hasrat Marwaha
                    </h3>
                    <p className="text-xs uppercase tracking-widest text-dustypink font-medium mt-0.5">
                      Product &bull; Security &bull; Code
                    </p>
                  </div>
                </div>

                {/* Bottom Card Footer: Social Quick Links & Note */}
                <div className="mt-4 pt-3 border-t border-sage-light/60 flex items-center justify-between text-xs text-charcoal-muted px-1">
                  <div className="flex items-center gap-2">
                    <a
                      href="https://github.com/simplyhasrat"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-xl bg-cream-100 hover:bg-sage-light text-charcoal-soft transition-colors flex items-center gap-1.5 border border-sage-light/60"
                      title="GitHub: @simplyhasrat"
                    >
                      <Github className="w-3.5 h-3.5 text-sage-deep" />
                      <span className="text-[11px] font-medium">GitHub</span>
                    </a>
                    <a
                      href="https://www.linkedin.com/in/hasratmarwaha/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-xl bg-cream-100 hover:bg-sage-light text-charcoal-soft transition-colors flex items-center gap-1.5 border border-sage-light/60"
                      title="LinkedIn: Hasrat Marwaha"
                    >
                      <Linkedin className="w-3.5 h-3.5 text-sage-deep" />
                      <span className="text-[11px] font-medium">LinkedIn</span>
                    </a>
                  </div>

                  <span className="font-editorial italic text-rose-muted text-sm hidden sm:inline">
                    Building with care
                  </span>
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
                "I'm Hasrat Marwaha, someone who enjoys exploring technology, creative problem-solving, and building for the modern web. I combine programming in Python, HTML, and CSS with strong foundations in computer networking, cybersecurity fundamentals using Kali Linux, and user-centric product management. I believe thoughtful design, robust security, and reliable functionality should always work hand in hand."
              </p>

              <div className="pt-6 border-t border-sage-light/60 flex flex-wrap items-center gap-6 text-sm text-charcoal-muted">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sage-deep" />
                  <span className="font-medium text-charcoal-soft">Clean Code &amp; Security</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-dustypink" />
                  <span className="font-medium text-charcoal-soft">Product Strategy &amp; UX</span>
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
