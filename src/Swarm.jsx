import { useRef, useState, useEffect } from "react";
import VisitingFly from "./VisitingFly";

// Cache two wing positions so even a dense swarm only needs bitmap draws.
function fly(open) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 96;
  const c = sprite.getContext("2d");
  c.translate(48, 48);
  function oval(x, y, w, h, angle, color) {
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    c.stroke();
  }
  c.lineWidth = 2;
  c.strokeStyle = "#15120e";
  for (const side of [-1, 1]) {
    for (const i of [-1, 0, 1]) {
      c.beginPath();
      c.moveTo(0, -5);
      c.lineTo(side * 17, i * 14);
      c.lineTo(side * 24, i * 24);
      c.stroke();
    }
  }
  oval(0, 11, 11, 18, 0, "#262320");
  oval(0, -6, 12, 12, 0, "#10100f");
  oval(0, -20, 10, 7, 0, "#321f19");
  for (const d of [-1, 1])
    oval(
      d * (open ? 20 : 11),
      8,
      9,
      23,
      -d * (open ? 1.06 : 0.5),
      "rgba(214,211,194,.8)",
    );
  return sprite;
}
const stages = [1, 2, 4, 6, 10, 18, 32, 55, 90, 160, 260, 430, 700, 1100, 1600];
function animate(canvas, audio) {
  const ctx = canvas.getContext("2d"),
    sprites = [fly(false), fly(true)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const flies = Array.from({ length: 1600 }, (_, i) => ({
    x: i ? Math.random() : 0.5,
    y: i ? Math.random() : 0.42,
    phase: i * 4.135,
    size: i ? 0.48 + Math.random() : 1.25,
  }));
  let frame;
  function draw() {
    const t = audio.currentTime;
    const w = innerWidth,
      h = innerHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    const n = stages[Math.min(14, Math.floor(t / 1.8))];
    const scale = Math.max(42, Math.sqrt(w * h) / 15);
    ctx.globalAlpha = Math.min(1, Math.max(0, (32 - t) / 3));
    for (let i = 0; i < n && t < 32; i++) {
      const { x, y, phase: p, size } = flies[i],
        a = still ? p : p + t * (1.9 + size);
      const s = scale * size;
      const dx = Math.cos(a) * 0.12 + 0.02 * Math.sin(a * 4),
        dy = 0.15 * Math.sin(a * 0.83) + 0.025 * Math.cos(3 * a);
      ctx.setTransform(
        1,
        0,
        0,
        1,
        ((x + dx + 1) % 1) * w,
        ((y + dy + 1) % 1) * h,
      );
      ctx.rotate(Math.atan2(Math.sin(a), Math.cos(0.83 * a)));
      ctx.drawImage(
        sprites[still ? 0 : Math.floor(t * 28 + p) % 2],
        -s / 2,
        -s / 2,
        s,
        s,
      );
    }
    ctx.resetTransform();
    frame = requestAnimationFrame(draw);
  }
  draw();
  return () => cancelAnimationFrame(frame);
}
export default function Swarm() {
  const [open, setOpen] = useState(false);
  const dialog = useRef(null),
    audio = useRef(null),
    canvas = useRef(null);
  const [playing, setPlaying] = useState(false),
    [muted, mute] = useState(false),
    [time, setTime] = useState(0),
    [error, setError] = useState(false);
  useEffect(() => {
    if (playing) return animate(canvas.current, audio.current);
  }, [playing]);
  function start() {
    setTime(0);
    setError(false);
    dialog.current.showModal();
    setOpen(true);
    audio.current.currentTime = 0;
    audio.current
      .play()
      .then(() => setPlaying(true))
      .catch((e) => {
        if (e.name !== "AbortError") setError(true);
      });
  }
  return (
    <>
      <VisitingFly paused={open} sprite={fly} />
      <button className="cta" onClick={start}>
        ▶ &nbsp; Experience the swarm
      </button>
      <div className="hint">36 seconds · Sound and moving insects</div>
      <dialog
        className="swarm"
        ref={dialog}
        aria-label="The flies of Sant Narcís"
        onClose={() => {
          setOpen(false);
          audio.current.pause();
          setPlaying(false);
        }}
      >
        <audio
          ref={audio}
          src="./audio/sant-narcis.mp3"
          preload="none"
          muted={muted}
          onTimeUpdate={(e) => setTime(Math.floor(e.target.currentTime))}
          onEnded={() => dialog.current.close()}
        />
        <h3>
          {error
            ? "Audio unavailable"
            : time >= 31
              ? "Girona is now safe"
              : time < 8
                ? "Sant Feliu, 1285"
                : ""}
        </h3>
        <canvas ref={canvas} />
        <div className="controls">
          <button onClick={() => mute(!muted)}>
            {muted ? "Unmute" : "Mute"}
          </button>
          <span>0:{String(time).padStart(2, "0")} / 0:36</span>
          <button onClick={() => dialog.current.close()}>Exit ×</button>
        </div>
      </dialog>
    </>
  );
}
