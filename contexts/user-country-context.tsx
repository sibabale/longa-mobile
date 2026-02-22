import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import * as Localization from 'expo-localization';
import * as Location from 'expo-location';

type UserCountryContextValue = {
  country: string | null;
};

const UserCountryContext = createContext<UserCountryContextValue>({
  country: null,
});

function getLocaleCountryFallback(): string | null {
  try {
    const locales = Localization.getLocales();
    const region = locales[0]?.regionCode;
    return region ?? null;
  } catch {
    return null;
  }
}

export function UserCountryProvider({ children }: { children: ReactNode }) {
  const [country, setCountry] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function resolveCountry() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          return getLocaleCountryFallback();
        }

        const hasServices = await Location.hasServicesEnabledAsync();
        if (!hasServices) {
          return getLocaleCountryFallback();
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Low,
        });

        const [address] = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        return address?.isoCountryCode ?? getLocaleCountryFallback();
      } catch {
        return getLocaleCountryFallback();
      }
    }

    resolveCountry().then((code) => {
      if (!cancelled && code) {
        setCountry(code);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <UserCountryContext.Provider value={{ country }}>
      {children}
    </UserCountryContext.Provider>
  );
}

export function useUserCountry(): string | null {
  const { country } = useContext(UserCountryContext);
  return country;
}
