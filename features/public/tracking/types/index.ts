import type { IconInput } from 'morphicons/react';

// Raw values as the search form holds them
export interface TrackingSearchValues {
  tracking: string;
  code: string;
}

export type TrackingSearchField = keyof TrackingSearchValues;

export type TrackingSearchErrors = Partial<Record<TrackingSearchField, string>>;

// What the visitor typed, reduced to what /seguimiento/[code] understands; null fields did not validate
export interface ParsedTrackingInput {
  tracking: string | null;
  code: string | null;
}

// One kind of document the public page can verify
export interface VerifiableDocument {
  icon: IconInput;
  title: string;
  description: string;
}

export interface UseTrackingSearchResult {
  values: TrackingSearchValues;
  errors: TrackingSearchErrors;
  isPending: boolean;
  setField: (field: TrackingSearchField, value: string) => void;
  submit: () => void;
}
