/**
 * React context and hook managing active UI language ('en' | 'hi') and document lang attribute.
 * @see ACCESSIBILITY.md
 */
import { createContext, useContext } from 'react';
import type { Language } from '../../shared/constants/space-weather.js';
import { getUiCopy, type UiCopy } from '../config/labels.js';

interface LanguageContextValue {
  readonly language: Language;
  readonly setLanguage: (next: Language) => void;
  readonly copy: UiCopy;
}

export const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => undefined,
  copy: getUiCopy('en'),
});

/** Read active language, setter, and translated UI dictionary inside components. */
export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
