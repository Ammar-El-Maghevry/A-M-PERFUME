/**
 * One entry per file in public/cut: width, height, where the cap starts and ends across the
 * width (0 to 1, measured near its top), and the colour of the mist it sprays.
 */
type Bottle = readonly [width: number, height: number, capStart: number, capEnd: number, mist: string];

const BOTTLES: Record<string, Bottle> = {
  'afnan-9pm-elixir': [369, 863, 0.255, 0.743, '#81402e'],
  'afnan-9pm-night-out': [367, 865, 0.251, 0.757, '#5b554c'],
  'afnan-9pm-pour-femme': [376, 745, 0.274, 0.726, '#6c4378'],
  'afnan-9pm-rebel': [356, 823, 0.258, 0.739, '#6d3339'],
  'afnan-9pm': [339, 815, 0.263, 0.737, '#6b6965'],
  'afnan-lynked-freedom': [402, 862, 0.177, 0.806, '#9da095'],
  'afnan-supremacy-collectors': [467, 844, 0.251, 0.749, '#a09e9b'],
  'afnan-turathi-blue': [572, 865, 0.297, 0.689, '#142f52'],
  'afnan-turathi-brown': [573, 864, 0.297, 0.689, '#792b16'],
  'afnan-turathi-electric': [575, 861, 0.322, 0.682, '#88b0c1'],
  'creed-aventus': [416, 765, 0.300, 0.671, '#babdb9'],
  'hawas-black': [466, 856, 0.266, 0.721, '#b8b2af'],
  'hawas-chrome': [543, 921, 0.258, 0.718, '#cfcecb'],
  'hawas-elixir': [540, 960, 0.278, 0.722, '#d59661'],
  'hawas-for-him': [496, 945, 0.288, 0.754, '#848498'],
  'hawas-ice': [514, 897, 0.268, 0.720, '#5078a3'],
  'hawas-kobra': [394, 712, 0.279, 0.723, '#373432'],
  'hawas-tropical': [546, 953, 0.269, 0.720, '#4baf9b'],
  'kosmala-no4-apres-lamour': [417, 960, 0.264, 0.748, '#b0a9a7'],
  'kosmala-no4-neon': [416, 960, 0.262, 0.740, '#d19d31'],
  'sospiro-vibrato': [377, 824, 0.228, 0.775, '#05473c'],
  'xerjoff-naxos': [300, 659, 0.353, 0.630, '#ddc98e'],
  'ambre-mystique': [436, 806, 0.268, 0.741, '#a65b1c'],
  'brise-du-desert': [436, 807, 0.268, 0.743, '#2d757f'],
  'cedre-de-ladrar': [436, 807, 0.268, 0.743, '#575e26'],
  'fleur-de-nouakchott': [436, 806, 0.268, 0.741, '#aa6e54'],
  'lumiere-du-sud': [437, 806, 0.268, 0.739, '#ad8529'],
  'mystere-noir': [436, 805, 0.268, 0.745, '#675b4e'],
  'nuit-datlas': [436, 806, 0.268, 0.745, '#1f2462'],
  'or-et-encens': [436, 807, 0.268, 0.741, '#9c7020'],
  'oud-royal': [436, 804, 0.268, 0.743, '#6b2115'],
  'rose-de-chinguetti': [436, 806, 0.268, 0.741, '#99414d'],
  'sahara-blanc': [436, 806, 0.268, 0.741, '#a48d63'],
  'vanille-de-tichitt': [437, 806, 0.268, 0.739, '#a88855'],
};

export function bottleOf(slug: string) {
  const [width, height, capStart, capEnd, mist] = BOTTLES[slug];
  return { src: `/cut/${slug}.webp`, width, height, capStart, capEnd, mist };
}
