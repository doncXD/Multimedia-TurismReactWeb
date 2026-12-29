import { useState } from "react";
import "./PhotoCompare.css";

const photos = [
  {
    label: "Onyar bridge",
    file: "onyar-film",
    alt: "A red iron footbridge crossing the Onyar between colourful houses",
    ratio: "1600 / 1073",
    curve: "0 0.12 0.27 0.42 0.558 0.678 0.787 0.89 1",
    saturation: 1.13,
  },
  {
    label: "Balconies",
    file: "balconies",
    alt: "Ivy trailing over stone walls and flowers on wrought-iron balconies",
    ratio: "1920 / 1288",
    curve: "0 0.132 0.295 0.45 0.59 0.712 0.815 0.91 1",
    saturation: 1.18,
  },
];
export default function PhotoCompare() {
  const [photo, selectPhoto] = useState(photos[0]);
  const [split, setSplit] = useState(43);
  return (
    <section id="photo" aria-labelledby="photo-heading">
      <div className="photo-heading">
        <div>
          <small>✦ &nbsp; Street photography</small>
          <h2 id="photo-heading">Girona on film</h2>
        </div>
        <p id="slide-help">
          Choose a frame and drag the divider to compare the original with the
          colour edit.
        </p>
      </div>
      <figure>
        <div role="group" aria-label="Choose a photograph" className="frames">
          {photos.map((item) => (
            <button
              key={item.file}
              aria-pressed={item === photo}
              onClick={() => {
                selectPhoto(item);
                setSplit(43);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        {/* Both layers share one photo. These curves only change channel values. */}
        <svg
          width="0"
          height="0"
          style={{ position: "absolute" }}
          aria-hidden="true"
        >
          <filter id="film-tones" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="table" tableValues={photo.curve} />
              <feFuncG type="table" tableValues={photo.curve} />
              <feFuncB type="table" tableValues={photo.curve} />
            </feComponentTransfer>
            <feColorMatrix type="saturate" values={photo.saturation} />
          </filter>
        </svg>
        <div
          className="comparison"
          style={{ aspectRatio: photo.ratio, "--split": split + "%" }}
        >
          <img
            loading="lazy"
            className="corrected"
            src={"./images/" + photo.file + ".webp"}
            alt={photo.alt}
          />
          <img
            loading="lazy"
            className="original"
            src={"./images/" + photo.file + ".webp"}
            alt=""
          />
          <span className="before" hidden={split < 24}>
            Original
          </span>
          <span className="after" hidden={split > 72}>
            Edited
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={split}
            aria-label="Compare the original and colour correction"
            aria-describedby="slide-help"
            aria-valuetext={
              split + "% original, " + (100 - split) + "% colour correction"
            }
            onChange={(event) => setSplit(event.target.valueAsNumber)}
          />
          <div className="divider" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="46" height="46">
              <path
                d="M12 11l-5 5 5 5m8-10 5 5-5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        <figcaption>
          © Photographs by the site author. All rights reserved. Please ask before reusing.
        </figcaption>
      </figure>
    </section>
  );
}
