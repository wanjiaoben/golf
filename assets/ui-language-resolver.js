const UI_LANGUAGE_KEY = 'bjt_ui_lang';

function normalizeUiLanguage(value, { allowJapanese = false, allowSix = false } = {}) {
  const tag = String(value || '').trim().toLowerCase();
  if (!tag) return '';
  if (/^zh-(tw|hant|hk|mo)(-|$)/i.test(tag)) return 'zh-tw';
  if (tag === 'zh-tw' || tag === 'zh-hant' || tag === 'zh-hk' || tag === 'zh-mo') return 'zh-tw';
  if (/^zh($|-cn(?:-|$)|-hans(?:-|$)|-sg(?:-|$))/i.test(tag)) return 'zh';
  if (allowSix && /^(ko|th|ja)(-|$)/i.test(tag)) return tag.split('-')[0];
  if (allowJapanese && /^ja(?:-|$)/i.test(tag)) return 'ja';
  if (tag === 'en') return 'en';
  return 'en';
}

function storedLanguage(storage, options) {
  try {
    const value = storage?.getItem?.(UI_LANGUAGE_KEY);
    return value ? normalizeUiLanguage(value, options) : '';
  } catch (_) {
    return '';
  }
}

function urlLanguage(url, options) {
  try {
    const parsed = new URL(url || 'https://invalid.local/');
    const value = parsed.searchParams.get('lang') || parsed.searchParams.get('ui');
    return value ? normalizeUiLanguage(value, options) : '';
  } catch (_) {
    return '';
  }
}

export function resolveUiLanguage({
  storage = globalThis.localStorage,
  url = globalThis.location?.href,
  languages = globalThis.navigator?.languages,
  allowJapanese = false,
  allowSix = false,
} = {}) {
  const options = { allowJapanese, allowSix };
  const stored = storedLanguage(storage, options);
  if (stored) return stored;
  const fromUrl = urlLanguage(url, options);
  if (fromUrl) return fromUrl;
  const first = Array.isArray(languages) ? languages[0] : '';
  return normalizeUiLanguage(first, options);
}

export function setUiLanguage(value, {
  storage = globalThis.localStorage,
  allowJapanese = false,
  allowSix = false,
} = {}) {
  const normalized = normalizeUiLanguage(value, { allowJapanese, allowSix });
  try { storage?.setItem?.(UI_LANGUAGE_KEY, normalized); } catch (_) {}
  return normalized;
}

export { normalizeUiLanguage, UI_LANGUAGE_KEY };
