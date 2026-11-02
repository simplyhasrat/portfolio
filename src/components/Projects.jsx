import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ExternalLink, 
  Layers, 
  Eye, 
  X, 
  Sparkles, 
  FolderGit2, 
  ArrowUpRight,
  Maximize2,
  Minimize2,
  RotateCw,
  Lock,
  ChevronLeft,
  ChevronRight,
  Share2,
  Laptop,
  CheckCircle2
} from 'lucide-react';

export default function Projects() {
  const [isMacWindowOpen, setIsMacWindowOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('preview'); // 'preview' | 'details'

  // Reusable project configuration
  const projects = [
    {
      id: '01',
      featured: true,
      name: 'The Product Guys',
      subtitle: 'Product Learning & Teardown Platform',
      description:
        'Worked on a website called The Product Guys, focused on presenting product-related content through a clean, modern, and user-friendly digital experience.',
      screenshot: '/projects/the-product-guys.jpg',
      tags: ['HTML5', 'CSS3', 'Modern Web', 'Responsive Design', 'Product Management'],
      projectUrl: 'https://productguys.arthakram.in/',
      role: 'Frontend Development & Interface Polish',
      highlights: [
        'Curated editorial layout presenting daily micro-lessons',
        'Clean typography and distraction-free learning UI',
        'Fully responsive mobile & desktop navigation',
        'Product thinking applied to structured visual teardowns',
      ],
    },
    {
      id: '02',
      featured: false,
      isTemplate: true,
      name: 'Interactive Creative Experiment',
      subtitle: 'Creative Web & Canvas Studies',
      description:
        'An experimental space exploring interactive 3D physics, generative motion aesthetics, and lightweight micro-interactions designed to make the web feel tactile and alive.',
      tags: ['Python', 'HTML5', 'CSS3', 'Interactive Canvas'],
      projectUrl: '#',
      role: 'Creative Developer & Explorer',
      highlights: [
        'Tactile user interactions with real-time feedback',
        'Algorithmic visual patterns and logic tests',
        'Harmonious botanical design language',
      ],
    },
  ];

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isMacWindowOpen) {
        setIsMacWindowOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMacWindowOpen]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <section id="projects" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-sage-light/20 paper-texture overflow-hidden">
      {/* Background ambient accents */}
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-dustypink/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-[500px] h-[500px] bg-sage-light/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-100 border border-sage-light text-xs font-medium uppercase tracking-widest text-sage-dark mb-4 shadow-xs"
          >
            <Layers className="w-3.5 h-3.5 text-sage-deep" />
            <span>Portfolio</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-serif text-charcoal-soft font-normal tracking-tight"
          >
            Selected <span className="font-editorial italic text-rose-muted">work.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-3 text-sm sm:text-base text-charcoal-muted leading-relaxed font-sans"
          >
            A glimpse into things I've worked on. Click Project 01 to bring it forward as a Mac window.
          </motion.p>
        </div>

        {/* Featured Project Showcase Card: The Product Guys */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-14"
        >
          <div 
            onClick={() => setIsMacWindowOpen(true)}
            className="group cursor-pointer glass-card rounded-[2.5rem] border border-sage-light/80 overflow-hidden shadow-card-elevated hover:shadow-2xl transition-all duration-500 hover:border-sage-deep/50 hover:-translate-y-1"
          >
            {/* Mac Browser Header Bar */}
            <div className="bg-cream-100/95 border-b border-sage-light/70 px-6 py-4 flex items-center justify-between">
              {/* macOS Traffic Lights Controls */}
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E] shadow-2xs group-hover:opacity-90" />
                <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] shadow-2xs group-hover:opacity-90" />
                <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29] shadow-2xs group-hover:opacity-90" />
                <span className="ml-3 hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] text-charcoal-faint">
                  <Lock className="w-3 h-3 text-sage-deep" />
                  <span>https://productguys.arthakram.in/</span>
                </span>
              </div>

              {/* Status & Mac Window Affordance */}
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-dustypink/30 text-[10px] font-mono text-charcoal-soft font-medium">
                  <Laptop className="w-3 h-3 text-rose-muted" />
                  <span>Click to expand Mac Window</span>
                </span>
                <div className="flex items-center gap-1.5 text-xs font-mono text-sage-deep">
                  <span className="w-2 h-2 rounded-full bg-sage-deep animate-pulse" />
                  <span>PROJECT 01</span>
                </div>
              </div>
            </div>

            {/* Split Content: Preview & Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center">
              {/* Left: Project Screenshot Preview */}
              <div className="lg:col-span-7">
                <div className="relative rounded-2xl overflow-hidden border border-sage-light/80 shadow-soft-botanical bg-[#111311]">
                  <img
                    src={projects[0].screenshot}
                    alt="The Product Guys Website Preview"
                    className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                    loading="lazy"
                  />

                  {/* Interactive Mac Pop-forward Overlay on Hover */}
                  <div className="absolute inset-0 bg-charcoal-soft/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2.5 text-cream font-medium text-sm">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-cream/95 text-charcoal-soft shadow-lg">
                      <Laptop className="w-4 h-4 text-sage-deep" />
                      <span className="font-semibold text-xs tracking-wider uppercase">Open Mac Window Preview</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Project Details & Information */}
              <div className="lg:col-span-5 flex flex-col justify-between h-full">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-light/50 border border-sage-light text-xs font-medium text-sage-dark mb-3">
                    <span>{projects[0].role}</span>
                  </div>

                  <h3 className="font-serif text-3xl sm:text-4xl text-charcoal-soft font-normal tracking-tight mb-2">
                    {projects[0].name}
                  </h3>

                  <p className="text-xs uppercase tracking-wider text-rose-muted font-medium mb-4">
                    {projects[0].subtitle}
                  </p>

                  <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed font-sans mb-6">
                    "{projects[0].description}"
                  </p>

                  {/* Highlights */}
                  <div className="mb-6 space-y-2">
                    {projects[0].highlights.map((hl, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-charcoal-soft">
                        <span className="w-1.5 h-1.5 rounded-full bg-sage-deep mt-2 flex-shrink-0" />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>

                  {/* Technology Tags */}
                  <div className="flex flex-wrap gap-2 mb-8">
                    {projects[0].tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-cream-100 text-charcoal-soft border border-sage-light/70 shadow-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* View Project Action (Direct External Link & Trigger) */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMacWindowOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-dustypink hover:bg-dustypink-hover text-charcoal-soft font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 shadow-soft-botanical hover:shadow-pink-glow hover:-translate-y-0.5"
                  >
                    <Laptop className="w-4 h-4" />
                    <span>View in Mac Window</span>
                  </button>

                  <a
                    href={projects[0].projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-3.5 rounded-full bg-cream-100/90 hover:bg-sage-light text-charcoal-soft border border-sage-light transition-colors"
                    title="Open live website in new tab"
                  >
                    <ArrowUpRight className="w-4 h-4 text-sage-deep" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Reusable Project Card Layout (For Next / Future Projects) */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="border border-dashed border-sage-deep/30 rounded-3xl p-8 sm:p-10 bg-cream/50 relative overflow-hidden"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-mono text-sage-deep mb-2">
                <FolderGit2 className="w-4 h-4" />
                <span>PROJECT 02 &bull; TEMPLATE &amp; FUTURE WORK</span>
              </div>

              <h4 className="font-serif text-2xl text-charcoal-soft font-medium mb-2">
                {projects[1].name}
              </h4>

              <p className="text-sm text-charcoal-muted leading-relaxed font-sans mb-4">
                {projects[1].description}
              </p>

              <div className="flex flex-wrap gap-2">
                {projects[1].tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-cream-100 text-charcoal-soft border border-sage-light"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex-shrink-0">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sage-light/50 border border-sage-light text-xs font-sans text-sage-dark font-medium">
                <Sparkles className="w-3.5 h-3.5 text-sage-deep" />
                <span>Ready for Next Showcase</span>
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ========================================================================= */}
      {/* ELEVATED MACOS WINDOW MODAL PRESENTATION (Comes forward on click)        */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {isMacWindowOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            className="fixed inset-0 z-50 bg-charcoal-soft/80 backdrop-blur-md p-3 sm:p-6 lg:p-10 flex items-center justify-center overflow-hidden"
            onClick={() => setIsMacWindowOpen(false)}
          >
            {/* The Floating Mac Window */}
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 40 }}
              animate={{ 
                scale: 1, 
                opacity: 1, 
                y: 0,
                width: isMaximized ? '96vw' : '100%',
                maxWidth: isMaximized ? '96vw' : '1060px',
                height: isMaximized ? '94vh' : 'auto',
                maxHeight: isMaximized ? '94vh' : '88vh',
              }}
              exit={{ scale: 0.88, opacity: 0, y: 30, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative w-full rounded-2xl overflow-hidden glass-panel border border-white/40 shadow-[0_30px_90px_rgba(20,26,20,0.55)] flex flex-col bg-[#1D221D] text-cream"
              onClick={(e) => e.stopPropagation()}
            >
              {/* macOS Window Title Bar */}
              <div className="bg-[#2B322B] border-b border-white/10 px-4 py-3 flex items-center justify-between select-none">
                {/* Traffic Light Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsMacWindowOpen(false)}
                    className="w-3.5 h-3.5 rounded-full bg-[#FF5F56] border border-[#E0443E] hover:opacity-85 flex items-center justify-center text-[9px] text-[#4A0002] opacity-90 transition-opacity"
                    title="Close Window (Esc)"
                    aria-label="Close"
                  >
                    <span className="font-bold leading-none opacity-0 hover:opacity-100">&times;</span>
                  </button>
                  <button
                    onClick={() => setIsMacWindowOpen(false)}
                    className="w-3.5 h-3.5 rounded-full bg-[#FFBD2E] border border-[#DEA123] hover:opacity-85 flex items-center justify-center text-[9px] text-[#543800] opacity-90 transition-opacity"
                    title="Minimize"
                    aria-label="Minimize"
                  >
                    <span className="font-bold leading-none opacity-0 hover:opacity-100">&minus;</span>
                  </button>
                  <button
                    onClick={() => setIsMaximized(!isMaximized)}
                    className="w-3.5 h-3.5 rounded-full bg-[#27C93F] border border-[#1AAB29] hover:opacity-85 flex items-center justify-center text-[9px] text-[#003B0B] opacity-90 transition-opacity"
                    title={isMaximized ? 'Restore Size' : 'Maximize Window'}
                    aria-label="Maximize"
                  >
                    <span className="font-bold leading-none opacity-0 hover:opacity-100">+</span>
                  </button>
                </div>

                {/* macOS Safari Search / Address Bar */}
                <div className="flex-1 max-w-xl mx-4">
                  <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#1D221D]/90 border border-white/10 shadow-inner text-xs font-mono text-sage-light">
                    <div className="flex items-center gap-2 truncate">
                      <Lock className="w-3.5 h-3.5 text-sage-deep flex-shrink-0" />
                      <span className="truncate">https://productguys.arthakram.in/</span>
                    </div>

                    <div className="flex items-center gap-1.5 pl-2">
                      <button
                        onClick={handleRefresh}
                        className="p-1 hover:text-white transition-colors"
                        title="Reload preview"
                      >
                        <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-dustypink' : ''}`} />
                      </button>
                      <a
                        href={projects[0].projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 hover:text-white transition-colors"
                        title="Open in new browser tab"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-dustypink" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Window Right Controls */}
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center p-0.5 rounded-xl bg-[#1D221D] border border-white/10 text-xs font-sans">
                    <button
                      onClick={() => setActiveTab('preview')}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                        activeTab === 'preview'
                          ? 'bg-sage-deep text-white shadow-xs'
                          : 'text-charcoal-faint hover:text-white'
                      }`}
                    >
                      Interface
                    </button>
                    <button
                      onClick={() => setActiveTab('details')}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                        activeTab === 'details'
                          ? 'bg-sage-deep text-white shadow-xs'
                          : 'text-charcoal-faint hover:text-white'
                      }`}
                    >
                      Case Study
                    </button>
                  </div>

                  <button
                    onClick={() => setIsMaximized(!isMaximized)}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-charcoal-faint hover:text-white transition-colors hidden sm:block"
                    title={isMaximized ? 'Restore' : 'Maximize'}
                  >
                    {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Mac Window Toolbar */}
              <div className="bg-[#242A24] border-b border-white/10 px-4 py-2.5 flex items-center justify-between text-xs text-charcoal-faint">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-charcoal-faint/60">
                    <ChevronLeft className="w-4 h-4" />
                    <ChevronRight className="w-4 h-4" />
                  </div>
                  <span className="font-serif text-sm font-medium text-cream hidden sm:inline">
                    The Product Guys &bull; Daily Micro-Lessons
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="hidden md:inline font-mono text-[11px] text-sage-light/70">
                    Frontend &bull; HTML5/CSS3 &bull; Product Thinking
                  </span>
                  <a
                    href={projects[0].projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dustypink text-charcoal-soft font-semibold text-[11px] uppercase tracking-wider hover:bg-dustypink-hover transition-colors"
                  >
                    <span>Visit Live Site</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Mac Window Scrollable Body */}
              <div className="flex-1 overflow-y-auto max-h-[calc(88vh-120px)] bg-[#111411] p-4 sm:p-6 lg:p-8">
                {activeTab === 'preview' ? (
                  <div>
                    {/* Live Website Header Alert */}
                    <div className="mb-6 p-4 rounded-2xl bg-[#262D26] border border-sage-deep/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="font-serif text-lg text-cream font-medium">
                          The Product Guys Showcase
                        </h4>
                        <p className="text-xs text-sage-light/80 mt-0.5">
                          High-resolution snapshot of the live learning &amp; teardown platform.
                        </p>
                      </div>

                      <a
                        href={projects[0].projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sage-light text-charcoal-soft font-semibold text-xs tracking-wider uppercase hover:bg-white transition-colors flex-shrink-0"
                      >
                        <span>Open in Safari / Browser</span>
                        <ExternalLink className="w-3.5 h-3.5 text-sage-deep" />
                      </a>
                    </div>

                    {/* Screenshot Container */}
                    <div className="rounded-xl overflow-hidden border border-white/10 shadow-2xl bg-black">
                      <img
                        src={projects[0].screenshot}
                        alt="The Product Guys Full Screenshot"
                        className="w-full h-auto object-cover"
                      />
                    </div>
                  </div>
                ) : (
                  /* Case Study & Details View */
                  <div className="max-w-3xl mx-auto py-4 space-y-8 font-sans">
                    <div className="p-6 rounded-2xl bg-[#242A24] border border-white/10">
                      <span className="text-xs font-mono uppercase tracking-widest text-dustypink font-semibold block mb-2">
                        PROJECT BREAKDOWN
                      </span>
                      <h3 className="font-serif text-2xl text-cream font-medium mb-3">
                        The Product Guys &bull; Product Education Platform
                      </h3>
                      <p className="text-sm text-sage-light/90 leading-relaxed">
                        Worked on the frontend implementation for The Product Guys, an education platform centered around delivering daily 5-minute product lessons, deep-dive teardowns of real tech products, and community learning resources.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-5 rounded-2xl bg-[#1E241E] border border-white/10">
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle2 className="w-4 h-4 text-dustypink" />
                          <h4 className="text-sm font-semibold text-cream">Key Technical Focus</h4>
                        </div>
                        <ul className="text-xs text-sage-light/80 space-y-2 leading-relaxed">
                          <li>&bull; Clean, semantic HTML5 structure for seamless readability</li>
                          <li>&bull; Structured CSS styling and responsive layout hierarchy</li>
                          <li>&bull; Polished typography tailored for distraction-free micro-learning</li>
                        </ul>
                      </div>

                      <div className="p-5 rounded-2xl bg-[#1E241E] border border-white/10">
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle2 className="w-4 h-4 text-sage-medium" />
                          <h4 className="text-sm font-semibold text-cream">Product Management Synergy</h4>
                        </div>
                        <ul className="text-xs text-sage-light/80 space-y-2 leading-relaxed">
                          <li>&bull; User-journey optimization for daily learning streaks</li>
                          <li>&bull; Clear content categorization (Lessons, Teardowns, Patterns)</li>
                          <li>&bull; Intuitive discovery flows with low cognitive friction</li>
                        </ul>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#242A24] border border-white/10 flex items-center justify-between">
                      <span className="text-xs font-mono text-sage-light/80">
                        Live at: https://productguys.arthakram.in/
                      </span>
                      <a
                        href={projects[0].projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-dustypink text-charcoal-soft font-semibold text-xs tracking-wider uppercase hover:bg-dustypink-hover transition-colors"
                      >
                        <span>Launch Project</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Mac Window Bottom Status Bar */}
              <div className="bg-[#1D221D] border-t border-white/10 px-4 py-2 flex items-center justify-between text-[11px] font-mono text-charcoal-faint">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#27C93F]" />
                  <span>productguys.arthakram.in &bull; Active</span>
                </div>
                <div>
                  <span>Press Esc to close window</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
