/**
 * Bilingual Classroom Mode quiz questions and explanations for the Learning Lab.
 * @see PROBLEM_ALIGNMENT.md
 */
import type { Language } from './space-weather.js';

export interface ClassroomQuizItem {
  readonly id: string;
  readonly question: Record<Language, string>;
  readonly options: Record<Language, readonly string[]>;
  readonly correctIndex: number;
  readonly explanation: Record<Language, string>;
}

export const CLASSROOM_QUIZ: readonly ClassroomQuizItem[] = [
  {
    id: 'q1',
    question: {
      en: 'Which NOAA scale measures geomagnetic storms that can shift auroras toward lower latitudes?',
      hi: 'कौन-सा NOAA पैमाना भू-चुंबकीय तूफानों को मापता है जो ऑरोरा को कम अक्षांशों तक ला सकते हैं?',
    },
    options: {
      en: ['R-Scale (Radio Blackout)', 'G-Scale (Geomagnetic Storm)', 'S-Scale (Solar Radiation)'],
      hi: ['R-स्केल (रेडियो ब्लैकआउट)', 'G-स्केल (भू-चुंबकीय तूफान)', 'S-स्केल (सौर विकिरण)'],
    },
    correctIndex: 1,
    explanation: {
      en: 'The G-Scale (G1–G5) tracks geomagnetic storms; R tracks radio blackouts and S tracks solar protons.',
      hi: 'G-स्केल (G1–G5) भू-चुंबकीय हलचल को मापता है, जबकि R रेडियो और S प्रोटॉन विकिरण मापता है।',
    },
  },
  {
    id: 'q2',
    question: {
      en: 'How fast does X-ray light from a solar flare reach Earth compared to a CME plasma cloud?',
      hi: 'सीएमई प्लाज्मा बादल की तुलना में सौर फ्लेयर की एक्स-रे पृथ्वी तक कितनी तेजी से पहुंचती है?',
    },
    options: {
      en: [
        'In ~8 minutes (speed of light), while a CME takes 1–3 days',
        'Both arrive together after 24 hours',
        'A CME arrives in 8 minutes, while flares take 3 days',
      ],
      hi: [
        '~8 मिनट में (प्रकाश की गति), जबकि सीएमई को 1–3 दिन लगते हैं',
        'दोनों 24 घंटे बाद एक साथ पहुंचते हैं',
        'सीएमई 8 मिनट में और फ्लेयर 3 दिन में पहुंचता है',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Flares travel at the speed of light (~8 min). CMEs are plasma clouds taking 1–3 days.',
      hi: 'फ्लेयर प्रकाश की गति से ~8 मिनट में पहुंचते हैं, जबकि सीएमई को 1–3 दिन लगते हैं।',
    },
  },
  {
    id: 'q3',
    question: {
      en: 'Does a G3 or G4 geomagnetic storm directly harm human health on Earth’s surface?',
      hi: 'क्या G3 या G4 भू-चुंबकीय तूफान पृथ्वी की सतह पर मानव स्वास्थ्य को सीधा नुकसान पहुंचाता है?',
    },
    options: {
      en: [
        'Yes, it causes immediate sunburn indoors',
        'No — Earth’s atmosphere and magnetic field shield people on the surface',
        'Yes, it stops home Wi-Fi routers permanently',
      ],
      hi: [
        'हां, यह घर के अंदर भी त्वचा को नुकसान पहुंचाता है',
        'नहीं — पृथ्वी का वायुमंडल और चुंबकीय क्षेत्र सतह पर हमें सुरक्षित रखते हैं',
        'हां, यह घर के वाई-फाई राउटर को स्थायी रूप से खराब कर देता है',
      ],
    },
    correctIndex: 1,
    explanation: {
      en: 'Space weather affects long-distance infrastructure, not human health on the ground.',
      hi: 'अंतरिक्ष मौसम लंबी दूरी की तकनीक को प्रभावित कर सकता है, सतह पर मानव स्वास्थ्य को नहीं।',
    },
  },
  {
    id: 'q4',
    question: {
      en: 'Which solar wind magnetic direction (Bz) couples most strongly with Earth’s magnetic field?',
      hi: 'सौर पवन का कौन-सा Bz घटक पृथ्वी के चुंबकीय क्षेत्र से सबसे अधिक जुड़ता है?',
    },
    options: {
      en: ['Northward (positive Bz)', 'Southward (negative Bz)', 'Zero Bz'],
      hi: ['उत्तर की ओर (सकारात्मक Bz)', 'दक्षिण की ओर (नकारात्मक Bz)', 'शून्य Bz'],
    },
    correctIndex: 1,
    explanation: {
      en: 'Earth’s dayside magnetic field points north, so southward (negative) Bz reconnects and transfers energy.',
      hi: 'पृथ्वी का चुंबकीय क्षेत्र उत्तर की ओर है, इसलिए दक्षिणी (नकारात्मक) Bz उससे जुड़कर ऊर्जा अंदर भेजता है।',
    },
  },
];
