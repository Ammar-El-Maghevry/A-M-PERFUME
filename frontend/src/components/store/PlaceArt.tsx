/**
 * The shop's place, drawn: a pin among dunes, with a mosque beside it as the landmark in the address.
 * A picture, not a map: it shows no streets, and nothing is loaded from Google.
 */
export const PlaceArt = () => (
  <svg className="st-place" viewBox="0 0 600 420" preserveAspectRatio="xMidYMax slice" aria-hidden>
    <defs>
      <radialGradient id="place-glow" cx="0.5" cy="0.45" r="0.6"><stop stopColor="#fff8f3" /><stop offset="1" stopColor="#f5e1d4" /></radialGradient>
    </defs>
    <path fill="url(#place-glow)" d="M0 0h600v420H0z" />
    {/* Rings spreading from the pin, as a scent does */}
    <g fill="none" stroke="#e4cfc1" strokeWidth="1.5">
      <circle cx="300" cy="172" r="112" /><circle cx="300" cy="172" r="168" /><circle cx="300" cy="172" r="230" /><circle cx="300" cy="172" r="298" />
    </g>
    {/* The mosque */}
    <g transform="translate(26 14)">
      <g fill="#d9bfae">
        <path d="M424 318v-52h92v52zM432 266c0-26 20-34 38-52 18 18 38 26 38 52z" />
        <path d="M396 318V178h18v140zM392 178h26v-8h-26zM397 170v-14c0-7 5-10 8-16 3 6 8 9 8 16v14z" />
        <path d="M468.500 216v-16h3v16zM403.500 142v-12h3v12z" />
      </g>
      <path fill="#f5e1d4" d="M460 318v-22c0-7 5-9 10-15 5 6 10 8 10 15v22zM436 306v-14c0-4 3-6 6-9 3 3 6 5 6 9v14zM492 306v-14c0-4 3-6 6-9 3 3 6 5 6 9v14z" />
    </g>
    {/* Dunes */}
    <path fill="#ecd5c6" d="M0 316c90-44 170-40 262-12s200 26 338-14v130H0z" />
    <path fill="#e4c9b7" d="M0 372c120-54 230-46 330-24 96 21 180 16 270-14v86H0z" />
    <g fill="none" stroke="#f9eae1" strokeWidth="1.500" strokeLinecap="round">
      <path d="M34 382c100-36 196-32 288-12 88 19 160 18 244-4M90 396c80-22 150-18 226-2 76 15 140 16 210 0" />
    </g>
    {/* The pin, with a bottle in it */}
    <ellipse cx="300" cy="334" rx="44" ry="8" fill="#0c0a09" opacity="0.16" />
    <path fill="#0c0a09" d="M300 332c-50-62-82-106-82-150a82 82 0 0 1 164 0c0 44-32 88-82 150z" />
    <circle cx="300" cy="181" r="56" fill="#fef5f0" />
    <g fill="none" stroke="#0c0a09" strokeWidth="4" strokeLinejoin="round">
      <path d="M290 146h20v14h-20zM284 160h32v9h-32zM280 169h40a9 9 0 0 1 9 9v30a8 8 0 0 1-8 8h-42a8 8 0 0 1-8-8v-30a9 9 0 0 1 9-9z" /><path d="M271 190h58" />
    </g>
  </svg>
);
