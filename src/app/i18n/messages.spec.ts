import {
  NON_KEY_ACTION_NAME_2_RAW_KEY_LABEL_MAP,
  NON_WSK_CODE_2_RAW_KEY_LABEL_MAP,
  OS_2_ALT_KEY_LABEL_MAP,
  OS_2_META_KEY_LABEL_MAP,
} from 'tangent-cc-lib';
import { DeviceLayoutService } from '../layout-viewer/device-layout.service';
import { TestBed } from '@angular/core/testing';
import { LANGUAGES } from './languages';
import { MESSAGES, Messages, translateKeyLabel } from './messages';

/** Characters that exist only in Simplified Chinese; none may appear in zh-TW text. */
const SIMPLIFIED_ONLY = /[设选这个图层键开关载览试阅连权应显认简态编语为线终须与读写别说时间]/;

/** The text of every message, calling the formatters with sample values. */
function allTexts(messages: Messages): [string, string][] {
  const out: [string, string][] = [];
  for (const [key, value] of Object.entries(messages)) {
    if (typeof value === 'string') out.push([key, value]);
    else if (typeof value === 'function') {
      out.push([key, (value as (a: never) => string)('7' as never)]);
    } else {
      for (const [k, v] of Object.entries(value as Record<string, string>))
        out.push([`${key}.${k}`, v]);
    }
  }
  return out;
}

/** Every `key-label.*` id that tangent-cc-lib can put in a tooltip through the maps Sirius reads. */
function libKeyLabelIds(): string[] {
  const maps: Record<string, { title?: string }>[] = [
    NON_WSK_CODE_2_RAW_KEY_LABEL_MAP,
    NON_KEY_ACTION_NAME_2_RAW_KEY_LABEL_MAP,
    ...Object.values(OS_2_ALT_KEY_LABEL_MAP),
    ...Object.values(OS_2_META_KEY_LABEL_MAP),
  ] as never;
  const ids = new Set<string>();
  for (const map of maps) {
    for (const label of Object.values(map)) {
      if (label.title?.startsWith('key-label.')) ids.add(label.title.slice('key-label.'.length));
    }
  }
  return [...ids];
}

describe('messages', () => {
  // Layouts uploaded by other specs are kept in localStorage; only built-ins are wanted here.
  beforeEach(() => localStorage.clear());
  afterAll(() => localStorage.clear());

  it('has a message table for each language', () => {
    expect(Object.keys(MESSAGES).sort()).toEqual(LANGUAGES.map((l) => l.id).sort());
  });

  for (const { id } of LANGUAGES) {
    describe(id, () => {
      const messages = MESSAGES[id];

      it('has no empty text', () => {
        for (const [key, text] of allTexts(messages)) {
          expect(text.trim()).withContext(key).not.toBe('');
        }
      });

      it('has the same message ids as English', () => {
        expect(Object.keys(messages).sort()).toEqual(Object.keys(MESSAGES.en).sort());
        expect(Object.keys(messages.builtInDeviceLayouts).sort()).toEqual(
          Object.keys(MESSAGES.en.builtInDeviceLayouts).sort(),
        );
      });

      it('names every built-in device layout', () => {
        for (const layout of TestBed.inject(DeviceLayoutService).entities()) {
          expect(messages.builtInDeviceLayouts[layout.id]).withContext(layout.id).toBeTruthy();
        }
      });

      it('names every key and action the library can label', () => {
        for (const keyId of libKeyLabelIds()) {
          expect(messages.keyLabels[keyId]).withContext(keyId).toBeTruthy();
        }
      });

      it('puts the given value into the tooltips and errors', () => {
        expect(messages.tooltipCharacter('@@')).toContain('@@');
        expect(messages.tooltipDeadKey('@@')).toContain('@@');
        expect(messages.tooltipWindowsAltCode('@@')).toContain('@@');
        expect(messages.tooltipActionCode(4321)).toContain('4321');
        expect(messages.errorLayerCount(17)).toContain('17');
        expect(messages.layerTitle(3)).toContain('3');
      });
    });
  }

  it('never uses Simplified-only characters in Traditional Chinese', () => {
    const texts = [...allTexts(MESSAGES['zh-TW']), ...Object.entries(MESSAGES['zh-TW'].keyLabels)];
    for (const [key, text] of texts) {
      expect(SIMPLIFIED_ONLY.test(text)).withContext(`${key}: ${text}`).toBeFalse();
    }
  });

  it('keeps product names in their original form in every language', () => {
    for (const { id } of LANGUAGES) {
      expect(MESSAGES[id].appTitle).toBe('Sirius');
      expect(MESSAGES[id].builtInDeviceLayouts['m4g-default']).toContain('Master Forge');
      expect(MESSAGES[id].builtInDeviceLayouts['cclite-default']).toContain('CharaChorder Lite');
    }
  });

  it('shows the names, not the library ids, for translated key labels', () => {
    expect(translateKeyLabel(MESSAGES.en, 'key-label.space-left')).toBe('Space (left)');
    expect(translateKeyLabel(MESSAGES['zh-TW'], 'key-label.space-left')).toBe('空白鍵（左）');
    expect(translateKeyLabel(MESSAGES.ja, 'key-label.space-left')).toBe('Space（左）');
  });

  it('returns a title it does not know unchanged', () => {
    expect(translateKeyLabel(MESSAGES.ja, 'key-label.no-such-key')).toBe('key-label.no-such-key');
    expect(translateKeyLabel(MESSAGES.ja, 'Plain title')).toBe('Plain title');
  });
});
