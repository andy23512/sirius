import { restoreBrowserLanguages, setBrowserLanguages } from './browser-language';

// A top-level hook in a spec file applies to every spec. All other specs assert
// English text, so the browser language is pinned to English; a spec that needs
// another language overrides it with setBrowserLanguages().
beforeEach(() => setBrowserLanguages(['en-US']));
afterEach(() => restoreBrowserLanguages());
