import { Injectable, computed, effect, signal } from '@angular/core';
import { detectLanguage, isLanguage, Language } from './languages';
import { MESSAGES } from './messages';

const LANGUAGE_KEY = 'sirius.language';

function readSavedLanguage(): Language | null {
  const saved = localStorage.getItem(LANGUAGE_KEY);
  return isLanguage(saved) ? saved : null;
}

/** The browser (or Electron) UI languages, most preferred first. */
function getBrowserLanguages(): string[] {
  return navigator.languages?.length ? [...navigator.languages] : [navigator.language];
}

/**
 * The language of the UI: the one the user chose, or else the browser's. A saved
 * value that is not a supported language is ignored. Under Electron the choice is
 * also sent to the main process so the tray menu follows it.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly saved = signal<Language | null>(readSavedLanguage());

  readonly language = computed<Language>(
    () => this.saved() ?? detectLanguage(getBrowserLanguages()),
  );
  readonly messages = computed(() => MESSAGES[this.language()]);

  constructor() {
    effect(() => {
      document.documentElement.lang = this.language();
      document.title = this.messages().appTitle;
      window.sirius?.language?.set(this.language());
    });
  }

  setLanguage(language: Language): void {
    this.saved.set(language);
    localStorage.setItem(LANGUAGE_KEY, language);
  }
}
