import { KeyboardLayout } from 'tangent-cc-lib';
import { DetectedKeyboardLayout } from '../global-key';

/**
 * macOS input source ids → tangent-cc-lib layout ids. Only layouts whose
 * equivalence is certain are listed; anything else is left undetected rather
 * than guessed (input methods such as Bopomofo are deliberately not mapped).
 */
const MAC_LAYOUT_IDS: Record<string, string> = {
  'com.apple.keylayout.US': 'us',
  'com.apple.keylayout.ABC': 'us',
  'com.apple.keylayout.Dvorak': 'united-states-dvorak',
  'com.apple.keylayout.Dvorak-Left': 'united-states-dvorak-for-left-hand',
  'com.apple.keylayout.Dvorak-Right': 'united-states-dvorak-for-right-hand',
  'com.apple.keylayout.Colemak': 'colemak',
};

/**
 * Maps the layout reported by the OS (via native-keymap) to one of the known
 * entities, or null when there is no confident match.
 *  - Windows: the KLID, matched against the kbdlayout.info reference URL.
 *  - Linux: `layout[-variant]@xkeyboard` for the active XKB group.
 *  - macOS: a small explicit table (see MAC_LAYOUT_IDS).
 */
export function detectKeyboardLayoutId(
  detected: DetectedKeyboardLayout | null,
  entities: readonly KeyboardLayout[],
): string | null {
  if (!detected) {
    return null;
  }
  const { platform, info } = detected;
  let candidate: string | null = null;

  if (platform === 'win32' && 'id' in info && 'name' in info) {
    const klid = info.id.toLowerCase();
    return entities.find((e) => e.reference?.toLowerCase().endsWith(`/${klid}/`))?.id ?? null;
  } else if (platform === 'darwin' && 'id' in info) {
    candidate = MAC_LAYOUT_IDS[info.id] ?? null;
  } else if (platform === 'linux' && 'layout' in info) {
    // `layout`/`variant` hold one comma-separated entry per XKB group.
    const layout = info.layout.split(',')[info.group]?.trim();
    const variant = info.variant.split(',')[info.group]?.trim();
    if (layout) {
      candidate = `${layout}${variant ? `-${variant}` : ''}@xkeyboard`;
    }
  }
  return candidate !== null && entities.some((e) => e.id === candidate) ? candidate : null;
}
