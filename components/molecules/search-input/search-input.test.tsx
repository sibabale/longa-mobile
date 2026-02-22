import React from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from 'styled-components/native';

import { SearchInput } from './search-input';
import { lightTheme } from '@/theme/styled-theme';
import type { LocationResult } from '@/lib/mapbox-search';

const mockSearch = jest.fn();
const mockSelectSuggestion = jest.fn();
const mockClear = jest.fn();

jest.mock('@/hooks/use-mapbox-location-search', () => ({
  useMapboxLocationSearch: jest.fn(() => ({
    suggestions: [],
    isLoading: false,
    search: mockSearch,
    selectSuggestion: mockSelectSuggestion,
    clear: mockClear,
    resetSession: jest.fn(),
  })),
}));

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

function mockHookWithSuggestions(suggestions: Array<{ mapbox_id: string; name: string; full_address?: string; place_formatted: string }>) {
  const { useMapboxLocationSearch } = jest.requireMock<typeof import('@/hooks/use-mapbox-location-search')>('@/hooks/use-mapbox-location-search');
  (useMapboxLocationSearch as jest.Mock).mockReturnValue({
    suggestions,
    isLoading: false,
    search: mockSearch,
    selectSuggestion: mockSelectSuggestion,
    clear: mockClear,
    resetSession: jest.fn(),
  });
}

function mockHookWithLoading() {
  const { useMapboxLocationSearch } = jest.requireMock<typeof import('@/hooks/use-mapbox-location-search')>('@/hooks/use-mapbox-location-search');
  (useMapboxLocationSearch as jest.Mock).mockReturnValue({
    suggestions: [],
    isLoading: true,
    search: mockSearch,
    selectSuggestion: mockSelectSuggestion,
    clear: mockClear,
    resetSession: jest.fn(),
  });
}

describe('SearchInput', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { useMapboxLocationSearch } = jest.requireMock<typeof import('@/hooks/use-mapbox-location-search')>('@/hooks/use-mapbox-location-search');
    (useMapboxLocationSearch as jest.Mock).mockReturnValue({
      suggestions: [],
      isLoading: false,
      search: mockSearch,
      selectSuggestion: mockSelectSuggestion,
      clear: mockClear,
      resetSession: jest.fn(),
    });
  });

  it('renders with placeholder', () => {
    renderWithTheme(
      <SearchInput placeholder="Where from?" testID="origin-search" />,
    );
    expect(screen.getByPlaceholderText('Where from?')).toBeOnTheScreen();
  });

  it('renders with default placeholder when not provided', () => {
    renderWithTheme(<SearchInput testID="search" />);
    expect(screen.getByPlaceholderText('Search location...')).toBeOnTheScreen();
  });

  it('calls onChangeText when user types', () => {
    const onChangeText = jest.fn();
    renderWithTheme(
      <SearchInput testID="search" onChangeText={onChangeText} />,
    );
    const input = screen.getByTestId('search-input');
    fireEvent.changeText(input, 'Cape Town');
    expect(onChangeText).toHaveBeenCalledWith('Cape Town');
    expect(mockSearch).toHaveBeenCalledWith('Cape Town');
  });

  it('calls onSelect when user selects a suggestion', async () => {
    const mockLocation: LocationResult = {
      id: 'mb-1',
      name: 'Cape Town',
      address: 'Cape Town, Western Cape, South Africa',
      coordinates: { latitude: -33.9, longitude: 18.4 },
    };
    mockSelectSuggestion.mockResolvedValue(mockLocation);
    mockHookWithSuggestions([
      { mapbox_id: 'mb-1', name: 'Cape Town', full_address: 'Cape Town, Western Cape', place_formatted: 'Cape Town' },
    ]);

    const onSelect = jest.fn();
    renderWithTheme(<SearchInput testID="search" onSelect={onSelect} />);

    const suggestion = screen.getByTestId('search-suggestion-mb-1');
    await act(async () => {
      fireEvent.press(suggestion);
    });

    expect(onSelect).toHaveBeenCalledWith(mockLocation);
    expect(screen.getByDisplayValue('Cape Town, Western Cape, South Africa')).toBeOnTheScreen();
  });

  it('clears suggestions on blur after delay', () => {
    jest.useFakeTimers();
    mockHookWithSuggestions([
      { mapbox_id: 'mb-1', name: 'Place', place_formatted: 'Place' },
    ]);

    renderWithTheme(<SearchInput testID="search" />);
    expect(screen.getByTestId('search-suggestions')).toBeOnTheScreen();

    const input = screen.getByTestId('search-input');
    fireEvent(input, 'blur');

    act(() => {
      jest.advanceTimersByTime(150);
    });

    expect(mockClear).toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('renders suggestions when hook returns them', () => {
    mockHookWithSuggestions([
      { mapbox_id: '1', name: 'Cape Town', full_address: 'Cape Town, Western Cape', place_formatted: 'Cape Town' },
      { mapbox_id: '2', name: 'Joburg', place_formatted: 'Johannesburg' },
    ]);

    renderWithTheme(<SearchInput testID="search" />);
    expect(screen.getByText('Cape Town, Western Cape')).toBeOnTheScreen();
    expect(screen.getByText('Joburg, Johannesburg')).toBeOnTheScreen();
  });

  it('renders loading placeholder when loading and value present', () => {
    mockHookWithLoading();
    renderWithTheme(<SearchInput testID="search" />);

    const input = screen.getByTestId('search-input');
    fireEvent.changeText(input, 'Cape');

    expect(screen.getByText('Searching...')).toBeOnTheScreen();
    expect(screen.getByTestId('search-loading')).toBeOnTheScreen();
  });

  it('does not call onSelect when selectSuggestion returns null', async () => {
    mockSelectSuggestion.mockResolvedValue(null);
    mockHookWithSuggestions([
      { mapbox_id: 'mb-1', name: 'Place', place_formatted: 'Place' },
    ]);

    const onSelect = jest.fn();
    renderWithTheme(<SearchInput testID="search" onSelect={onSelect} />);

    await act(async () => {
      fireEvent.press(screen.getByTestId('search-suggestion-mb-1'));
    });

    expect(onSelect).not.toHaveBeenCalled();
  });
});
