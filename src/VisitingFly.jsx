import { useEffect, useRef } from "react";

// Two curved flights separated by a one-second landing.
function visit(canvas, sprite, done) {
  const ctx = canvas.getContext("2d");
  const wings = [sprite(false), sprite(true)];
  const direction = Math.random() < 0.5 ? 1 : -1;
  const landingX = innerWidth * (0.21 + Math.random() * 0.58);
  const landingY = innerHeight * (0.22 + Math.random() * 0.56);
  const bend =
    (Math.random() < 0.5 ? 1 : -1) * Math.min(innerHeight * 0.16, 135);
  const start = performance.now();
  let frame;
  function draw(now) {
    const elapsed = Math.max(0, now - start);
    if (elapsed >= 3500) {
      canvas.hidden = true;
      done();
      return;
    }
    const leaving = elapsed >= 2350;
    const resting = elapsed >= 1350 && !leaving;
    const t = leaving
      ? (elapsed - 2350) / 1150
      : Math.max(0, 1 - elapsed / 1350);
    const sign = leaving ? direction : -direction;
    const edge = sign > 0 ? innerWidth + 40 : -40;
    const progress = t * (0.37 + 0.63 * t);
    const x = landingX + (edge - landingX) * progress;
    const y =
      landingY + bend * sign * (Math.sin(t * 5) + 0.17 * Math.sin(t * 14));
    const angle = Math.atan2(
      bend * (5 * Math.cos(t * 5) + 2.38 * Math.cos(t * 14)),
      Math.abs(edge - landingX) * (0.37 + 1.26 * t),
    );
    canvas.style.transform =
      "translate3d(" +
      x +
      "px," +
      y +
      "px,0) rotate(" +
      ((direction * Math.PI) / 2 + angle) +
      "rad)";
    ctx.clearRect(0, 0, 96, 96);
    ctx.drawImage(wings[resting ? 0 : Math.floor(elapsed / 36) % 2], 0, 0);
    canvas.hidden = false;
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

export default function VisitingFly({ paused, sprite }) {
  const ref = useRef(null);
  useEffect(() => {
    if (paused) return;
    const canvas = ref.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer, cancel;
    function schedule(first = false) {
      const delay = first
        ? 9000 + Math.random() * 7000
        : 35000 + Math.random() * 40000;
      timer = setTimeout(() => {
        cancel = visit(canvas, sprite, schedule);
      }, delay);
    }
    function stop() {
      clearTimeout(timer);
      cancel?.();
      canvas.hidden = true;
    }
    function reset() {
      stop();
      if (!document.hidden && !motion.matches) schedule(true);
    }
    reset();
    document.addEventListener("visibilitychange", reset);
    motion.addEventListener("change", reset);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", reset);
      motion.removeEventListener("change", reset);
    };
  }, [paused, sprite]);
  return (
    <canvas
      aria-hidden="true"
      hidden
      ref={ref}
      width="96"
      height="96"
      style={{
        position: "fixed",
        pointerEvents: "none",
        left: -18,
        top: -18,
        width: 36,
        height: 36,
        zIndex: 50,
        filter: "drop-shadow(1px 2px 1px #0003)",
      }}
    />
  );
}
