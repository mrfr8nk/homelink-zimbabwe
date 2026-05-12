import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";

type Dir = "left" | "right" | "up" | "down";

interface Props {
  children: ReactNode;
  from?: Dir;
  distance?: number;
  delay?: number;
  duration?: number;
  className?: string;
  stagger?: boolean;
}

/**
 * Strong directional slide-in (default: from the left). Designed to feel
 * cinematic — long throw, dramatic blur, elastic easing.
 */
export function SlideIn({
  children,
  from = "left",
  distance = 120,
  delay = 0,
  duration = 1100,
  className = "",
  stagger = false,
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (setShown(true), io.unobserve(e.target))),
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const initial: Record<Dir, string> = {
    left: `translate3d(-${distance}px,0,0)`,
    right: `translate3d(${distance}px,0,0)`,
    up: `translate3d(0,${distance / 2}px,0)`,
    down: `translate3d(0,-${distance / 2}px,0)`,
  };

  const style: CSSProperties = {
    transition: `opacity ${duration}ms cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform ${duration}ms cubic-bezier(0.16,1,0.3,1) ${delay}ms, filter ${duration}ms ease ${delay}ms`,
    opacity: shown ? 1 : 0,
    transform: shown ? "translate3d(0,0,0)" : initial[from],
    filter: shown ? "blur(0)" : "blur(10px)",
    willChange: "opacity, transform, filter",
  };

  if (stagger) {
    return (
      <div ref={ref} className={className} style={style}>
        {children}
      </div>
    );
  }
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
