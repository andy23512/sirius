import { KeyboardLayout } from 'tangent-cc-lib';
import { DetectedKeyboardLayout } from '../global-key';
import { detectKeyboardLayoutId } from './detect-keyboard-layout';

const entity = (id: string, reference?: string) => ({ id, name: id, reference }) as KeyboardLayout;
const entities = [
  entity('us', 'https://kbdlayout.info/00000409/'),
  entity('colemak', 'https://kbdlayout.info/00060409/'),
  entity('united-states-dvorak'),
  entity('fr-bre@xkeyboard'),
];

describe('detectKeyboardLayoutId', () => {
  it('returns null when nothing was detected', () => {
    expect(detectKeyboardLayoutId(null, entities)).toBeNull();
  });

  it('matches a Windows KLID against the reference URL', () => {
    const win = (id: string): DetectedKeyboardLayout => ({
      platform: 'win32',
      info: { id, name: 'x', text: 'x' },
    });
    expect(detectKeyboardLayoutId(win('00060409'), entities)).toBe('colemak');
    expect(detectKeyboardLayoutId(win('0000ABCD'), entities)).toBeNull();
  });

  it('maps known macOS input sources and ignores the rest', () => {
    const mac = (id: string): DetectedKeyboardLayout => ({
      platform: 'darwin',
      info: { id, localizedName: 'x', lang: 'en' },
    });
    expect(detectKeyboardLayoutId(mac('com.apple.keylayout.ABC'), entities)).toBe('us');
    expect(detectKeyboardLayoutId(mac('com.apple.keylayout.Dvorak'), entities)).toBe(
      'united-states-dvorak',
    );
    expect(detectKeyboardLayoutId(mac('org.example.Bopomofo'), entities)).toBeNull();
    // Known id but absent from the entity list: not returned.
    expect(detectKeyboardLayoutId(mac('com.apple.keylayout.Colemak'), [])).toBeNull();
  });

  it('builds the XKB id from the active group on Linux', () => {
    const linux = (layout: string, variant: string, group: number): DetectedKeyboardLayout => ({
      platform: 'linux',
      info: { layout, variant, group },
    });
    expect(detectKeyboardLayoutId(linux('fr', 'bre', 0), entities)).toBe('fr-bre@xkeyboard');
    expect(detectKeyboardLayoutId(linux('us,fr', ',bre', 1), entities)).toBe('fr-bre@xkeyboard');
    expect(detectKeyboardLayoutId(linux('us', '', 0), entities)).toBeNull();
  });
});
