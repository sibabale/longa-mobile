import type {
  LocationResult,
  MapboxRetrieveResponse,
  MapboxSuggestResponse,
} from './mapbox-search.types';

const MAPBOX_BASE = 'https://api.mapbox.com/search/searchbox/v1';

const LONGA_API_BASE = process.env.EXPO_PUBLIC_LONGA_API_URL?.trim() || '';

function getAccessToken(): string {
  const token = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
  if (!token) {
    throw new Error(
      'EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN is not set. Add it to your .env file.',
    );
  }
  return token;
}

function longaFetch(url: string, init?: RequestInit): Promise<Response> {
  const method = (init?.method ?? 'GET').toUpperCase();
  const path = new URL(url).pathname + new URL(url).search;
  const timestamp = new Date().toISOString();

  if (__DEV__) {
    const C = { cyan: "\x1b[36m", yellow: "\x1b[33m", reset: "\x1b[0m" };
    console.log(
      `[Longa API] ${C.yellow}timestamp:${C.reset} ${timestamp} ${C.cyan}path:${C.reset} ${method} ${path}`,
    );
  }

  const headers = new Headers(init?.headers);
  if (url.includes('loca.lt')) {
    headers.set('Bypass-Tunnel-Reminder', '1');
  }

  return fetch(url, { ...init, headers }).then((res) => {
    if (__DEV__) {
      const doneAt = new Date().toISOString();
      const status = res.status;
      const statusLabel = status >= 400 ? '❌' : '✓';
      const C = {
        cyan: "\x1b[36m",
        yellow: "\x1b[33m",
        green: "\x1b[32m",
        red: "\x1b[31m",
        reset: "\x1b[0m",
      };
      const statusColor = status >= 400 ? C.red : C.green;
      console.log(
        `[Longa API] ${C.yellow}timestamp:${C.reset} ${doneAt} ${C.cyan}path:${C.reset} ${method} ${path} ${statusColor}status:${C.reset} ${status} ${statusLabel}`,
      );
    }
    return res;
  });
}

type LongaSuggestItem = {
  mapboxId: string;
  name: string;
  fullAddress?: string;
  placeFormatted: string;
  featureType: string;
};

type LongaRetrieveResponse = {
  id: string;
  name: string;
  address: string;
  coordinates: { latitude: number; longitude: number };
};

export async function suggestLocation(
  query: string,
  options: {
    sessionToken: string;
    proximity?: string;
    country?: string;
    limit?: number;
  },
): Promise<MapboxSuggestResponse> {
  if (!query.trim()) return { suggestions: [], attribution: '' };

  if (LONGA_API_BASE) {
    const params = new URLSearchParams({
      q: query.trim(),
      session_token: options.sessionToken,
      limit: String(options.limit ?? 5),
    });
    if (options.proximity) params.set('proximity', options.proximity);
    if (options.country) params.set('country', options.country);

    const base = LONGA_API_BASE.replace(/\/$/, '');
    const res = await longaFetch(`${base}/search/suggest?${params}`);
    if (!res.ok) throw new Error(`Longa suggest failed: ${res.status}`);
    const data: LongaSuggestItem[] = await res.json();
    const suggestions = data.map((s) => ({
      mapbox_id: s.mapboxId,
      name: s.name,
      full_address: s.fullAddress,
      place_formatted: s.placeFormatted,
      feature_type: s.featureType,
    }));
    return { suggestions, attribution: '' };
  }

  const params = new URLSearchParams({
    q: query.trim(),
    access_token: getAccessToken(),
    session_token: options.sessionToken,
    limit: String(options.limit ?? 5),
    language: 'en',
  });
  if (options.proximity) params.set('proximity', options.proximity);
  if (options.country) params.set('country', options.country);

  const res = await fetch(`${MAPBOX_BASE}/suggest?${params}`);
  if (!res.ok) throw new Error(`Mapbox suggest failed: ${res.status}`);
  return res.json();
}

export async function retrieveLocation(
  mapboxId: string,
  sessionToken: string,
): Promise<LocationResult | null> {
  if (LONGA_API_BASE) {
    const base = LONGA_API_BASE.replace(/\/$/, '');
    const params = new URLSearchParams({ session_token: sessionToken });
    const res = await longaFetch(
      `${base}/search/retrieve/${encodeURIComponent(mapboxId)}?${params}`,
    );
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Longa retrieve failed: ${res.status}`);
    }
    const data: LongaRetrieveResponse = await res.json();
    return {
      id: data.id,
      name: data.name,
      address: data.address,
      coordinates: data.coordinates,
    };
  }

  const params = new URLSearchParams({
    access_token: getAccessToken(),
    session_token: sessionToken,
  });

  const res = await fetch(`${MAPBOX_BASE}/retrieve/${mapboxId}?${params}`);
  if (!res.ok) throw new Error(`Mapbox retrieve failed: ${res.status}`);

  const data: MapboxRetrieveResponse = await res.json();
  const feature = data.features?.[0];
  if (!feature) return null;

  const { properties } = feature;
  const [longitude, latitude] = feature.geometry.coordinates;

  return {
    id: properties.mapbox_id,
    name: properties.name,
    address: properties.full_address ?? properties.place_formatted ?? '',
    coordinates: { latitude, longitude },
  };
}
