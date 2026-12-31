import { useEffect, useRef, useState } from 'react';

type DelayedLoadingOptions = {
  /** Wait before showing the skeleton so instant/cached responses never flash. */
  delayMs?: number;
  /** Once shown, keep the skeleton visible for at least this long to avoid jarring cuts. */
  minVisibleMs?: number;
};

/**
 * Smooths `isLoading` transitions for skeleton UIs: avoids 1-frame flashes on
 * fast responses and guarantees a minimum visible duration once the skeleton appears.
 */
export function useDelayedLoading(
  isLoading: boolean,
  { delayMs = 120, minVisibleMs = 280 }: DelayedLoadingOptions = {},
): boolean {
  const [visible, setVisible] = useState(isLoading && delayMs <= 0);
  const shownAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (isLoading) {
      if (visible) {
        if (shownAtRef.current === null) {
          shownAtRef.current = Date.now();
        }
        return;
      }
      const timer = setTimeout(() => {
        shownAtRef.current = Date.now();
        setVisible(true);
      }, Math.max(0, delayMs));
      return () => clearTimeout(timer);
    }

    if (!visible) return;

    const elapsed = shownAtRef.current ? Date.now() - shownAtRef.current : minVisibleMs;
    const remaining = Math.max(0, minVisibleMs - elapsed);

    const timer = setTimeout(() => {
      shownAtRef.current = null;
      setVisible(false);
    }, remaining);
    return () => clearTimeout(timer);
  }, [isLoading, visible, delayMs, minVisibleMs]);

  return visible;
}
