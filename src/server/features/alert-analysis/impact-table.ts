/**
 * Bilingual lookup tables for deterministic technology impacts, audience framing, and safety floors.
 * Centralizes calibrated non-alarmist wording so rules and fallbacks share one source of truth.
 * @see PROBLEM_ALIGNMENT.md
 */
import type {
  AudienceContext,
  ImpactLevel,
  Language,
  TechSystemKey,
} from '../../../shared/constants/space-weather.js';

export const SYSTEM_IMPACT_COPY: Record<
  TechSystemKey,
  Record<ImpactLevel, Record<Language, string>>
> = {
  hf_radio: {
    nominal: {
      en: 'High-frequency (HF) radio propagation is normal across sunlit and polar paths.',
      hi: 'दिन और ध्रुवीय क्षेत्रों में उच्च-आवृत्ति (HF) रेडियो संचार सामान्य है।',
    },
    watch: {
      en: 'Minor brief HF signal fades are possible near the sunlit equator or polar caps.',
      hi: 'सूर्य की ओर भूमध्य या ध्रुवीय क्षेत्रों में HF रेडियो सिग्नल हल्का कमजोर हो सकता है।',
    },
    caution: {
      en: 'HF radio operators may experience intermittent fading for tens of minutes on sunlit routes.',
      hi: 'HF रेडियो उपयोगकर्ताओं को दिन वाले मार्गों पर कुछ मिनटों तक सिग्नल में उतार-चढ़ाव दिख सकता है।',
    },
    elevated: {
      en: 'Wide-area HF radio attenuation is possible; aviation and amateur bands may need frequency shifts.',
      hi: 'बड़े क्षेत्र में HF रेडियो सिग्नल कमजोर हो सकता है; आवृत्ति बदलनी पड़ सकती है।',
    },
  },
  gps_navigation: {
    nominal: {
      en: 'Standard smartphone and vehicle GPS accuracy is unaffected.',
      hi: 'सामान्य स्मार्टफोन और वाहन GPS सटीकता पर कोई असर नहीं है।',
    },
    watch: {
      en: 'Consumer navigation stays accurate; precision surveying near high latitudes may see slight ionospheric noise.',
      hi: 'सामान्य GPS सही रहेगा; उच्च अक्षांशों पर सटीक सर्वेक्षण में हल्का विचलन संभव है।',
    },
    caution: {
      en: 'Minor timing jitter in single-frequency GNSS/GPS is possible at high latitudes; everyday maps remain usable.',
      hi: 'उच्च अक्षांशों पर सिंगल-फ्रीक्वेंसी GPS में हल्का विचलन संभव है, पर रोजमर्रा के मैप्स काम करेंगे।',
    },
    elevated: {
      en: 'Intermittent GPS/GNSS lock drift or reduced accuracy may occur, especially for precision drones or coastal navigation.',
      hi: 'ड्रोन या सटीक नेविगेशन के लिए GPS सटीकता में अस्थायी कमी आ सकती है।',
    },
  },
  satellites: {
    nominal: {
      en: 'Spacecraft orbital drag and surface charging remain at baseline levels.',
      hi: 'उपग्रहों पर वायुमंडलीय खिंचाव और सतही चार्जिंग सामान्य स्तर पर है।',
    },
    watch: {
      en: 'Operators monitor slightly elevated electron flux or upper-atmosphere heating; public services stay normal.',
      hi: 'ऑपरेटर बढ़े इलेक्ट्रॉन प्रवाह पर नजर रखते हैं; जन सेवाएं सामान्य रहती हैं।',
    },
    caution: {
      en: 'Geostationary satellites may experience minor surface charging; low-Earth satellites track slight drag increases.',
      hi: 'भू-स्थिर उपग्रहों में हल्की सतही चार्जिंग और निचले उपग्रहों में थोड़ा खिंचाव संभव है।',
    },
    elevated: {
      en: 'Spacecraft operators may apply orientation or safe-mode precautions and schedule extra orbit adjustments.',
      hi: 'उपग्रह संचालक सुरक्षा मोड या कक्षा समायोजन के कदम उठा सकते हैं।',
    },
  },
  power_grids: {
    nominal: {
      en: 'Power transmission networks operate normally with zero geomagnetic stress.',
      hi: 'बिजली ग्रिड बिना किसी भू-चुंबकीय दबाव के सामान्य रूप से काम कर रहे हैं।',
    },
    watch: {
      en: 'No public power impact expected; very minor induced currents stay well within grid tolerances.',
      hi: 'आम बिजली आपूर्ति पर कोई असर नहीं; हल्की धाराएं ग्रिड सीमा के भीतर हैं।',
    },
    caution: {
      en: 'High-latitude transmission utilities may observe weak grid alarms while consumer supply continues normally.',
      hi: 'उच्च अक्षांश ग्रिड में हल्के अलार्म आ सकते हैं, पर घरेलू बिजली सामान्य रहती है।',
    },
    elevated: {
      en: 'High-latitude power operators may take preventive voltage-control steps; local household outages are not automatic.',
      hi: 'उच्च अक्षांश ग्रिड ऑपरेटर वोल्टेज नियंत्रण कर सकते हैं; घरेलू कटौती अनिवार्य नहीं होती।',
    },
  },
};

export const AUDIENCE_TIPS: Record<AudienceContext, Record<Language, readonly string[]>> = {
  student: {
    en: [
      'Use the Sun-to-Earth diagram below to trace whether this alert involves fast light (flare) or slower plasma (CME).',
      'Compare the observed NOAA R/S/G values against the 3-day forecast before assuming an event is growing.',
    ],
    hi: [
      'नीचे दिए सूर्य-पृथ्वी आरेख से देखें कि यह अलर्ट तेज प्रकाश (फ्लेयर) है या धीमा प्लाज्मा (CME)।',
      'वर्तमान NOAA R/S/G मानों की तुलना 3-दिन के पूर्वानुमान से करें।',
    ],
  },
  educator: {
    en: [
      'Highlight the difference between observed readings and forecast probabilities when discussing this bulletin in class.',
      'Pair the Kp timeline chart with the 4-question classroom quiz to test radio vs geomagnetic impacts.',
    ],
    hi: [
      'कक्षा में इस बुलेटिन पर चर्चा करते समय वास्तविक माप और पूर्वानुमान संभावना का अंतर समझाएं।',
      'Kp समयरेखा चार्ट को 4-प्रश्नों वाली क्लासरूम क्विज़ के साथ उपयोग करें।',
    ],
  },
  astronomer: {
    en: [
      'Check the estimated equatorward aurora latitude and watch for southward (negative) Bz before heading out.',
      'HF amateur radio operators should check 10–20 m daytime paths if an R-scale flare was logged.',
    ],
    hi: [
      'ऑरोरा देखने के लिए अनुमानित अक्षांश और नकारात्मक (दक्षिणी) Bz मान की जांच करें।',
      'R-स्केल फ्लेयर होने पर दिन के समय HF शौकिया रेडियो बैंड की जांच करें।',
    ],
  },
  navigator: {
    en: [
      'Dual-frequency GNSS receivers handle ionospheric jitter far better than single-frequency units during G3+ activity.',
      'Before flying drones near high latitudes or Kp ≥ 5, verify satellite lock count and keep visual line of sight.',
    ],
    hi: [
      'G3+ गतिविधि के दौरान डुअल-फ्रीक्वेंसी GNSS रिसीवर सिंगल-फ्रीक्वेंसी से अधिक स्थिर रहते हैं।',
      'Kp ≥ 5 पर ड्रोन उड़ाने से पहले सैटेलाइट लॉक की जांच करें और दृश्य संपर्क बनाए रखें।',
    ],
  },
};

export const SAFETY_NON_CLAIMS: Record<Language, readonly string[]> = {
  en: [
    'This alert does not imply human health risks on Earth’s surface; our atmosphere and magnetosphere shield us.',
    'A space-weather watch or advisory does not guarantee a local power outage, mobile network failure, or GPS loss.',
    'Observed measurements and official NOAA forecasts are listed separately from plain-language interpretation.',
  ],
  hi: [
    'यह अलर्ट पृथ्वी की सतह पर मानव स्वास्थ्य के लिए कोई खतरा नहीं दर्शाता; वायुमंडल हमें सुरक्षित रखता है।',
    'अंतरिक्ष मौसम चेतावनी का अर्थ स्थानीय बिजली कटौती या मोबाइल/GPS बंद होने की गारंटी नहीं है।',
    'वास्तविक माप और आधिकारिक NOAA पूर्वानुमान को सरल व्याख्या से अलग दिखाया गया है।',
  ],
};

/** Build localized headline, summary, forecast note, and disclaimer for rule-based fallback. */
export function buildFallbackSummaryCopy(params: {
  severityCode: string;
  kpEstimate: number;
  isForecastOrWatch: boolean;
  lang: Language;
}) {
  if (params.lang === 'hi') {
    return {
      headline: `अंतरिक्ष मौसम स्थिति: ${params.severityCode} (Kp ~${params.kpEstimate.toFixed(1)})`,
      plainSummary: `यह बुलेटिन ${params.severityCode} स्तर की गतिविधि दर्शाता है। अधिकांश रोजमर्रा की सेवाएं सामान्य रहती हैं; उच्च अक्षांशों पर रेडियो या सैटेलाइट में हल्की सावधानी आवश्यक हो सकती है।`,
      forecastContext: params.isForecastOrWatch
        ? 'यह एक आधिकारिक निगरानी/पूर्वानुमान संदेश है; वास्तविक प्रभाव सौर पवन की दिशा (Bz) पर निर्भर करेगा।'
        : 'यह प्रेक्षित मापों पर आधारित बुलेटिन है; नवीनतम NOAA R/S/G स्तर ऊपर देखें।',
      disclaimer: 'सरल व्याख्या नियम-आधारित इंजन द्वारा बनाई गई है; आधिकारिक स्तर NOAA SWPC से हैं।',
    };
  }
  return {
    headline: `Space Weather Status: ${params.severityCode} (Kp ~${params.kpEstimate.toFixed(1)})`,
    plainSummary: `This bulletin reflects ${params.severityCode} activity (estimated Kp ${params.kpEstimate.toFixed(1)}). Everyday consumer services stay largely normal, with cautious monitoring mainly for HF radio, polar/high-latitude GNSS precision, or spacecraft operators.`,
    forecastContext: params.isForecastOrWatch
      ? 'Classified as an official watch/forecast; actual Earth impact depends on solar wind magnetic orientation (Bz) at arrival.'
      : 'Grounded in observed NOAA telemetry; compare against the 3-day official forecast panel for trend direction.',
    disclaimer:
      'Simplified explanation generated by deterministic NOAA scale rules; official scales belong to NOAA SWPC.',
  };
}
