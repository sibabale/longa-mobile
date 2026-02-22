import { useCallback, useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { useTheme } from 'styled-components/native';

import { Text } from '@/components/atoms';
import type { LocationResult } from '@/lib/mapbox-search';
import { useMapboxLocationSearch } from '@/hooks/use-mapbox-location-search';

import {
  Container,
  Input,
  LoadingPlaceholder,
  SuggestionItem,
  SuggestionsWrapper,
} from './search-input.styles';

export type SearchInputProps = {
  placeholder?: string;
  value?: string;
  onSelect?: (location: LocationResult) => void;
  onChangeText?: (text: string) => void;
  country?: string;
  proximity?: string;
  testID?: string;
  debugLabel?: string;
};

export function SearchInput({
  placeholder = 'Search location...',
  value: controlledValue,
  onSelect,
  onChangeText,
  country,
  proximity,
  testID = 'search-input',
  debugLabel,
}: SearchInputProps) {
  const theme = useTheme();
  const [value, setValue] = useState(controlledValue ?? '');

  const {
    suggestions,
    isLoading,
    search,
    selectSuggestion,
    clear,
  } = useMapboxLocationSearch({
    country,
    proximity,
    debounceMs: 300,
    debugLabel,
  });

  useEffect(() => {
    if (controlledValue !== undefined) setValue(controlledValue);
  }, [controlledValue]);

  const handleChangeText = useCallback(
    (text: string) => {
      setValue(text);
      search(text);
      onChangeText?.(text);
    },
    [search, onChangeText],
  );

  const handleSelect = useCallback(
    async (mapboxId: string) => {
      Keyboard.dismiss();
      const result = await selectSuggestion(mapboxId);
      if (result && onSelect) {
        setValue(result.address);
        onSelect(result);
      }
    },
    [selectSuggestion, onSelect],
  );

  const handleBlur = useCallback(() => {
    setTimeout(() => clear(), 150);
  }, [clear]);

  const displayText = (s: { name: string; full_address?: string; place_formatted: string }) =>
    s.full_address ?? `${s.name}, ${s.place_formatted}`;

  return (
    <Container testID={testID}>
      <Input
        testID={`${testID}-input`}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.tagline}
        value={value}
        onChangeText={handleChangeText}
        onBlur={handleBlur}
        returnKeyType="search"
        autoCorrect={false}
      />
      {suggestions.length > 0 && (
        <SuggestionsWrapper
          testID={`${testID}-suggestions`}
          keyboardShouldPersistTaps="handled"
        >
          {suggestions.map((item) => (
            <SuggestionItem
              key={item.mapbox_id}
              testID={`${testID}-suggestion-${item.mapbox_id}`}
              onPress={() => handleSelect(item.mapbox_id)}
              activeOpacity={0.7}
            >
              <Text
                fontSize="15px"
                fontFamily={theme.fonts.regular}
                color={theme.colors.title}
                textAlign="left"
              >
                {displayText(item)}
              </Text>
            </SuggestionItem>
          ))}
        </SuggestionsWrapper>
      )}
      {isLoading && suggestions.length === 0 && value.length > 0 && (
        <LoadingPlaceholder testID={`${testID}-loading`}>
          <Text
            fontSize="15px"
            fontFamily={theme.fonts.regular}
            color={theme.colors.tagline}
            textAlign="left"
          >
            Searching...
          </Text>
        </LoadingPlaceholder>
      )}
    </Container>
  );
}
