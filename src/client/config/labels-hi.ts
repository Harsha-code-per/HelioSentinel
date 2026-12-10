/**
 * Hindi (Devanagari) UI copy dictionary for HelioSentinel.
 * Split from labels.ts so each file stays concise and focused.
 * @see ACCESSIBILITY.md
 */
import type { UiCopy } from './labels.js';

export const HI_COPY: UiCopy = {
  skipLink: 'मुख्य सामग्री पर जाएं',
  brandTagline: 'NOAA अंतरिक्ष मौसम → सरल हिंदी में',
  navOverview: 'परिचय',
  navObservatory: 'वेधशाला डैशबोर्ड',
  heroEyebrow: 'सौर वेधशाला और अलर्ट अनुवादक',
  heroTitleLine1: 'सूर्य को समझें।',
  heroTitleLine2: 'तकनीक को सुरक्षित रखें।',
  heroSummary:
    'लाइव NOAA अंतरिक्ष-मौसम डेटा को रेडियो, GPS, उपग्रह और बिजली ग्रिड पर संभावित असर की शांत, सरल व्याख्या में बदलें।',
  heroPrimaryCta: 'डैशबोर्ड खोलें',
  heroSecondaryCta: 'G2 तूफान उदाहरण देखें',
  howTitle: 'कच्चे सौर बुलेटिन से स्पष्ट समझ तक तीन चरण।',
  howLead: 'वास्तविक माप, आधिकारिक पूर्वानुमान और सरल व्याख्या को स्पष्ट रूप से अलग रखा जाता है।',
  steps: [
    {
      num: '01',
      title: 'लाइव NOAA SWPC डेटा प्राप्त करें',
      body: 'आधिकारिक R/S/G पैमाने, GOES एक्स-रे फ्लेयर, सौर पवन गति और 3-घंटे का Kp इतिहास एकत्र करता है।',
    },
    {
      num: '02',
      title: 'नियम-आधारित प्रभाव मूल्यांकन',
      body: 'HF रेडियो, GPS सटीकता, उपग्रह और पावर ग्रिड के लिए सतर्क प्रभाव स्तर तय करता है।',
    },
    {
      num: '03',
      title: 'Gemini द्वारा संदर्भ-आधारित अनुवाद',
      body: 'छात्रों, शिक्षकों, खगोल प्रेमियों या ड्रोन पायलटों के लिए अंग्रेजी या हिंदी में स्पष्ट व्याख्या।',
    },
  ],
  statusHeading: 'वर्तमान अंतरिक्ष मौसम स्थिति',
  observedBadge: 'प्रेक्षित डेटा',
  forecastBadge: 'आधिकारिक पूर्वानुमान',
  simplifiedBadge: 'सरल व्याख्या',
  feedHeading: 'ताज़ा NOAA बुलेटिन',
  analyserHeading: 'अलर्ट प्रभाव विश्लेषक',
  bulletinLabel: 'अंतरिक्ष-मौसम बुलेटिन या घटना विवरण',
  bulletinHint: 'बाईं ओर से कोई अलर्ट चुनें या कोई भी सौर/भू-चुंबकीय बुलेटिन पेस्ट करें (10–3000 अक्षर)।',
  audienceLegend: 'यह अलर्ट कौन पढ़ रहा है?',
  audienceLabels: {
    student: 'छात्र',
    educator: 'शिक्षक',
    astronomer: 'खगोल प्रेमी',
    navigator: 'ड्रोन / GPS उपयोगकर्ता',
  },
  analyseButton: 'प्रभाव का विश्लेषण करें',
  analysingLabel: 'विश्लेषण जारी है...',
  copySummary: 'सारांश कॉपी करें',
  copiedLabel: 'क्लिपबोर्ड पर कॉपी हो गया',
  systemLabels: {
    hf_radio: 'HF रेडियो',
    gps_navigation: 'GPS और नेविगेशन',
    satellites: 'उपग्रह और अंतरिक्ष यान',
    power_grids: 'बिजली ग्रिड',
  },
  impactLabels: {
    nominal: 'सामान्य',
    watch: 'निगरानी',
    caution: 'सावधानी',
    elevated: 'उच्च सतर्कता',
  },
  safetyHeading: 'इसका क्या अर्थ नहीं है (सुरक्षा स्पष्टीकरण)',
  factsHeading: 'प्रेक्षित माप आधार',
  forecastHeading: 'आधिकारिक पूर्वानुमान संदर्भ',
  actionsHeading: 'व्यावहारिक अगले कदम',
  timelineHeading: '24-घंटे का प्लेनेटरी Kp सूचकांक',
  showTableLabel: 'डेटा तालिका देखें',
  showChartLabel: 'बार चार्ट देखें',
  learningHeading: 'सौर गतिविधि पृथ्वी तक कैसे पहुंचती है',
  glossaryHeading: 'अंतरिक्ष मौसम शब्दावली',
  glossarySearchLabel: 'शब्दावली खोजें',
  quizHeading: 'क्लासरूम मोड क्विज़',
  prefsHeading: 'अलर्ट सूचना प्राथमिकताएं',
  footerPrivacy: 'गोपनीयता: आपका बुलेटिन केवल मेमोरी में जांचा जाता है और डेटाबेस में सेव नहीं होता।',
  footerSources: 'डेटा स्रोत: NOAA स्पेस वेदर प्रेडिक्शन सेंटर (SWPC) और GOES-18।',
};
