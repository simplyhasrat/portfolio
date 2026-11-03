import React from 'react';
import { motion } from 'framer-motion';
import { Loader2, Compass, Sparkles, Code2, Globe, Cpu, Laptop, Terminal, ShieldCheck, Network, Target } from 'lucide-react';

const MILESTONES = [
  {
    step: '01',
    title: 'Exploring programming',
    subtitle: 'The Initial Spark',
    description:
      'Curiosity led me to understand how software works under the hood. Began exploring core computational thinking, algorithms, and how code solves practical problems.',
    icon: Terminal,
    tags: ['Curiosity', 'Logic Building', 'Foundations'],
  },
  {
    step: '02',
    title: 'Learning Python',
    subtitle: 'Building Computational Foundations',
    description:
      'Dived deep into Python syntax, object-oriented concepts, and functional programming. Practiced writing structured scripts and developing algorithmic reasoning.',
    icon: Cpu,
    tags: ['Python', 'Problem Solving', 'Data Handling'],
  },
  {
    step: '03',
    title: 'Networking & Cybersecurity (Kali Linux)',
    subtitle: 'Systems, Protocols & Security Auditing',
    description:
      'Explored computer networking architectures, TCP/IP, OSI layers, routing, and penetration testing tools on Kali Linux, developing a security-first perspective.',
    icon: ShieldCheck,
    tags: ['Kali Linux', 'Computer Networking', 'Security Fundamentals'],
  },
  {
    step: '04',
    title: 'Learning HTML & CSS',
    subtitle: 'Translating Logic to Visual Interfaces',
    description:
      'Discovered the world of frontend development. Learned semantic page structuring, responsive layouts with Flexbox and CSS Grid, and crafting delightful styling.',
    icon: Globe,
    tags: ['HTML5', 'CSS3', 'Responsive Design'],
  },
  {
    step: '05',
    title: 'Product Management on The Product Guys',
    subtitle: 'Strategy, Teardowns & User Journey',
    description:
      'Contributed to The Product Guys platform, connecting product management thinking with frontend implementation—focusing on daily teardowns, user experience, and clarity.',
    icon: Target,
    tags: ['Product Management', 'The Product Guys', 'UI & UX Polish'],
  },
  {
    step: '06',
    title: 'Exploring interactive web development',
    subtitle: 'Modern Aesthetics & 3D Motion',
    description:
      'Expanding horizons into 3D web experiences, smooth animations, creative frontend design, and building interfaces that merge technical precision with thoughtful aesthetics.',
    icon: Sparkles,
    tags: ['3D Web', 'Creative Frontend', 'Motion Design'],
  },
];

export default function Journey() {
  return (
    <section id="journey" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-cream overflow-hidden">
      {/* Decorative ambient background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-sage-light/25 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-100 border border-sage-light text-xs font-medium uppercase tracking-widest text-sage-dark mb-4 shadow-xs">
            <Compass className="w-3.5 h-3.5 text-sage-deep" />
            <span>Path &amp; Milestones</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-charcoal-soft font-normal tracking-tight">
            My journey <span className="font-editorial italic text-rose-muted">so far.</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-charcoal-muted leading-relaxed font-sans">
            A timeline of continuous exploration, growth, and hands-on practice.
          </p>
          {/* Loading animation */}
          <div className="mt-4 flex justify-center">
            <Loader2 className="w-6 h-6 text-sage-deep animate-spin" />
          </div>
        </div>

        {/* Horizontal Timeline */}
        <div className="relative overflow-x-auto py-8">
          {/* Horizontal line */}
          <div className="absolute inset-y-0 left-0 right-0 mx-auto h-0.5 w-[calc(100% - 4rem)] bg-gradient-to-r from-sage-light via-sage-deep/50 to-dustypink/60" />
          <div className="flex space-x-12 px-8">
            {MILESTONES.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="relative flex-shrink-0 w-72"
              >
                {/* Dot */}
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center justify-center w-8 h-8 rounded-full bg-cream border-2 border-dustypink shadow-pink-glow">
                  <span className="w-2.5 h-2.5 rounded-full bg-dustypink animate-pulse" />
                </div>
                {/* Card */}
                <div className="glass-card p-6 sm:p-8 rounded-3xl border border-sage-light/80 hover:border-sage-deep/40 shadow-soft-botanical hover:shadow-card-elevated transition-all duration-300 mt-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs uppercase tracking-widest text-sage-deep font-semibold">MILESTONE {item.step}</span>
                    <div className="w-8 h-8 rounded-xl bg-sage-light/50 flex items-center justify-center text-sage-dark">
                      <item.icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl text-charcoal-soft font-medium tracking-tight mb-1">{item.title}</h3>
                  <p className="text-xs uppercase tracking-wider text-rose-muted font-medium mb-3">{item.subtitle}</p>
                  <p className="text-sm text-charcoal-muted leading-relaxed font-sans mb-4">{item.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-sage-light/50">
                    {item.tags.map(tag => (
                      <span key={tag} className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium bg-cream text-charcoal-soft border border-sage-light">{tag}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

