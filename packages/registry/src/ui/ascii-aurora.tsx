"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface AsciiAuroraProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** CSS color of the light. */
  color?: string;
  /** Characters from dim to bright. */
  characters?: string;
  /** Size of the characters in pixels. */
  size?: number;
  /** How fast the light moves. */
  speed?: number;
  /** Which edge the light rises from. */
  origin?: "top" | "bottom";
  /** Hold the current frame. */
  paused?: boolean;
}

/**
 * A band of light drawn in monospaced characters over a soft glow.
 *
 * A background layer: place it first inside an element with `relative isolate`.
 * It rests while off screen and stands still under reduced motion.
 */
const AsciiAurora = React.forwardRef<HTMLDivElement, AsciiAuroraProps>(
  (
    {
      className,
      style,
      color = "var(--primary)",
      characters = "·:-=+*#",
      size = 11,
      speed = 1,
      origin = "bottom",
      paused = false,
      ...props
    },
    ref
  ) => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const clock = React.useRef(0);

    React.useEffect(() => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context) return;
      const glyphs = Array.from(characters);
      let width = 0;
      let height = 0;

      const draw = () => {
        if (width === 0 || height === 0) return;
        const time = clock.current;
        context.clearRect(0, 0, width, height);
        context.font = `${size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        context.textBaseline = "top";
        context.fillStyle = getComputedStyle(canvas).color;
        const stepX = size * 0.8;
        const stepY = size * 1.25;
        for (let y = 0; y < height; y += stepY) {
          const rise = origin === "bottom" ? 1 - y / height : y / height;
          for (let x = 0; x < width; x += stepX) {
            const u = x / 340;
            const crest =
              0.42 + 0.16 * Math.sin(u * 1.7 + time * 0.5) + 0.1 * Math.sin(u * 3.1 - time * 0.36);
            const band = Math.exp(-(((rise - crest) / 0.26) ** 2));
            const grain =
              0.72 + 0.28 * Math.sin(x * 0.045 + time) * Math.cos(y * 0.07 - time * 0.7);
            const light = band * grain;
            if (light < 0.12) continue;
            const glyph = glyphs[Math.min(glyphs.length - 1, Math.floor(light * glyphs.length))];
            context.globalAlpha = Math.min(0.75, light * 0.7);
            if (glyph) context.fillText(glyph, x, y);
          }
        }
        context.globalAlpha = 1;
      };

      const resize = new ResizeObserver(() => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        draw();
      });
      resize.observe(canvas);
      const theme = new MutationObserver(draw);
      theme.observe(document.documentElement, { attributes: true });

      const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let visible = false;
      let frame = 0;
      let last = 0;
      const loop = (now: number) => {
        frame = requestAnimationFrame(loop);
        if (now - last < 70) return;
        clock.current += Math.min(0.1, (now - last) / 1000) * speed;
        last = now;
        draw();
      };
      const update = () => {
        cancelAnimationFrame(frame);
        if (visible && !paused && !motion.matches) frame = requestAnimationFrame(loop);
      };
      const observer = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        update();
      });
      observer.observe(canvas);
      motion.addEventListener("change", update);
      return () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        theme.disconnect();
        observer.disconnect();
        motion.removeEventListener("change", update);
      };
    }, [characters, size, speed, origin, paused]);

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="ascii-aurora"
        className={cn(
          "-z-10 pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
          className
        )}
        style={{ color, ...style }}
        {...props}
      >
        <div
          className="absolute inset-0 opacity-35"
          style={{
            background: `radial-gradient(70% 75% at 50% ${origin === "bottom" ? "75%" : "25%"}, currentColor, transparent)`,
          }}
        />
        <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      </div>
    );
  }
);
AsciiAurora.displayName = "AsciiAurora";

export { AsciiAurora };
