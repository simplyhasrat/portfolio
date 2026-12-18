import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Eraser, Heart, Send, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'hasrat-portfolio-guestbook';
const INK_COLORS = ['#353B35', '#82977E', '#B98791', '#D18B58'];

export default function Guestbook() {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const hasDrawing = useRef(false);
  const [inkColor, setInkColor] = useState(INK_COLORS[0]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [entries, setEntries] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);

  useEffect(() => {
    try {
      const savedEntries = window.localStorage.getItem(STORAGE_KEY);
      if (savedEntries) {
        const parsedEntries = JSON.parse(savedEntries);
        if (Array.isArray(parsedEntries)) setEntries(parsedEntries);
      }
    } catch {
      setStorageUnavailable(true);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      setStorageUnavailable(true);
    }
  }, [entries, isLoaded]);

  const getCanvasPoint = (event) => {
    const canvas = canvasRef.current;
    const bounds = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * canvas.width,
      y: ((event.clientY - bounds.top) / bounds.height) * canvas.height,
    };
  };

  const startDrawing = (event) => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const point = getCanvasPoint(event);

    isDrawing.current = true;
    canvas.setPointerCapture(event.pointerId);
    context.beginPath();
    context.moveTo(point.x, point.y);
    context.strokeStyle = inkColor;
    context.lineWidth = 4;
    context.lineCap = 'round';
    context.lineJoin = 'round';
  };

  const continueDrawing = (event) => {
    if (!isDrawing.current) return;

    const context = canvasRef.current.getContext('2d');
    const point = getCanvasPoint(event);
    context.lineTo(point.x, point.y);
    context.stroke();
    hasDrawing.current = true;
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  const clearDrawing = () => {
    const canvas = canvasRef.current;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    hasDrawing.current = false;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const canvas = canvasRef.current;
    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: name.trim(),
      message: message.trim(),
      drawing: hasDrawing.current ? canvas.toDataURL('image/png') : '',
      date: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setEntries((currentEntries) => [newEntry, ...currentEntries]);
    setName('');
    setMessage('');
    clearDrawing();
  };

  return (
    <section
      id="guestbook"
      className="relative overflow-hidden bg-cream-100 py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="pointer-events-none absolute -left-28 top-16 h-72 w-72 rounded-full bg-dustypink/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-sage-light/60 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sage-light bg-cream/80 px-3.5 py-1.5 text-xs font-medium uppercase tracking-widest text-sage-dark">
            <BookOpen className="h-3.5 w-3.5 text-sage-deep" />
            A little guestbook
          </div>
          <h2 className="font-serif text-3xl font-normal tracking-tight text-charcoal-soft sm:text-4xl md:text-5xl">
            Leave a little <span className="font-editorial italic text-rose-muted">kindness.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-charcoal-muted sm:text-base">
            Draw a tiny doodle or leave a note. It’s lovely to know you stopped by.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <form
            onSubmit={handleSubmit}
            className="glass-card rounded-3xl border border-sage-light/80 p-5 shadow-soft-botanical sm:p-7"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-xl text-charcoal-soft">Your page in the book</h3>
                <p className="mt-1 text-xs text-charcoal-muted">A doodle is optional — a hello is plenty.</p>
              </div>
              <Sparkles className="h-5 w-5 shrink-0 text-rose-muted" />
            </div>

            <div className="overflow-hidden rounded-2xl border border-sage-light bg-cream p-2">
              <canvas
                ref={canvasRef}
                width="900"
                height="320"
                aria-label="Drawing area"
                className="h-48 w-full touch-none cursor-crosshair rounded-xl bg-[radial-gradient(#dce6d5_1px,transparent_1px)] [background-size:18px_18px] sm:h-56"
                onPointerDown={startDrawing}
                onPointerMove={continueDrawing}
                onPointerUp={stopDrawing}
                onPointerCancel={stopDrawing}
                onPointerLeave={stopDrawing}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2" aria-label="Choose ink color">
                {INK_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setInkColor(color)}
                    aria-label={`Use ${color} ink`}
                    aria-pressed={inkColor === color}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${
                      inkColor === color
                        ? 'scale-110 border-charcoal-soft'
                        : 'border-cream-100 hover:scale-110'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={clearDrawing}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-charcoal-muted transition-colors hover:bg-sage-light/50 hover:text-charcoal-soft"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear doodle
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-[0.8fr_1.2fr]">
              <label className="sr-only" htmlFor="guestbook-name">Your name</label>
              <input
                id="guestbook-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                maxLength={40}
                required
                className="min-w-0 rounded-2xl border border-sage-light bg-cream-100 px-4 py-3 text-sm text-charcoal-soft outline-none transition-colors placeholder:text-charcoal-faint focus:border-sage-deep"
              />
              <label className="sr-only" htmlFor="guestbook-message">Your message</label>
              <input
                id="guestbook-message"
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Say hi or leave a tiny note…"
                maxLength={180}
                required
                className="min-w-0 rounded-2xl border border-sage-light bg-cream-100 px-4 py-3 text-sm text-charcoal-soft outline-none transition-colors placeholder:text-charcoal-faint focus:border-sage-deep"
              />
            </div>

            <button
              type="submit"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-charcoal-soft px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-cream transition-all hover:-translate-y-0.5 hover:bg-sage-dark sm:w-auto"
            >
              <Send className="h-4 w-4" />
              Pin your note
            </button>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-charcoal-faint sm:text-left">
              {storageUnavailable
                ? 'Your note will appear here for this visit, but browser storage is unavailable.'
                : 'Notes are saved in this browser only, and aren’t shared publicly.'}
            </p>
          </form>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-xl text-charcoal-soft">Notes from visitors</h3>
              <span className="rounded-full bg-sage-light/60 px-3 py-1 text-xs text-sage-dark">
                {entries.length} {entries.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            {entries.length === 0 ? (
              <div className="flex min-h-56 flex-col items-center justify-center rounded-3xl border border-dashed border-sage-deep/30 bg-cream/60 px-6 text-center">
                <Heart className="mb-3 h-6 w-6 text-rose-muted" />
                <p className="font-serif text-lg text-charcoal-soft">A fresh page, just for you.</p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-charcoal-muted">
                  Be the first to leave a note in this browser’s little corner of the guestbook.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {entries.map((entry, index) => (
                  <article
                    key={entry.id}
                    className={`overflow-hidden rounded-2xl border border-sage-light/80 bg-cream-50 p-4 shadow-soft-botanical ${
                      index % 2 === 0 ? '-rotate-1' : 'rotate-1'
                    }`}
                  >
                    {entry.drawing && (
                      <img
                        src={entry.drawing}
                        alt={`Doodle left by ${entry.name}`}
                        className="mb-3 h-28 w-full rounded-xl bg-cream object-contain"
                      />
                    )}
                    <p className="break-words font-editorial text-lg leading-snug text-charcoal-soft">
                      “{entry.message}”
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-sage-light/70 pt-3">
                      <span className="truncate text-xs font-semibold text-sage-dark">{entry.name}</span>
                      <span className="shrink-0 font-mono text-[10px] text-charcoal-faint">{entry.date}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
