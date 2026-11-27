/**
 * Shared data types for the frontend.
 * These must match the JSON shape returned by the backend `/api/persons` endpoints.
 */

/** A person record as stored and returned by the backend. */
export interface Person {
  /** Unique, server-assigned positive integer ID. */
  id: number;
  /** Person's full name. */
  name: string;
  /** Free-form postal address (e.g. "Street, city"). */
  address: string;
}
