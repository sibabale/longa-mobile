import { Icon, Text } from "@/components/atoms";
import { useCaptureEvent } from "@/hooks/use-capture-event";
import { useMapboxLocationSearch } from "@/hooks/use-mapbox-location-search";
import type { LocationResult } from "@/lib/mapbox-search";
import type { Href } from "expo-router";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "styled-components/native";

import { LocationSearchContent } from "@/components/organisms/location-search-content";
import type { LocationSuggestionItem } from "@/components/organisms/location-suggestions-content";
import { LocationSuggestionsContent } from "@/components/organisms/location-suggestions-content";
import data from "./data.json";
import { LocationSearchLoading } from "./location-search-loading";
import {
  ContentArea,
  HeaderRow,
  LocationSearchContainer,
  PrimaryActionButton,
  PrimaryActionContainer,
  PrimaryActionLabel,
  SearchInput,
  SearchInputWrapper,
  SearchSection,
  TitleSection,
} from "./location-search.styles";

export type PrimaryActionContext = {
  selected: LocationSuggestionItem | null;
  searchText: string;
  /** Present when useMapboxSearch is true and user selected a Mapbox result */
  locationResult?: LocationResult | null;
};

export type PrimaryAction = {
  label: string;
  href: Href;
  getParams?: (context: PrimaryActionContext) => Record<string, string>;
};

export type LocationSearchProps = {
  title: string;
  testID: string;
  screenName: string;
  placeholder: string;
  primaryAction?: PrimaryAction;
  suggestionsData?: LocationSuggestionItem[];
  /** Use Mapbox API for live location suggestions instead of static suggestionsData */
  useMapboxSearch?: boolean;
  proximity?: string;
  country?: string;
};

function mapboxToSuggestion(
  s: { name: string; full_address?: string; place_formatted: string }
): LocationSuggestionItem {
  return {
    location: s.name,
    fullAddress: s.full_address ?? s.place_formatted,
  };
}

export function LocationSearch({
  title,
  testID,
  screenName,
  placeholder,
  primaryAction,
  suggestionsData,
  useMapboxSearch = false,
  proximity,
  country,
}: LocationSearchProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const capture = useCaptureEvent();
  const [isLoading, setIsLoading] = useState(!useMapboxSearch);
  const [searchText, setSearchText] = useState("");
  const [selectedSuggestion, setSelectedSuggestion] = useState<
    LocationSuggestionItem | null
  >(null);
  const [locationResult, setLocationResult] = useState<LocationResult | null>(
    null
  );

  const {
    suggestions: mapboxSuggestions,
    isLoading: mapboxLoading,
    search: mapboxSearch,
    selectSuggestion: mapboxSelectSuggestion,
  } = useMapboxLocationSearch({
    proximity,
    country,
    debounceMs: 300,
  });

  useEffect(() => {
    if (!useMapboxSearch) {
      const timer = setTimeout(() => setIsLoading(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [useMapboxSearch]);

  const handleBackPress = useCallback(() => {
    capture(`${screenName.toLowerCase()}_back_pressed`, { screen: screenName });
    router.back();
  }, [capture, router, screenName]);

  const handleSearchFocus = useCallback(() => {
    capture(`${screenName.toLowerCase()}_search_focused`, {
      screen: screenName,
    });
  }, [capture, screenName]);

  const handleSearchChange = useCallback(
    (text: string) => {
      setSearchText(text);
      setSelectedSuggestion(null);
      setLocationResult(null);
      if (useMapboxSearch) {
        mapboxSearch(text);
      }
      if (text.length > 0) {
        capture(`${screenName.toLowerCase()}_search_typed`, {
          screen: screenName,
          length: text.length,
        });
      }
    },
    [capture, mapboxSearch, screenName, useMapboxSearch],
  );

  const handleMapboxSuggestionPress = useCallback(
    async (item: LocationSuggestionItem, mapboxId: string) => {
      setSelectedSuggestion(item);
      capture(`${screenName.toLowerCase()}_suggestion_selected`, {
        screen: screenName,
        location: item.location,
      });
      const result = await mapboxSelectSuggestion(mapboxId);
      setLocationResult(result ?? null);
    },
    [capture, mapboxSelectSuggestion, screenName],
  );

  const handleStaticSuggestionPress = useCallback(
    (item: LocationSuggestionItem) => {
      setSelectedSuggestion(item);
      capture(`${screenName.toLowerCase()}_suggestion_selected`, {
        screen: screenName,
        location: item.location,
      });
    },
    [capture, screenName],
  );

  const handlePrimaryActionPress = useCallback(() => {
    if (useMapboxSearch) {
      if (!primaryAction || !locationResult) return;
    } else if (suggestionsData) {
      if (!primaryAction || !selectedSuggestion) return;
    } else {
      if (!primaryAction || searchText.length < 2) return;
    }
    capture(`${screenName.toLowerCase()}_primary_action_pressed`, {
      screen: screenName,
    });
    const params = primaryAction.getParams?.({
      selected: selectedSuggestion ?? null,
      searchText,
      locationResult: useMapboxSearch ? locationResult ?? null : undefined,
    });
    if (params && Object.keys(params).length > 0) {
      router.push({
        pathname: primaryAction.href,
        params,
      } as Parameters<typeof router.push>[0]);
    } else {
      router.push(primaryAction.href);
    }
  }, [
    capture,
    locationResult,
    primaryAction,
    router,
    screenName,
    searchText.length,
    selectedSuggestion,
    suggestionsData,
    useMapboxSearch,
  ]);

  const isPrimaryActionDisabled = useMapboxSearch
    ? !primaryAction || !locationResult
    : suggestionsData
      ? !primaryAction || !selectedSuggestion
      : !primaryAction || searchText.length < 2;

  const mapboxSuggestionsAsItems = useMemo(
    () => mapboxSuggestions.map(mapboxToSuggestion),
    [mapboxSuggestions]
  );

  const filteredSuggestions = useMemo(() => {
    if (useMapboxSearch) return mapboxSuggestionsAsItems;
    if (!suggestionsData) return [];
    const query = searchText.trim().toLowerCase();
    if (!query) return [];
    return suggestionsData.filter(
      (item) =>
        item.location.toLowerCase().includes(query) ||
        item.fullAddress.toLowerCase().includes(query)
    );
  }, [
    mapboxSuggestionsAsItems,
    searchText,
    suggestionsData,
    useMapboxSearch,
  ]);

  return (
    <LocationSearchContainer testID={testID}>
      <HeaderRow style={{ paddingTop: insets.top + 8 }}>
        <Pressable
          testID={`${testID}-back-button`}
          onPress={handleBackPress}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => ({
            padding: 8,
            marginRight: 8,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Icon name="arrow-back" size={24} color={theme.colors.title} />
        </Pressable>
      </HeaderRow>
      <TitleSection>
        <Text
          testID={`${testID}-title`}
          fontSize="35px"
          textAlign="left"
          fontFamily={theme.fonts.semiBold}
          color={theme.colors.title}
        >
          {title}
        </Text>
      </TitleSection>
      <SearchSection>
        <SearchInputWrapper testID={`${testID}-search-wrapper`}>
          <Icon
            name="search"
            size={24}
            color={theme.colors.tagline}
            testID={`${testID}-search-icon`}
          />
          <SearchInput
            testID={`${testID}-search-input`}
            placeholder={placeholder}
            placeholderTextColor={theme.colors.tagline}
            value={searchText}
            onChangeText={handleSearchChange}
            onFocus={handleSearchFocus}
            editable={!isLoading}
            accessibilityLabel={placeholder}
            accessibilityHint={`Search for ${placeholder.toLowerCase()}`}
          />
        </SearchInputWrapper>
      </SearchSection>
      <ContentArea>
        {isLoading ? (
          <LocationSearchLoading testID={`${testID}-loading`} />
        ) : useMapboxSearch && mapboxLoading && searchText.length > 0 && filteredSuggestions.length === 0 ? (
          <LocationSearchLoading testID={`${testID}-loading`} />
        ) : useMapboxSearch || suggestionsData ? (
          <LocationSuggestionsContent
            items={filteredSuggestions}
            selectedItem={selectedSuggestion}
            onItemPress={
              useMapboxSearch
                ? (item) => {
                    const idx = mapboxSuggestionsAsItems.findIndex(
                      (s) =>
                        s.location === item.location &&
                        s.fullAddress === item.fullAddress
                    );
                    if (idx >= 0 && mapboxSuggestions[idx]) {
                      handleMapboxSuggestionPress(
                        item,
                        mapboxSuggestions[idx].mapbox_id
                      );
                    }
                  }
                : handleStaticSuggestionPress
            }
            testID={`${testID}-suggestions`}
          />
        ) : primaryAction ? null : (
          <LocationSearchContent items={data} testID={`${testID}-content`} />
        )}
      </ContentArea>
      {primaryAction && !isLoading && (
        <PrimaryActionContainer
          style={{ paddingBottom: insets.bottom + 24 }}
          testID={`${testID}-primary-action-container`}
        >
          <PrimaryActionButton
            testID={`${testID}-primary-action-button`}
            disabled={isPrimaryActionDisabled}
            onPress={handlePrimaryActionPress}
            accessibilityRole="button"
            accessibilityLabel={primaryAction.label}
            accessibilityState={{ disabled: isPrimaryActionDisabled }}
          >
            <PrimaryActionLabel>{primaryAction.label}</PrimaryActionLabel>
          </PrimaryActionButton>
        </PrimaryActionContainer>
      )}
    </LocationSearchContainer>
  );
}
