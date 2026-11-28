// Shared validation helpers for API payloads.
export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
