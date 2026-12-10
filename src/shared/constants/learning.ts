/**
 * Bilingual Sun-to-Earth learning stages and glossary entries for the Learning Lab.
 * @see PROBLEM_ALIGNMENT.md
 */
import type { Language } from './space-weather.js';

export interface SunEarthStage {
  readonly id: 'eruption' | 'transit' | 'magnetosphere' | 'technology';
  readonly step: number;
  readonly title: Record<Language, string>;
  readonly subtitle: Record<Language, string>;
  readonly explanation: Record<Language, string>;
  readonly typicalDelay: Record<Language, string>;
}

export const SUN_EARTH_STAGES: readonly SunEarthStage[] = [
  {
    id: 'eruption',
    step: 1,
    title: { en: 'Solar Flare or CME Eruption', hi: 'सौर फ्लेयर या सीएमई विस्फोट' },
    subtitle: {
      en: 'Active sunspots release light and plasma',
      hi: 'सक्रिय सनस्पॉट से प्रकाश और प्लाज्मा निकलता है',
    },
    explanation: {
      en: 'Twisted magnetic fields near sunspots snap and release bursts of X-rays (solar flares) and clouds of magnetized plasma called CMEs.',
      hi: 'सूर्य के धब्बों के पास मुड़े चुंबकीय क्षेत्र टूटने पर एक्स-रे (सौर फ्लेयर) और प्लाज्मा के बादल (सीएमई) निकलते हैं।',
    },
    typicalDelay: { en: 'Light arrives in ~8 minutes', hi: 'प्रकाश ~8 मिनट में पहुंचता है' },
  },
  {
    id: 'transit',
    step: 2,
    title: { en: 'Solar Wind Transit', hi: 'सौर पवन यात्रा' },
    subtitle: {
      en: 'Charged particles cross 150 million km',
      hi: 'आवेशित कण 15 करोड़ किमी की दूरी तय करते हैं',
    },
    explanation: {
      en: 'Solar wind carries protons and magnetic fields (Bt and Bz) past the L1 monitor 1.5 million km ahead of Earth. Southward Bz couples strongly.',
      hi: 'सौर पवन प्रोटॉन और चुंबकीय क्षेत्र (Bt व Bz) को पृथ्वी की ओर लाती है। दक्षिण दिशा का Bz पृथ्वी से जुड़ता है।',
    },
    typicalDelay: { en: 'CME transit takes 1–3 days', hi: 'सीएमई पहुंचने में 1–3 दिन लगते हैं' },
  },
  {
    id: 'magnetosphere',
    step: 3,
    title: { en: 'Magnetosphere Shield', hi: 'मैग्नेटोस्फीयर सुरक्षा कवच' },
    subtitle: {
      en: 'Earth deflects most particles',
      hi: 'पृथ्वी का चुंबकीय कवच अधिकांश कणों को मोड़ देता है',
    },
    explanation: {
      en: 'Earth’s magnetic shield deflects most particles. Energy funneled to the poles creates auroras, measured globally by the Kp index (0–9).',
      hi: 'पृथ्वी का चुंबकीय कवच कणों को रोकता है। ध्रुवों की ऊर्जा ऑरोरा बनाती है, जिसे Kp इंडेक्स (0–9) से मापा जाता है।',
    },
    typicalDelay: { en: 'Measured every 3 hours (Kp)', hi: 'हर 3 घंटे में Kp मापा जाता है' },
  },
  {
    id: 'technology',
    step: 4,
    title: { en: 'Possible Technology Effects', hi: 'प्रौद्योगिकी पर संभावित प्रभाव' },
    subtitle: { en: 'High-altitude & long-wire systems', hi: 'उच्च ऊंचाई और लंबी लाइनों पर प्रभाव' },
    explanation: {
      en: 'Strong storms can disturb the ionosphere (affecting HF radio and GPS timing) and add satellite drag, while humans on Earth stay safe.',
      hi: 'तेज तूफान HF रेडियो व GPS को प्रभावित कर सकते हैं, पर जमीन पर मनुष्यों को कोई स्वास्थ्य खतरा नहीं होता।',
    },
    typicalDelay: { en: 'Mostly during G3–G5 / R3–R5', hi: 'मुख्यतः G3–G5 / R3–R5 स्तर पर' },
  },
];

interface GlossaryEntry {
  readonly term: string;
  readonly title: Record<Language, string>;
  readonly definition: Record<Language, string>;
}

export const SPACE_WEATHER_GLOSSARY: readonly GlossaryEntry[] = [
  {
    term: 'solar_flare',
    title: { en: 'Solar Flare (R-Scale)', hi: 'सौर फ्लेयर (R-स्केल)' },
    definition: {
      en: 'A burst of X-rays reaching Earth in ~8 minutes that can briefly fade HF radio on the sunlit side.',
      hi: 'सूर्य से एक्स-रे चमक जो 8 मिनट में पृथ्वी तक पहुंचकर दिन वाले हिस्से में HF रेडियो कमजोर कर सकती है।',
    },
  },
  {
    term: 'geomagnetic_storm',
    title: { en: 'Geomagnetic Storm (G-Scale)', hi: 'भू-चुंबकीय तूफान (G-स्केल)' },
    definition: {
      en: 'A temporary disturbance of Earth’s magnetosphere triggered by fast solar wind or an Earth-directed CME.',
      hi: 'तेज सौर पवन या सीएमई के कारण पृथ्वी के चुंबकीय क्षेत्र में आने वाली अस्थायी हलचल।',
    },
  },
  {
    term: 'solar_wind',
    title: { en: 'Solar Wind (km/s)', hi: 'सौर पवन (किमी/सेकंड)' },
    definition: {
      en: 'A continuous stream of charged particles flowing from the Sun, typically 300–450 km/s when quiet.',
      hi: 'सूर्य से निकलने वाले आवेशित कणों की धारा, जो शांत स्थिति में 300–450 किमी/सेकंड होती है।',
    },
  },
  {
    term: 'kp_index',
    title: { en: 'Planetary Kp Index (0–9)', hi: 'प्लेनेटरी Kp इंडेक्स (0–9)' },
    definition: {
      en: 'A 3-hourly global index of magnetic disturbance. Kp 0–3 is quiet; Kp 5 marks a G1 Minor storm.',
      hi: 'भू-चुंबकीय हलचल का 3-घंटे का पैमाना। Kp 0–3 शांत है और Kp 5 से G1 तूफान शुरू होता है।',
    },
  },
  {
    term: 'bz_component',
    title: { en: 'IMF Bz Component (nT)', hi: 'IMF Bz घटक (nT)' },
    definition: {
      en: 'North–south tilt of the interplanetary magnetic field. Negative (southward) Bz couples strongly with Earth.',
      hi: 'अंतरग्रहीय चुंबकीय क्षेत्र की उत्तर-दक्षिण दिशा। नकारात्मक Bz पृथ्वी के कवच से जुड़ता है।',
    },
  },
  {
    term: 'cme',
    title: { en: 'Coronal Mass Ejection (CME)', hi: 'कोरोनल मास इजेक्शन (CME)' },
    definition: {
      en: 'A huge magnetized plasma cloud from the Sun; Earth-directed CMEs take 1–3 days to arrive.',
      hi: 'अंतरिक्ष में फेंका गया सौर प्लाज्मा बादल, जो पृथ्वी तक पहुंचने में 1–3 दिन लेता है।',
    },
  },
];
