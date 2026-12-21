import React, { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const cursor = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const root = document.documentElement;
    const hide = () => {
      root.classList.remove('graphic-cursor-visible', 'graphic-cursor-text');
    };
    const move = event => {
      if (!finePointer.matches || event.pointerType === 'touch' || !cursor.current) return;
      root.classList.toggle('graphic-cursor-text', Boolean(event.target.closest?.('input, textarea, canvas, [contenteditable=true]')));
      cursor.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      root.classList.add('graphic-cursor-visible');
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    finePointer.addEventListener('change', hide);
    return () => {
      hide();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      finePointer.removeEventListener('change', hide);
    };
  }, []);

  return <div ref={cursor} className="graphic-cursor" aria-hidden="true">
    <svg viewBox="0 0 14 14" width="14" height="14">
      <path d="M1 1 H13 V6 H6 V13 H1 Z" fill="#101010" stroke="#fff" strokeWidth="1.25" strokeLinejoin="miter" />
    </svg>
  </div>;
}
