export const SITE_NAME = 'PeasyEasy';

export const LANGS = ['es', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'es';

export const LOCALES: Record<Lang, { name: string; bcp47: string; og: string }> = {
  es: { name: 'Español', bcp47: 'es-ES', og: 'es_ES' },
  en: { name: 'English', bcp47: 'en-US', og: 'en_US' },
};

export function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}
