import React, { useEffect, useState } from 'react';

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [trailing, setTrailing] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [isOverCanvas, setIsOverCanvas] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only enable custom cursor for non-touch devices with fine pointers
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const onMouseMove = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);

      // Check if target is interactive or a drawing canvas
      const target = e.target;
      const onCanvas = Boolean(target.closest('canvas'));
      setIsOverCanvas(onCanvas);
      const isInteractive = !onCanvas && target.closest('a, button, input, textarea, [role="button"]');
      setIsHovered(!!isInteractive);
    };

    const onMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  // Smooth trailing spring effect
  useEffect(() => {
    let animationFrameId;
    const animateTrailing = () => {
      setTrailing((prev) => ({
        x: prev.x + (position.x - prev.x) * 0.18,
        y: prev.y + (position.y - prev.y) * 0.18,
      }));
      animationFrameId = requestAnimationFrame(animateTrailing);
    };

    animationFrameId = requestAnimationFrame(animateTrailing);
    return () => cancelAnimationFrame(animationFrameId);
  }, [position]);

  if (!isVisible || isOverCanvas) return null;

  return (
    <>
      {/* Outer Halo */}
      <div
        className="fixed top-0 left-0 pointer-events-none z-[100] transition-opacity duration-300 hidden md:block"
        style={{
          transform: `translate3d(${trailing.x - (isHovered ? 24 : 16)}px, ${
            trailing.y - (isHovered ? 24 : 16)
          }px, 0)`,
          width: isHovered ? '48px' : '32px',
          height: isHovered ? '48px' : '32px',
          borderRadius: '50%',
          border: isHovered ? '1.5px solid #82977E' : '1px solid #E9BFC8',
          backgroundColor: isHovered ? 'rgba(233, 191, 200, 0.2)' : 'transparent',
          transition: 'width 0.2s ease, height 0.2s ease, border-color 0.2s ease, background-color 0.2s ease',
        }}
      />
      {/* Center Pinpoint */}
      <div
        className="fixed top-0 left-0 pointer-events-none z-[101] hidden md:block"
        style={{
          transform: `translate3d(${position.x - 3}px, ${position.y - 3}px, 0)`,
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: '#353B35',
        }}
      />
    </>
  );
}

