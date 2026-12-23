"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import type { Journey } from "@/components/scene/journey";
import { LESSONS, STOPS } from "@/content/lessons";

import SceneBoundary from "./SceneBoundary";
import { useReducedMotion } from "./useReducedMotion";

const NetworkScene = dynamic(() => import("@/components/scene/NetworkScene"), { ssr: false });

/** Fixed 3D backdrop plus lesson navigation, both driven by the scroll of the page sections. */
export default function JourneyStage() {
  const reducedMotion = useReducedMotion();
  const journeyRef = useRef<Journey>({ target: 0, position: 0, reducedMotion: false });
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    journeyRef.current.reducedMotion = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Sections touch each other, so their progresses add up to the position in the journey,
    // even when they have different heights.
    const sync = () => {
      const target = triggers.reduce((sum, trigger) => sum + trigger.progress, 0);
      journeyRef.current.target = target;
      setActiveIndex(Math.min(STOPS.length - 1, Math.floor(target)));
    };
    const triggers = STOPS.map(({ id }) =>
      ScrollTrigger.create({ trigger: `#${id}`, start: "top center", end: "bottom center" }),
    );
    const update = ScrollTrigger.create({ start: 0, end: "max", onUpdate: sync, onRefresh: sync });

    sync();
    // Opening a deep link should not replay the whole journey.
    journeyRef.current.position = journeyRef.current.target;

    return () => [...triggers, update].forEach((trigger) => trigger.kill());
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        <SceneBoundary>
          <NetworkScene journeyRef={journeyRef} activeIndex={activeIndex} reducedMotion={reducedMotion} />
        </SceneBoundary>
      </div>

      <nav
        aria-label="Lições"
        className="fixed z-20 max-lg:inset-x-0 max-lg:top-0 lg:top-1/2 lg:right-5 lg:-translate-y-1/2"
      >
        <ol className="flex max-lg:gap-1 max-lg:px-4 max-lg:pt-3 lg:flex-col lg:gap-1.5">
          {LESSONS.map(({ id, name, color }, i) => {
            const current = activeIndex === i + 1;
            return (
              <li key={id} className="max-lg:flex-1">
                <a
                  href={`#${id}`}
                  aria-current={current ? "step" : undefined}
                  style={{ "--layer": color } as React.CSSProperties}
                  className="lesson-link"
                >
                  <span className="max-lg:sr-only">{name}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
