/**
 * Overrides `navigator.languages` / `navigator.language` for a test. The test
 * browser's own language is the machine's, so without this the UI language (and
 * every English assertion) would depend on who runs the tests.
 */
export function setBrowserLanguages(languages: string[]): void {
  Object.defineProperty(navigator, 'languages', { value: languages, configurable: true });
  Object.defineProperty(navigator, 'language', { value: languages[0], configurable: true });
}

/** Removes the overrides so the real browser values show again. */
export function restoreBrowserLanguages(): void {
  // The overrides are own properties of `navigator`; the real ones live on its prototype.
  delete (navigator as unknown as Record<string, unknown>)['languages'];
  delete (navigator as unknown as Record<string, unknown>)['language'];
}
