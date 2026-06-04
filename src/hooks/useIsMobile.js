import { useEffect, useState } from 'react';

export const VIEWPORT_MESSAGE_TYPE = 'woodridge-viewport';

/** Cross-origin embed cannot call matchMedia on window.top (SecurityError). */
function isCrossOriginEmbed() {
  if (typeof window === 'undefined' || window.self === window.top) return false;
  try {
    void window.top.location.href;
    return false;
  } catch {
    return true;
  }
}

function readMobile(view, breakpoint) {
  return view.matchMedia(`(max-width: ${breakpoint - 1}px)`).matches;
}

export default function useIsMobile(breakpoint = 640) {
  const crossOriginEmbed = isCrossOriginEmbed();

  const [isMobile, setIsMobile] = useState(() => {
    if (crossOriginEmbed) return false;
    return readMobile(window, breakpoint);
  });

  useEffect(() => {
    if (crossOriginEmbed) {
      const onMessage = (e) => {
        if (e.data?.type !== VIEWPORT_MESSAGE_TYPE) return;
        setIsMobile(!!e.data.isMobile);
      };
      window.addEventListener('message', onMessage);
      return () => window.removeEventListener('message', onMessage);
    }

    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpoint, crossOriginEmbed]);

  return isMobile;
}
