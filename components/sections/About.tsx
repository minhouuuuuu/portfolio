"use client";

import { useRef, useEffect } from "react";
import { SplitText } from "@/components/ui/SplitText";
import { CountUp } from "@/components/ui/CountUp";
import { PERSONAL_INFO, STATS } from "@/lib/constants";
import { useLocale } from "@/components/providers/LocaleProvider";

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const { t } = useLocale();

  const statLabels = [
    t.about.stats.yrsExp,
    t.about.stats.projects,
    t.about.stats.sites,
  ];

  useEffect(() => {
    if (!sectionRef.current) return;
    let ctx: { revert(): void } | undefined;

    Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
    ]).then(([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo(
          statsRef.current?.children ?? [],
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.15,
            duration: 0.8,
            ease: "expo.out",
            scrollTrigger: {
              trigger: statsRef.current,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }, sectionRef);
    });

    return () => ctx?.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section relative overflow-hidden"
      style={{ background: "var(--bg-2)" }}
    >
      {/* Background accent */}
      <div
        className="absolute top-0 right-0 w-[40vw] h-[40vw] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(123,97,255,0.06) 0%, transparent 70%)",
          transform: "translate(20%, -20%)",
        }}
      />

      <div className="max-w-4xl mx-auto px-6">
        {/* Label */}
        <div
          className="flex items-center gap-3 mb-8"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span
            className="inline-block w-6 h-[1px]"
            style={{ backgroundColor: "var(--text-muted)" }}
          />
          <span
            className="text-xs tracking-[0.3em] uppercase"
            style={{ color: "var(--text-muted)" }}
          >
            {t.about.label}
          </span>
        </div>

        {/* Headline — word split with GSAP reveal */}
        <SplitText
          key={t.about.headline}
          text={t.about.headline}
          as="h2"
          splitBy="word"
          trigger="scroll"
          stagger={0.06}
          className="font-display text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-12"
          style={{ fontFamily: "var(--font-display)" }}
        />

        <div className="grid md:grid-cols-2 gap-16 items-end">
          {/* Body */}
          <div>
            <p
              className="text-base leading-relaxed mb-4"
              style={{ color: "var(--text-muted)" }}
            >
              {t.about.body1Pre}
              <span style={{ color: "var(--accent)" }}>
                {PERSONAL_INFO.company}
              </span>
              {t.about.body1Post}
            </p>
            <p
              className="text-base leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              {t.about.body2}
            </p>
          </div>

          {/* Stats */}
          <div ref={statsRef} className="flex gap-12">
            {STATS.map((stat, i) => (
              <div key={stat.label} className="flex flex-col gap-1">
                <span
                  className="font-display text-4xl font-black"
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--accent)",
                  }}
                >
                  <CountUp
                    target={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    duration={2}
                  />
                </span>
                <span
                  className="font-mono text-xs tracking-widest uppercase"
                  style={{
                    color: "var(--text-muted)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {statLabels[i] ?? stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
