import { DEFAULT_LANGUAGE, Language } from './languages';
import { enKeyLabels } from './key-labels/en';
import { jaKeyLabels } from './key-labels/ja';
import { zhTWKeyLabels } from './key-labels/zh-TW';
import { en } from './messages/en';
import { ja } from './messages/ja';
import { zhTW } from './messages/zh-TW';

/** Every piece of text in the renderer. Product names (Sirius, CharaChorder) stay in their original form. */
export interface Messages {
  /** The page title and the window title. */
  appTitle: string;
  appSubtitle: string;
  settings: string;
  close: string;
  minimize: string;
  pin: string;
  pinTitle: string;
  passthrough: string;
  passthroughTitle: string;
  toggleFrame: string;
  switchToFrameless: string;
  restoreFrame: string;
  trialStrong: string;
  trialBody: string;
  downloadDesktop: string;
  accessibilityIntro: string;
  accessibilityStrong: string;
  accessibilityMiddle: string;
  accessibilityPath: string;
  accessibilityOutro: string;
  openSettings: string;
  keyTester: string;
  localKeysOnly: string;
  clear: string;
  pressAnyKey: string;
  dragLabel: string;
  dragTitle: string;
  exitPassthroughLabel: string;
  exitPassthroughTitle: string;

  language: string;
  deviceLayout: string;
  uploadDeviceLayout: string;
  chooseFile: string;
  uploadHint: string;
  osKeyboardLayout: string;
  searchLayouts: string;
  openLayoutReference: string;
  resetToUs: string;
  useDetectedLayout: string;
  thumb3Switch: string;
  on: string;
  off: string;

  layer: string;
  modifiers: string;
  layerTitle: (layer: number | string) => string;
  deadKeyLegend: string;
  selectLayoutsHint: string;

  /** Built-in device layout names, by id. Product names are kept in their original form. */
  builtInDeviceLayouts: Record<string, string>;
  uploadedLayout: string;

  errorInvalidJson: string;
  errorNoLayout: string;
  errorLayerCount: (found: number) => string;
  errorLayerShape: string;
  errorReadFile: string;

  tooltipCharacter: (value: string) => string;
  tooltipDeadKey: (value: string) => string;
  tooltipWindowsAltCode: (value: string) => string;
  tooltipActionCode: (id: number) => string;
  /** Names of keys and actions, keyed by the `key-label.*` ids from tangent-cc-lib. */
  keyLabels: Record<string, string>;
}

export const MESSAGES: Record<Language, Messages> = {
  en: { ...en, keyLabels: enKeyLabels },
  'zh-TW': { ...zhTW, keyLabels: zhTWKeyLabels },
  ja: { ...ja, keyLabels: jaKeyLabels },
};

export const DEFAULT_MESSAGES: Messages = MESSAGES[DEFAULT_LANGUAGE];

/** Turns a tangent-cc-lib `key-label.*` id into its name; anything else is returned as is. */
export function translateKeyLabel(messages: Messages, title: string): string {
  const id = title.startsWith('key-label.') ? title.slice('key-label.'.length) : null;
  return (id !== null && messages.keyLabels[id]) || title;
}
