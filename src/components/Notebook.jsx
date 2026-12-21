import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { DoodlePad, exportStrokesToDataUrl } from './Guestbook';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const storageKey = 'hasrat-portfolio-guestbook';
const ink = '#353B35';
const brush = 0.01;

function useWideBook() {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 800px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 800px)');
    const change = () => setWide(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  return wide;
}

function EntryPage({ entry, number, side }) {
  return <article className={'notebook-page notebook-entry ' + side}>
    <div className="notebook-page-label">Guest entry <span>/{String(number).padStart(2, '0')}</span></div>
    {entry.drawing && <img className="notebook-drawing" src={entry.drawing} alt={'Doodle by ' + entry.name} />}
    {entry.message && <p className="notebook-message">{entry.message}</p>}
    <footer><strong>{entry.name}</strong><small>{entry.created_at ? new Date(entry.created_at).toLocaleDateString() : entry.date}</small></footer>
  </article>;
}

function Composer({ onSave, saving, shared }) {
  const [mode, setMode] = useState('note');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [strokes, setStrokes] = useState([]);
  const [inkColor, setInkColor] = useState(ink);
  const [brushWidth, setBrushWidth] = useState(brush);
  const [tool, setTool] = useState('pen');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const drawing = mode === 'doodle' ? exportStrokesToDataUrl(strokes) : '';
    if (!message.trim() && !drawing) {
      setError('Write a note or draw something first.');
      return;
    }
    if (drawing.length > 240000) {
      setError('This drawing is too large. Try a simpler sketch.');
      return;
    }
    setError('');
    const saved = await onSave({ name: name.trim() || 'Anonymous', message: message.trim(), drawing: drawing || null });
    if (saved) {
      setName('');
      setMessage('');
      setStrokes([]);
      setMode('note');
    }
  }

  return <article className="notebook-page notebook-compose left-page">
    <div className="notebook-page-label">Leave your mark <span>/Write</span></div>
    <div className="notebook-modes" aria-label="Entry type">
      <button type="button" aria-pressed={mode === 'note'} onClick={() => setMode('note')}>Write note</button>
      <button type="button" aria-pressed={mode === 'doodle'} onClick={() => setMode('doodle')}>Make doodle</button>
    </div>
    <form onSubmit={submit}>
      <label>Name<input maxLength={60} value={name} onChange={e => setName(e.target.value)} placeholder="Your name" /></label>
      {mode === 'doodle' && <div className="notebook-pad">
        <DoodlePad strokes={strokes} setStrokes={setStrokes} inkColor={inkColor} setInkColor={setInkColor}
          brushWidth={brushWidth} setBrushWidth={setBrushWidth} tool={tool} setTool={setTool} />
      </div>}
      <label>{mode === 'doodle' ? 'Caption (optional)' : 'Your note'}
        <textarea maxLength={500} value={message} onChange={e => setMessage(e.target.value)} placeholder={mode === 'doodle' ? 'Add a few words…' : 'Write something here…'} />
      </label>
      <button className="notebook-submit" disabled={saving}>{saving ? 'Saving…' : 'Add to notebook'}</button>
      <small>{shared ? 'Your entry will be visible to other visitors.' : 'Entries are saved in this browser only.'}</small>
      {error && <p role="alert">{error}</p>}
    </form>
  </article>;
}

export default function Notebook({ onClose }) {
  const wide = useWideBook();
  const reduced = useReducedMotion();
  const [entries, setEntries] = useState([]);
  const [spread, setSpread] = useState(0);
  const [direction, setDirection] = useState(1);
  const [turnId, setTurnId] = useState(0);
  const [turning, setTurning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const pageSize = wide ? 2 : 1;

  const load = useCallback(async () => {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('guestbook_entries')
          .select('id, name, message, drawing, created_at').order('created_at', { ascending: false }).limit(100);
        if (error) throw error;
        setEntries(data || []);
      } else {
        const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
        setEntries(Array.isArray(data) ? data : []);
      }
    } catch {
      setStatus('Could not load entries. Use Refresh to try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const previous = document.activeElement;
    const grid = document.querySelector('.graphic-grid');
    if (grid) grid.inert = true;
    closeRef.current?.focus();
    return () => {
      if (grid) grid.inert = false;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    load();
    const refresh = () => { if (!document.hidden && !saving) load(); };
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [load, saving]);

  const total = Math.max(1, Math.ceil((entries.length + 1) / pageSize));
  const current = Math.min(spread, total - 1);
  const turn = useCallback(next => {
    const clamped = Math.max(0, Math.min(total - 1, next));
    if (clamped === current) return;
    setDirection(clamped >= current ? 1 : -1);
    setTurnId(id => id + 1);
    setTurning(true);
    setSpread(clamped);
    setStatus('');
  }, [current, total]);

  useEffect(() => {
    const key = e => {
      if (e.target.closest('input, textarea, canvas, [contenteditable=true]')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); turn(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); turn(current - 1); }
      if (e.key === 'Tab') {
        const items = [...(dialogRef.current?.querySelectorAll('button:not(:disabled), input, textarea, a[href]') || [])];
        if (!items.length) return;
        if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus(); }
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [current, turn]);

  async function save(entry) {
    setSaving(true);
    setStatus('');
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('guestbook_entries').insert(entry);
        if (error) throw error;
        await load();
      } else {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const next = [{ ...entry, id: String(Date.now()), date: new Date().toLocaleDateString() }, ...(Array.isArray(saved) ? saved : [])].slice(0, 100);
        localStorage.setItem(storageKey, JSON.stringify(next));
        setEntries(next);
      }
      setDirection(1);
      setTurning(false);
      setSpread(wide ? 0 : 1);
      setStatus(isSupabaseConfigured ? 'Your entry is shared.' : 'Your entry was saved in this browser.');
      return true;
    } catch {
      setStatus('Could not save your entry. Please try again.');
      return false;
    } finally {
      setSaving(false);
    }
  }

  const pages = [null, ...entries].slice(current * pageSize, (current + 1) * pageSize);
  return <motion.div ref={dialogRef} className="notebook-overlay" role="dialog" aria-modal="true" aria-label="Guestbook notebook"
    initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .25 }}>
    <header className="notebook-toolbar">
      <div><strong>Guestbook</strong><small>Notes & doodles</small></div>
      <button onClick={() => { setStatus(''); load(); }} aria-label="Refresh entries">Refresh</button>
      <button ref={closeRef} onClick={onClose} aria-label="Close notebook">×</button>
    </header>
    <div className="notebook-stage">
      <motion.div className="notebook-book" initial={reduced ? false : { y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }} transition={{ duration: .4, ease: [.22, 1, .36, 1] }}>
        <div className={'notebook-spread' + (wide ? ' wide' : '')}>
          <div className="notebook-composer-slot" hidden={current !== 0}>
            <Composer onSave={save} saving={saving} shared={isSupabaseConfigured} />
          </div>
          {pages.map((entry, i) => entry && <EntryPage key={entry.id} entry={entry}
            number={current * pageSize + i} side={i === 0 ? 'left-page' : 'right-page'} />)}
          {wide && pages.length < 2 && <article className="notebook-page notebook-blank right-page">
            <span>{loading ? 'Loading entries…' : 'Your notes and doodles will appear here.'}</span>
          </article>}
          {turning && !reduced && <motion.div key={turnId} aria-hidden="true"
            className={'notebook-turning-leaf ' + (direction > 0 ? 'forward' : 'backward')}
            initial={{ rotateY: 0 }} animate={{ rotateY: direction > 0 ? -180 : 180 }}
            transition={{ duration: .65, ease: [.45, .05, .2, 1] }}
            onAnimationComplete={() => setTurning(false)} />}
        </div>
      </motion.div>
    </div>
    <div className="notebook-navigation">
      <button onClick={() => turn(current - 1)} disabled={current === 0} aria-label="Previous notebook page">←</button>
      <span>{String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
      <button onClick={() => turn(current + 1)} disabled={current >= total - 1} aria-label="Next notebook page">→</button>
      <button onClick={() => turn(0)} disabled={current === 0}>Write</button>
    </div>
    <div className="notebook-status" role="status">{status || (loading ? 'Loading entries…' : '')}</div>
  </motion.div>;
}
