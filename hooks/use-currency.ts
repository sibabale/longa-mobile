import countryToCurrency from "country-to-currency";

import { getCurrencySymbol } from "@/lib/currency-utils";

import { useUserCountry } from "@/contexts/user-country-context";

const FALLBACK_CURRENCY = "ZAR";

/**
 * Returns currency code and symbol based on the user's country.
 * Uses country-to-currency mapping with ZAR as fallback when country is unknown.
 */
export function useCurrency(): { currencyCode: string; currencySymbol: string } {
  const country = useUserCountry();

  const currencyCode =
    (country && (countryToCurrency as Record<string, string>)[country]) ??
    FALLBACK_CURRENCY;

  const currencySymbol = getCurrencySymbol(currencyCode);

  return { currencyCode, currencySymbol };
}
