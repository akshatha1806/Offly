import { visitTranslations } from "@/features/visits/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n, {
  changeLanguage as setActiveLanguage,
  t,
  use as registerPlugin,
} from "i18next";
import { initReactI18next } from "react-i18next";
import { getLocales } from "expo-localization";
import en from "./locales/en.json";
import hi from "./locales/hi.json";

export const resources = {
  en: { common: en, visits: visitTranslations.en },
  hi: {
    common: hi satisfies typeof en,
    visits: visitTranslations.hi,
  },
};

export type Language = keyof typeof resources;

const LANGUAGE_KEY = "app.language";

const isLanguage = (code?: string | null): code is Language =>
  !!code && code in resources;

const deviceLanguage = getLocales()[0]?.languageCode;

registerPlugin(initReactI18next).init({
  resources,
  lng: isLanguage(deviceLanguage) ? deviceLanguage : "en",
  fallbackLng: "en",
  defaultNS: "common",
  interpolation: { escapeValue: false },
});

export const changeLanguage = async (language: Language) => {
  await setActiveLanguage(language);
  await AsyncStorage.setItem(LANGUAGE_KEY, language);
};

export const restoreSavedLanguage = async () => {
  const saved = await AsyncStorage.getItem(LANGUAGE_KEY);
  if (isLanguage(saved)) await setActiveLanguage(saved);
};

export const translateKey = (key: string): string => t(key as never);

export default i18n;
