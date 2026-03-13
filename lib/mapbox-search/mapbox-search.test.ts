const originalEnv = process.env;
const originalFetch = global.fetch;

const LONGA_API_BASE = 'https://api.longa.test';

describe('mapbox-search (Longa API)', () => {
  beforeEach(() => {
    process.env.EXPO_PUBLIC_LONGA_API_URL = LONGA_API_BASE;
    jest.resetModules();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  describe('suggestLocation', () => {
    it('returns empty suggestions for empty query', async () => {
      const { suggestLocation: suggest } = require('./mapbox-search');
      const result = await suggest('', { sessionToken: 's1' });
      expect(result).toEqual({ suggestions: [], attribution: '' });
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('returns empty suggestions for whitespace-only query', async () => {
      const { suggestLocation: suggest } = require('./mapbox-search');
      const result = await suggest('   ', { sessionToken: 's1' });
      expect(result).toEqual({ suggestions: [], attribution: '' });
    });

    it('returns suggestions from Longa API', async () => {
      const mockSuggestions = [
        {
          mapboxId: 'dXJuOi8x',
          name: 'Cape Town',
          fullAddress: 'Cape Town, South Africa',
          placeFormatted: 'Cape Town, Western Cape',
          featureType: 'place',
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockSuggestions),
      });

      const { suggestLocation: suggest } = require('./mapbox-search');
      const result = await suggest('Cape Town', {
        sessionToken: 's1',
        limit: 5,
      });

      expect(result.suggestions).toEqual([
        {
          mapbox_id: 'dXJuOi8x',
          name: 'Cape Town',
          full_address: 'Cape Town, South Africa',
          place_formatted: 'Cape Town, Western Cape',
          feature_type: 'place',
        },
      ]);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining(`${LONGA_API_BASE}/search/suggest?`),
        expect.anything(),
      );
    });
  });

  describe('retrieveLocation', () => {
    it('returns LocationResult from Longa API retrieve response', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 'dXJuOi8x',
            name: 'Cape Town',
            address: 'Cape Town, South Africa',
            coordinates: { latitude: -33.9, longitude: 18.4 },
          }),
      });

      const { retrieveLocation: retrieve } = require('./mapbox-search');
      const result = await retrieve('dXJuOi8x', 's1');

      expect(result).toEqual({
        id: 'dXJuOi8x',
        name: 'Cape Town',
        address: 'Cape Town, South Africa',
        coordinates: { latitude: -33.9, longitude: 18.4 },
      });
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining(`${LONGA_API_BASE}/search/retrieve/dXJuOi8x?`),
        expect.anything(),
      );
    });

    it('returns null when Longa API returns 404', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 404,
      });

      const { retrieveLocation: retrieve } = require('./mapbox-search');
      const result = await retrieve('unknown', 's1');

      expect(result).toBeNull();
    });
  });

  describe('when EXPO_PUBLIC_LONGA_API_URL is not set', () => {
    beforeEach(() => {
      process.env.EXPO_PUBLIC_LONGA_API_URL = '';
      jest.resetModules();
    });

    it('suggestLocation throws', async () => {
      const { suggestLocation: suggest } = require('./mapbox-search');
      await expect(
        suggest('Cape Town', { sessionToken: 's1' }),
      ).rejects.toThrow('EXPO_PUBLIC_LONGA_API_URL is not set');
    });

    it('retrieveLocation throws', async () => {
      const { retrieveLocation: retrieve } = require('./mapbox-search');
      await expect(retrieve('id', 's1')).rejects.toThrow(
        'EXPO_PUBLIC_LONGA_API_URL is not set',
      );
    });
  });
});
