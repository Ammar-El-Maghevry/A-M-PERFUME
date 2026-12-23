import type { Hue } from '@/lib/data';

export interface StageColors {
  /** Sky and page colour behind the bottle. Always deep enough for white text. */
  bg: string;
  sand: string;
  liquid: string;
}

export const STAGE: Record<Hue, StageColors> = {
  midnight: { bg: '#171a45', sand: '#4a4f94', liquid: '#2a3190' },
  rose:     { bg: '#6b2740', sand: '#c98a94', liquid: '#d4607c' },
  sand:     { bg: '#6d5a3c', sand: '#d9c39a', liquid: '#e2c792' },
  oud:      { bg: '#33130d', sand: '#935138', liquid: '#8a2f0e' },
  water:    { bg: '#0f4358', sand: '#7fa9b4', liquid: '#3fa3bf' },
  amber:    { bg: '#6e3509', sand: '#d2924a', liquid: '#dd7d14' },
  cedar:    { bg: '#2b3a2a', sand: '#8d9168', liquid: '#6f7f35' },
  bloom:    { bg: '#7a4336', sand: '#dda892', liquid: '#ee9a80' },
  noir:     { bg: '#15141b', sand: '#4b4858', liquid: '#26222f' },
  sun:      { bg: '#7a5206', sand: '#dfb558', liquid: '#f0b41e' },
  gold:     { bg: '#3f2e08', sand: '#b18a3a', liquid: '#cf9a22' },
  vanilla:  { bg: '#66492a', sand: '#d8b88a', liquid: '#e8bd7c' },
};
