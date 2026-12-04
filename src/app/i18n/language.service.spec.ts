import { TestBed } from '@angular/core/testing';
import { SiriusApi } from '../global-key';
import { setBrowserLanguages } from '../testing/browser-language';
import { LanguageService } from './language.service';
import { MESSAGES } from './messages';

describe('LanguageService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    delete window.sirius;
    document.documentElement.lang = 'en';
    localStorage.clear();
  });

  const create = () => TestBed.inject(LanguageService);

  it('follows the browser language by default', () => {
    setBrowserLanguages(['ja-JP', 'en-US']);
    const service = create();
    expect(service.language()).toBe('ja');
    expect(service.messages()).toBe(MESSAGES.ja);
  });

  it('falls back to English for Simplified Chinese and unsupported languages', () => {
    setBrowserLanguages(['zh-CN']);
    expect(create().language()).toBe('en');
  });

  it('uses the saved language over the browser language', () => {
    setBrowserLanguages(['ja-JP']);
    localStorage.setItem('sirius.language', 'zh-TW');
    expect(create().language()).toBe('zh-TW');
  });

  it('ignores a saved value that is not a supported language', () => {
    setBrowserLanguages(['ja-JP']);
    localStorage.setItem('sirius.language', 'zh-CN');
    expect(create().language()).toBe('ja');
  });

  it('changes the language and remembers it', () => {
    const service = create();
    service.setLanguage('ja');
    expect(service.language()).toBe('ja');
    expect(service.messages().settings).toBe(MESSAGES.ja.settings);
    expect(localStorage.getItem('sirius.language')).toBe('ja');
  });

  it('keeps the page language in step with the UI language', () => {
    const service = create();
    TestBed.tick();
    expect(document.documentElement.lang).toBe('en');
    service.setLanguage('zh-TW');
    TestBed.tick();
    expect(document.documentElement.lang).toBe('zh-TW');
    expect(document.title).toBe('Sirius');
  });

  it('tells the Electron main process which language is used', () => {
    const set = jasmine.createSpy('set');
    window.sirius = { onKey: () => () => undefined, language: { set } } as SiriusApi;
    const service = create();
    TestBed.tick();
    expect(set).toHaveBeenCalledWith('en');
    service.setLanguage('ja');
    TestBed.tick();
    expect(set).toHaveBeenCalledWith('ja');
  });

  it('works in a plain browser, where there is no Electron bridge', () => {
    expect(window.sirius).toBeUndefined();
    expect(() => {
      create();
      TestBed.tick();
    }).not.toThrow();
  });
});
