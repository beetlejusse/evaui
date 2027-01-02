"use client";

import { useEffect, useRef } from "react";

/**
 * The pool of light on the hero's mat. It drifts after the pointer, as if on a
 * loose arm, and goes back over the headline when the pointer leaves. Under
 * reduced motion, and on touch, it stays where it is.
 */
export function BenchLamp() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lamp = ref.current;
    const mat = lamp?.parentElement;
    const hero = lamp?.closest("section");
    if (!lamp || !mat || !hero) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

    let frame = 0;
    let last = 0;
    const rest = () => ({ x: mat.offsetWidth * 0.48, y: window.innerHeight * 0.24 });
    const at = rest();
    const speed = { x: 0, y: 0 };
    let to = rest();

    const tick = (now: number) => {
      frame = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      // Short fixed steps: stable, and the same at 60 and 144 Hz.
      for (let left = dt; left > 0; left -= 0.004) {
        const slice = Math.min(left, 0.004);
        speed.x += ((to.x - at.x) * 46 - speed.x * 13) * slice;
        speed.y += ((to.y - at.y) * 46 - speed.y * 13) * slice;
        at.x += speed.x * slice;
        at.y += speed.y * slice;
      }
      lamp.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
      const moving = Math.hypot(to.x - at.x, to.y - at.y) > 0.4 || Math.hypot(speed.x, speed.y) > 2;
      if (moving) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType === "touch" || calm.matches) return;
      const box = mat.getBoundingClientRect();
      to = { x: event.clientX - box.left, y: event.clientY - box.top };
      wake();
    };
    const leave = () => {
      if (calm.matches) return;
      to = rest();
      wake();
    };

    hero.addEventListener("pointermove", follow);
    hero.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", follow);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="absolute top-0 left-0 size-0 will-change-transform [transform:translate3d(48vw,24svh,0)]"
    >
      <div className="-translate-x-1/2 -translate-y-1/2 absolute size-[min(150rem,130vw)] bg-[radial-gradient(closest-side,var(--mat-light),color-mix(in_oklab,var(--mat-light)_62%,transparent)_28%,color-mix(in_oklab,var(--mat-light)_20%,transparent)_60%,transparent)] max-sm:size-[60rem]" />
    </div>
  );
}
