import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import CustomCursor from './components/CustomCursor';

const panels = [
  { id: 'about', title: 'Who I am', color: 'pink', caption: 'Hasrat Marwaha' },
  { id: 'projects', title: 'My work', color: 'silver', caption: 'Selected projects' },
  { id: 'skills', title: 'What I do', color: 'blue', caption: 'Code / Product / Security' },
  { id: 'journey', title: 'My journey', color: 'green', caption: 'From Python to the web' },
  { id: 'guestbook', title: 'What’s next', color: 'orange', caption: 'Guestbook' },
  { id: 'contact', title: 'Contact', color: 'checks', caption: 'Say hello' },
];

const titleLines = { about: ['Who', 'I am'], projects: ['My', 'work'], skills: ['What', 'I do'], journey: ['My', 'journey'], guestbook: ['What’s', 'next'], contact: ['Contact'] };

function Title({ id }) {
  return titleLines[id].map(line => <span className="title-line" key={line}>{line}</span>);
}

const shapes = [
  'M30 18 L55 0 H77 V78 H94 V100 H30 V78 H49 V28 L38 39 Z',
  '',
  'M22 0 H95 V40 H68 V60 H95 V100 H22 V78 H68 V62 H42 V40 H68 V22 H22 Z',
  'M20 0 H43 V38 H66 V0 H90 V100 H66 V62 H20 Z',
  'M22 0 H94 V22 H46 V38 H94 V100 H20 V78 H70 V62 H22 Z',
];

function NumberArt({ index }) {
  if (!shapes[index]) return null;
  return <svg className="number-art" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={shapes[index]} /></svg>;
}

function Guestbook() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setBusy(true);
    setStatus('');
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('guestbook_entries').insert({ name: name.trim(), message: message.trim(), drawing: null });
        if (error) throw error;
      } else {
        const key = 'hasrat-portfolio-guestbook';
        const entries = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify([{ id: String(Date.now()), name: name.trim(), message: message.trim(), drawing: '', date: new Date().toLocaleDateString() }, ...entries]));
      }
      setName('');
      setMessage('');
      setStatus(isSupabaseConfigured ? 'Your note was published.' : 'Your note was saved in this browser.');
    } catch {
      setStatus('Could not save your note. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return <div className="guest-form">
    <h2>Leave a note.</h2>
    <form onSubmit={submit}>
      <label>Name<input required maxLength={60} value={name} onChange={e => setName(e.target.value)} /></label>
      <label>Message<textarea required maxLength={500} value={message} onChange={e => setMessage(e.target.value)} /></label>
      <button className="graphic-button" disabled={busy}>{busy ? 'Saving…' : 'Sign guestbook ↗'}</button>
      <small>{isSupabaseConfigured ? 'Notes are shared publicly.' : 'Notes are saved in this browser.'}</small>
      <span role="status">{status}</span>
    </form>
  </div>;
}

function currentPanel() {
  const id = window.location.hash.slice(1);
  return panels.some(p => p.id === id) ? id : null;
}

function RevealStatement({ text, highlights = [] }) {
  return <h2 className="reveal-statement" aria-label={text}>
    {text.split(' ').map((word, i) => <span className="word-mask" key={i} aria-hidden="true">
      <span className={highlights.includes(i) ? 'word-highlight' : ''} style={{ animationDelay: `${i * 35 + 90}ms` }}>{word}</span>{' '}
    </span>)}
  </h2>;
}

const milestones = [
  ['01', 'Programming', 'Python', 'Built a foundation in logic and problem solving.'],
  ['02', 'Systems', 'Networking', 'Explored TCP/IP, routing and Kali Linux.'],
  ['03', 'Frontend', 'Web design', 'Built responsive pages with HTML and CSS.'],
  ['04', 'Product', 'The Product Guys', 'Connected product thinking with frontend work.'],
];

const projects = [
  { title: 'The Product Guys', text: 'A product learning and teardown platform. Frontend development and interface polish for a responsive learning experience.', tags: 'HTML · CSS · Product management', image: '/projects/the-product-guys.jpg', link: 'https://productguys.arthakram.in/' },
  { title: 'Interactive web studies', text: 'Experiments with interactive canvas, 3D experiences and motion, exploring responsive interfaces and real time feedback.', tags: 'Creative development · Motion · Canvas', image: '/shot_mac_window.png' },
];

function ProjectViewer({ onClose }) {
  const [index, setIndex] = useState(0);
  const close = useRef(null);
  const project = projects[index];
  useEffect(() => {
    const previous = document.activeElement;
    const grid = document.querySelector('.graphic-grid');
    if (grid) grid.inert = true;
    close.current?.focus();
    const key = e => {
      if (e.key === 'ArrowRight') setIndex(i => (i + 1) % projects.length);
      if (e.key === 'ArrowLeft') setIndex(i => (i + projects.length - 1) % projects.length);
    };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      if (grid) grid.inert = false;
      previous?.focus?.();
    };
  }, []);
  return <div className="project-overlay" role="dialog" aria-modal="true" aria-label="Project viewer">
    <div className="project-stage" key={index} style={{ backgroundImage: `url('${project.image}')` }} />
    <div className="project-tools">
      <button onClick={() => setIndex(i => (i + projects.length - 1) % projects.length)} aria-label="Previous project">←</button>
      <span>{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
      <button onClick={() => setIndex(i => (i + 1) % projects.length)} aria-label="Next project">→</button>
    </div>
    <button ref={close} className="project-close" onClick={onClose} aria-label="Close project viewer">×</button>
    <div className="project-info" key={project.title}>
      <h2>{project.title}</h2><p>{project.text}</p><small>{project.tags}</small>
      {project.link && <a href={project.link} target="_blank" rel="noreferrer">Visit project ↗</a>}
    </div>
  </div>;
}

const skills = [
  { letter: 'W', title: 'Web development', summary: 'Responsive interfaces and interactive experiences.', detail: 'I build semantic pages and explore motion, component design and Python scripting to make interfaces useful and engaging.', tags: ['HTML', 'CSS', 'Python'] },
  { letter: 'P', title: 'Product thinking', summary: 'User research, strategy and feature prioritization.', detail: 'I use product teardowns and user journeys to connect user needs with practical decisions about what to build.', tags: ['UX', 'Strategy', 'Teardowns'] },
  { letter: 'S', title: 'Security', summary: 'Networking and security fundamentals.', detail: 'I explore network protocols, routing and Kali Linux with a focus on understanding secure systems.', tags: ['Kali Linux', 'TCP/IP', 'DNS'] },
];

function SkillColumns() {
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);
  const active = hovered ?? pinned;
  return <div className="skill-columns" onPointerLeave={e => { if (e.pointerType === 'mouse') setHovered(null); }}>
    {skills.map((skill, i) => <article key={skill.letter}
      className={active === i ? 'skill-active' : ''}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(i); }}>
      <button className="skill-trigger" aria-expanded={active === i}
        onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setHovered(i); }}
        onBlur={() => setHovered(null)}
        onClick={() => { setPinned(pinned === i ? null : i); }}>
        <small>{skill.letter} for</small><h2>{skill.title}</h2>
      </button>
      <p>{skill.summary}</p>
      <div className="skill-more" aria-hidden={active !== i}>
        <div><p>{skill.detail}</p></div>
      </div>
      <strong>{skill.tags.map(tag => <span key={tag}>{tag}</span>)}</strong>
    </article>)}
  </div>;
}

function SectionContent({ id, navigate }) {
  const [more, setMore] = useState(false);
  if (id === 'about') return <div className="statement-section">
    <RevealStatement text="I build digital experiences with creativity and code." highlights={[2, 5]} />
    <p>I’m Hasrat Marwaha, a developer interested in web development, product management and cybersecurity.</p>
    <button className="text-action" onClick={() => setMore(!more)}>{more ? 'Read less −' : 'Read more +'}</button>
    {more && <div className="extra-copy"><p>I combine Python, HTML and CSS with foundations in networking and Kali Linux. I care about secure, accessible and useful experiences.</p></div>}
  </div>;
  if (id === 'journey') return <div className="timeline">
    {milestones.map(([n, label, title, text], i) => <article key={n} style={{ animationDelay: `${i * 90 + 100}ms` }}>
      <small>{label}</small><div className="timeline-line" /><h2>{title}</h2><p>{text}</p>
    </article>)}
    <button className="text-action timeline-next" onClick={() => navigate('contact')}>Next stop · Contact →</button>
  </div>;
  if (id === 'guestbook') return more ? <div className="guestbook-view">
    <button className="text-action" onClick={() => setMore(false)}>Back −</button>
    <Guestbook />
  </div> : <div className="statement-section">
    <RevealStatement text="I’m looking to build thoughtful digital experiences." highlights={[3]} />
    <p>Open to opportunities in development, product and security.</p>
    <div className="section-actions">
      <button className="text-action" onClick={() => navigate('contact')}>Get in touch →</button>
      <button className="text-action" onClick={() => setMore(true)}>Sign guestbook +</button>
    </div>
  </div>;
  if (id === 'contact') return <div className="statement-section contact-section">
    <RevealStatement text="Let’s get to work." highlights={[3]} />
    <p>Open to opportunities and collaborations.</p>
    <div className="section-actions">
      <a className="graphic-button" href="mailto:marwahahasrat4279@gmail.com">Email ↗</a>
      <a className="graphic-button" href="https://github.com/simplyhasrat" target="_blank" rel="noreferrer">GitHub ↗</a>
      <a className="graphic-button" href="https://www.linkedin.com/in/hasratmarwaha/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
    </div>
  </div>;
  return null;
}

function panelAreas(active) {
  if (!active) return {};
  const selected = panels.findIndex(p => p.id === active);
  const row = Math.floor(selected / 3);
  const col = selected % 3;
  const left = col === 0 ? 0 : col === 1 ? 1 : 2;
  const mainTop = row === 0 ? 1 : 2;
  const stripTop = row === 0 ? 5 : 1;
  const stripBottom = stripTop + 1;
  const areas = {};
  const assign = (index, x, y, width, height, size) => {
    areas[panels[index].id] = {
      area: `${y} / ${x + 1} / ${y + height} / ${x + width + 1}`,
      size,
    };
  };
  assign(selected, left, mainTop, 4, 4, 'large');
  const sameRow = [0, 1, 2].filter(c => c !== col);
  if (col === 0) {
    sameRow.forEach((c, i) => assign(row * 3 + c, 4 + i, mainTop, 1, 4, 'narrow'));
  } else if (col === 2) {
    sameRow.forEach((c, i) => assign(row * 3 + c, i, mainTop, 1, 4, 'narrow'));
  } else {
    assign(row * 3, 0, mainTop, 1, 4, 'narrow');
    assign(row * 3 + 2, 5, mainTop, 1, 4, 'narrow');
  }
  const widths = col === 2 ? [1, 1, 4] : [4, 1, 1];
  let x = 0;
  widths.forEach((width, c) => {
    assign((1 - row) * 3 + c, x, stripTop, width, stripBottom - stripTop, width === 4 ? 'wide' : 'small');
    x += width;
  });
  return areas;
}

export default function App() {
  const [active, setActive] = useState(currentPanel);
  useEffect(() => {
    const update = () => { setActive(currentPanel()); };
    const escape = e => { if (e.key === 'Escape') window.location.hash = 'home'; };
    window.addEventListener('hashchange', update);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('hashchange', update);
      window.removeEventListener('keydown', escape);
    };
  }, []);
  function navigate(id) {
    if (id === active) return;
    window.location.hash = id || 'home';
    setActive(id);
   
  }
  const gridActive = active === 'projects' ? null : active;
  const areas = panelAreas(gridActive);
  const reducedMotion = useReducedMotion();
  return <>
  <CustomCursor />
  <main className={'graphic-grid' + (gridActive ? ' has-active' : '')} aria-label="Portfolio">
    {panels.map((panel, slot) => {
      const index = panels.indexOf(panel);
      const expanded = gridActive === panel.id;
      return <motion.section key={panel.id} layout={!reducedMotion} transition={{ layout: { duration: .45, ease: [.22, 1, .36, 1] } }} style={areas[panel.id] ? { gridArea: areas[panel.id].area } : undefined} className={'graphic-panel panel-' + panel.color + ' slot-' + slot + (areas[panel.id] ? ' size-' + areas[panel.id].size : '') + (expanded ? ' expanded' : '')}>
        <NumberArt index={index} />
        {expanded ? <>
          <div className="graphic-heading">
            <span className="graphic-index">0{index + 1}</span>
            <h1><Title id={panel.id} /></h1>
          </div>
          <button className="graphic-close" aria-label="Close section" onClick={() => navigate(null)}>×</button>
          <div className="graphic-detail" key={panel.id}>
            {panel.id !== 'skills' ? <SectionContent id={panel.id} navigate={navigate} /> :
              <SkillColumns />}
          </div>
        </> : <button className="panel-link" onClick={() => navigate(panel.id)} aria-label={'Open ' + panel.title}>
          <span className="graphic-heading">
            <span className="graphic-index">0{index + 1}</span>
            <span className="graphic-title"><Title id={panel.id} /></span>
          </span>
          {panel.id === 'skills' ? <span className="skill-preview" aria-hidden="true">
            {skills.map(skill => <span className="skill-preview-card" key={skill.letter}>
              <b>{skill.letter}</b><small>{skill.title}</small>
            </span>)}
          </span> : <span className="graphic-caption">{panel.caption}</span>}
          <span className="graphic-corner" aria-hidden="true" />
        </button>}
      </motion.section>;
    })}
  </main>
  {active === 'projects' && <ProjectViewer onClose={() => navigate(null)} />}
  </>;
}
