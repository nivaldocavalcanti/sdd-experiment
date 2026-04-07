import type { FilterSet } from './types';
import { validate } from './FilterValidator';

/**
 * Serializes a FilterSet to a JSON string.
 * Requirement 10.1
 */
export function serialize(fs: FilterSet): string {
  return JSON.stringify(fs);
}

/**
 * Deserializes a JSON string back into a FilterSet.
 * Delegates to FilterValidator to ensure the result is schema-valid.
 * Throws if the string is not valid JSON or fails schema validation.
 * Requirement 10.2, 10.4
 */
export function deserialize(raw: string): FilterSet {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('FilterSerializer: invalid JSON string');
  }

  const result = validate(parsed);
  if (!result.valid) {
    throw new Error(`FilterSerializer: invalid FilterSet — ${result.error}`);
  }

  return result.data;
}

/**
 * Encodes a FilterSet to a URL-safe string by JSON-stringifying then
 * applying encodeURIComponent.
 * Requirement 8.1
 */
export function encodeToUrl(fs: FilterSet): string {
  return encodeURIComponent(serialize(fs));
}

/**
 * Decodes a URL-encoded FilterSet string back into a FilterSet.
 * Applies decodeURIComponent, then parses and validates via FilterValidator.
 * Requirement 8.3
 */
export function decodeFromUrl(encoded: string): FilterSet {
  const raw = decodeURIComponent(encoded);
  return deserialize(raw);
}
