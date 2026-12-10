// Messages between Configuración › Sitio web (parent window) and its live preview (/site-preview in an iframe). Both
// sides check the origin: only the panel of this same site may hand the preview an unsaved form

export const SITE_PREVIEW_PATH = '/site-preview';

// The preview finished loading and waits for the form
export const PREVIEW_READY = 'site-preview:ready';
// The panel hands the current, unsaved form values
export const PREVIEW_VALUES = 'site-preview:values';
// The panel asks the preview to scroll to the part of the home being edited
export const PREVIEW_FOCUS = 'site-preview:focus';

// Part of the home a settings page edits: the top (cover, menu, bars), the blocks below the cover, or the footer
export type PreviewFocus = 'top' | 'sections' | 'bottom';

export interface PreviewReadyMessage {
  type: typeof PREVIEW_READY;
}

export interface PreviewValuesMessage<V> {
  type: typeof PREVIEW_VALUES;
  values: V;
}

export interface PreviewFocusMessage {
  type: typeof PREVIEW_FOCUS;
  focus: PreviewFocus;
}

// Devices the preview can mimic: the iframe takes this exact size, so the page's own breakpoints apply as on a phone
export interface PreviewDevice {
  key: 'mobile' | 'tablet' | 'desktop';
  label: string;
  width: number;
  height: number;
}

export const PREVIEW_DEVICES: PreviewDevice[] = [
  { key: 'mobile', label: 'Celular', width: 390, height: 844 },
  { key: 'tablet', label: 'Tablet', width: 820, height: 1180 },
  { key: 'desktop', label: 'Escritorio', width: 1440, height: 900 },
];

// Narrows an unknown message to one of the preview's own, by its type tag
export const isPreviewMessage = (data: unknown, type: string): boolean => typeof data === 'object' && data !== null && (data as { type?: unknown }).type === type;
