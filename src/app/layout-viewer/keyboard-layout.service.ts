import { Injectable, NgZone, computed, effect, inject, signal } from '@angular/core';
import {
  CHINESE_KEYBOARD_LAYOUTS,
  KEYBOARD_LAYOUTS_FROM_KBDLAYOUT,
  KEYBOARD_LAYOUTS_FROM_XKEYBOARD,
  KeyboardLayout,
} from 'tangent-cc-lib';
import { KeyboardLayoutApi } from '../global-key';
import { detectKeyboardLayoutId } from './detect-keyboard-layout';

const SELECTED_KEY = 'sirius.keyboardLayout.selectedId';
const DEFAULT_ID = 'us';

/** All available OS keyboard layouts (Windows kbdlayout + Linux xkb + Chinese). */
const KEYBOARD_LAYOUTS: KeyboardLayout[] = [
  ...KEYBOARD_LAYOUTS_FROM_KBDLAYOUT,
  ...KEYBOARD_LAYOUTS_FROM_XKEYBOARD,
  ...CHINESE_KEYBOARD_LAYOUTS,
];

/**
 * Holds the available OS keyboard layouts and the current selection. Replaces
 * Alnitak's LayoutViewerKeyboardLayoutStore.
 */
@Injectable({ providedIn: 'root' })
export class KeyboardLayoutService {
  private readonly zone = inject(NgZone);
  private readonly api: KeyboardLayoutApi | undefined = window.sirius?.keyboardLayout;

  readonly entities = KEYBOARD_LAYOUTS;
  /** Layout id the OS currently reports, or null (browser, unsupported, no match). */
  readonly detectedId = signal<string | null>(null);
  // A saved id that no longer exists (e.g. a layout renamed by a library update)
  // falls back to the default instead of leaving nothing selected.
  readonly selectedId = signal<string>(
    savedKeyboardLayoutId(this.entities.map((k) => k.id)) ?? DEFAULT_ID,
  );

  readonly selectedEntity = computed<KeyboardLayout | null>(
    () => this.entities.find((k) => k.id === this.selectedId()) ?? null,
  );

  readonly hasDeadKey = computed<boolean>(() => {
    const layout = this.selectedEntity()?.layout;
    if (!layout) {
      return false;
    }
    return Object.values(layout).some((key) =>
      Object.values(key ?? {}).some((output) => output?.type === 'dead-key'),
    );
  });

  readonly detectedEntity = computed<KeyboardLayout | null>(
    () => this.entities.find((k) => k.id === this.detectedId()) ?? null,
  );

  constructor() {
    effect(() => localStorage.setItem(SELECTED_KEY, this.selectedId()));
    if (this.api) {
      this.refreshDetected();
      this.api.onChange(() => this.refreshDetected());
    }
  }

  /** Applies the layout the OS currently uses (no-op if none was detected). */
  useDetected(): void {
    const id = this.detectedId();
    if (id !== null) {
      this.setSelectedId(id);
    }
  }

  private refreshDetected(): void {
    this.api
      ?.get()
      .then((detected) =>
        this.zone.run(() => this.detectedId.set(detectKeyboardLayoutId(detected, this.entities))),
      )
      .catch(() => this.zone.run(() => this.detectedId.set(null)));
  }

  setSelectedId(id: string): void {
    this.selectedId.set(id);
  }

  reset(): void {
    this.setSelectedId(DEFAULT_ID);
  }

  get defaultId(): string {
    return DEFAULT_ID;
  }
}

function savedKeyboardLayoutId(knownIds: string[]): string | null {
  const saved = localStorage.getItem(SELECTED_KEY);
  return saved !== null && knownIds.includes(saved) ? saved : null;
}
