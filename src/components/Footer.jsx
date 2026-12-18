import React from 'react';
import { ArrowUp, Heart, Mail, Github, Linkedin, Twitter } from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Projects', href: '#projects' },
    { label: 'Journey', href: '#journey' },
    { label: 'Contact', href: '#contact' },
    { label: 'Guestbook', href: '#guestbook' },
  ];

  return (
    <footer className="relative bg-cream-100/90 border-t border-sage-light/70 pt-16 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Top Footer Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-12 border-b border-sage-light/60">
          {/* Brand & Monogram */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-full bg-sage-light flex items-center justify-center font-serif text-sm font-semibold text-charcoal-soft shadow-xs">
                H
              </span>
              <span className="font-serif text-xl font-medium tracking-wider text-charcoal-soft">
                HASRAT MARWAHA
              </span>
            </div>
            <p className="text-xs text-charcoal-muted max-w-sm font-sans">
              Building digital experiences with creativity &amp; code. Light botanical aesthetics and thoughtful interaction design.
            </p>
          </div>

          {/* Quick Nav Links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs uppercase tracking-wider font-medium text-charcoal-muted">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-charcoal-soft hover:underline underline-offset-4 decoration-dustypink transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Back to Top Animated Button */}
          <div>
            <button
              onClick={scrollToTop}
              className="group flex items-center gap-2 px-4 py-2.5 rounded-full bg-cream hover:bg-dustypink/40 border border-sage-light text-xs font-medium uppercase tracking-wider text-charcoal-soft transition-all duration-300 shadow-xs hover:-translate-y-1"
              aria-label="Back to top"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform text-sage-deep" />
            </button>
          </div>
        </div>

        {/* Bottom Footer Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-charcoal-muted">
          <div>
            <p>Designed &amp; Built by Hasrat Marwaha.</p>
          </div>

          <div className="flex items-center gap-5">
            <a
              href="mailto:marwahahasrat4279@gmail.com"
              className="hover:text-charcoal-soft transition-colors flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-sage-deep" />
              <span>marwahahasrat4279@gmail.com</span>
            </a>
            <span className="text-sage-light">&bull;</span>
            <a
              href="https://github.com/simplyhasrat"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-charcoal-soft transition-colors flex items-center gap-1"
              title="GitHub: simplyhasrat"
            >
              <Github className="w-3.5 h-3.5 text-sage-deep" />
              <span>GitHub</span>
            </a>
            <span className="text-sage-light">&bull;</span>
            <a
              href="https://www.linkedin.com/in/hasratmarwaha/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-charcoal-soft transition-colors flex items-center gap-1"
              title="LinkedIn: hasratmarwaha"
            >
              <Linkedin className="w-3.5 h-3.5 text-sage-deep" />
              <span>LinkedIn</span>
            </a>
          </div>

          <div>
            <p className="font-mono text-[11px] text-charcoal-faint">
              &copy; 2026 Hasrat Marwaha. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

