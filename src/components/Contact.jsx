import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  Copy, 
  Check, 
  Send, 
  Sparkles, 
  ArrowRight, 
  Github, 
  Linkedin, 
  Twitter, 
  MessageSquare,
  Compass
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const emailAddress = 'marwahahasrat4279@gmail.com';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(emailAddress);
    setCopied(true);

    // Subtle botanical celebratory confetti
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#DCE6D5', '#E9BFC8', '#82977E', '#FAF6EE'],
    });

    setTimeout(() => {
      setCopied(false);
    }, 3000);
  };

  const handleComposeMail = (e) => {
    e.preventDefault();
    const encodedSubject = encodeURIComponent(subject || 'Hello from your portfolio');
    const encodedBody = encodeURIComponent(message || 'Hi Hasrat,\n\nI came across your portfolio and wanted to reach out.');
    window.location.href = `mailto:${emailAddress}?subject=${encodedSubject}&body=${encodedBody}`;
  };

  // Configurable social placeholders
  const SOCIAL_LINKS = [
    {
      name: 'GitHub',
      icon: Github,
      href: 'https://github.com', // Configurable
      label: 'github.com/hasratmarwaha',
    },
    {
      name: 'LinkedIn',
      icon: Linkedin,
      href: 'https://linkedin.com', // Configurable
      label: 'linkedin.com/in/hasratmarwaha',
    },
    {
      name: 'Twitter / X',
      icon: Twitter,
      href: 'https://twitter.com', // Configurable
      label: '@hasratmarwaha',
    },
  ];

  return (
    <section id="contact" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-cream overflow-hidden">
      {/* Background ambient glows */}
      <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-dustypink/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-sage-light/35 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream-100 border border-sage-light text-xs font-medium uppercase tracking-widest text-sage-dark mb-4 shadow-xs"
          >
            <Compass className="w-3.5 h-3.5 text-sage-deep" />
            <span>Get in Touch</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-serif text-charcoal-soft font-normal tracking-tight"
          >
            Have something <span className="font-editorial italic text-rose-muted">in mind?</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-3 text-sm sm:text-base text-sage-deep font-medium tracking-wide uppercase"
          >
            Let's turn an idea into something amazing.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-4 text-sm sm:text-base text-charcoal-muted leading-relaxed font-sans"
          >
            I'm always interested in connecting, learning, and exploring exciting opportunities. Feel free to reach out!
          </motion.p>
        </div>

        {/* Main Contact Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Info & Quick Action */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 flex flex-col gap-6"
          >
            <div className="glass-card p-7 sm:p-8 rounded-3xl border border-sage-light/80 shadow-soft-botanical">
              <span className="text-xs uppercase tracking-widest text-rose-muted font-semibold block mb-2">
                Direct Contact
              </span>
              <h3 className="font-serif text-2xl text-charcoal-soft font-normal mb-1">
                Hasrat Marwaha
              </h3>
              <p className="text-xs text-sage-deep uppercase tracking-wider font-sans mb-6">
                Creative Developer
              </p>

              {/* Email Address Display Box with Copy Button */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-cream-100/90 border border-sage-light flex items-center justify-between gap-2.5 mb-6">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-sage-light/60 flex items-center justify-center flex-shrink-0 text-sage-dark">
                    <Mail className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-mono text-charcoal-soft select-all">
                    {emailAddress}
                  </span>
                </div>

                <button
                  onClick={handleCopyEmail}
                  className="p-2 rounded-xl bg-cream hover:bg-sage-light/60 border border-sage-light/80 text-charcoal-soft transition-colors flex-shrink-0"
                  title="Copy email to clipboard"
                  aria-label="Copy email address"
                >
                  {copied ? <Check className="w-4 h-4 text-sage-deep" /> : <Copy className="w-4 h-4 text-charcoal-muted" />}
                </button>
              </div>

              {/* Copy success feedback toast */}
              <AnimatePresence>
                {copied && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mb-6 p-2.5 rounded-xl bg-sage-light/60 border border-sage-deep/30 text-xs text-sage-dark font-medium flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-rose-muted" />
                    <span>Email copied to clipboard! ✨</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Prominent Say Hello Button */}
              <a
                href={`mailto:${emailAddress}`}
                className="group w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-dustypink hover:bg-dustypink-hover text-charcoal-soft font-semibold text-sm tracking-wider uppercase transition-all duration-300 shadow-soft-botanical hover:shadow-pink-glow hover:-translate-y-0.5"
              >
                <span>Say Hello</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>

              {/* Social Channels (Configurable placeholders) */}
              <div className="mt-8 pt-6 border-t border-sage-light/60">
                <span className="text-[11px] uppercase tracking-wider text-charcoal-muted block mb-3 font-mono">
                  Online Profiles
                </span>
                <div className="flex flex-col gap-2">
                  {SOCIAL_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.name}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-2.5 rounded-xl bg-cream/60 hover:bg-sage-light/40 border border-sage-light/60 text-xs text-charcoal-soft transition-colors group"
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 text-sage-deep" />
                          <span className="font-medium">{item.name}</span>
                        </div>
                        <span className="text-[11px] font-mono text-charcoal-faint group-hover:text-charcoal-soft">
                          Visit &rarr;
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive Quick Message Composer */}
          <motion.div
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="glass-card p-8 sm:p-10 rounded-3xl border border-sage-light/80 shadow-soft-botanical">
              <div className="flex items-center gap-2 text-xs font-mono text-sage-deep mb-2">
                <MessageSquare className="w-4 h-4" />
                <span>START A CONVERSATION</span>
              </div>

              <h3 className="font-serif text-2xl text-charcoal-soft font-medium mb-2">
                Send a quick message
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-muted mb-6 font-sans">
                Fill this out to generate a pre-addressed email draft in your default mail app.
              </p>

              <form onSubmit={handleComposeMail} className="space-y-4">
                <div>
                  <label htmlFor="subject" className="block text-xs font-medium uppercase tracking-wider text-charcoal-muted mb-1.5">
                    Subject
                  </label>
                  <input
                    id="subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Collaboration on a new project / Hello Hasrat"
                    className="w-full px-4 py-3 rounded-2xl bg-cream-100/90 border border-sage-light focus:outline-none focus:border-sage-deep text-charcoal-soft text-sm transition-colors placeholder:text-charcoal-faint"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs font-medium uppercase tracking-wider text-charcoal-muted mb-1.5">
                    Your Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write a brief note or share what you'd like to talk about..."
                    className="w-full px-4 py-3 rounded-2xl bg-cream-100/90 border border-sage-light focus:outline-none focus:border-sage-deep text-charcoal-soft text-sm transition-colors placeholder:text-charcoal-faint resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-sage-light hover:bg-sage-medium text-charcoal-soft font-semibold text-xs sm:text-sm tracking-wider uppercase border border-sage-deep/20 transition-all duration-300 shadow-xs hover:-translate-y-0.5"
                >
                  <Send className="w-4 h-4 text-sage-deep" />
                  <span>Draft in Email Client</span>
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
