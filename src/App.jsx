import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Journey from './components/Journey';
import Interactive3DSection from './components/Interactive3DSection';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CustomCursor from './components/CustomCursor';
import ScrollProgress from './components/ScrollProgress';
import Preloader from './components/Preloader';
import AudioPlayer from './components/AudioPlayer';
import BunnyPet from './components/BunnyPet';

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    let animationFrameId;
    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-cream text-charcoal-soft font-sans selection:bg-dustypink selection:text-charcoal-soft overflow-x-hidden">
      {/* Editorial Entrance Preloader */}
      <Preloader onComplete={() => setIsLoaded(true)} />

      {/* Subtle Scroll Progress Indicator */}
      <ScrollProgress />

      {/* Smooth Trailing Custom Cursor */}
      <CustomCursor />

      {/* Sticky Navigation Bar */}
      <Navbar />

      {/* Main Content Sections */}
      <main>
        {/* Section 3: Hero with 3D Composition */}
        <Hero />

        {/* Section 4: About Me */}
        <About />

        {/* Section 5: Skills Showcase */}
        <Skills />

        {/* Section 6: Featured Projects */}
        <Projects />

        {/* Section 7: Journey Timeline */}
        <Journey />

        {/* Section 8: Dedicated Interactive 3D Section ("Beyond the screen") */}
        <Interactive3DSection />

        {/* Section 9: Contact */}
        <Contact />
      </main>

      {/* Section 10: Footer */}
      <Footer />

      {/* Floating Dreamy Ambient Audio Player */}
      <AudioPlayer />
      <BunnyPet />
    </div>
  );
}

