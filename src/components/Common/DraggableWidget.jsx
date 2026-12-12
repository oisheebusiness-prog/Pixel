import React, { useState, useRef, useEffect } from 'react';
import { cozyAudio } from '../../utils/audio';

// Global z-index counter to bring clicked/dragged widgets to front
let globalZIndex = 30;

/**
 * DraggableWidget:
 * Wraps widgets with a tactile retro header bar for freeform dragging across the book.
 * Inputs, buttons, and textareas inside never trigger dragging.
 * Clamps within the book/desk boundaries.
 */
export default function DraggableWidget({
  id,
  title,
  icon,
  initialStyle,
  children,
  onClose,
  className = '',
  bookRef,
}) {
  const [offset, setOffset] = useState(() => {
    const saved = localStorage.getItem(`cozy_pos_${id}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      } catch {}
    }
    return { x: 0, y: 0 };
  });

  const [zIndex, setZIndex] = useState(() => ++globalZIndex);
  const [isDragging, setIsDragging] = useState(false);
  const widgetRef = useRef(null);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, startX: 0, startY: 0 });

  // Save offset on change
  useEffect(() => {
    localStorage.setItem(`cozy_pos_${id}`, JSON.stringify(offset));
  }, [id, offset]);

  const bringToFront = () => {
    globalZIndex += 1;
    setZIndex(globalZIndex);
  };

  const handlePointerDown = (e) => {
    // Ignore right clicks
    if (e.button && e.button !== 0) return;

    // Do NOT drag if user clicked an interactive control
    const target = e.target;
    if (
      target.closest('input') ||
      target.closest('textarea') ||
      target.closest('button') ||
      target.closest('select') ||
      target.closest('iframe') ||
      target.closest('[data-no-drag]')
    ) {
      return;
    }

    bringToFront();
    setIsDragging(true);

    const clientX = e.clientX ?? (e.touches && e.touches[0].clientX) ?? 0;
    const clientY = e.clientY ?? (e.touches && e.touches[0].clientY) ?? 0;

    dragStartRef.current = {
      mouseX: clientX,
      mouseY: clientY,
      startX: offset.x,
      startY: offset.y,
    };

    const handlePointerMove = (moveEvent) => {
      const curX = moveEvent.clientX ?? (moveEvent.touches && moveEvent.touches[0].clientX) ?? 0;
      const curY = moveEvent.clientY ?? (moveEvent.touches && moveEvent.touches[0].clientY) ?? 0;

      const dx = curX - dragStartRef.current.mouseX;
      const dy = curY - dragStartRef.current.mouseY;

      let newX = dragStartRef.current.startX + dx;
      let newY = dragStartRef.current.startY + dy;

      // Clamp within book bounds if bookRef is provided
      if (bookRef && bookRef.current && widgetRef.current) {
        const bookRect = bookRef.current.getBoundingClientRect();
        const widgetRect = widgetRef.current.getBoundingClientRect();
        
        // Allowed delta range
        const minX = -widgetRect.left + bookRect.left;
        const maxX = bookRect.right - widgetRect.right;
        const minY = -widgetRect.top + bookRect.top;
        const maxY = bookRect.bottom - widgetRect.bottom;

        newX = Math.max(dragStartRef.current.startX + minX, Math.min(dragStartRef.current.startX + maxX, newX));
        newY = Math.max(dragStartRef.current.startY + minY, Math.min(dragStartRef.current.startY + maxY, newY));
      }

      setOffset({ x: newX, y: newY });
    };

    const handlePointerUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);
  };

  const handleResetPosition = (e) => {
    e.stopPropagation();
    cozyAudio.playClick();
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={widgetRef}
      onMouseDown={bringToFront}
      className={`absolute parchment-slot rounded-[3px] overflow-hidden flex flex-col transition-shadow ${
        isDragging
          ? 'shadow-[0_12px_28px_rgba(0,0,0,0.45)] ring-1 ring-[#f59e0b]'
          : 'shadow-[0_4px_12px_rgba(60,25,15,0.2)]'
      } ${className}`}
      style={{
        ...initialStyle,
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        zIndex,
      }}
    >
      {/* Retro Drag Header Bar */}
      <div
        onMouseDown={handlePointerDown}
        onTouchStart={handlePointerDown}
        className="flex items-center justify-between px-2 py-0.5 bg-[#e4a06f]/40 dark:bg-[#7e4526]/50 border-b border-[#733e2b]/35 cursor-grab active:cursor-grabbing select-none flex-shrink-0"
        title="Click and drag to move anywhere on the book"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[#6d331e] opacity-60 text-[10px] tracking-tighter font-mono">
            ⠿
          </span>
          {icon && <span className="text-[11px] leading-none">{icon}</span>}
          <span
            className="font-pixel font-bold text-[#442217] dark:text-[#ffedd5] truncate leading-none"
            style={{ fontSize: 'clamp(10px, 1.2cqw, 13px)' }}
          >
            {title}
          </span>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Reset position button if dragged */}
          {(offset.x !== 0 || offset.y !== 0) && (
            <button
              onClick={handleResetPosition}
              className="text-[#7d3c22] hover:text-[#451908] dark:text-[#e5b38b] text-[9px] px-1 font-bold rounded hover:bg-[#caa076]/30"
              title="Reset to default slot"
              data-no-drag
            >
              ↺
            </button>
          )}
          {/* Close button */}
          {onClose && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                cozyAudio.playClick();
                onClose();
              }}
              className="text-[#853c23] hover:text-[#551d0b] dark:text-[#f8b284] text-[10px] px-1 font-bold rounded hover:bg-[#caa076]/30 leading-none"
              title="Close widget"
              data-no-drag
            >
              
            </button>
          )}
        </div>
      </div>

      {/* Widget Content Body */}
      <div className="w-full flex-1 overflow-hidden relative" data-no-drag>
        {children}
      </div>
    </div>
  );
}
