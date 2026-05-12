import { useEffect, useRef, useState, type ReactNode, type ElementType, type CSSProperties } from "react";

type Variant = "up" | "down" | "left" | "right" | "fade" | "zoom" | "blur";

interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  variant?: Variant;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
  amount?: number;
}

export function Reveal({
  children,
  as: Tag = "div",
  variant = "up",
  delay = 0,
  duration = 800,
  className = "",
  once = true,
  amount = 0.15,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setShown(true);
            if (once) io.unobserve(e.target);
          } else if (!once) {
            setShown(false);
          }
        });
      },
      { threshold: amount, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, amount]);

  const initial: Record<Variant, string> = {
    up: "translate3d(0,32px,0)",
    down: "translate3d(0,-32px,0)",
    left: "translate3d(40px,0,0)",
    right: "translate3d(-40px,0,0)",
    fade: "translate3d(0,0,0)",
    zoom: "scale(0.94)",
    blur: "translate3d(0,16px,0)",
  };

  const style: CSSProperties = {
    transition: `opacity ${duration}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms, filter ${duration}ms ease ${delay}ms`,
    opacity: shown ? 1 : 0,
    transform: shown ? "translate3d(0,0,0) scale(1)" : initial[variant],
    filter: shown ? "blur(0)" : variant === "blur" ? "blur(12px)" : "blur(0)",
    willChange: "opacity, transform, filter",
  };

  return (
    <Tag ref={ref as never} className={className} style={style}>
      {children}
    </Tag>
  );
}
