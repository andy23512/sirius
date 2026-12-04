'use strict';

/**
 * Texts of the main process (the tray menu). The renderer has its own, larger
 * message tables in src/app/i18n; this one is separate because the main process
 * cannot import the Angular bundle. Keep the language rules the same as
 * src/app/i18n/languages.ts.
 */
const MESSAGES = {
  en: {
    settings: 'Settings…',
    pin: 'Pin to front',
    passthrough: 'Passthrough overlay',
    windowFrame: 'Window frame',
    showWindow: 'Show window',
    quit: 'Quit Sirius',
  },
  'zh-TW': {
    settings: '設定…',
    pin: '釘選在最上層',
    passthrough: '穿透浮動視窗',
    windowFrame: '視窗邊框',
    showWindow: '顯示視窗',
    quit: '結束 Sirius',
  },
  ja: {
    settings: '設定…',
    pin: '最前面に固定',
    passthrough: 'パススルーオーバーレイ',
    windowFrame: 'ウィンドウ枠',
    showWindow: 'ウィンドウを表示',
    quit: 'Sirius を終了',
  },
};

const DEFAULT_LANGUAGE = 'en';

function isLanguage(value) {
  return Object.prototype.hasOwnProperty.call(MESSAGES, value);
}

/** Maps a locale such as "ja-JP" or "zh-Hant-TW" to a supported language. */
function detectLanguage(locale) {
  const lower = String(locale || '')
    .toLowerCase()
    .replace('_', '-');
  if (lower === 'ja' || lower.startsWith('ja-')) return 'ja';
  if (lower === 'zh' || lower.startsWith('zh-')) {
    // Simplified Chinese is not offered; fall back to English for it.
    return /^zh-(cn|sg|hans)/.test(lower) ? 'en' : 'zh-TW';
  }
  return DEFAULT_LANGUAGE;
}

module.exports = { MESSAGES, DEFAULT_LANGUAGE, isLanguage, detectLanguage };
