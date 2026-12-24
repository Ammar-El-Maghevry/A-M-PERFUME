import { fileOf } from './files';
/**
 * One row per perfume, in pixels of its picture in public/cut. public/open holds the same bottle
 * in two pieces, `-body` (`-glass` where the photo was cleaned of its ring or crown foot) and `-cap`, and the sprayer heads found under the caps.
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
  'creed-black': [2.5, 0.77], 'supremacy-black': [2.4, 0.78], 'supremacy-chrome': [2.4, 0.78],
  'kosmala-gold': [2.62, 0.77], 'kosmala-black': [2.62, 0.77], 'kosmala-dark': [2.62, 0.77], 'turathi-dark': [2, 0.78],
} as const;
type Head = keyof typeof HEADS;

const BOTTLES: Record<string, Row> = {
  'afnan-9am-dive': [363, 860, '#275773', 171, 83, 0, 197, 174, 173, 182, 93, 'nine-chrome-chrome'],
  'afnan-9pm': [339, 815, '#6b6965', 168, 88, 2, 164, 167, 168, 170, 88, 'nine-black-black'],
  'afnan-9pm-elixir': [369, 863, '#81402e', 180, 92, 2, 185, 179, 180, 184, 96, 'nine-black-black'],
  'afnan-9pm-night-out': [367, 865, '#5b554c', 187, 91, 1, 190, 189, 189, 184, 95, 'nine-black-black'],
  'afnan-9pm-pour-femme': [376, 745, '#6c4378', 174, 99, 1, 179, 175, 175, 188, 96, 'nine-chrome-chrome'],
  'afnan-9pm-rebel': [356, 823, '#6d3339', 169, 90, 2, 176, 169, 170, 177, 93, 'nine-black-black'],
  'afnan-lynked-freedom': [402, 862, '#9da095', 166, 70, 2, 256, 192, 193, 197, 100, 'creed-black'],
  'afnan-rare-reef': [542, 860, '#315a8b', 216, 137, 0, 268, 218, 217, 270, 108, 'hawas-satin'],
  'afnan-stardust': [437, 860, '#e59620', 225, 0, 0, 436, 226, 225, 218, 131, 'kosmala-gold'],
  'afnan-supremacy-collectors': [467, 844, '#a09e9b', 254, 104, 2, 261, 253, 254, 234, 105, 'supremacy-black'],
  'afnan-supremacy-in-heaven': [389, 727, '#8db3c4', 264, 70, 0, 245, 268, 267, 194, 84, 'supremacy-chrome'],
  'afnan-supremacy-tapis-rouge': [426, 860, '#aa050c', 267, 62, 0, 303, 269, 268, 213, 85, 'supremacy-black'],
  'afnan-turathi-blue': [572, 865, '#142f52', 202, 157, 2, 252, 201, 202, 283, 114, 'turathi-chrome'],
  'afnan-turathi-brown': [573, 864, '#792b16', 200, 157, 2, 253, 199, 200, 284, 115, 'turathi-gold'],
  'afnan-turathi-electric': [575, 861, '#88b0c1', 191, 166, 1, 246, 191, 191, 288, 115, 'turathi-black'],
  'arabiyat-marwa': [385, 860, '#959595', 185, 19, 0, 346, 186, 185, 192, 123, 'kosmala-chrome'],
  'armaf-cdn-intense-man': [499, 860, '#1d1d1d', 185, 119, 0, 277, 187, 186, 250, 120, 'kosmala-black'],
  'armaf-cdn-urban-elixir': [446, 770, '#403732', 165, 98, 0, 249, 167, 166, 223, 107, 'kosmala-black'],
  'armaf-odyssey-homme': [588, 860, '#1b1b1b', 279, 17, 0, 571, 284, 283, 247, 188, 'kosmala-black'],
  'armaf-odyssey-mega': [595, 856, '#e7bb2e', 264, 39, 0, 556, 271, 270, 267, 190, 'kosmala-black'],
  'armani-stronger-with-you-absolutely': [530, 860, '#b64725', 145, 160, 0, 202, 149, 148, 261, 143, 'turathi-dark'],
  'armani-stronger-with-you-intensely': [481, 860, '#bc5016', 176, 118, 0, 242, 180, 179, 239, 168, 'turathi-dark'],
  'armani-stronger-with-you-parfum': [541, 860, '#70160a', 144, 171, 0, 200, 147, 146, 270, 146, 'turathi-dark'],
  'azzaro-most-wanted': [437, 830, '#2f3133', 124, 125, 0, 189, 161, 160, 218, 122, 'kosmala-black'],
  'bleu-de-chanel': [616, 860, '#1e1f2c', 222, 200, 0, 217, 226, 225, 311, 154, 'kosmala-black'],
  'boss-bottled-night': [372, 860, '#363b63', 238, 82, 0, 200, 242, 241, 184, 112, 'kosmala-chrome'],
  'ck-defy': [468, 860, '#0d1d34', 237, 90, 0, 274, 239, 238, 226, 168, 'kosmala-chrome'],
  'ck-in2u-him': [311, 860, '#8199a1', 109, 105, 0, 99, 112, 111, 154, 75, 'kosmala-chrome'],
  'creed-green-irish-tweed': [437, 780, '#343233', 197, 141, 0, 156, 201, 200, 218, 109, 'creed-black'],
  'davidoff-cool-water': [337, 860, '#0e779f', 212, 90, 0, 158, 216, 215, 168, 101, 'kosmala-black'],
  'dg-light-blue-pour-homme': [534, 860, '#e7e3c9', 233, 149, 0, 235, 238, 237, 267, 107, 'kosmala-chrome'],
  'dg-the-one-men': [523, 860, '#a8621a', 170, 19, 0, 487, 171, 170, 262, 105, 'turathi-chrome'],
  'fa-liquid-brun': [310, 806, '#975940', 160, 49, 0, 226, 164, 163, 155, 130, 'kosmala-gold'],
  'fa-ravine-ginger': [346, 860, '#a76727', 249, 0, 0, 346, 249, 249, 173, 104, 'kosmala-gold'],
  'fa-vulcan-feu': [270, 793, '#53b2c0', 191, 38, 0, 191, 199, 198, 134, 97, 'kosmala-gold'],
  'givenchy-gentleman-boisee': [477, 860, '#655d57', 200, 130, 0, 210, 204, 203, 236, 129, 'kosmala-black'],
  'givenchy-gentleman-intense': [341, 620, '#686f81', 147, 91, 0, 159, 151, 150, 170, 92, 'kosmala-black'],
  'givenchy-gentleman-reserve-privee': [481, 860, '#975633', 199, 135, 0, 211, 203, 202, 240, 130, 'kosmala-black'],
  'glacier-bella': [383, 860, '#b95345', 157, 130, 0, 124, 159, 158, 192, 92, 'kosmala-gold'],
  'golden-blue-talisman': [311, 860, '#d6d5d5', 206, 59, 0, 186, 213, 212, 156, 112, 'kosmala-chrome'],
  'golden-god-of-fire': [311, 860, '#d6d5d6', 206, 59, 0, 186, 213, 212, 156, 112, 'kosmala-chrome'],
  'golden-hibiscus': [311, 860, '#d6d5d6', 206, 59, 0, 186, 213, 212, 156, 112, 'kosmala-chrome'],
  'golden-tiger': [311, 860, '#d7d6d7', 206, 59, 0, 186, 213, 212, 156, 112, 'kosmala-chrome'],
  'goldfield-ingenious-ginger': [369, 860, '#c8a984', 207, 84, 0, 193, 208, 207, 179, 111, 'kosmala-gold'],
  'hawas-black': [466, 856, '#b8b2af', 191, 112, 2, 229, 193, 194, 230, 107, 'hawas-chrome'],
  'hawas-chrome': [543, 921, '#cfcecb', 215, 137, 1, 257, 216, 216, 266, 117, 'hawas-chrome'],
  'hawas-elixir': [540, 960, '#d59661', 218, 129, 0, 269, 236, 235, 270, 116, 'hawas-satin'],
  'hawas-for-him': [496, 945, '#848498', 214, 139, 2, 248, 214, 215, 258, 109, 'hawas-chrome'],
  'hawas-ice': [514, 897, '#5078a3', 206, 129, 1, 246, 208, 208, 253, 113, 'hawas-satin'],
  'hawas-kobra': [394, 712, '#373432', 162, 101, 2, 189, 161, 162, 197, 87, 'hawas-chrome'],
  'hawas-malibu': [473, 860, '#5da6b4', 198, 121, 0, 231, 202, 201, 234, 102, 'hawas-satin'],
  'hawas-tropical': [546, 953, '#4baf9b', 212, 137, 0, 264, 214, 213, 270, 120, 'hawas-satin'],
  'hersh-2': [362, 860, '#bdc5b0', 202, 43, 0, 276, 207, 206, 183, 138, 'kosmala-chrome'],
  'hersh-55': [261, 659, '#1d98a1', 141, 37, 0, 186, 145, 144, 130, 99, 'kosmala-gold'],
  'hersh-lahab': [342, 860, '#d1b384', 183, 45, 0, 252, 188, 187, 168, 130, 'kosmala-gold'],
  'hersh-mehwar': [346, 860, '#8f7d6b', 197, 61, 0, 228, 201, 200, 154, 111, 'kosmala-gold'],
  'hugo-man': [460, 860, '#c995a7', 238, 107, 0, 353, 243, 243, 230, 156, 'kosmala-chrome'],
  'jaguar-classic-black': [558, 860, '#393939', 126, 194, 0, 175, 128, 126, 281, 145, 'kosmala-chrome'],
  'jpg-scandal-pour-homme': [499, 860, '#7e7f7f', 336, 92, 0, 328, 347, 346, 252, 150, 'kosmala-gold'],
  'khadlaj-island-dreams': [409, 860, '#a5ae6b', 201, 93, 0, 222, 209, 208, 204, 115, 'kosmala-gold'],
  'kosmala-no4-apres-lamour': [417, 960, '#b0a9a7', 242, 108, 0, 208, 245, 242, 211, 113, 'kosmala-chrome'],
  'lattafa-art-of-universe': [411, 792, '#4a5b8d', 159, 61, 0, 289, 166, 166, 206, 107, 'kosmala-chrome'],
  'lattafa-asad-bourbon': [373, 860, '#793829', 204, 17, 0, 342, 206, 206, 186, 134, 'kosmala-gold'],
  'lattafa-asad-elixir': [264, 620, '#4e4c4b', 143, 12, 0, 240, 145, 144, 132, 95, 'kosmala-dark'],
  'lattafa-dynasty': [374, 860, '#bbab8c', 237, 44, 0, 291, 242, 241, 187, 135, 'kosmala-chrome'],
  'lattafa-fakhar-black': [514, 860, '#575758', 284, 157, 0, 188, 288, 287, 252, 103, 'kosmala-chrome'],
  'lattafa-his-confession': [240, 842, '#bea45c', 322, 0, 0, 240, 324, 323, 127, 86, 'kosmala-gold'],
  'lattafa-jasoor': [307, 828, '#c2af76', 540, 0, 0, 307, 544, 543, 154, 111, 'kosmala-black'],
  'lattafa-khamrah': [498, 807, '#cf8131', 328, 10, 0, 477, 329, 328, 249, 120, 'kosmala-gold'],
  'lattafa-khamrah-qahwa': [522, 860, '#cca534', 360, 9, 0, 505, 364, 363, 261, 125, 'kosmala-gold'],
  'lattafa-maahir': [306, 860, '#e0b93f', 245, 10, 0, 224, 249, 249, 138, 92, 'kosmala-gold'],
  'lattafa-musamam-black-intense': [273, 620, '#55595e', 275, 0, 0, 273, 402, 277, 136, 93, 'kosmala-black'],
  'lattafa-qaed-al-fursan': [516, 721, '#8c7e65', 194, 162, 0, 197, 211, 211, 258, 129, 'kosmala-gold'],
  'lattafa-yara': [374, 860, '#d7c8c8', 195, 12, 0, 346, 204, 203, 185, 131, 'kosmala-chrome'],
  'montblanc-explorer': [340, 719, '#424242', 161, 45, 0, 250, 169, 167, 170, 122, 'kosmala-black'],
  'nishane-hacivat': [542, 860, '#e2d8c8', 311, 115, 0, 312, 316, 315, 270, 136, 'kosmala-gold'],
  'prada-paradoxe': [760, 660, '#e9bbb1', 178, 233, 0, 290, 179, 178, 375, 99, 'kosmala-chrome'],
  'rasasi-daarej': [435, 620, '#8076b4', 153, 138, 0, 162, 160, 159, 219, 104, 'kosmala-chrome'],
  'rave-now': [448, 716, '#2e3334', 151, 40, 0, 371, 152, 151, 226, 108, 'kosmala-black'],
  'rayhaan-vantage': [594, 860, '#c4500f', 234, 160, 0, 278, 233, 232, 297, 160, 'kosmala-gold'],
  'riffs-freeze': [510, 860, '#82bfd3', 290, 8, 0, 502, 291, 290, 255, 128, 'kosmala-chrome'],
  'rue-broca-hooked-intensely': [396, 860, '#98431c', 177, 97, 0, 215, 187, 186, 204, 103, 'kosmala-black'],
  'sospiro-vibrato': [377, 824, '#05473c', 224, 73, 0, 229, 240, 234, 190, 113, 'sospiro-gold'],
  'street-origins-seoul-fever': [289, 620, '#968cbb', 146, 80, 0, 132, 152, 151, 144, 81, 'kosmala-chrome'],
  'valentino-born-in-roma-donna': [553, 860, '#c57072', 148, 149, 0, 248, 151, 150, 272, 155, 'kosmala-black'],
  'versace-dylan-blue': [461, 860, '#2d3458', 121, 116, 0, 223, 122, 121, 228, 124, 'kosmala-gold'],
  'versace-eros-edp': [414, 620, '#147582', 193, 124, 0, 167, 196, 195, 207, 108, 'kosmala-gold'],
  'xerjoff-erba-pura': [390, 860, '#0e9cad', 281, 116, 0, 161, 288, 287, 197, 94, 'xerjoff-gold'],
  'xerjoff-naxos': [300, 659, '#ddc98e', 212, 86, 2, 124, 212, 213, 149, 78, 'xerjoff-gold'],
  'ysl-libre': [376, 620, '#dc9c4c', 171, 128, 0, 153, 172, 171, 204, 113, 'kosmala-gold'],
  'ysl-m7': [432, 727, '#eec862', 291, 19, 0, 399, 295, 294, 216, 108, 'kosmala-chrome'],
  'ysl-myslf': [247, 860, '#313431', 163, 51, 0, 143, 164, 163, 124, 89, 'kosmala-black'],
  'ysl-myslf-le-parfum': [251, 860, '#202020', 181, 45, 0, 160, 183, 182, 126, 90, 'kosmala-black'],
  'ysl-y-edp': [368, 860, '#6f7c8a', 208, 81, 0, 199, 209, 208, 180, 96, 'kosmala-black'],
};

/** Sprayers that never had a cap: the button in the photo is the moving piece. Its place, then the centre. */
const BARE: Record<string, readonly [number, number, string, number, number, number, number, number, number]> = {
  'ck-one': [301, 680, '#e3e3df', 35, 113, 0, 72, 50, 149],
  'jpg-le-beau-paradise-garden': [392, 860, '#748560', 51, 152, 0, 88, 69, 194],
  'jpg-le-male-elixir': [373, 860, '#86603e', 51, 144, 0, 85, 69, 186],
};

/**
 * Le Male and Le Beau have no cap. A metal pin under the sprayer keeps it from being pressed, and hangs a ring in front:
 * it has to be pulled out before the first spray. Place of the ring in the picture: left, top, width, height.
 */
const PINS: Record<string, readonly [number, number, number, number]> = {
  'jpg-le-beau-paradise-garden': [161, 70, 72, 77],
  'jpg-le-male-elixir': [108, 68, 158, 142],
};

/** What is drawn behind the Jean Paul Gaultier bottles while they are open. */
const LINES: Record<string, 'stripes' | 'leaves' | 'rays'> = {
  'jpg-le-male-elixir': 'stripes', 'jpg-le-beau-paradise-garden': 'leaves', 'jpg-scandal-pour-homme': 'rays',
};

/** Gift boxes only stand there. */
const SETS: Record<string, readonly [number, number, string]> = {
  'afnan-9-collection': [760, 541, '#625c70'],
  'afnan-summer-collection': [760, 546, '#8aa0b0'],
  'dg-light-blue-set': [760, 674, '#e7e3c9'],
};

/**
 * The colour of the liquid itself, read from photos of filled sample vials, or through the glass where it shows.
 * Every other oil looked clear in its vial, or no photo shows it, and gets the cool white of a clear mist.
 */
const JUICE: Record<string, string> = {
  'kosmala-no4-apres-lamour': '#e6dfc4', 'xerjoff-naxos': '#dcae55', 'hawas-elixir': '#dcae62',
  'afnan-stardust': '#d98a2b', 'armani-stronger-with-you-absolutely': '#cf6a2c', 'armani-stronger-with-you-intensely': '#c8641f',
  'armani-stronger-with-you-parfum': '#b5521f', 'ck-one': '#dcdcc0', 'ck-in2u-him': '#d3e2e2',
  'dg-light-blue-pour-homme': '#dfe2a8', 'dg-the-one-men': '#c98a2c', 'fa-ravine-ginger': '#b8651a',
  'goldfield-ingenious-ginger': '#deb075', 'givenchy-gentleman-reserve-privee': '#c2672f', 'hersh-2': '#d8dc9c',
  'hugo-man': '#c3cfeb', 'jpg-le-beau-paradise-garden': '#c6d3a0', 'lattafa-dynasty': '#e3d78c',
  'lattafa-khamrah': '#d9821f', 'lattafa-khamrah-qahwa': '#d9a521', 'lattafa-jasoor': '#e6c664',
  'prada-paradoxe': '#efb5a2', 'rasasi-daarej': '#9887d6', 'riffs-freeze': '#bfdfe4',
  'rue-broca-hooked-intensely': '#b55a22', 'street-origins-seoul-fever': '#c0aee6', 'valentino-born-in-roma-donna': '#ec8f8c',
  'ysl-libre': '#d98722', 'ysl-m7': '#e3a82c',
  'afnan-9am-dive': '#a3dadd', 'afnan-9pm': '#dbe292', 'afnan-9pm-elixir': '#e6cb84',
  'afnan-9pm-night-out': '#e6dcb4', 'afnan-9pm-rebel': '#e4dca6', 'afnan-lynked-freedom': '#c9cfb2',
  'afnan-rare-reef': '#abc8e6', 'afnan-supremacy-in-heaven': '#b2d6e8', 'afnan-turathi-blue': '#bccbec',
  'afnan-turathi-brown': '#e0ae78', 'afnan-turathi-electric': '#b0dfe6', 'hawas-for-him': '#b0a2e4',
  'hawas-ice': '#98bbea', 'hawas-black': '#dfdabc', 'hawas-kobra': '#e1dbc0',
  'hawas-tropical': '#8fd8b2', 'hawas-malibu': '#9dd6e4', 'sospiro-vibrato': '#d6dab8',
  'lattafa-asad-bourbon': '#e8d8a6', 'lattafa-art-of-universe': '#c0dae4', 'glacier-bella': '#efbcab',
  'armaf-cdn-intense-man': '#dcdec4', 'armaf-cdn-urban-elixir': '#d8dcc2', 'armaf-odyssey-mega': '#e5dc9c',
  'rave-now': '#e2dea6', 'hersh-lahab': '#e2ad66', 'hersh-55': '#79d0d8',
  'golden-god-of-fire': '#e3c562', 'creed-green-irish-tweed': '#e0dc9c', 'nishane-hacivat': '#e4dfc2', 'ysl-y-edp': '#a9c8e6',
  'jpg-le-male-elixir': '#e0b45e', 'jpg-scandal-pour-homme': '#b0b9cd', 'versace-dylan-blue': '#b3c2ee',
  'versace-eros-edp': '#a9d9d8', 'givenchy-gentleman-boisee': '#dbc6b8', 'givenchy-gentleman-intense': '#b6c6e0',
  'montblanc-explorer': '#cfdacb', 'boss-bottled-night': '#c4c6ea', 'ck-defy': '#bfd1ea',
  'davidoff-cool-water': '#a6d8de', 'lattafa-maahir': '#ecc64f', 'rayhaan-vantage': '#c8691f',
};
const CLEAR = '#cbd6db';

export function bottleOf(slug: string) {
  const [width, height, mist] = BOTTLES[slug] ?? BARE[slug] ?? SETS[slug];
  return { src: `/cut/${fileOf(slug)}.webp`, width, height, mist };
}

/** How much of a ring's height is seen when it lies on the floor. */
export const PIN_FLAT = 0.3;
const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`;

/** Where the pieces of an opened bottle go, as shares of the bottle's own box. Null for a gift box. */
export function openingOf(slug: string) {
  if (slug in SETS) return null;
  const bare = slug in BARE;
  const [w, h, , bodyTop, capX, capY, capW, capH] = bare ? BARE[slug] : BOTTLES[slug];
  const lines = LINES[slug];
  const pieces = {
    lines,
    juice: JUICE[slug] ?? CLEAR,
    body: { src: `/open/${fileOf(slug)}-${lines ? 'glass' : 'body'}.webp`, width: w, height: h - bodyTop, top: pct(bodyTop, h) },
    cap: { src: `/open/${fileOf(slug)}-cap.webp`, width: capW, height: capH, box: { left: pct(capX, w), top: pct(capY, h), width: pct(capW, w) } },
  };
  if (bare) {
    const nozzle = { x: BARE[slug][8] / w, y: (capY + capH * 0.32) / h };
    if (!(slug in PINS)) return { ...pieces, nozzle, span: 1, cover: null, pin: null };
    const [x, y, pw, ph] = PINS[slug];
    const lands = w * 0.95;
    return {
      ...pieces,
      nozzle,
      span: (lands + pw) / w,
      cover: null,
      pin: {
        src: `/open/${fileOf(slug)}-ring.webp`, width: pw, height: ph,
        box: { left: pct(x, w), top: pct(y, h), width: pct(pw, w) },
        across: ((lands - x) * 100) / pw,
        // It ends up lying on the floor, seen almost from the side.
        down: ((h * 0.995 - y) * 100) / ph - PIN_FLAT * 100,
        shade: { left: pct(lands - pw * 0.04, w), width: pct(pw * 1.08, w) },
      },
    };
  }

  const [, , , , , , , , seam, centre, collar, head] = BOTTLES[slug];
  const [buttonTop, buttonRadius] = HEADS[head];
  const unit = collar / 2;
  // The cap ends up standing on the floor to the right, just in front of the bottle.
  const landing = w * (w / h > 0.6 || capW / w > 0.55 ? 0.84 : 0.93);
  return {
    ...pieces,
    // The heads were drawn four units wide, with the bottle's surface 3.25 units from the top.
    nozzle: { x: (centre - 0.79 * buttonRadius * unit) / w, y: (seam - (buttonTop - 0.36) * unit) / h },
    /** Width of the bottle and its cap together, in bottle widths. */
    span: (landing + capW) / w,
    pin: null,
    cover: {
      head,
      headBox: { left: pct(centre - 2 * unit, w), top: pct(seam - 3.25 * unit, h), width: pct(4 * unit, w) },
      rise: (buttonTop * unit * 1.16 * 100) / capH,
      across: ((landing - capX) * 100) / capW,
      down: ((h * 1.006 - capY - capH) * 100) / capH,
      shade: { left: pct(landing - capW * 0.08, w), width: pct(capW * 1.16, w) },
    },
  };
}
