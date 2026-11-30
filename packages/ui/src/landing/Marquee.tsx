'use client';

import {
  useCallback,
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import Box from '@mui/material/Box';

export interface MarqueeProps {
  children: ReactNode;
  /** Auto-scroll speed in pixels per second. */
  speed?: number;
  /** Space between items in pixels. */
  gap?: number;
  /** Accessible name for the strip. */
  label: string;
}

const FRICTION = 5;
const DRAG_CLICK_THRESHOLD = 6;

/** Wraps an offset into (-width, 0] so the strip loops without a visible seam. */
const wrapOffset = (value: number, width: number): number => {
  if (width <= 0) return 0;
  const wrapped = value % width;
  return wrapped > 0 ? wrapped - width : wrapped;
};

/**
 * One row that slides left forever. It pauses while the mouse is over it or while an item has
 * keyboard focus, and can be dragged left or right (touch or mouse) with a little momentum.
 * Users who prefer reduced motion get a static row that can still be dragged.
 */
export function Marquee({ children, speed = 36, gap = 16, label }: MarqueeProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);

  const offset = useRef(0);
  const velocity = useRef(0);
  const setWidth = useRef(0);
  const hovering = useRef(false);
  const focused = useRef(false);
  const dragging = useRef(false);
  const reducedMotion = useRef(false);
  const dragStart = useRef({ pointerX: 0, offset: 0, lastX: 0, lastTime: 0, moved: 0 });

  const apply = useCallback(() => {
    const track = trackRef.current;
    if (track) track.style.transform = `translate3d(${offset.current}px, 0, 0)`;
  }, []);

  // Width of one full set of items (including the trailing gap), kept up to date on resize.
  useEffect(() => {
    const first = setRef.current;
    if (!first) return;
    const measure = () => {
      setWidth.current = first.getBoundingClientRect().width;
      offset.current = wrapOffset(offset.current, setWidth.current);
      apply();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(first);
    return () => observer.disconnect();
  }, [gap, apply]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.current = query.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reducedMotion.current = event.matches;
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      if (!dragging.current) {
        const autoplay = !hovering.current && !focused.current && !reducedMotion.current;
        // Momentum from a flick fades out, then the strip settles back to its drift speed.
        velocity.current *= Math.exp(-FRICTION * dt);
        if (Math.abs(velocity.current) < 1) velocity.current = 0;
        offset.current = wrapOffset(
          offset.current + (autoplay ? -speed : 0) * dt + velocity.current * dt,
          setWidth.current,
        );
        apply();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [speed, apply]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragging.current = true;
    velocity.current = 0;
    dragStart.current = {
      pointerX: event.clientX,
      offset: offset.current,
      lastX: event.clientX,
      lastTime: performance.now(),
      moved: 0,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const start = dragStart.current;
    const now = performance.now();
    const deltaTime = (now - start.lastTime) / 1000;
    if (deltaTime > 0) velocity.current = (event.clientX - start.lastX) / deltaTime;
    start.lastX = event.clientX;
    start.lastTime = now;
    start.moved = Math.max(start.moved, Math.abs(event.clientX - start.pointerX));
    offset.current = wrapOffset(start.offset + (event.clientX - start.pointerX), setWidth.current);
    apply();
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    // A pause before release means the visitor stopped on purpose: no flick.
    if (performance.now() - dragStart.current.lastTime > 100) velocity.current = 0;
  };

  return (
    <Box
      ref={viewportRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') hovering.current = true;
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') hovering.current = false;
      }}
      onFocusCapture={() => {
        focused.current = true;
      }}
      onBlurCapture={() => {
        focused.current = false;
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(event) => {
        // A drag must not count as a click on whatever card it ended over.
        if (dragStart.current.moved > DRAG_CLICK_THRESHOLD) {
          event.preventDefault();
          event.stopPropagation();
          dragStart.current.moved = 0;
        }
      }}
      onDragStart={(event) => event.preventDefault()}
      sx={{
        overflow: 'hidden',
        cursor: 'grab',
        touchAction: 'pan-y',
        userSelect: 'none',
        '&:active': { cursor: 'grabbing' },
        maskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)',
      }}
    >
      <Box ref={trackRef} sx={{ display: 'flex', width: 'max-content', willChange: 'transform' }}>
        <Box ref={setRef} sx={{ display: 'flex', gap: `${gap}px`, pr: `${gap}px` }}>
          {children}
        </Box>
        {/* Second copy makes the loop seamless. Hidden from assistive tech and the tab order. */}
        <Box aria-hidden inert sx={{ display: 'flex', gap: `${gap}px`, pr: `${gap}px` }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
