import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight, Sparkles, Github, Linkedin } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Journey', href: '#journey' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [activeSection, setActiveSection] = useState('home');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);

      // Identify currently active section
      const sections = NAV_LINKS.map((link) => link.href.substring(1));
      const scrollPosition = window.scrollY + 200;

      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'py-3.5 bg-cream/85 backdrop-blur-md border-b border-sage-light/60 shadow-soft-botanical'
            : 'py-5 bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home')}
            className="group flex items-center gap-2.5 font-serif text-lg sm:text-xl font-medium tracking-wider text-charcoal-soft"
          >
            <span className="w-7 h-7 rounded-full bg-sage-light flex items-center justify-center text-xs font-serif font-bold text-charcoal-soft group-hover:bg-dustypink transition-colors duration-300 shadow-xs">
              H
            </span>
            <span className="tracking-[0.18em] uppercase text-sm sm:text-base font-semibold">
              HASRAT MARWAHA
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-cream-100/80 backdrop-blur-md border border-sage-light/70 shadow-xs">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider transition-colors duration-200 ${
                    isActive
                      ? 'text-charcoal-soft'
                      : 'text-charcoal-muted hover:text-charcoal-soft'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      className="absolute inset-0 bg-sage-light rounded-full -z-10 shadow-xs"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Availability Status Badge & Desktop Connect Button */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-light/50 border border-sage-light text-xs font-sans text-charcoal-soft font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sage-deep opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-sage-deep"></span>
              </span>
              <span>Available for opportunities</span>
            </div>

            <div className="flex items-center gap-1">
              <a
                href="https://github.com/simplyhasrat"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-full hover:bg-sage-light text-charcoal-muted hover:text-charcoal-soft transition-colors"
                title="GitHub: simplyhasrat"
                aria-label="GitHub Profile"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/in/hasratmarwaha/"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-full hover:bg-sage-light text-charcoal-muted hover:text-charcoal-soft transition-colors"
                title="LinkedIn: hasratmarwaha"
                aria-label="LinkedIn Profile"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>

            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, '#contact')}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-dustypink hover:bg-dustypink-hover text-charcoal-soft text-xs font-semibold tracking-wider uppercase transition-all duration-300 shadow-xs hover:shadow-pink-glow"
            >
              <span>Connect</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sage-light/50 border border-sage-light text-[10px] text-charcoal-soft font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-sage-deep animate-pulse" />
              <span>Available</span>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-cream-100 border border-sage-light text-charcoal-soft hover:bg-sage-light/40 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-4 top-20 z-40 p-6 rounded-3xl glass-card border border-sage-light shadow-card-elevated md:hidden"
          >
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.href.substring(1);
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium tracking-wide transition-colors ${
                      isActive
                        ? 'bg-sage-light text-charcoal-soft font-semibold'
                        : 'text-charcoal-muted hover:bg-cream-100'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <Sparkles className="w-4 h-4 text-sage-deep" />}
                  </a>
                );
              })}

              <div className="mt-4 pt-4 border-t border-sage-light/50 flex flex-col gap-2.5">
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-charcoal-muted">
                  <span className="w-2 h-2 rounded-full bg-sage-deep animate-ping" />
                  <span>Available for opportunities</span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href="https://github.com/simplyhasrat"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-cream-100 border border-sage-light/80 text-charcoal-soft font-medium text-xs tracking-wider"
                  >
                    <Github className="w-4 h-4 text-sage-deep" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href="https://www.linkedin.com/in/hasratmarwaha/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-cream-100 border border-sage-light/80 text-charcoal-soft font-medium text-xs tracking-wider"
                  >
                    <Linkedin className="w-4 h-4 text-sage-deep" />
                    <span>LinkedIn</span>
                  </a>
                </div>
                <a
                  href="#contact"
                  onClick={(e) => handleNavClick(e, '#contact')}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-dustypink text-charcoal-soft font-semibold text-xs tracking-wider uppercase shadow-sm"
                >
                  <span>Say Hello</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

