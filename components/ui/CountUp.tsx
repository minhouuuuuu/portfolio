"use client";

import { useRef, useEffect } from "react";

interface CountUpProps {
  target: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
}

// The server renders the real value, so crawlers and no-JS visitors read
// "~60", not "0". On the client the counter only resets to 0 while it is
// still below the fold, then counts up when it scrolls into view. A counter
// already on screen, or a visitor asking for reduced motion, keeps the value.
export function CountUp({
  target,
  prefix = "",
  suffix = "",
  className = "",
  duration = 2,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  // gsap is imported dynamically here, as it is everywhere else in the app.
  // The static import used to run `gsap.registerPlugin(ScrollTrigger)` at
  // module scope, which pulled gsap + ScrollTrigger into the entry chunk for
  // a counter that only animates once it is scrolled into view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    const format = (n: number) => `${prefix}${Math.round(n)}${suffix}`;
    el.textContent = format(0);
    const obj = { value: 0 };
    let ctx: { revert(): void } | undefined;
    let cancelled = false;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 85%",
            once: true,
            onEnter: () => {
              gsap.to(obj, {
                value: target,
                duration,
                ease: "power2.out",
                onUpdate: () => {
                  el.textContent = format(obj.value);
                },
              });
            },
          });
        });
      },
    );

    return () => {
      cancelled = true;
      ctx?.revert();
      el.textContent = format(target);
    };
  }, [target, prefix, suffix, duration]);

  return (
    <span ref={ref} className={className}>
      {`${prefix}${target}${suffix}`}
    </span>
  );
}
