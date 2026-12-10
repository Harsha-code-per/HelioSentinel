/**
 * Official NOAA R (Radio), S (Radiation), and G (Geomagnetic) scale definitions in EN and HI.
 * @see PROBLEM_ALIGNMENT.md
 */
import type { Language } from './space-weather.js';

interface NoaaScaleInfo {
  readonly kind: 'R' | 'S' | 'G';
  readonly maxScale: 5;
  readonly name: Record<Language, string>;
  readonly levels: readonly {
    readonly level: number;
    readonly code: string;
    readonly label: Record<Language, string>;
    readonly meaning: Record<Language, string>;
  }[];
}

export const NOAA_SCALE_DEFINITIONS: Record<'R' | 'S' | 'G', NoaaScaleInfo> = {
  R: {
    kind: 'R',
    maxScale: 5,
    name: { en: 'Radio Blackout', hi: 'रेडियो ब्लैकआउट' },
    levels: [
      {
        level: 0,
        code: 'R0',
        label: { en: 'None', hi: 'कोई नहीं' },
        meaning: {
          en: 'No X-ray flare radio disruption.',
          hi: 'सौर फ्लेयर से रेडियो में कोई व्यवधान नहीं।',
        },
      },
      {
        level: 1,
        code: 'R1',
        label: { en: 'Minor', hi: 'मामूली' },
        meaning: {
          en: 'Brief weak HF radio fadeouts on the sunlit side.',
          hi: 'दिन वाले हिस्से में HF रेडियो में हल्का व्यवधान संभव।',
        },
      },
      {
        level: 2,
        code: 'R2',
        label: { en: 'Moderate', hi: 'मध्यम' },
        meaning: {
          en: 'Limited HF radio blackout for tens of minutes.',
          hi: 'कुछ मिनटों के लिए HF रेडियो सिग्नल कमजोर हो सकता है।',
        },
      },
      {
        level: 3,
        code: 'R3',
        label: { en: 'Strong', hi: 'प्रबल' },
        meaning: {
          en: 'Wide-area sunlit HF radio fadeout for about an hour.',
          hi: 'सूर्य की ओर बड़े क्षेत्र में HF रेडियो लगभग एक घंटे बाधित।',
        },
      },
      {
        level: 4,
        code: 'R4',
        label: { en: 'Severe', hi: 'गंभीर' },
        meaning: {
          en: 'Sunlit HF radio blackout for 1–2 hours.',
          hi: '1–2 घंटे तक HF रेडियो संपर्क बाधित हो सकता है।',
        },
      },
      {
        level: 5,
        code: 'R5',
        label: { en: 'Extreme', hi: 'अत्यधिक' },
        meaning: {
          en: 'Extended multi-hour sunlit HF radio blackout.',
          hi: 'कई घंटों तक सूर्य की ओर HF रेडियो संपर्क बंद रह सकता है।',
        },
      },
    ],
  },
  S: {
    kind: 'S',
    maxScale: 5,
    name: { en: 'Solar Radiation Storm', hi: 'सौर विकिरण तूफान' },
    levels: [
      {
        level: 0,
        code: 'S0',
        label: { en: 'None', hi: 'कोई नहीं' },
        meaning: { en: 'Background energetic proton levels.', hi: 'प्रोटॉन विकिरण स्तर सामान्य है।' },
      },
      {
        level: 1,
        code: 'S1',
        label: { en: 'Minor', hi: 'मामूली' },
        meaning: {
          en: 'Minor polar HF radio attenuation; zero surface impact.',
          hi: 'ध्रुवीय क्षेत्रों में HF रेडियो पर हल्का असर।',
        },
      },
      {
        level: 2,
        code: 'S2',
        label: { en: 'Moderate', hi: 'मध्यम' },
        meaning: {
          en: 'Small polar HF fade; occasional spacecraft memory upsets.',
          hi: 'ध्रुवीय रेडियो कमजोर और उपग्रह मेमोरी में हल्का व्यवधान संभव।',
        },
      },
      {
        level: 3,
        code: 'S3',
        label: { en: 'Strong', hi: 'प्रबल' },
        meaning: {
          en: 'Polar HF degraded; polar flights may adjust routes.',
          hi: 'ध्रुवीय उड़ानों में रेडियो मार्ग बदलना पड़ सकता है।',
        },
      },
      {
        level: 4,
        code: 'S4',
        label: { en: 'Severe', hi: 'गंभीर' },
        meaning: {
          en: 'Polar HF blackout and heightened star-tracker noise.',
          hi: 'ध्रुवीय रेडियो बाधित और उपग्रह सेंसर में शोर बढ़ सकता है।',
        },
      },
      {
        level: 5,
        code: 'S5',
        label: { en: 'Extreme', hi: 'अत्यधिक' },
        meaning: {
          en: 'Full polar HF blackout; satellite safe-mode checks.',
          hi: 'ध्रुवीय HF रेडियो बंद और उपग्रह सेफ-मोड सावधानी।',
        },
      },
    ],
  },
  G: {
    kind: 'G',
    maxScale: 5,
    name: { en: 'Geomagnetic Storm', hi: 'भू-चुंबकीय तूफान' },
    levels: [
      {
        level: 0,
        code: 'G0',
        label: { en: 'Quiet', hi: 'शांत' },
        meaning: {
          en: 'Earth magnetic field is calm; technology operates normally.',
          hi: 'पृथ्वी का चुंबकीय क्षेत्र शांत है।',
        },
      },
      {
        level: 1,
        code: 'G1',
        label: { en: 'Minor', hi: 'मामूली' },
        meaning: {
          en: 'Weak high-latitude grid fluctuations; high-latitude aurora.',
          hi: 'उच्च अक्षांशों पर हल्की ग्रिड हलचल और ऑरोरा।',
        },
      },
      {
        level: 2,
        code: 'G2',
        label: { en: 'Moderate', hi: 'मध्यम' },
        meaning: {
          en: 'High-latitude power alarms possible; slight LEO drag rise.',
          hi: 'उच्च अक्षांश ग्रिड अलार्म और निचले उपग्रहों पर खिंचाव संभव।',
        },
      },
      {
        level: 3,
        code: 'G3',
        label: { en: 'Strong', hi: 'प्रबल' },
        meaning: {
          en: 'Intermittent GPS drift and HF degradation; wider aurora.',
          hi: 'GPS सटीकता में अस्थायी कमी और व्यापक ऑरोरा संभव।',
        },
      },
      {
        level: 4,
        code: 'G4',
        label: { en: 'Severe', hi: 'गंभीर' },
        meaning: {
          en: 'Grid voltage control actions and multi-hour GPS jitter.',
          hi: 'पावर ग्रिड वोल्टेज नियंत्रण और GPS में गड़बड़ी संभव।',
        },
      },
      {
        level: 5,
        code: 'G5',
        label: { en: 'Extreme', hi: 'अत्यधिक' },
        meaning: {
          en: 'Widespread grid protection and low-latitude aurora.',
          hi: 'व्यापक ग्रिड सुरक्षा उपाय और कम अक्षांश पर ऑरोरा संभव।',
        },
      },
    ],
  },
};
