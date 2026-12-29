import { useState, useRef, useEffect } from "react";
import PhotoCompare from "./PhotoCompare";
import Cathedral from "./Cathedral";
import Swarm from "./Swarm";
import "./App.css";

const stops = [
  [
    "cathedral",
    "Climb the cathedral steps",
    "History",
    45,
    "Start in Plaça de la Catedral. Climb the great staircase, then turn around for a view over the rooftops before stepping into the Gothic nave.",
  ],
  [
    "bridge",
    "Cross the Eiffel Bridge",
    "Walks",
    15,
    "Step between the red iron beams of Pont de les Peixateries Velles. Stop halfway across to frame the river houses in a diamond of steel.",
  ],
  [
    "call",
    "Wander the Jewish Quarter",
    "History",
    40,
    "Follow Carrer de la Força into El Call. Take the narrow lanes uphill and look for the small bridges joining the houses overhead.",
  ],
  [
    "walls",
    "Walk the city walls",
    "Walks",
    60,
    "Join the Passeig de la Muralla near the Jardins de la Muralla and climb one of the watchtowers for views over the old town.",
  ],
  [
    "river",
    "Photograph the Onyar",
    "Views",
    20,
    "Begin at Pont de Pedra and follow the river north. Look for the ochre and pink façades mirrored in the water.",
  ],
  [
    "skyline",
    "See Girona from above",
    "Views",
    50,
    "Head up to the gardens of Torre Gironella with time to spare before sunset. Watch the light move across the old town.",
  ],
];
const slides = [
  ["onyar", "Houses on the Onyar"],
  ["cathedral", "Girona Cathedral"],
  ["walls", "Passeig de la Muralla"],
];
const paths = {
  bag: "M4 7h16l1 14H3L4 7zm4 1V6a4 4 0 0 1 8 0v2",
  pin: "M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  arrow: "M3 12h18m-8-8 8 8-8 8",
  plus: "M4 12h16M12 4v16",
  check: "m4 12 5 5 11-11",
  close: "M5 5l14 14M19 5 5 19",
  menu: "M2 8h20M2 16h20",
};
function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function Logo() {
  return (
    <a className="brand" href="#home">
      <svg
        width="48"
        height="42"
        viewBox="0 0 52 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        aria-hidden="true"
      >
        <path d="M2 23h48M3 31a7.6 7.6 0 0 1 15.2 0 7.6 7.6 0 0 1 15.2 0 7.6 7.6 0 0 1 15.2 0M3 35q6-3 12 0t12 0 12 0 10 0M14 20a12 12 0 0 1 24 0M26 1v5M6 19h5m30 0h5M9 10l5 3m24 0 5-3M16 3l3 5m14 0 3-5" />
      </svg>
      Girona
    </a>
  );
}
function Hero({ open, count }) {
  const [slide, set] = useState(0),
    [menu, toggle] = useState(false);
  return (
    <section id="home">
      <img
        className="landscape"
        key={slide}
        src={"./images/" + slides[slide][0] + ".webp"}
        alt={slides[slide][1]}
      />
      <header>
        <Logo />
        <nav className={menu ? "visible" : ""} onClick={() => toggle(false)}>
          <a href="#home">Overview</a>
          <a href="#activities">Things to do</a>
          <a href="#cathedral">Cathedral</a>
          <a href="#tales">Local tales</a>
        </nav>
        <button
          className="trip"
          onClick={() => {
            toggle(false);
            open();
          }}
        >
          <Icon name="bag" />
          My trip <b>{count}</b>
        </button>
        <button
          className="menu"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          onClick={() => toggle(!menu)}
        >
          <Icon name={menu ? "close" : "menu"} />
        </button>
      </header>
      <div className="center">
        <h1>
          <em>Discover</em>Girona
        </h1>
        <p>
          Catalonia <span>✦</span> Spain
        </p>
        <a className="cta" href="#activities">
          Explore the city <Icon name="arrow" />
        </a>
      </div>
      <div className="base">
        <span>
          <Icon name="pin" />
          {slides[slide][1]}
        </span>
        <div className="pager">
          <small>0{slide + 1}</small>
          <i style={{ "--progress": ((slide + 1) / 3) * 100 + "%" }} />
          <small>03</small>
          {[-1, 1].map((n) => (
            <button
              key={n}
              aria-label={n === 1 ? "Next photo" : "Previous photo"}
              onClick={() => set((slide + n + 3) % 3)}
            >
              <Icon name="arrow" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function Activities({ saved, toggle, open }) {
  const [filter, set] = useState("All");
  return (
    <section id="activities">
      <div className="heading">
        <div>
          <small>✦ &nbsp; Plan your visit</small>
          <h2>Things to do</h2>
        </div>
        <div className="filters">
          {["All", "History", "Walks", "Views"].map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="grid">
        {stops
          .filter((s) => filter === "All" || s[2] === filter)
          .map(([id, title, type, time, desc]) => (
            <article key={id}>
              <img loading="lazy" src={"./images/" + id + ".webp"} alt="" />
              <button
                aria-pressed={saved.includes(id)}
                aria-label={"Save " + title}
                onClick={() => toggle(id)}
              >
                <Icon name={saved.includes(id) ? "check" : "plus"} />
              </button>
              <small>
                {type} · {time} min
              </small>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
      </div>
      {saved.length > 0 && (
        <button className="cta shortcut" onClick={open}>
          <Icon name="bag" />
          View trip ({saved.length})
        </button>
      )}
    </section>
  );
}
function Trip({ drawer, saved, toggle }) {
  const items = saved.map((id) => stops.find((s) => s[0] === id));
  return (
    <dialog ref={drawer} aria-label="My trip">
      <div className="heading">
        <h2>My trip</h2>
        <button aria-label="Close trip" onClick={() => drawer.current.close()}>
          <Icon name="close" />
        </button>
      </div>
      {items.length === 0 ? (
        <p>Choose the + on an activity to save it here.</p>
      ) : (
        <>
          <p>
            {items.length} saved · About{" "}
            {items.reduce((sum, s) => sum + s[3], 0)} min of activities
          </p>
          {items.map(([id, title, , time]) => (
            <div className="row" key={id}>
              <img src={"./images/" + id + ".webp"} alt="" />
              <div>
                {title}
                <br />
                <small>{time} min</small>
              </div>
              <button aria-label={"Remove " + title} onClick={() => toggle(id)}>
                <Icon name="close" />
              </button>
            </div>
          ))}
        </>
      )}
      <a
        className="cta"
        href="#activities"
        onClick={() => drawer.current.close()}
      >
        Browse activities <Icon name="arrow" />
      </a>
    </dialog>
  );
}
export default function App() {
  const drawer = useRef(null);
  const [saved, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("girona-trip")).filter((id) =>
        stops.some((s) => s[0] === id),
      );
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("girona-trip", JSON.stringify(saved));
    } catch {
      /* Storage may be disabled. */
    }
  }, [saved]);
  function toggle(id) {
    set(saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]);
  }
  return (
    <>
      <main>
        <Hero count={saved.length} open={() => drawer.current.showModal()} />
        <Activities
          open={() => drawer.current.showModal()}
          saved={saved}
          toggle={toggle}
        />
        <Cathedral />
        <PhotoCompare />
        <section id="tales">
          <img
            loading="lazy"
            src="./images/church.webp"
            alt="Gothic arches in Girona"
          />
          <div>
            <small>✦ &nbsp; Local tales &nbsp; / &nbsp; 1285</small>
            <h2>The flies of Sant Narcís</h2>
            <p>
              In 1285, French troops laid siege to Girona. The story goes that
              soldiers broke into the church of Sant Feliu and disturbed the
              tomb of Sant Narcís, the city’s patron saint.
            </p>
            <p>
              Out came a fly. Then another. Soon a black cloud swept through the
              ranks, stinging horses and soldiers until the army fled. In
              Girona, even a fly can be a protector.
            </p>
            <Swarm />
          </div>
        </section>
      </main>
      <footer>
        <Logo />
        <a href="./credits.txt">Credits</a>
        <a href="#home">Back to top ↑</a>
      </footer>
      <Trip drawer={drawer} saved={saved} toggle={toggle} />
    </>
  );
}


