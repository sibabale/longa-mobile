import { useCallback, useRef, useState } from 'react';
import {
  retrieveLocation,
  suggestLocation,
  type LocationResult,
} from '@/lib/mapbox-search';

type MapboxSuggestion = {
  mapbox_id: string;
  name: string;
  full_address?: string;
  place_formatted: string;
};

function generateSessionToken(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function useMapboxLocationSearch(options?: {
  proximity?: string;
  country?: string;
  debounceMs?: number;
  debugLabel?: string;
}) {
  const [suggestions, setSuggestions] = useState<MapboxSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const sessionTokenRef = useRef<string>(generateSessionToken());
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const fetchSuggestions = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setSuggestions([]);
        return;
      }

      setIsLoading(true);
      try {
        const data = await suggestLocation(query, {
          sessionToken: sessionTokenRef.current,
          proximity: options?.proximity,
          country: options?.country,
          limit: 5,
        });
        const results = data.suggestions ?? [];
        setSuggestions(results);
      } catch {
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    },
    [options?.proximity, options?.country],
  );

  const search = useCallback(
    (query: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      const ms = options?.debounceMs ?? 300;
      debounceRef.current = setTimeout(() => fetchSuggestions(query), ms);
    },
    [fetchSuggestions, options?.debounceMs],
  );

  const selectSuggestion = useCallback(
    async (mapboxId: string): Promise<LocationResult | null> => {
      const result = await retrieveLocation(mapboxId, sessionTokenRef.current);
      sessionTokenRef.current = generateSessionToken();
      return result;
    },
    [],
  );

  const clear = useCallback(() => {
    setSuggestions([]);
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, []);

  const resetSession = useCallback(() => {
    sessionTokenRef.current = generateSessionToken();
  }, []);

  return {
    suggestions,
    isLoading,
    search,
    selectSuggestion,
    clear,
    resetSession,
  };
}
