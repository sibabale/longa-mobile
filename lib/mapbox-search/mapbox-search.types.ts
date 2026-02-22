export type MapboxSuggestion = {
  mapbox_id: string;
  name: string;
  full_address?: string;
  address?: string;
  place_formatted: string;
  feature_type: string;
  context?: {
    country?: { name: string; country_code: string };
    region?: { name: string };
    place?: { name: string };
  };
};

export type MapboxSuggestResponse = {
  suggestions: MapboxSuggestion[];
  attribution: string;
};

export type MapboxRetrieveFeature = {
  type: 'Feature';
  geometry: { coordinates: [number, number]; type: 'Point' };
  properties: {
    mapbox_id: string;
    name: string;
    full_address?: string;
    place_formatted: string;
    coordinates: { longitude: number; latitude: number };
  };
};

export type MapboxRetrieveResponse = {
  type: 'FeatureCollection';
  features: MapboxRetrieveFeature[];
};

export type LocationResult = {
  id: string;
  name: string;
  address: string;
  coordinates: { latitude: number; longitude: number };
};
