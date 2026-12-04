import { detectLanguage, isLanguage, LANGUAGES } from './languages';

describe('detectLanguage', () => {
  it('maps Japanese locales to ja', () => {
    expect(detectLanguage(['ja'])).toBe('ja');
    expect(detectLanguage(['ja-JP'])).toBe('ja');
    expect(detectLanguage(['JA_jp'])).toBe('ja');
  });

  it('maps Chinese locales to zh-TW, except Simplified ones', () => {
    for (const tag of ['zh', 'zh-TW', 'zh-Hant', 'zh-Hant-TW', 'zh-HK', 'zh-MO']) {
      expect(detectLanguage([tag]))
        .withContext(tag)
        .toBe('zh-TW');
    }
    for (const tag of ['zh-CN', 'zh-SG', 'zh-Hans', 'zh-Hans-CN']) {
      expect(detectLanguage([tag]))
        .withContext(tag)
        .toBe('en');
    }
  });

  it('maps English and anything unsupported to en', () => {
    expect(detectLanguage(['en'])).toBe('en');
    expect(detectLanguage(['en-GB'])).toBe('en');
    expect(detectLanguage(['fr-FR'])).toBe('en');
    expect(detectLanguage([])).toBe('en');
  });

  it('uses the first language it supports, in order of preference', () => {
    expect(detectLanguage(['fr-FR', 'ja-JP', 'en-US'])).toBe('ja');
    expect(detectLanguage(['en-US', 'ja-JP'])).toBe('en');
    expect(detectLanguage(['zh-CN', 'ja'])).toBe('en');
  });
});

describe('isLanguage', () => {
  it('accepts only the supported ids', () => {
    expect(LANGUAGES.map((l) => l.id)).toEqual(['en', 'zh-TW', 'ja']);
    expect(isLanguage('zh-TW')).toBeTrue();
    expect(isLanguage('zh-CN')).toBeFalse();
    expect(isLanguage(null)).toBeFalse();
    expect(isLanguage(undefined)).toBeFalse();
  });
});
