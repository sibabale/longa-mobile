import React from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from 'styled-components/native';
import { ThemeProvider as NavThemeProvider } from '@react-navigation/native';

import { DestinationPage } from './destination-page';
import { lightTheme } from '@/theme/styled-theme';

jest.mock('@/contexts/user-country-context', () => ({
  useUserCountry: () => null,
}));

const mockSelectSuggestion = jest.fn().mockResolvedValue({
  id: '1',
  name: 'Giants',
  address: 'Giants Dugout - Oracle Park',
  coordinates: { latitude: 37.7786, longitude: -122.3893 },
});

jest.mock('@/hooks/use-mapbox-location-search', () => ({
  useMapboxLocationSearch: () => ({
    suggestions: [
      {
        mapbox_id: '1',
        name: 'Giants',
        full_address: 'Giants Dugout - Oracle Park',
        place_formatted: 'Oracle Park',
      },
    ],
    isLoading: false,
    search: jest.fn(),
    selectSuggestion: mockSelectSuggestion,
    clear: jest.fn(),
    resetSession: jest.fn(),
  }),
}));

function renderWithTheme(ui: React.ReactElement) {
  return render(
    <NavThemeProvider value={{ dark: false } as never}>
      <ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>
    </NavThemeProvider>
  );
}

describe('DestinationPage', () => {
  it('renders the page title', () => {
    renderWithTheme(<DestinationPage />);
    expect(screen.getByText('Where would you like to go?')).toBeOnTheScreen();
  });

  it('renders the search input with placeholder', () => {
    renderWithTheme(<DestinationPage />);
    expect(
      screen.getByPlaceholderText('Destination')
    ).toBeOnTheScreen();
  });

  it('renders the back button', () => {
    renderWithTheme(<DestinationPage />);
    expect(
      screen.getByRole('button', { name: 'Go back' })
    ).toBeOnTheScreen();
  });

  it('renders Mapbox suggestions when available', () => {
    renderWithTheme(<DestinationPage />);
    expect(screen.getByText('Giants')).toBeOnTheScreen();
  });

  it('back button is pressable', () => {
    renderWithTheme(<DestinationPage />);
    fireEvent.press(screen.getByRole('button', { name: 'Go back' }));
  });

  it('renders Continue button', () => {
    renderWithTheme(<DestinationPage />);
    expect(
      screen.getByRole('button', { name: 'Continue' })
    ).toBeOnTheScreen();
  });

  it('Continue button is disabled when no suggestion is selected', () => {
    renderWithTheme(<DestinationPage />);
    const continueButton = screen.getByRole('button', { name: 'Continue' });
    expect(continueButton.props.accessibilityState?.disabled).toBe(true);
  });

  it('Continue button is enabled when a suggestion is selected', async () => {
    renderWithTheme(<DestinationPage />);

    fireEvent.press(
      screen.getByRole('button', {
        name: 'Select Giants, Giants Dugout - Oracle Park',
      })
    );

    await act(async () => {
      await Promise.resolve();
    });

    const continueButton = screen.getByRole('button', { name: 'Continue' });
    expect(continueButton.props.accessibilityState?.disabled).toBe(false);
  });
});
