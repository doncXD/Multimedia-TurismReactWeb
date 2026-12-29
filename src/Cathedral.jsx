import { useEffect, useRef, useState } from "react";
import "./Cathedral.css";

export default function Cathedral() {
  const stage = useRef(null),
    viewer = useRef(null);
  const [state, set] = useState("loading");
  const [tour, play] = useState(false);
  useEffect(() => {
    let closed = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          const { mount } = await import("./cathedralViewer");
          if (closed) return;
          const api = await mount(stage.current, play);
          if (closed) {
            api.dispose();
            return;
          }
          viewer.current = api;
          set("ready");
        } catch (e) {
          if (!closed) {
            console.error(e);
            set("failed");
          }
        }
      },
      { rootMargin: "500px" },
    );
    observer.observe(stage.current);
    return () => {
      closed = true;
      observer.disconnect();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, []);
  return (
    <section id="cathedral">
      <div className="intro">
        <small>✦ &nbsp; Architecture in 3D</small>
        <h2>Girona Cathedral</h2>
        <p>
          Climb the 90 steps to the Baroque façade of Santa Maria. Look for the
          carved portal and rose window, or circle the nave to see the chapels
          tucked beneath the east window.
        </p>
        {state === "failed" ? (
          <p>
            3D is unavailable in this browser.{" "}
            <a href="./models/girona.glb" download>
              Download the model
            </a>
          </p>
        ) : (
          <>
            <button
              className="cta"
              disabled={state !== "ready"}
              onClick={() => viewer.current.toggle()}
            >
              {state === "loading"
                ? "Loading cathedral…"
                : tour
                  ? "■  Stop tour"
                  : "▶  Climb the steps"}
            </button>
            <div className="details">
              {[
                "Rose window",
                "Bell tower",
                "Staircase",
                "Roof plan",
                "Apse",
                "Cloister",
                "South side",
              ].map((label) => (
                <button
                  key={label}
                  disabled={state !== "ready"}
                  onClick={() => viewer.current.view(label)}
                >
                  {label} ↗
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="model">
        <div
          ref={stage}
          className="viewport"
          role="group"
          aria-label="Interactive cathedral model"
        />
        {state !== "ready" ? (
          <img
            src="./images/cathedral.webp"
            alt="The cathedral from the foot of the stairs"
          />
        ) : (
          <>
            <div className="tools">
              {[
                "Rotate left",
                "Rotate right",
                "Zoom in",
                "Zoom out",
                "Reset view",
              ].map((name, i) => (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  onClick={() => viewer.current.view(name)}
                >
                  {["↶", "↷", "+", "−", "⌂"][i]}
                </button>
              ))}
            </div>
            <div className="caption">
              Drag to rotate · Pinch to zoom &nbsp; / &nbsp; Artist’s model
            </div>
          </>
        )}
      </div>
    </section>
  );
}
