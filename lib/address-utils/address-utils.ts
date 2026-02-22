/**
 * Returns the first part of an address for display (e.g. "Mount Fletcher" from
 * "Mount Fletcher, Eastern Cape, South Africa"). Full address remains available
 * for routing and backend use.
 */
export function getShortAddress(address: string): string {
  const trimmed = address.trim();
  if (!trimmed) return trimmed;
  const firstPart = trimmed.split(',')[0].trim();
  return firstPart || trimmed;
}
