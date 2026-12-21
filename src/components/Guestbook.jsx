import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Feather,
  Heart,
  Maximize2,
  PenLine,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const STORAGE_KEY = 'hasrat-portfolio-guestbook';
const MAX_DRAWING_LENGTH = 240000;
const MAX_ENTRIES = 100;
const EXPORT_WIDTH = 640;
const EXPORT_HEIGHT = 400;
const INK_COLORS = [
  { hex: '#353B35', label: 'Charcoal' },
  { hex: '#586A55', label: 'Sage' },
  { hex: '#B98791', label: 'Rose' },
  { hex: '#C67D4B', label: 'Terracotta' },
  { hex: '#6B8CA6', label: 'Dusty Blue' },
  { hex: '#C99E4E', label: 'Honey' },
];
const BRUSH_SIZES = [
  { id: 'fine', label: 'Fine brush', width: 0.0055, dot: 6 },
  { id: 'medium', label: 'Medium brush', width: 0.01, dot: 10 },
  { id: 'bold', label: 'Bold brush', width: 0.018, dot: 14 },
];
const ERASER_WIDTH = 0.055;
const TAPE_COLORS = [
  'rgba(220, 230, 213, 0.85)', // sage
  'rgba(233, 191, 200, 0.82)', // dusty pink
  'rgba(239, 229, 210, 0.9)',  // warm sand
];

const LINED_PAPER_STYLE = {
  backgroundImage:
    'linear-gradient(to bottom, transparent 31px, rgba(130, 151, 126, 0.16) 32px)',
  backgroundSize: '100% 32px',
};

const DOTTED_PAPER_STYLE = {
  backgroundImage: 'radial-gradient(rgba(130, 151, 126, 0.35) 1px, transparent 1px)',
  backgroundSize: '18px 18px',
};

const LINEN_COVER_STYLE = {
  backgroundColor: '#586A55',
  backgroundImage: `
    repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px),
    repeating-linear-gradient(90deg, rgba(0,0,0,0.035) 0px, rgba(0,0,0,0.035) 1px, transparent 1px, transparent 3px),
    linear-gradient(145deg, #687C64 0%, #52634F 55%, #445341 100%)
  `,
};

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

function getTapeColor(idOrIndex) {
  if (typeof idOrIndex === 'number') return TAPE_COLORS[idOrIndex % TAPE_COLORS.length];
  let hash = 0;
  for (let i = 0; i < idOrIndex.length; i += 1) {
    hash = (hash * 31 + idOrIndex.charCodeAt(i)) % TAPE_COLORS.length;
  }
  return TAPE_COLORS[Math.abs(hash) % TAPE_COLORS.length];
}

function formatEntryDate(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function mapSupabaseRow(row) {
  return {
    id: row.id,
    name: row.name,
    message: row.message,
    drawing: row.drawing || '',
    date: formatEntryDate(row.created_at),
  };
}

function NotePage({ entry, pageNumber, isNew = false, isLoading = false, onWriteClick }) {
  if (!entry) {
    return (
      <div
        className="relative flex h-full min-h-[430px] flex-col justify-between bg-[#FCF9F2] p-6 sm:min-h-[490px] sm:p-8"
        style={LINED_PAPER_STYLE}
      >
        <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal-faint">
          <span>Notes &amp; Doodles</span>
          <span className="font-mono">p. {String(pageNumber).padStart(2, '0')}</span>
        </div>

        <div className="my-auto flex flex-col items-center py-8 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-sage-deep/40 bg-cream/90">
            {isLoading ? (
              <RefreshCw className="h-5 w-5 animate-spin text-sage-deep" />
            ) : (
              <Heart className="h-5 w-5 text-rose-muted" />
            )}
          </div>
          <p className="font-serif text-xl text-charcoal-soft">
            {isLoading
              ? 'Opening the pages…'
              : pageNumber === 1
                ? 'A fresh page, just for you.'
                : 'This page is still blank.'}
          </p>
          <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-charcoal-muted">
            {isLoading
              ? 'Fetching notes left by visitors.'
              : pageNumber === 1
                ? 'Leave a quick hello or sketch a tiny doodle on the left to fill the very first page.'
                : 'Flip back to the writing page whenever you feel like adding another note.'}
          </p>
          {!isLoading && onWriteClick && (
            <button
              type="button"
              onClick={onWriteClick}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-sage-deep/35 bg-cream px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-sage-dark transition-all hover:-translate-y-0.5 hover:border-sage-deep hover:bg-sage-light/40"
            >
              <PenLine className="h-3.5 w-3.5" />
              Write a note
            </button>
          )}
        </div>

        <div className="flex items-center justify-center">
          <span className="h-px w-10 bg-sage-deep/25" />
        </div>
      </div>
    );
  }

  const tapeColor = getTapeColor(entry.id || pageNumber);
  const doodleTilt = pageNumber % 2 === 0 ? '-1.4deg' : '1.4deg';

  return (
    <div
      className="relative flex h-full min-h-[430px] flex-col justify-between bg-[#FCF9F2] px-6 py-6 sm:min-h-[490px] sm:px-8 sm:py-7"
      style={LINED_PAPER_STYLE}
    >
      {/* Subtle rose notebook margin line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-5 top-0 w-px bg-rose-muted/20 sm:left-6"
      />

      {/* Top running header */}
      <div className="relative flex items-center justify-between gap-2 pl-2 text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal-faint">
        <span className="font-mono">{entry.date}</span>
        <div className="flex items-center gap-2">
          {isNew && (
            <span className="rounded-full bg-dustypink/75 px-2 py-0.5 font-sans text-[9px] font-semibold tracking-widest text-charcoal-soft">
              Just added
            </span>
          )}
          <span className="font-mono">p. {String(pageNumber).padStart(2, '0')}</span>
        </div>
      </div>

      {/* Main note content */}
      <div className="relative my-auto flex flex-col justify-center gap-5 py-5 pl-2">
        {entry.drawing && (
          <div className="relative mx-auto w-full max-w-[260px]">
            {/* Washi tape strip */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-[2px] shadow-xs"
              style={{ backgroundColor: tapeColor }}
            />
            <div
              className="overflow-hidden rounded-lg border border-sage-light/90 bg-white/95 p-2 shadow-sm transition-transform duration-300 hover:rotate-0"
              style={{ transform: `rotate(${doodleTilt})` }}
            >
              <img
                src={entry.drawing}
                alt={`Doodle left by ${entry.name}`}
                className="h-32 w-full object-contain sm:h-36"
              />
            </div>
          </div>
        )}

        <blockquote className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none -mb-2 block font-serif text-4xl leading-none text-rose-muted/45"
          >
            “
          </span>
          <p className="break-words font-editorial text-xl leading-[1.45] text-charcoal-soft sm:text-2xl">
            {entry.message}
          </p>
        </blockquote>
      </div>

      {/* Signature footer */}
      <div className="relative flex items-end justify-between gap-3 border-t border-sage-light/70 pl-2 pt-3">
        <div className="min-w-0">
          <span className="block text-[9px] uppercase tracking-[0.2em] text-charcoal-faint">
            Signed by
          </span>
          <span className="block truncate font-serif text-base italic text-sage-dark sm:text-lg">
            {entry.name}
          </span>
        </div>
        <Feather className="h-4 w-4 shrink-0 text-sage-deep/60" />
      </div>
    </div>
  );
}

function drawStrokeOnContext(ctx, stroke, width, height) {
  const { points, tool, color, strokeWidth } = stroke;
  if (!points || points.length === 0) return;

  ctx.save();
  ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = tool === 'eraser' ? '#000000' : color;
  ctx.fillStyle = tool === 'eraser' ? '#000000' : color;
  ctx.lineWidth = Math.max(1.5, strokeWidth * width);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (points.length === 1) {
    ctx.beginPath();
    ctx.arc(points[0].x * width, points[0].y * height, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x * width, points[0].y * height);

  if (points.length === 2) {
    ctx.lineTo(points[1].x * width, points[1].y * height);
  } else {
    for (let i = 1; i < points.length - 1; i += 1) {
      const currX = points[i].x * width;
      const currY = points[i].y * height;
      const nextX = points[i + 1].x * width;
      const nextY = points[i + 1].y * height;
      ctx.quadraticCurveTo(currX, currY, (currX + nextX) / 2, (currY + nextY) / 2);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last.x * width, last.y * height);
  }

  ctx.stroke();
  ctx.restore();
}

function renderStrokesToCanvas(canvas, strokes) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  for (let i = 0; i < strokes.length; i += 1) {
    drawStrokeOnContext(ctx, strokes[i], width, height);
  }
}

export function exportStrokesToDataUrl(strokes) {
  if (!strokes || !strokes.some((stroke) => stroke.tool !== 'eraser')) {
    return '';
  }
  const offscreen = document.createElement('canvas');
  offscreen.width = EXPORT_WIDTH;
  offscreen.height = EXPORT_HEIGHT;
  renderStrokesToCanvas(offscreen, strokes);
  return offscreen.toDataURL('image/png');
}

export function DoodlePad({
  strokes,
  setStrokes,
  inkColor,
  setInkColor,
  brushWidth,
  setBrushWidth,
  tool,
  setTool,
  onExpand,
  expanded = false,
}) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const activeStrokeRef = useRef(null);
  const strokesRef = useRef(strokes);
  const [hasActiveStroke, setHasActiveStroke] = useState(false);

  strokesRef.current = strokes;

  const redraw = useCallback((extraStroke = null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderStrokesToCanvas(canvas, strokesRef.current);
    if (extraStroke) {
      drawStrokeOnContext(canvas.getContext('2d'), extraStroke, canvas.width, canvas.height);
    }
  }, []);

  // Keep canvas resolution matched to displayed box + devicePixelRatio (zero distortion)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return undefined;

    const syncSize = () => {
      const rect = wrapper.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.round(rect.width * dpr);
      const nextHeight = Math.round(rect.height * dpr);
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }
      redraw(activeStrokeRef.current);
    };

    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [redraw]);

  // Repaint whenever committed strokes change (undo, clear, modal sync)
  useEffect(() => {
    redraw(activeStrokeRef.current);
  }, [strokes, redraw]);

  const getNormalizedPoint = (event) => {
    const bounds = canvasRef.current.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
      y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
    };
  };

  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);

    const point = getNormalizedPoint(event);
    const stroke = {
      tool,
      color: inkColor,
      strokeWidth: tool === 'eraser' ? ERASER_WIDTH : brushWidth,
      points: [point],
    };

    isDrawingRef.current = true;
    activeStrokeRef.current = stroke;
    setHasActiveStroke(true);
    drawStrokeOnContext(canvas.getContext('2d'), stroke, canvas.width, canvas.height);
  };

  const handlePointerMove = (event) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    event.preventDefault();

    const point = getNormalizedPoint(event);
    const points = activeStrokeRef.current.points;
    const prev = points[points.length - 1];
    // Ignore tiny jitter movements for cleaner, smoother curves
    if (prev && Math.hypot(point.x - prev.x, point.y - prev.y) < 0.0025) return;

    points.push(point);
    redraw(activeStrokeRef.current);
  };

  const finishStroke = () => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const finished = activeStrokeRef.current;
    isDrawingRef.current = false;
    activeStrokeRef.current = null;
    setHasActiveStroke(false);
    setStrokes((current) => [...current, finished]);
  };

  const handleUndo = () => {
    setStrokes((current) => current.slice(0, -1));
  };

  const handleClear = () => {
    activeStrokeRef.current = null;
    setHasActiveStroke(false);
    setStrokes([]);
  };

  const isEmpty = strokes.length === 0 && !hasActiveStroke;

  return (
    <div className="space-y-2.5">
      {/* Drawing Canvas */}
      <div
        ref={wrapperRef}
        className={`relative w-full overflow-hidden rounded-xl border border-sage-light bg-cream-50 shadow-inner ${
          expanded ? 'aspect-[16/10]' : 'aspect-[16/10] min-h-[185px]'
        }`}
        style={DOTTED_PAPER_STYLE}
      >
        {isEmpty && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-charcoal-faint/65">
            <PenLine className="h-4 w-4" />
            <span className="font-sans text-xs">
              {expanded ? 'Sketch freely with mouse, trackpad, or touch' : 'Doodle here (optional)'}
            </span>
          </div>
        )}
        <canvas
          ref={canvasRef}
          aria-label="Drawing area"
          className={`absolute inset-0 h-full w-full touch-none select-none ${
            tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        />
      </div>

      {/* Color & Tool Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Ink palette */}
        <div className="flex items-center gap-1.5" aria-label="Choose ink color">
          {INK_COLORS.map((color) => {
            const isSelected = tool === 'pen' && inkColor === color.hex;
            return (
              <button
                key={color.hex}
                type="button"
                onClick={() => {
                  setTool('pen');
                  setInkColor(color.hex);
                }}
                aria-label={`Use ${color.label} ink`}
                aria-pressed={isSelected}
                title={color.label}
                className={`h-6 w-6 rounded-full border-2 transition-transform sm:h-5 sm:w-5 ${
                  isSelected
                    ? 'scale-110 border-charcoal-soft ring-2 ring-sage-light'
                    : 'border-cream-100 hover:scale-110'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            );
          })}
        </div>

        {/* Tool buttons */}
        <div className="flex items-center gap-1">
          {/* Brush sizes */}
          <div className="mr-0.5 flex items-center gap-0.5 rounded-full border border-sage-light/80 bg-cream-50 px-1 py-0.5">
            {BRUSH_SIZES.map((size) => {
              const active = tool === 'pen' && brushWidth === size.width;
              return (
                <button
                  key={size.id}
                  type="button"
                  onClick={() => {
                    setTool('pen');
                    setBrushWidth(size.width);
                  }}
                  aria-label={size.label}
                  aria-pressed={active}
                  title={size.label}
                  className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                    active ? 'bg-sage-light/90' : 'hover:bg-sage-light/40'
                  }`}
                >
                  <span
                    className="block rounded-full"
                    style={{
                      width: `${size.dot}px`,
                      height: `${size.dot}px`,
                      backgroundColor: active ? inkColor : '#879187',
                    }}
                  />
                </button>
              );
            })}
          </div>

          {/* Eraser toggle */}
          <button
            type="button"
            onClick={() => setTool((current) => (current === 'eraser' ? 'pen' : 'eraser'))}
            aria-label={tool === 'eraser' ? 'Switch back to pen' : 'Use eraser'}
            aria-pressed={tool === 'eraser'}
            title={tool === 'eraser' ? 'Pen' : 'Eraser'}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
              tool === 'eraser'
                ? 'border-sage-dark bg-sage-light text-charcoal-soft'
                : 'border-transparent text-charcoal-muted hover:bg-sage-light/60 hover:text-charcoal-soft'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
          </button>

          {/* Undo */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokes.length === 0}
            aria-label="Undo last stroke"
            title="Undo (Ctrl/Cmd+Z)"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-charcoal-muted transition-colors hover:bg-sage-light/60 hover:text-charcoal-soft disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>

          {/* Clear */}
          <button
            type="button"
            onClick={handleClear}
            disabled={strokes.length === 0}
            aria-label="Clear doodle"
            title="Clear doodle"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-charcoal-muted transition-colors hover:bg-dustypink/40 hover:text-rose-deep disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>

          {/* Expand modal trigger */}
          {!expanded && onExpand && (
            <button
              type="button"
              onClick={onExpand}
              aria-label="Expand doodle pad"
              title="Bigger sketchpad"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sage-light bg-cream-50 text-sage-dark transition-colors hover:border-sage-deep/50 hover:bg-sage-light/60"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ComposerPage({
  name,
  setName,
  message,
  setMessage,
  honeypot,
  setHoneypot,
  inkColor,
  setInkColor,
  brushWidth,
  setBrushWidth,
  tool,
  setTool,
  draftStrokes,
  setDraftStrokes,
  onExpandPad,
  onSubmit,
  isSubmitting,
  submitError,
  nameInputRef,
  compactHeader = false,
}) {
  const handleFormSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || !name.trim() || !message.trim()) return;
    const dataUrl = exportStrokesToDataUrl(draftStrokes);
    const saved = await onSubmit(dataUrl);
    if (saved) setDraftStrokes([]);
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="relative flex h-full min-h-[430px] flex-col justify-between bg-[#FAF6EE] p-5 sm:min-h-[490px] sm:p-7"
    >
      {/* Subtle decorative tape corners */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 right-8 h-4 w-12 rotate-3 rounded-[2px] bg-dustypink/65"
      />

      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-sage-dark">
              {compactHeader ? 'Leave your mark' : 'Inside cover'}
            </span>
            <h3 className="font-serif text-xl text-charcoal-soft">Sign the notebook</h3>
          </div>
          <Sparkles className="h-4 w-4 shrink-0 text-rose-muted" />
        </div>

        {/* Upgraded smooth Doodle Pad */}
        <DoodlePad
          strokes={draftStrokes}
          setStrokes={setDraftStrokes}
          inkColor={inkColor}
          setInkColor={setInkColor}
          brushWidth={brushWidth}
          setBrushWidth={setBrushWidth}
          tool={tool}
          setTool={setTool}
          onExpand={onExpandPad}
        />

        {/* Inputs styled like notebook lines */}
        <div className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="guestbook-name"
              className="mb-1 block text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal-faint"
            >
              Your name
            </label>
            <input
              ref={nameInputRef}
              id="guestbook-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Maya"
              maxLength={40}
              required
              className="w-full rounded-none border-b border-sage-deep/40 bg-transparent px-1 py-1.5 font-serif text-base italic text-charcoal-soft outline-none transition-colors placeholder:font-sans placeholder:not-italic placeholder:text-sm placeholder:text-charcoal-faint/80 focus:border-sage-dark"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="guestbook-message"
                className="text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal-faint"
              >
                Your note
              </label>
              <span className="font-mono text-[10px] text-charcoal-faint">
                {message.length}/180
              </span>
            </div>
            <textarea
              id="guestbook-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Say hi, share a thought, or leave a tiny doodle…"
              maxLength={180}
              rows={2}
              required
              className="w-full resize-none rounded-none border-b border-sage-deep/40 bg-transparent px-1 py-1.5 font-editorial text-lg leading-snug text-charcoal-soft outline-none transition-colors placeholder:font-sans placeholder:text-sm placeholder:text-charcoal-faint/80 focus:border-sage-dark"
            />
          </div>

          {/* Subtle honeypot field to filter automated spam */}
          <div aria-hidden="true" className="pointer-events-none fixed -left-[9999px] h-0 w-0 overflow-hidden opacity-0">
            <label htmlFor="guestbook-website">Website</label>
            <input
              id="guestbook-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="mt-4">
        {submitError && (
          <p role="alert" className="mb-2 text-center text-[11px] text-rose-deep">
            {submitError}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-charcoal-soft px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-cream transition-all hover:-translate-y-0.5 hover:bg-sage-dark disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {isSubmitting ? (
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          {isSubmitting ? 'Saving…' : 'Add to notebook'}
        </button>
      </div>
    </form>
  );
}

export default function Guestbook() {
  const isDesktop = useIsDesktop();
  const prefersReducedMotion = useReducedMotion();
  const nameInputRef = useRef(null);

  const [entries, setEntries] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isFetching, setIsFetching] = useState(isSupabaseConfigured);
  const [fetchError, setFetchError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [storageUnavailable, setStorageUnavailable] = useState(false);

  // Notebook state
  const [isOpen, setIsOpen] = useState(false);
  const [currentSpread, setCurrentSpread] = useState(0);
  const [turnAnim, setTurnAnim] = useState(null); // { id, direction: 'next' | 'prev', fromSpread }
  const [justAddedId, setJustAddedId] = useState(null);

  // Draft composer state (preserved while flipping through pages)
  const [inkColor, setInkColor] = useState(INK_COLORS[0].hex);
  const [brushWidth, setBrushWidth] = useState(BRUSH_SIZES[1].width);
  const [tool, setTool] = useState('pen');
  const [isPadExpanded, setIsPadExpanded] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [draftStrokes, setDraftStrokes] = useState([]);

  const loadEntries = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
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
        setIsFetching(false);
      }
      return;
    }

    setIsFetching(true);
    setFetchError('');
    try {
      const { data, error } = await supabase
        .from('guestbook_entries')
        .select('id, name, message, drawing, created_at')
        .order('created_at', { ascending: false })
        .limit(MAX_ENTRIES);

      if (error) throw error;
      setEntries((data || []).map(mapSupabaseRow));
    } catch (error) {
      console.error('Failed to load guestbook entries:', error);
      setFetchError('Could not load notes right now. Please try refreshing.');
    } finally {
      setIsLoaded(true);
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  useEffect(() => {
    if (isSupabaseConfigured || !isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      setStorageUnavailable(true);
    }
  }, [entries, isLoaded]);

  // Build spreads:
  // Desktop: spread 0 = [Composer, Entry 0], spread 1 = [Entry 1, Entry 2], ...
  // Mobile:  page 0 = Composer, page 1 = Entry 0, page 2 = Entry 1, ...
  const spreads = useMemo(() => {
    if (isDesktop) {
      const list = [{ type: 'composer-spread', rightEntry: entries[0] || null, rightPageNum: 1 }];
      for (let i = 1; i < entries.length; i += 2) {
        list.push({
          type: 'notes-spread',
          leftEntry: entries[i] || null,
          leftPageNum: i + 1,
          rightEntry: entries[i + 1] || null,
          rightPageNum: i + 2,
        });
      }
      return list;
    }

    // Mobile single-page deck
    const list = [{ type: 'composer-single' }];
    if (entries.length === 0) {
      list.push({ type: 'note-single', entry: null, pageNum: 1 });
    } else {
      entries.forEach((entry, index) => {
        list.push({ type: 'note-single', entry, pageNum: index + 1 });
      });
    }
    return list;
  }, [entries, isDesktop]);

  // Clamp spread index if viewport switches between mobile and desktop
  useEffect(() => {
    setCurrentSpread((prev) => Math.min(prev, Math.max(0, spreads.length - 1)));
  }, [spreads.length]);

  const goToSpread = useCallback(
    (target) => {
      const clamped = Math.max(0, Math.min(spreads.length - 1, target));
      if (clamped === currentSpread) return;
      const direction = clamped > currentSpread ? 'next' : 'prev';
      if (!prefersReducedMotion) {
        setTurnAnim({ id: Date.now(), direction, key: `${currentSpread}->${clamped}` });
      }
      setCurrentSpread(clamped);
    },
    [currentSpread, prefersReducedMotion, spreads.length]
  );

  // Clear turning overlay after animation
  useEffect(() => {
    if (!turnAnim) return;
    const timer = window.setTimeout(() => setTurnAnim(null), 580);
    return () => window.clearTimeout(timer);
  }, [turnAnim]);

  // Clear "Just added" ribbon after a few seconds
  useEffect(() => {
    if (!justAddedId) return;
    const timer = window.setTimeout(() => setJustAddedId(null), 5000);
    return () => window.clearTimeout(timer);
  }, [justAddedId]);

  // Keyboard navigation while notebook is open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      const tag = event.target?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea';
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z' && !isTyping) {
        if (currentSpread === 0 || isPadExpanded) {
          event.preventDefault();
          setDraftStrokes((current) => current.slice(0, -1));
        }
        return;
      }
      if (event.key === 'Escape') {
        if (isPadExpanded) {
          setIsPadExpanded(false);
        } else {
          setIsOpen(false);
        }
        return;
      }
      if (isTyping || isPadExpanded) return;
      if (event.key === 'ArrowRight') {
        goToSpread(currentSpread + 1);
      } else if (event.key === 'ArrowLeft') {
        goToSpread(currentSpread - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSpread, goToSpread, isOpen, isPadExpanded]);

  const handleOpen = (initialSpread = 0) => {
    setCurrentSpread(Math.max(0, Math.min(spreads.length - 1, initialSpread)));
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSubmitNote = async (drawingDataUrl) => {
    // Quietly ignore bot submissions that fill the hidden field
    if (honeypot.trim()) return false;

    const cleanName = name.trim();
    const cleanMessage = message.trim();
    if (!cleanName || !cleanMessage) return false;

    if (drawingDataUrl && drawingDataUrl.length > MAX_DRAWING_LENGTH) {
      setSubmitError('That doodle is a bit too detailed — try a simpler sketch.');
      return false;
    }

    setSubmitError('');
    setIsSubmitting(true);

    try {
      let savedEntry;

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('guestbook_entries')
          .insert({
            name: cleanName,
            message: cleanMessage,
            drawing: drawingDataUrl || null,
          })
          .select('id, name, message, drawing, created_at')
          .single();

        if (error) throw error;
        savedEntry = mapSupabaseRow(data);
      } else {
        savedEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: cleanName,
          message: cleanMessage,
          drawing: drawingDataUrl || '',
          date: formatEntryDate(),
        };
      }

      setEntries((current) => [savedEntry, ...current]);
      setJustAddedId(savedEntry.id);
      setName('');
      setMessage('');
      setHoneypot('');
      setDraftStrokes([]);

      // On mobile, flip directly to the new note (page 1); on desktop it appears on the right page of spread 0.
      if (!isDesktop) {
        if (!prefersReducedMotion) {
          setTurnAnim({ id: Date.now(), direction: 'next', key: 'new-note' });
        }
        setCurrentSpread(1);
      }
      return true;
    } catch (error) {
      console.error('Failed to save guestbook note:', error);
      setSubmitError('Could not save your note right now. Please try again.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const focusWritePage = () => {
    goToSpread(0);
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  const canGoPrev = currentSpread > 0;
  const canGoNext = currentSpread < spreads.length - 1;
  const activeSpread = spreads[currentSpread] || spreads[0];

  const pageLabel = useMemo(() => {
    if (isDesktop) {
      if (activeSpread.type === 'composer-spread') {
        return entries.length === 0
          ? 'Write & Page 1'
          : `Write & Page 1 of ${entries.length}`;
      }
      const left = activeSpread.leftPageNum;
      const right = activeSpread.rightEntry ? activeSpread.rightPageNum : null;
      return right
        ? `Pages ${left}–${right} of ${entries.length}`
        : `Page ${left} of ${entries.length}`;
    }

    if (activeSpread.type === 'composer-single') return 'Write a note';
    return entries.length === 0
      ? 'Page 1 (blank)'
      : `Page ${activeSpread.pageNum} of ${entries.length}`;
  }, [activeSpread, entries.length, isDesktop]);

  // Subtle thickness proportional to number of notes
  const stackLayers = Math.min(Math.max(entries.length, 2), 6);

  return (
    <section
      id="guestbook"
      className="relative overflow-hidden bg-cream-100 px-4 py-24 sm:px-6 lg:px-8"
    >
      {/* Ambient botanical glows */}
      <div className="pointer-events-none absolute -left-28 top-16 h-72 w-72 rounded-full bg-dustypink/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-sage-light/60 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Section Heading */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sage-light bg-cream/80 px-3.5 py-1.5 text-xs font-medium uppercase tracking-widest text-sage-dark">
            <BookOpen className="h-3.5 w-3.5 text-sage-deep" />
            A little guestbook
          </div>
          <h2 className="font-serif text-3xl font-normal tracking-tight text-charcoal-soft sm:text-4xl md:text-5xl">
            Leave a little <span className="font-editorial italic text-rose-muted">kindness.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-charcoal-muted sm:text-base">
            Open the notebook to flip through every note and doodle, or sign a fresh page yourself.
          </p>
        </div>

        {/* Notebook Stage */}
        <div
          className="relative mx-auto flex flex-col items-center"
          style={{ perspective: '1900px' }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {!isOpen ? (
              /* ---------------- CLOSED HARDCOVER NOTEBOOK ---------------- */
              <motion.div
                key="closed-book"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotateY: -22, scale: 0.94, transition: { duration: 0.32 } }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center"
              >
                <motion.button
                  type="button"
                  onClick={() => handleOpen(0)}
                  whileHover={prefersReducedMotion ? undefined : { y: -6, rotate: -0.8 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  aria-label="Open guestbook notebook"
                  className="group relative cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-deep focus-visible:ring-offset-4 focus-visible:ring-offset-cream-100"
                >
                  {/* Contact shadow on desk */}
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-5 left-4 right-2 h-8 rounded-[50%] bg-[#2E362E]/20 blur-xl transition-all duration-300 group-hover:-bottom-7 group-hover:bg-[#2E362E]/16"
                  />

                  {/* Stacked cream paper edges peeking from right & bottom */}
                  <div
                    aria-hidden="true"
                    className="absolute -right-2.5 bottom-2 top-2 w-4 rounded-r-[4px] border border-sage-light/80 bg-[#EFE8DA]"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to right, #F8F3E8 0px, #F8F3E8 2px, #DFD6C3 2px, #DFD6C3 3px)',
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-2 left-3 right-0 h-3 rounded-b-[4px] border border-sage-light/80 bg-[#E9E1D1]"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, #F8F3E8 0px, #F8F3E8 2px, #DFD6C3 2px, #DFD6C3 3px)',
                    }}
                  />

                  {/* Silk ribbon bookmark peeking out the bottom */}
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-8 left-[58%] z-0 h-10 w-5 transition-transform duration-300 group-hover:translate-y-1"
                  >
                    <div
                      className="h-full w-full bg-dustypink shadow-sm"
                      style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%)' }}
                    />
                  </div>

                  {/* Hardcover body */}
                  <div
                    className="relative z-10 flex h-[390px] w-[285px] flex-col justify-between overflow-hidden rounded-l-md rounded-r-2xl p-6 text-cream shadow-[0_24px_48px_-14px_rgba(44,54,44,0.42)] sm:h-[430px] sm:w-[330px] sm:p-8"
                    style={LINEN_COVER_STYLE}
                  >
                    {/* Left cloth spine ridge & binding crease */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 top-0 w-7 bg-gradient-to-r from-[#2D382B]/45 via-[#3B4A38]/20 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-6 top-0 w-px bg-cream/15"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-7 top-0 w-px bg-black/20"
                    />

                    {/* Subtle elastic strap on right edge */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 right-5 top-0 w-2.5 bg-[#364234]/75 shadow-inner"
                    />

                    {/* Minimalist front cover: title only */}
                    <div className="relative ml-4 mr-3 flex h-full items-center justify-center pb-6 text-center">
                      <h3 className="font-serif text-4xl font-normal tracking-wide text-cream drop-shadow-[0_1px_1px_rgba(32,40,30,0.35)] sm:text-[42px]">
                        Guestbook
                      </h3>
                    </div>
                  </div>
                </motion.button>

                {/* Quick secondary action buttons below closed book */}
                <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpen(0)}
                    className="inline-flex items-center gap-2 rounded-full bg-charcoal-soft px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-cream shadow-soft-botanical transition-all hover:-translate-y-0.5 hover:bg-sage-dark"
                  >
                    <BookOpen className="h-4 w-4" />
                    Open notebook
                  </button>
                  {entries.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleOpen(isDesktop ? (entries.length > 1 ? 1 : 0) : 1)}
                      className="inline-flex items-center gap-2 rounded-full border border-sage-deep/35 bg-cream px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-sage-dark transition-all hover:-translate-y-0.5 hover:border-sage-deep hover:bg-sage-light/50"
                    >
                      Browse {entries.length} {entries.length === 1 ? 'note' : 'notes'}
                    </button>
                  )}
                </div>
              </motion.div>
            ) : (
              /* ---------------- OPEN NOTEBOOK SPREAD ---------------- */
              <motion.div
                key="open-book"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotateY: 16, scale: 0.96 }
                }
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.25 } }
                }
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                {/* Top Toolbar / Bookmark Tabs */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={focusWritePage}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        currentSpread === 0
                          ? 'bg-dustypink text-charcoal-soft shadow-xs'
                          : 'border border-sage-light bg-cream/90 text-charcoal-muted hover:bg-sage-light/50 hover:text-charcoal-soft'
                      }`}
                    >
                      <PenLine className="h-3.5 w-3.5" />
                      Write
                    </button>

                    {spreads.length > 1 && (
                      <button
                        type="button"
                        onClick={() => goToSpread(currentSpread === 0 ? 1 : currentSpread)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          currentSpread > 0
                            ? 'bg-sage-light text-sage-dark shadow-xs'
                            : 'border border-sage-light bg-cream/90 text-charcoal-muted hover:bg-sage-light/50 hover:text-charcoal-soft'
                        }`}
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Notes ({entries.length})
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-cream/80 px-3 py-1 font-mono text-[11px] text-charcoal-muted border border-sage-light/70">
                      {pageLabel}
                    </span>
                    {isSupabaseConfigured && (
                      <button
                        type="button"
                        onClick={loadEntries}
                        disabled={isFetching}
                        aria-label="Refresh notes"
                        title="Refresh notes"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sage-light bg-cream/90 text-charcoal-muted transition-colors hover:border-sage-deep/40 hover:bg-cream hover:text-charcoal-soft disabled:opacity-50"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleClose}
                      className="inline-flex items-center gap-1 rounded-full border border-sage-light bg-cream/90 px-3 py-1.5 text-xs font-medium text-charcoal-muted transition-colors hover:border-sage-deep/40 hover:bg-cream hover:text-charcoal-soft"
                    >
                      <X className="h-3.5 w-3.5" />
                      Close
                    </button>
                  </div>
                </div>

                {/* Hardcover Outer Frame */}
                <div
                  className="relative mx-auto max-w-md rounded-2xl p-2.5 shadow-[0_28px_60px_-18px_rgba(44,54,44,0.34)] sm:p-3.5 md:max-w-5xl"
                  style={LINEN_COVER_STYLE}
                >
                  {/* Top & bottom silk ribbon peeking along spine */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 left-1/2 z-30 hidden h-5 w-4 -translate-x-1/2 rounded-t-[2px] bg-dustypink shadow-xs md:block"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-7 left-1/2 z-30 hidden h-9 w-4 -translate-x-1/2 bg-dustypink shadow-sm md:block"
                    style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)' }}
                  />

                  {/* Paper stack edge thickness */}
                  <div
                    className="relative rounded-xl bg-[#EAE2D3] p-[3px]"
                    style={{
                      perspective: '1600px',
                      boxShadow: `inset 0 0 0 1px rgba(130, 151, 126, 0.2), ${
                        isDesktop
                          ? `-${stackLayers}px 0 0 -1px #EFE9DC, ${stackLayers}px 0 0 -1px #EFE9DC`
                          : `${stackLayers}px 0 0 -1px #EFE9DC`
                      }`,
                    }}
                  >
                    {/* Open Pages Area */}
                    <div className="relative grid overflow-hidden rounded-lg bg-[#FCF9F2] md:grid-cols-2">
                      {/* Center binding gutter shadow (desktop 2-page spread) */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-20 hidden w-12 -translate-x-1/2 md:block"
                        style={{
                          background:
                            'linear-gradient(to right, transparent 0%, rgba(53,59,53,0.06) 36%, rgba(53,59,53,0.16) 50%, rgba(53,59,53,0.06) 64%, transparent 100%)',
                        }}
                      />
                      {/* Subtle stitched binding ticks */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-8 left-1/2 top-8 z-20 hidden w-px -translate-x-1/2 border-l border-dashed border-charcoal-soft/20 md:block"
                      />

                      {/* ACTIVE SPREAD CONTENT */}
                      {isDesktop ? (
                        <>
                          {/* LEFT PAGE */}
                          <div className="relative border-b border-sage-light/70 md:border-b-0 md:border-r">
                            {activeSpread.type === 'composer-spread' ? (
                              <ComposerPage
                                name={name}
                                setName={setName}
                                message={message}
                                setMessage={setMessage}
                                honeypot={honeypot}
                                setHoneypot={setHoneypot}
                                inkColor={inkColor}
                                setInkColor={setInkColor}
                                brushWidth={brushWidth}
                                setBrushWidth={setBrushWidth}
                                tool={tool}
                                setTool={setTool}
                                draftStrokes={draftStrokes}
                                setDraftStrokes={setDraftStrokes}
                                onExpandPad={() => setIsPadExpanded(true)}
                                onSubmit={handleSubmitNote}
                                isSubmitting={isSubmitting}
                                submitError={submitError}
                                nameInputRef={nameInputRef}
                              />
                            ) : (
                              <NotePage
                                entry={activeSpread.leftEntry}
                                pageNumber={activeSpread.leftPageNum}
                                isNew={activeSpread.leftEntry?.id === justAddedId}
                                isLoading={isFetching && entries.length === 0}
                                onWriteClick={focusWritePage}
                              />
                            )}
                          </div>

                          {/* RIGHT PAGE */}
                          <div className="relative">
                            <NotePage
                              entry={activeSpread.rightEntry}
                              pageNumber={activeSpread.rightPageNum}
                              isNew={activeSpread.rightEntry?.id === justAddedId}
                              isLoading={isFetching && entries.length === 0}
                              onWriteClick={focusWritePage}
                            />
                          </div>
                        </>
                      ) : (
                        /* MOBILE SINGLE PAGE */
                        <div className="relative">
                          {activeSpread.type === 'composer-single' ? (
                            <ComposerPage
                              name={name}
                              setName={setName}
                              message={message}
                              setMessage={setMessage}
                              honeypot={honeypot}
                              setHoneypot={setHoneypot}
                              inkColor={inkColor}
                              setInkColor={setInkColor}
                              brushWidth={brushWidth}
                              setBrushWidth={setBrushWidth}
                              tool={tool}
                              setTool={setTool}
                              draftStrokes={draftStrokes}
                              setDraftStrokes={setDraftStrokes}
                              onExpandPad={() => setIsPadExpanded(true)}
                              onSubmit={handleSubmitNote}
                              isSubmitting={isSubmitting}
                              submitError={submitError}
                              nameInputRef={nameInputRef}
                              compactHeader
                            />
                          ) : (
                            <NotePage
                              entry={activeSpread.entry}
                              pageNumber={activeSpread.pageNum}
                              isNew={activeSpread.entry?.id === justAddedId}
                              isLoading={isFetching && entries.length === 0}
                              onWriteClick={focusWritePage}
                            />
                          )}
                        </div>
                      )}

                      {/* Clickable Page-Turn Corners (Desktop) */}
                      {canGoPrev && (
                        <button
                          type="button"
                          onClick={() => goToSpread(currentSpread - 1)}
                          aria-label="Previous page"
                          title="Previous page"
                          className="group/corner absolute bottom-0 left-0 z-20 hidden h-12 w-12 items-end justify-start p-2 text-charcoal-faint transition-colors hover:text-sage-dark md:flex"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 left-0 h-8 w-8 rounded-tr-xl bg-gradient-to-tr from-[#E6DDCD] to-cream-50 opacity-70 shadow-sm transition-all duration-200 group-hover/corner:h-11 group-hover/corner:w-11 group-hover/corner:opacity-100"
                          />
                          <ChevronLeft className="relative z-10 h-3.5 w-3.5" />
                        </button>
                      )}
                      {canGoNext && (
                        <button
                          type="button"
                          onClick={() => goToSpread(currentSpread + 1)}
                          aria-label="Next page"
                          title="Next page"
                          className="group/corner absolute bottom-0 right-0 z-20 hidden h-12 w-12 items-end justify-end p-2 text-charcoal-faint transition-colors hover:text-sage-dark md:flex"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 right-0 h-8 w-8 rounded-tl-xl bg-gradient-to-tl from-[#E6DDCD] to-cream-50 opacity-70 shadow-sm transition-all duration-200 group-hover/corner:h-11 group-hover/corner:w-11 group-hover/corner:opacity-100"
                          />
                          <ChevronRight className="relative z-10 h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* 3D PAGE-FLIPPING LEAF OVERLAY (outside overflow-hidden for realistic arc) */}
                    <AnimatePresence>
                      {turnAnim && !prefersReducedMotion && (
                        <motion.div
                          key={turnAnim.id}
                          aria-hidden="true"
                          initial={{
                            rotateY: turnAnim.direction === 'next' ? 0 : -180,
                            opacity: 0.96,
                          }}
                          animate={{
                            rotateY: turnAnim.direction === 'next' ? -180 : 0,
                            opacity: 0,
                          }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.56, ease: [0.4, 0.0, 0.2, 1] }}
                          style={{
                            transformOrigin: 'left center',
                            transformStyle: 'preserve-3d',
                          }}
                          className={`pointer-events-none absolute inset-y-[3px] z-30 rounded-r-lg border-l border-sage-light/80 bg-gradient-to-r from-[#EDE5D5] via-[#FCF9F2] to-[#F7F1E5] shadow-[0_0_32px_rgba(44,54,44,0.22)] ${
                            isDesktop ? 'left-1/2 right-[3px]' : 'inset-x-[3px]'
                          }`}
                        />
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Page Turn Controls Bar */}
                <div className="mt-9 flex items-center justify-between gap-4 px-1">
                  <button
                    type="button"
                    onClick={() => goToSpread(currentSpread - 1)}
                    disabled={!canGoPrev}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sage-light bg-cream px-4 py-2 text-xs font-medium text-charcoal-soft transition-all hover:border-sage-deep/50 hover:bg-sage-light/40 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Previous page</span>
                    <span className="sm:hidden">Prev</span>
                  </button>

                  {/* Page indicator dots */}
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {spreads.map((spread, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => goToSpread(index)}
                        aria-label={index === 0 ? 'Go to writing spread' : `Go to spread ${index + 1}`}
                        aria-current={currentSpread === index ? 'page' : undefined}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          currentSpread === index
                            ? 'w-6 bg-sage-dark'
                            : 'w-2 bg-sage-deep/30 hover:bg-sage-deep/60'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => goToSpread(currentSpread + 1)}
                    disabled={!canGoNext}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sage-light bg-cream px-4 py-2 text-xs font-medium text-charcoal-soft transition-all hover:border-sage-deep/50 hover:bg-sage-light/40 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="hidden sm:inline">Next page</span>
                    <span className="sm:hidden">Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Keyboard hint */}
                <p className="mt-4 hidden text-center text-[11px] text-charcoal-faint md:block">
                  Tip: turn pages with the buttons, folded corners, or <kbd className="rounded border border-sage-light bg-cream px-1.5 py-0.5 font-mono text-[10px]">←</kbd> <kbd className="rounded border border-sage-light bg-cream px-1.5 py-0.5 font-mono text-[10px]">→</kbd> keys · press <kbd className="rounded border border-sage-light bg-cream px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd> to close
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Honest storage disclaimer & fetch error */}
          {fetchError && (
            <p role="alert" className="mt-5 text-center text-xs text-rose-deep">
              {fetchError}
            </p>
          )}
          <p className="mt-6 text-center text-[11px] leading-relaxed text-charcoal-faint">
            {isSupabaseConfigured
              ? 'Notes and doodles are shared publicly so everyone who visits can flip through them.'
              : storageUnavailable
                ? 'Notes will appear in this notebook during this visit, but browser storage is unavailable.'
                : 'Notes are kept in this browser only, and aren’t shared publicly.'}
          </p>
        </div>
      </div>

      {/* Expanded Full-Size Sketchpad Modal */}
      <AnimatePresence>
        {isPadExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-charcoal-soft/45 p-4 backdrop-blur-sm"
            onClick={() => setIsPadExpanded(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Expanded doodle pad"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-2xl rounded-3xl border border-sage-light bg-[#FAF6EE] p-5 shadow-card-elevated sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-sage-dark">
                    Sketchpad
                  </span>
                  <h3 className="font-serif text-xl text-charcoal-soft">Take your time with it</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPadExpanded(false)}
                  aria-label="Close sketchpad"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sage-light bg-cream text-charcoal-muted transition-colors hover:bg-sage-light/50 hover:text-charcoal-soft"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <DoodlePad
                strokes={draftStrokes}
                setStrokes={setDraftStrokes}
                inkColor={inkColor}
                setInkColor={setInkColor}
                brushWidth={brushWidth}
                setBrushWidth={setBrushWidth}
                tool={tool}
                setTool={setTool}
                expanded
              />

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-[11px] text-charcoal-faint">
                  Tip: press <kbd className="rounded border border-sage-light bg-cream px-1.5 py-0.5 font-mono text-[10px]">Ctrl/Cmd+Z</kbd> to undo
                </span>
                <button
                  type="button"
                  onClick={() => setIsPadExpanded(false)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-soft px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-cream transition-all hover:bg-sage-dark"
                >
                  <Check className="h-3.5 w-3.5" />
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
