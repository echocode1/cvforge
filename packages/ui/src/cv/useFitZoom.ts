'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

/** A4 at 96dpi, the unscaled width of every CV template. */
export const PAPER_WIDTH = 794;

/**
 * Measures an element and returns the CSS `zoom` that makes a full-width A4 sheet fit inside it,
 * never above `max` and never below `min`. Returns `null` until measured (server render and the
 * first paint), so callers can fall back to a breakpoint value.
 *
 * `inset` is horizontal space inside the element that the sheet cannot use (its padding).
 */
export function useFitZoom<T extends HTMLElement>(
  max: number,
  options: { min?: number; inset?: number } = {},
): { ref: RefObject<T | null>; zoom: number | null } {
  const { min = 0.25, inset = 0 } = options;
  const ref = useRef<T>(null);
  const [zoom, setZoom] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const available = element.clientWidth - inset;
      if (available > 0) setZoom(Math.min(max, Math.max(min, available / PAPER_WIDTH)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [max, min, inset]);

  return { ref, zoom };
}
