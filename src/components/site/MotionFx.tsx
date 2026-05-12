import { useEffect } from "react";

/**
 * Site-wide motion enhancements:
 * - Click ripple on buttons / links / chips
 * - Magnetic hover on `.magnet`
 * - Scroll-driven progress bar at top
 * - Cursor spotlight on hero / glass surfaces
 */
export function MotionFx() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    // 1. Scroll progress
    const bar = document.createElement("div");
    bar.style.cssText =
      "position:fixed;top:0;left:0;height:2px;width:0;z-index:200;background:linear-gradient(90deg,var(--aurora-1),var(--aurora-2));box-shadow:0 0 12px var(--aurora-1);transition:width 80ms linear;pointer-events:none;";
    document.body.appendChild(bar);

    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100;
      bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // 2. Click ripple
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      const trigger = t.closest("button, a, .chip, [role='button']") as HTMLElement | null;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const ripple = document.createElement("span");
      const size = Math.max(rect.width, rect.height) * 1.6;
      ripple.style.cssText = `position:absolute;left:${e.clientX - rect.left - size / 2}px;top:${
        e.clientY - rect.top - size / 2
      }px;width:${size}px;height:${size}px;border-radius:9999px;background:radial-gradient(circle,color-mix(in oklab,var(--primary) 45%,transparent),transparent 70%);pointer-events:none;transform:scale(0);opacity:0.7;transition:transform 600ms cubic-bezier(.2,.8,.2,1),opacity 700ms ease;z-index:0;`;
      const prevPos = getComputedStyle(trigger).position;
      if (prevPos === "static") trigger.style.position = "relative";
      const prevOverflow = trigger.style.overflow;
      trigger.style.overflow = "hidden";
      trigger.appendChild(ripple);
      requestAnimationFrame(() => {
        ripple.style.transform = "scale(1)";
        ripple.style.opacity = "0";
      });
      setTimeout(() => {
        ripple.remove();
        trigger.style.overflow = prevOverflow;
      }, 720);
    };
    document.addEventListener("click", onClick);

    // 3. Magnetic hover
    const magnets = Array.from(document.querySelectorAll<HTMLElement>(".magnet"));
    const onMove = (el: HTMLElement) => (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
    };
    const onLeave = (el: HTMLElement) => () => {
      el.style.transform = "";
    };
    const handlers = magnets.map((el) => {
      const m = onMove(el);
      const l = onLeave(el);
      el.style.transition = "transform 400ms cubic-bezier(.2,.8,.2,1)";
      el.addEventListener("mousemove", m);
      el.addEventListener("mouseleave", l);
      return { el, m, l };
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      handlers.forEach(({ el, m, l }) => {
        el.removeEventListener("mousemove", m);
        el.removeEventListener("mouseleave", l);
      });
      bar.remove();
    };
  }, []);

  return null;
}
