import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ptBR from './locales/pt-BR.json';

export function initI18n(): void {
  void i18next.use(initReactI18next).init({
    resources: {
      'pt-BR': { translation: ptBR },
      en: { translation: en },
    },
    lng: navigator.language.startsWith('pt') ? 'pt-BR' : 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });
}
