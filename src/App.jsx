import React, { useEffect, useState } from 'react';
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

const pages = {
  about: [
    { heading: 'I build digital experiences with creativity and code.', text: 'I’m Hasrat Marwaha, a developer interested in web development, product management and cybersecurity.', image: '/images/hasrat.png' },
    { heading: 'Thoughtful design. Reliable code.', text: 'I combine Python, HTML and CSS with foundations in networking, Kali Linux and user centered product thinking. I care about secure, accessible and useful experiences.' },
  ],
  projects: [
    { heading: 'The Product Guys', text: 'A product learning and teardown platform. I worked on frontend development and interface polish, with a focus on responsive layouts and clear presentation.', image: '/projects/the-product-guys.jpg', link: 'https://productguys.arthakram.in/', label: 'Visit project ↗' },
    { heading: 'Interactive web studies', text: 'Experiments in interactive canvas, 3D experiences and motion. Exploring how real time feedback can make interfaces feel more responsive.' },
  ],
  skills: [
    { heading: 'Web development', text: 'HTML5, CSS3, responsive layouts, interactive interfaces and Python programming. I use semantic structure and accessible design to build usable experiences.' },
    { heading: 'Product thinking', text: 'Product strategy, user research, feature prioritization and teardowns. I connect user needs with practical decisions about what to build.' },
    { heading: 'Security & networking', text: 'Kali Linux, security fundamentals, TCP/IP, DNS, routing and network protocols. I’m interested in how systems communicate and how to keep them secure.' },
  ],
  journey: [
    { heading: '01 / Programming', text: 'I started by exploring computational thinking and algorithms, then learned Python through structured scripts and problem solving.' },
    { heading: '02 / Systems', text: 'I explored networking, the OSI model, TCP/IP and cybersecurity fundamentals using Kali Linux.' },
    { heading: '03 / The web', text: 'HTML and CSS introduced me to responsive interfaces. My work on The Product Guys brought product thinking and frontend development together.' },
    { heading: '04 / What’s ahead', text: 'I’m exploring interactive web development, motion and creative frontend experiences.' },
  ],
  contact: [
    { heading: 'Let’s connect.', text: 'For opportunities, collaborations or a conversation about building something useful, send me an email.', link: 'mailto:marwahahasrat4279@gmail.com', label: 'Email me ↗' },
    { heading: 'Find me online', text: 'Explore my work and professional profile.', link: 'https://github.com/simplyhasrat', label: 'GitHub ↗', extra: 'https://www.linkedin.com/in/hasratmarwaha/' },
  ],
};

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
  const [page, setPage] = useState(0);
  useEffect(() => {
    const update = () => { setActive(currentPanel()); setPage(0); };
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
    setPage(0);
  }
  const areas = panelAreas(active);
  const reducedMotion = useReducedMotion();
  return <>
  <CustomCursor />
  <main className={'graphic-grid' + (active ? ' has-active' : '')} aria-label="Portfolio">
    {panels.map((panel, slot) => {
      const index = panels.indexOf(panel);
      const expanded = active === panel.id;
      const list = pages[panel.id] || [];
      const detail = list[page];
      return <motion.section key={panel.id} layout={!reducedMotion} transition={{ layout: { duration: .45, ease: [.22, 1, .36, 1] } }} style={areas[panel.id] ? { gridArea: areas[panel.id].area } : undefined} className={'graphic-panel panel-' + panel.color + ' slot-' + slot + (areas[panel.id] ? ' size-' + areas[panel.id].size : '') + (expanded ? ' expanded' : '')}>
        <NumberArt index={index} />
        {expanded ? <>
          <div className="graphic-heading">
            <span className="graphic-index">0{index + 1}</span>
            <h1><Title id={panel.id} /></h1>
          </div>
          <button className="graphic-close" aria-label="Close section" onClick={() => navigate(null)}>×</button>
          <div className="graphic-detail" key={panel.id + page}>
            {panel.id === 'guestbook' ? <Guestbook /> : panel.id === 'skills' ?
              <div className="skill-columns">
                {[
                  ['W', 'Web development', 'Responsive interfaces and interactive experiences.', 'HTML · CSS · Python'],
                  ['P', 'Product thinking', 'User research, strategy and feature prioritization.', 'UX · Strategy · Teardowns'],
                  ['S', 'Security', 'Networking and security fundamentals.', 'Kali Linux · TCP/IP · DNS'],
                ].map(([letter, title, description, tags]) => <article key={letter}>
                  <small>{letter} for</small><h2>{title}</h2><p>{description}</p><strong>{tags}</strong>
                </article>)}
              </div> : <>
              <div className={'detail-layout' + (detail?.image ? ' with-image' : '')}>
                <div>
                  <h2>{detail?.heading}</h2>
                  <p>{detail?.text}</p>
                  {detail?.link && <a className="graphic-button" href={detail.link} target={detail.link.startsWith('https:') ? '_blank' : undefined} rel="noreferrer">{detail.label}</a>}
                  {detail?.extra && <a className="graphic-button" href={detail.extra} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
                </div>
                {detail?.image && <img src={detail.image} alt={panel.id === 'about' ? 'Hasrat Marwaha' : 'The Product Guys project'} />}
              </div>
              {list.length > 1 && <div className="page-controls">
                <button disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="Previous page">←</button>
                <span>{String(page + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
                <button disabled={page === list.length - 1} onClick={() => setPage(page + 1)} aria-label="Next page">→</button>
              </div>}
            </>}
          </div>
        </> : <button className="panel-link" onClick={() => navigate(panel.id)} aria-label={'Open ' + panel.title}>
          <span className="graphic-heading">
            <span className="graphic-index">0{index + 1}</span>
            <span className="graphic-title"><Title id={panel.id} /></span>
          </span>
          <span className="graphic-caption">{panel.caption}</span>
          <span className="graphic-corner" aria-hidden="true" />
        </button>}
      </motion.section>;
    })}
  </main>
  </>;
}
