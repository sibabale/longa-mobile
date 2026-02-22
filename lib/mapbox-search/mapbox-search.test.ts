const originalEnv = process.env;
const originalFetch = global.fetch;

describe("mapbox-search", () => {
  beforeEach(() => {
    process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN = "pk.test";
    process.env.EXPO_PUBLIC_LONGA_API_URL = "";
    jest.resetModules();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  describe("suggestLocation", () => {
    it("returns empty suggestions for empty query", async () => {
      const { suggestLocation: suggest } = require("./mapbox-search");
      const result = await suggest("", { sessionToken: "s1" });
      expect(result).toEqual({ suggestions: [], attribution: "" });
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it("returns empty suggestions for whitespace-only query", async () => {
      const { suggestLocation: suggest } = require("./mapbox-search");
      const result = await suggest("   ", { sessionToken: "s1" });
      expect(result).toEqual({ suggestions: [], attribution: "" });
    });

    it("returns suggestions from Mapbox API", async () => {
      const mockSuggestions = [
        {
          mapbox_id: "dXJuOi8x",
          name: "Cape Town",
          full_address: "Cape Town, South Africa",
          place_formatted: "Cape Town, Western Cape",
          feature_type: "place",
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            suggestions: mockSuggestions,
            attribution: "© Mapbox",
          }),
      });

      const { suggestLocation: suggest } = require("./mapbox-search");
      const result = await suggest("Cape Town", {
        sessionToken: "s1",
        limit: 5,
      });

      expect(result.suggestions).toEqual(mockSuggestions);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("suggest?")
      );
    });
  });

  describe("retrieveLocation", () => {
    it("returns LocationResult from Mapbox retrieve response", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            features: [
              {
                type: "Feature",
                geometry: { type: "Point", coordinates: [18.4, -33.9] },
                properties: {
                  mapbox_id: "dXJuOi8x",
                  name: "Cape Town",
                  full_address: "Cape Town, South Africa",
                  place_formatted: "Cape Town",
                  coordinates: { longitude: 18.4, latitude: -33.9 },
                },
              },
            ],
          }),
      });

      const { retrieveLocation: retrieve } = require("./mapbox-search");
      const result = await retrieve("dXJuOi8x", "s1");

      expect(result).toEqual({
        id: "dXJuOi8x",
        name: "Cape Town",
        address: "Cape Town, South Africa",
        coordinates: { latitude: -33.9, longitude: 18.4 },
      });
    });

    it("returns null when feature is missing", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ features: [] }),
      });

      const { retrieveLocation: retrieve } = require("./mapbox-search");
      const result = await retrieve("unknown", "s1");

      expect(result).toBeNull();
    });
  });
});
