import { useEffect, useState } from "react";

interface Breakpoint {
  sm: boolean; // >= 640px (tablet+)
  md: boolean; // >= 768px
  lg: boolean; // >= 1024px (desktop+)
  xl: boolean; // >= 1280px
  isMobile: boolean; // < 640px
  isTablet: boolean; // 640-1023px
  isDesktop: boolean; // >= 1024px
}

function getBreakpoint(width: number): Breakpoint {
  const sm = width >= 640;
  const md = width >= 768;
  const lg = width >= 1024;
  const xl = width >= 1280;
  return {
    sm,
    md,
    lg,
    xl,
    isMobile: !sm,
    isTablet: sm && !lg,
    isDesktop: lg,
  };
}

export function useBreakpoint(): Breakpoint {
  const [bp, setBp] = useState<Breakpoint>(() =>
    getBreakpoint(window.innerWidth),
  );

  useEffect(() => {
    const handler = () => setBp(getBreakpoint(window.innerWidth));
    window.addEventListener("resize", handler, { passive: true });
    return () => window.removeEventListener("resize", handler);
  }, []);

  return bp;
}
