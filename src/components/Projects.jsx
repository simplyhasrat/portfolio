import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Layers, Eye, X, Sparkles, FolderGit2, ArrowUpRight } from 'lucide-react';

export default function Projects() {
  const [selectedImage, setSelectedImage] = useState(null);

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
      tags: ['HTML5', 'CSS3', 'Modern Web', 'Responsive Design'],
      // Configurable project URL:
      projectUrl: 'https://theproductguys.co', // Configurable URL
      role: 'Frontend Development & Interface Polish',
      highlights: [
        'Curated editorial layout presenting daily micro-lessons',
        'Clean typography and distraction-free learning UI',
        'Fully responsive mobile & desktop navigation',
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
            A glimpse into things I've worked on.
          </motion.p>
        </div>

        {/* Featured Project Showcase: The Product Guys */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-14"
        >
          <div className="glass-card rounded-[2.5rem] border border-sage-light/80 overflow-hidden shadow-card-elevated hover:shadow-2xl transition-all duration-500">
            {/* Browser Window Header Chrome */}
            <div className="bg-cream-100/90 border-b border-sage-light/70 px-6 py-4 flex items-center justify-between">
              {/* Window Controls */}
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-dustypink/80 border border-dustypink hover:opacity-80 transition-opacity" />
                <span className="w-3 h-3 rounded-full bg-sage-light border border-sage-deep/30 hover:opacity-80 transition-opacity" />
                <span className="w-3 h-3 rounded-full bg-cream-300 border border-charcoal-faint/30 hover:opacity-80 transition-opacity" />
                <span className="ml-3 hidden sm:inline-block font-mono text-[11px] text-charcoal-faint">
                  https://theproductguys.co
                </span>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2 text-xs font-mono text-sage-deep">
                <span className="w-2 h-2 rounded-full bg-sage-deep animate-pulse" />
                <span>PROJECT 01 &bull; FEATURED</span>
              </div>
            </div>

            {/* Split Content: Preview & Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center">
              {/* Left: Project Screenshot with 3D Perspective Tilt on Hover */}
              <div className="lg:col-span-7">
                <div 
                  className="relative group rounded-2xl overflow-hidden border border-sage-light/80 shadow-soft-botanical cursor-pointer bg-charcoal-soft/5"
                  onClick={() => setSelectedImage(projects[0].screenshot)}
                >
                  <img
                    src={projects[0].screenshot}
                    alt="The Product Guys Website Preview"
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />

                  {/* Zoom Overlay on Hover */}
                  <div className="absolute inset-0 bg-charcoal-soft/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 text-cream font-medium text-sm">
                    <Eye className="w-5 h-5 text-dustypink" />
                    <span>Click to view full preview</span>
                  </div>
                </div>
              </div>

              {/* Right: Project Details & Honest Information */}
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

                {/* View Project Action */}
                <div>
                  <a
                    href={projects[0].projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-dustypink hover:bg-dustypink-hover text-charcoal-soft font-semibold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 shadow-soft-botanical hover:shadow-pink-glow hover:-translate-y-0.5"
                  >
                    <span>View Project</span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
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

      {/* Fullscreen Screenshot Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-charcoal-soft/80 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl w-full rounded-2xl overflow-hidden glass-card p-2 border border-cream shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center p-3 border-b border-sage-light/60">
                <span className="font-serif text-sm font-medium text-charcoal-soft">
                  The Product Guys &bull; Interface Showcase Preview
                </span>
                <button
                  onClick={() => setSelectedImage(null)}
                  className="p-1.5 rounded-full bg-cream hover:bg-sage-light text-charcoal-soft transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-[80vh] overflow-y-auto rounded-xl">
                <img src={selectedImage} alt="The Product Guys Full Preview" className="w-full h-auto" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

