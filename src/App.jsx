import React from 'react';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Journey from './components/Journey';
import Contact from './components/Contact';
import Guestbook from './components/Guestbook';
import Footer from './components/Footer';

const panels = [
  { title: 'Who I am', id: 'about', color: 'pink', caption: 'Hasrat Marwaha / Developer' },
  { title: 'My work', id: 'projects', color: 'silver', caption: 'Selected projects' },
  { title: 'What I do', id: 'skills', color: 'blue', caption: 'Code / Product / Security' },
  { title: 'My journey', id: 'journey', color: 'green', caption: 'Experience & education' },
  { title: "What’s next", id: 'guestbook', color: 'orange', caption: 'Sign the guestbook' },
  { title: 'Contact', id: 'contact', color: 'checks', caption: 'Say hello →' },
];

function IndexGrid() {
  return (
    <section id="home" className="index-grid" aria-label="Portfolio index">
      {panels.map((panel, index) => (
        <a className={'index-panel panel-' + panel.color} href={'#' + panel.id} key={panel.id}>
          <span className="panel-number" aria-hidden="true">{index + 1}</span>
          <div className="panel-top">
            <span className="panel-index">0{index + 1}</span>
            <h1>{panel.title}</h1>
          </div>
          <span className="panel-arrow" aria-hidden="true">↗</span>
          <span className="panel-caption">{panel.caption}</span>
          <span className="panel-corner" aria-hidden="true" />
        </a>
      ))}
    </section>
  );
}

export default function App() {
  return (
    <div className="portfolio-shell">
      <main>
        <IndexGrid />
        <div className="portfolio-content">
          <a className="back-index" href="#home">↖ Portfolio index</a>
          <About />
          <Projects />
          <Skills />
          <Journey />
          <Guestbook />
          <Contact />
        </div>
      </main>
      <Footer />
    </div>
  );
}
