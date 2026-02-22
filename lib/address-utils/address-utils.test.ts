import { getShortAddress } from './address-utils';

describe('getShortAddress', () => {
  it('returns first part before comma', () => {
    expect(
      getShortAddress('Mount Fletcher, Eastern Cape, South Africa')
    ).toBe('Mount Fletcher');
    expect(
      getShortAddress('Sandton, Johannesburg, Gauteng, South Africa')
    ).toBe('Sandton');
  });

  it('returns full string when no comma', () => {
    expect(getShortAddress('Giants')).toBe('Giants');
    expect(getShortAddress('Airport')).toBe('Airport');
  });

  it('trims whitespace', () => {
    expect(getShortAddress('  Cape Town  ')).toBe('Cape Town');
    expect(getShortAddress('  City, Region  ')).toBe('City');
  });

  it('handles empty string', () => {
    expect(getShortAddress('')).toBe('');
  });
});
