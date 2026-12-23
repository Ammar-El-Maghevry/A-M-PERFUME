/**
 * One row per perfume, in pixels of its picture in public/cut. public/open holds the same bottle
 * in two pieces, `-body` and `-cap`, and the sprayer heads found under the caps.
 */
type Row = readonly [
  width: number, height: number, mist: string, bodyTop: number,
  capX: number, capY: number, capWidth: number, capHeight: number,
  seam: number, centre: number, collar: number, head: Head,
];

/** Each head was modelled from photos of the real one: how high its button stands and how wide it is, in collar radii. */
const HEADS = {
  'hawas-satin': [2.86, 0.75], 'hawas-chrome': [2.86, 0.75],
  'nine-black-black': [2.74, 0.8], 'nine-chrome-chrome': [2.9, 0.8],
  'turathi-chrome': [2, 0.78], 'turathi-gold': [2, 0.78], 'turathi-black': [2, 0.78],
  'kosmala-chrome': [2.62, 0.77], 'xerjoff-gold': [2.56, 0.78], 'sospiro-gold': [2.5, 0.77],
  'creed-black': [2.5, 0.77], 'supremacy-black': [2.4, 0.78],
} as const;
type Head = keyof typeof HEADS;

const BOTTLES: Record<string, Row> = {
  'afnan-9pm': [339, 815, '#6b6965', 168, 88, 2, 164, 167, 168, 170, 88, 'nine-black-black'],
  'afnan-9pm-elixir': [369, 863, '#81402e', 180, 92, 2, 185, 179, 180, 184, 96, 'nine-black-black'],
  'afnan-9pm-night-out': [367, 865, '#5b554c', 187, 91, 1, 190, 189, 189, 184, 95, 'nine-black-black'],
  'afnan-9pm-pour-femme': [376, 745, '#6c4378', 174, 99, 1, 179, 175, 175, 188, 96, 'nine-chrome-chrome'],
  'afnan-9pm-rebel': [356, 823, '#6d3339', 169, 90, 2, 176, 169, 170, 177, 93, 'nine-black-black'],
  'afnan-lynked-freedom': [402, 862, '#9da095', 166, 70, 2, 256, 192, 193, 197, 100, 'creed-black'],
  'afnan-supremacy-collectors': [467, 844, '#a09e9b', 254, 104, 2, 261, 253, 254, 234, 105, 'supremacy-black'],
  'afnan-turathi-blue': [572, 865, '#142f52', 202, 157, 2, 252, 201, 202, 283, 114, 'turathi-chrome'],
  'afnan-turathi-brown': [573, 864, '#792b16', 200, 157, 2, 253, 199, 200, 284, 115, 'turathi-gold'],
  'afnan-turathi-electric': [575, 861, '#88b0c1', 191, 166, 1, 246, 191, 191, 288, 115, 'turathi-black'],
  'creed-aventus': [416, 765, '#babdb9', 194, 122, 1, 160, 195, 195, 203, 121, 'creed-black'],
  'hawas-black': [466, 856, '#b8b2af', 191, 112, 2, 229, 193, 194, 230, 107, 'hawas-chrome'],
  'hawas-chrome': [543, 921, '#cfcecb', 215, 137, 1, 257, 216, 216, 266, 117, 'hawas-chrome'],
  'hawas-elixir': [540, 960, '#d59661', 218, 129, 0, 269, 236, 235, 270, 116, 'hawas-satin'],
  'hawas-for-him': [496, 945, '#848498', 214, 139, 2, 248, 214, 215, 258, 109, 'hawas-chrome'],
  'hawas-ice': [514, 897, '#5078a3', 206, 129, 1, 246, 208, 208, 253, 113, 'hawas-satin'],
  'hawas-kobra': [394, 712, '#373432', 162, 101, 2, 189, 161, 162, 197, 87, 'hawas-chrome'],
  'hawas-tropical': [546, 953, '#4baf9b', 212, 137, 0, 264, 214, 213, 270, 120, 'hawas-satin'],
  'kosmala-no4-apres-lamour': [417, 960, '#b0a9a7', 242, 108, 0, 208, 245, 242, 211, 113, 'kosmala-chrome'],
  'kosmala-no4-neon': [416, 960, '#d19d31', 242, 105, 0, 208, 248, 242, 209, 112, 'kosmala-chrome'],
  'sospiro-vibrato': [377, 824, '#05473c', 224, 73, 0, 229, 240, 234, 190, 113, 'sospiro-gold'],
  'xerjoff-naxos': [300, 659, '#ddc98e', 212, 86, 2, 124, 212, 213, 149, 78, 'xerjoff-gold'],
};

export function bottleOf(slug: string) {
  const [width, height, mist] = BOTTLES[slug];
  return { src: `/cut/${slug}.webp`, width, height, mist };
}

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`;

/** Where the pieces of an opened bottle go, as shares of the bottle's own box. */
export function openingOf(slug: string) {
  const [w, h, mist, bodyTop, capX, capY, capW, capH, seam, centre, collar, head] = BOTTLES[slug];
  const [buttonTop, buttonRadius] = HEADS[head];
  const unit = collar / 2;
  // The cap ends up standing on the floor to the right, just in front of the bottle.
  const landing = w * (w / h > 0.6 || capW / w > 0.55 ? 0.84 : 0.93);
  return {
    head, mist,
    body: { src: `/open/${slug}-body.webp`, width: w, height: h - bodyTop, top: pct(bodyTop, h) },
    cap: {
      src: `/open/${slug}-cap.webp`, width: capW, height: capH,
      box: { left: pct(capX, w), top: pct(capY, h), width: pct(capW, w) },
      rise: (buttonTop * unit * 1.16 * 100) / capH,
      across: ((landing - capX) * 100) / capW,
      down: ((h * 1.006 - capY - capH) * 100) / capH,
    },
    shade: { left: pct(landing - capW * 0.08, w), width: pct(capW * 1.16, w) },
    // The heads were drawn four units wide, with the bottle's surface 3.25 units from the top.
    headBox: { left: pct(centre - 2 * unit, w), top: pct(seam - 3.25 * unit, h), width: pct(4 * unit, w) },
    nozzle: { x: (centre - 0.79 * buttonRadius * unit) / w, y: (seam - (buttonTop - 0.36) * unit) / h },
  };
}
