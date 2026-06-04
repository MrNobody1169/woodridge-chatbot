import { useEffect, useState } from 'react';

function getViewportWindow() {
  if (typeof window === 'undefined') return null;
  if (window.self !== window.top) {
    try {
      return window.top;
    } catch {
      return window;
    }
  }
  return window;
}

export default function useIsMobile(breakpoint = 640) {
  const [isMobile, setIsMobile] = useState(() => {
    const viewport = getViewportWindow();
    return viewport
      ? viewport.matchMedia(`(max-width: ${breakpoint - 1}px)`).matches
      : false;
  });

  useEffect(() => {
    const viewport = getViewportWindow();
    if (!viewport) return;

    const mq = viewport.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpoint]);

  return isMobile;
}
