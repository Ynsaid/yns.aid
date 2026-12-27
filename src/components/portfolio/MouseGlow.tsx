import { useEffect, useRef } from "react";

export default function MouseGlow() {
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = glow.current;

    if (!el) return;

    const media = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)"
    );

    let frame = 0;
    let x = 0;
    let y = 0;

    const move = (event: MouseEvent) => {
      x = event.clientX - 120;
      y = event.clientY - 120;

      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;

        el.style.transform =
          `translate3d(${x}px,${y}px,0)`;
      });
    };

    const stop = () => {
      window.removeEventListener(
        "mousemove",
        move
      );

      cancelAnimationFrame(frame);

      frame = 0;

      el.style.transform =
        "translate(-100%, -100%)";
    };

    const sync = () => {
      stop();

      if (media.matches) {
        window.addEventListener(
          "mousemove",
          move
        );
      }
    };

    sync();

    media.addEventListener("change", sync);

    return () => {
      stop();

      media.removeEventListener(
        "change",
        sync
      );
    };
  }, []);

  return (
    <div
      ref={glow}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-30 h-60 w-60 rounded-full bg-blue-500 opacity-30 blur-3xl"
    />
  );
}
