/**
 * Thin client for the backend Person REST API.
 * Every function returns a Promise and throws an `Error` with a readable
 * message when the server responds with a non-2xx status.
 */
import type { Person } from './types';

/** Base path of the persons resource (relative, so it works behind the dev proxy / same origin). */
const BASE = '/api/persons';

/**
 * Performs a JSON fetch and returns the parsed response body.
 *
 * - Sends `Content-Type: application/json` by default; note that a `headers`
 *   field in `options` replaces these defaults rather than merging with them.
 * - On error, tries to read `{ error: string }` from the response body and
 *   falls back to a generic message including the HTTP status.
 * - A 204 No Content response resolves to `undefined`.
 */
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    // The body may be empty or non-JSON, so ignore parse failures.
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

/** GET /api/persons — list all persons. */
export const getAllPersons = () => request<Person[]>(BASE);

/** GET /api/persons/:id — fetch a single person by ID. */
export const getPerson = (id: number) => request<Person>(`${BASE}/${id}`);

/** POST /api/persons — create a person; resolves to the created record including its new ID. */
export const addPerson = (name: string, address: string) =>
  request<Person>(BASE, { method: 'POST', body: JSON.stringify({ name, address }) });

/** PUT /api/persons/:id — replace a person's name and address; resolves to the updated record. */
export const updatePerson = (id: number, name: string, address: string) =>
  request<Person>(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify({ name, address }) });

/** DELETE /api/persons/:id — remove a person; resolves with no value. */
export const deletePerson = (id: number) =>
  request<void>(`${BASE}/${id}`, { method: 'DELETE' });
