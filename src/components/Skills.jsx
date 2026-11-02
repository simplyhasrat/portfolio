import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Terminal, 
  ShieldCheck, 
  Network, 
  Target, 
  Layout, 
  FileCode2, 
  Sparkles, 
  Braces 
} from 'lucide-react';

const SKILLS_DATA = [
  {
    id: 'product-management',
    name: 'Product Management',
    subtitle: 'Strategy & User Experience',
    description: 'Product thinking, user teardowns, feature prioritization, and market-driven roadmapping.',
    tags: ['Product Strategy', 'User Teardowns', 'Feature Prioritization', 'Agile Execution', 'UX Research'],
    icon: Target,
    gradient: 'from-dustypink/35 via-cream to-cream',
    iconBg: 'bg-dustypink/80 text-charcoal-soft',
    accent: '#E9BFC8',
  },
  {
    id: 'cybersecurity',
    name: 'Cybersecurity & Kali Linux',
    subtitle: 'Security & System Auditing',
    description: 'Vulnerability assessment, ethical security fundamentals, and penetration testing tools on Kali Linux.',
    tags: ['Kali Linux', 'Vulnerability Assessment', 'Security Hardening', 'Linux CLI', 'Ethical Testing'],
    icon: ShieldCheck,
    gradient: 'from-sage-deep/25 via-sage-light/30 to-cream',
    iconBg: 'bg-sage-deep text-white',
    accent: '#82977E',
  },
  {
    id: 'networking',
    name: 'Computer Networking',
    subtitle: 'Protocols & Architecture',
    description: 'Understanding TCP/IP, OSI model, packet routing, DNS, subnets, and secure communication flows.',
    tags: ['TCP/IP & OSI Model', 'DNS & Routing', 'Packet Analysis', 'Network Protocols', 'Firewall Basics'],
    icon: Network,
    gradient: 'from-sage-light/50 via-cream to-cream',
    iconBg: 'bg-sage-light text-sage-dark',
    accent: '#82977E',
  },
  {
    id: 'python',
    name: 'Python',
    subtitle: 'Core Programming & Logic',
    description: 'Programming, logic building, scripting, and algorithmic problem-solving.',
    tags: ['Data Structures', 'Algorithmic Logic', 'Automation & Scripting', 'Backend Basics'],
    icon: Terminal,
    gradient: 'from-rose-muted/25 via-cream to-cream',
    iconBg: 'bg-rose-muted/30 text-charcoal-soft',
    accent: '#B98791',
  },
  {
    id: 'webdev',
    name: 'Web Development',
    subtitle: 'Interactive Experiences',
    description: 'Creating interactive, accessible, and user-friendly digital experiences with modern web tools.',
    tags: ['Interactive UI', 'Component Architecture', 'Performance Polish', 'User Experience'],
    icon: Layout,
    gradient: 'from-sage-light/40 via-cream to-cream',
    iconBg: 'bg-sage-medium text-charcoal-soft',
    accent: '#82977E',
  },
  {
    id: 'html-css',
    name: 'HTML5 & CSS3',
    subtitle: 'Semantic Structure & Styling',
    description: 'Building structured semantic pages, responsive layouts with Flexbox/Grid, and modern animations.',
    tags: ['Semantic Markup', 'Flexbox & CSS Grid', 'Custom Keyframes', 'Accessibility (a11y)'],
    icon: FileCode2,
    gradient: 'from-cream-300/40 via-cream to-cream',
    iconBg: 'bg-cream-300 text-charcoal-soft',
    accent: '#DCE6D5',
  },
];

function SkillTiltCard({ skill, index }) {
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    const card = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - card.left;
    const y = e.clientY - card.top;
    const centerX = card.width / 2;
    const centerY = card.height / 2;
    
    // Tilt calculations
    const rotateX = ((y - centerY) / centerY) * -9;
    const rotateY = ((x - centerX) / centerX) * 9;

    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const Icon = skill.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.08 * index }}
      className="perspective-1000"
    >
      <div
        onMouseMove={(e) => {
          setIsHovered(true);
          handleMouseMove(e);
        }}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`,
          transition: 'transform 0.18s ease-out, box-shadow 0.25s ease',
        }}
        className={`relative h-full p-7 rounded-3xl glass-card border border-sage-light/80 shadow-soft-botanical hover:shadow-card-elevated flex flex-col justify-between overflow-hidden bg-gradient-to-br ${skill.gradient}`}
      >
        {/* Subtle decorative glowing corner */}
        <div 
          className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl transition-opacity duration-300 pointer-events-none"
          style={{ 
            backgroundColor: skill.accent,
            opacity: isHovered ? 0.35 : 0.15 
          }}
        />

        <div>
          {/* Card Top: Icon & Category */}
          <div className="flex items-center justify-between mb-5">
            <div className={`w-13 h-13 p-3 rounded-2xl ${skill.iconBg} flex items-center justify-center shadow-xs transition-transform duration-300 ${isHovered ? 'scale-110 rotate-3' : ''}`}>
              <Icon className="w-6 h-6" />
            </div>

            <span className="font-mono text-xs uppercase tracking-widest text-charcoal-muted/80 px-2.5 py-1 rounded-full bg-cream/80 border border-sage-light/60">
              0{index + 1}
            </span>
          </div>

          {/* Skill Title & Subtitle */}
          <h3 className="font-serif text-2xl text-charcoal-soft font-medium tracking-tight">
            {skill.name}
          </h3>
          <p className="text-xs uppercase tracking-wider text-sage-deep font-semibold mt-1 mb-3">
            {skill.subtitle}
          </p>

          {/* Description */}
          <p className="text-sm text-charcoal-muted leading-relaxed font-sans mb-5">
            {skill.description}
          </p>
        </div>

        {/* Focus Tags */}
        <div>
          <div className="pt-4 border-t border-sage-light/50 flex flex-wrap gap-1.5">
            {skill.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-cream/90 text-charcoal-soft border border-sage-light/60 shadow-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-cream overflow-hidden">
      {/* Background ambient accents */}
      <div className="absolute top-1/3 left-10 w-80 h-80 bg-sage-light/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-dustypink/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-100 border border-sage-light text-xs font-medium uppercase tracking-widest text-sage-dark mb-4 shadow-xs"
          >
            <Braces className="w-3.5 h-3.5 text-sage-deep" />
            <span>Comprehensive Toolkit</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-serif text-charcoal-soft font-normal tracking-tight"
          >
            What I <span className="font-editorial italic text-rose-muted">work with.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-3 text-sm sm:text-base text-charcoal-muted leading-relaxed font-sans"
          >
            A multidisciplinary skill set spanning product management, cybersecurity (Kali Linux), networking architecture, and creative code.
          </motion.p>
        </div>

        {/* 3D Tilt Cards Grid (2 cols on tablet, 3 cols on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {SKILLS_DATA.map((skill, index) => (
            <SkillTiltCard key={skill.id} skill={skill} index={index} />
          ))}
        </div>

        {/* Bottom Editorial Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-14 text-center max-w-2xl mx-auto p-4 rounded-2xl bg-sage-light/25 border border-sage-light text-xs sm:text-sm text-charcoal-muted flex items-center justify-center gap-2.5"
        >
          <Sparkles className="w-4 h-4 text-rose-muted flex-shrink-0" />
          <span>Bridging technical depth in networking &amp; security with product vision and frontend aesthetics.</span>
        </motion.div>
      </div>
    </section>
  );
}
