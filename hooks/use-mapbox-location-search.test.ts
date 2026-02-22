import { renderHook, act, waitFor } from "@testing-library/react-native";
import { useMapboxLocationSearch } from "./use-mapbox-location-search";
import * as mapboxSearch from "@/lib/mapbox-search";

jest.mock("@/lib/mapbox-search");

describe("useMapboxLocationSearch", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns search, selectSuggestion, clear, resetSession and state", () => {
    (mapboxSearch.suggestLocation as jest.Mock).mockResolvedValue({
      suggestions: [],
      attribution: "",
    });

    const { result } = renderHook(() => useMapboxLocationSearch());

    expect(result.current).toMatchObject({
      suggestions: [],
      isLoading: false,
    });
    expect(typeof result.current.search).toBe("function");
    expect(typeof result.current.selectSuggestion).toBe("function");
    expect(typeof result.current.clear).toBe("function");
    expect(typeof result.current.resetSession).toBe("function");
  });

  it("search updates suggestions when API returns results", async () => {
    const mockSuggestions = [
      {
        mapbox_id: "1",
        name: "Cape Town",
        place_formatted: "Cape Town, Western Cape",
        full_address: "Cape Town, South Africa",
      },
    ];

    (mapboxSearch.suggestLocation as jest.Mock).mockResolvedValue({
      suggestions: mockSuggestions,
      attribution: "",
    });

    const { result } = renderHook(() =>
      useMapboxLocationSearch({ debounceMs: 0 })
    );

    act(() => {
      result.current.search("Cape Town");
    });

    await waitFor(() => {
      expect(result.current.suggestions).toEqual(mockSuggestions);
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("search clears suggestions for empty query", async () => {
    (mapboxSearch.suggestLocation as jest.Mock).mockResolvedValue({
      suggestions: [{ mapbox_id: "1", name: "Place", place_formatted: "Place" }],
      attribution: "",
    });

    const { result } = renderHook(() =>
      useMapboxLocationSearch({ debounceMs: 0 })
    );

    act(() => {
      result.current.search("Cape Town");
    });
    await waitFor(() => {
      expect(result.current.suggestions.length).toBeGreaterThan(0);
    });

    act(() => {
      result.current.search("");
    });
    await waitFor(() => {
      expect(result.current.suggestions).toEqual([]);
    });
  });

  it("selectSuggestion returns LocationResult from retrieveLocation", async () => {
    const mockLocation = {
      id: "1",
      name: "Cape Town",
      address: "Cape Town, South Africa",
      coordinates: { latitude: -33.9, longitude: 18.4 },
    };

    (mapboxSearch.retrieveLocation as jest.Mock).mockResolvedValue(mockLocation);

    const { result } = renderHook(() => useMapboxLocationSearch());

    let selected: Awaited<ReturnType<typeof result.current.selectSuggestion>>;
    await act(async () => {
      selected = await result.current.selectSuggestion("1");
    });

    expect(selected!).toEqual(mockLocation);
  });

  it("clear resets suggestions", async () => {
    (mapboxSearch.suggestLocation as jest.Mock).mockResolvedValue({
      suggestions: [{ mapbox_id: "1", name: "Place", place_formatted: "Place" }],
      attribution: "",
    });

    const { result } = renderHook(() =>
      useMapboxLocationSearch({ debounceMs: 0 })
    );

    act(() => {
      result.current.search("Place");
    });
    await waitFor(() => {
      expect(result.current.suggestions.length).toBeGreaterThan(0);
    });

    act(() => {
      result.current.clear();
    });

    expect(result.current.suggestions).toEqual([]);
  });
});
