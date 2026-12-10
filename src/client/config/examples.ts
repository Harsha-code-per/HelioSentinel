/**
 * Pre-loaded realistic NOAA SWPC bulletin examples for one-tap classroom and user exploration.
 * @see PROBLEM_ALIGNMENT.md
 */
import type { Language } from '../../shared/constants/space-weather.js';

interface ExampleBulletin {
  readonly id: string;
  readonly label: Record<Language, string>;
  readonly text: string;
}

export const EXAMPLE_BULLETINS: readonly ExampleBulletin[] = [
  {
    id: 'g2-watch',
    label: {
      en: 'G2 Storm Watch (Kp 6)',
      hi: 'G2 तूफान निगरानी (Kp 6)',
    },
    text: 'Space Weather Message Code: WATA20\nWATCH: Geomagnetic Storm Category G2 Predicted.\nKp index expected to reach 6 due to coronal hole high-speed solar wind stream (620 km/s).\nHighest Storm Level Predicted: G2 (Moderate).',
  },
  {
    id: 'r2-flare',
    label: {
      en: 'M5.4 Solar Flare (R2 Radio)',
      hi: 'M5.4 सौर फ्लेयर (R2 रेडियो)',
    },
    text: 'Space Weather Message Code: ALTTP2\nALERT: Solar X-ray flare peaked at M5.4 causing R2 (Moderate) Radio Blackout on sunlit hemisphere.\nEstimated Type II shock speed: 740 km/s. Brief HF radio fadeouts possible.',
  },
  {
    id: 'quiet-solar-wind',
    label: {
      en: 'Quiet Baseline (G0 / Kp 2)',
      hi: 'शांत स्थिति (G0 / Kp 2)',
    },
    text: 'Space Weather Summary: Solar wind speed steady at 385 km/s with northward IMF Bz (+2 nT). Kp index at 2.0. No R, S, or G scale storms active.',
  },
];
