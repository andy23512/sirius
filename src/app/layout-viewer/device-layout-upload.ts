import { DeviceLayout } from 'tangent-cc-lib';
import { DEFAULT_MESSAGES, Messages } from '../i18n/messages';

/** Devices whose layout entry we accept from a full CharaChorder backup. */
const ACCEPTED_DEVICES = ['One', 'ONE', 'TWO', 'M4G'];

/**
 * Parse an uploaded CharaChorder layout file into a DeviceLayout. Accepts either
 * a full backup ({ history: [[ { type: 'layout', device, layout } ... ]] }) or a
 * bare layout object ({ layout: [...] }). Ported from Alnitak's
 * loadDeviceLayoutFile() + DeviceLayoutImportDialog. Error messages are written in
 * the language of `messages`.
 */
export function parseDeviceLayoutFile(
  fileName: string,
  text: string,
  messages: Messages = DEFAULT_MESSAGES,
): DeviceLayout {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(messages.errorInvalidJson);
  }

  if (typeof data !== 'object' || data === null) {
    throw new Error(messages.errorNoLayout);
  }

  const record = data as { history?: unknown; layout?: unknown };
  let layoutItem: { layout?: unknown } | null = null;

  if (Array.isArray(record.history)) {
    const firstHistory = record.history[0];
    if (Array.isArray(firstHistory)) {
      layoutItem =
        firstHistory.find(
          (item: { type?: string; device?: string }) =>
            item?.type === 'layout' && ACCEPTED_DEVICES.includes(item?.device ?? ''),
        ) ?? null;
    }
  } else {
    layoutItem = record as { layout?: unknown };
  }

  if (!layoutItem || !Array.isArray(layoutItem.layout)) {
    throw new Error(messages.errorNoLayout);
  }

  const layout = layoutItem.layout;
  validateLayoutShape(layout, messages);

  const name = fileName.replace(/\.[^.]+$/, '') || messages.uploadedLayout;
  return {
    id: `${name}-${Date.now()}`,
    name,
    layout: layout as DeviceLayout['layout'],
  };
}

function validateLayoutShape(layout: unknown[], messages: Messages): void {
  if (layout.length < 3 || layout.length > 4) {
    throw new Error(messages.errorLayerCount(layout.length));
  }
  for (const layer of layout) {
    if (
      !Array.isArray(layer) ||
      (layer.length !== 90 && layer.length !== 67) ||
      layer.some((code) => typeof code !== 'number')
    ) {
      throw new Error(messages.errorLayerShape);
    }
  }
}
