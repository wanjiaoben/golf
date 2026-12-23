// Adds seven European languages for this site only; the shared resolver stays unchanged.
import { resolveUiLanguage, setUiLanguage, UI_LANGUAGE_KEY } from './ui-language-resolver.js';

const EUROPEAN = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da'];
export const GOLF_LANGUAGES = ['en', 'zh', 'zh-tw', 'ja', 'ko', 'th', ...EUROPEAN];

function european(value) {
  const tag = String(value || '').trim().toLowerCase().split(/[-_]/)[0];
  return EUROPEAN.includes(tag) ? tag : '';
}

// Same order as the shared resolver: saved choice, then ?lang= / ?ui=, then the first browser language.
export function resolveGolfLanguage({
  storage = globalThis.localStorage,
  url = globalThis.location?.href,
  languages = globalThis.navigator?.languages,
} = {}) {
  let first = '';
  try { first = storage?.getItem?.(UI_LANGUAGE_KEY) || ''; } catch (_) {}
  if (!first) {
    try {
      const params = new URL(url).searchParams;
      first = params.get('lang') || params.get('ui') || '';
    } catch (_) {}
  }
  if (!first) first = Array.isArray(languages) ? languages[0] : '';
  return european(first) || resolveUiLanguage({ storage, url, languages, allowSix: true });
}

export function setGolfLanguage(value, { storage = globalThis.localStorage } = {}) {
  const lang = european(value);
  if (!lang) return setUiLanguage(value, { storage, allowSix: true });
  try { storage?.setItem?.(UI_LANGUAGE_KEY, lang); } catch (_) {}
  return lang;
}
