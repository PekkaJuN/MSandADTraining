import type { Person } from './types';

const BASE = '/api/persons';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export const getAllPersons = () => request<Person[]>(BASE);
export const getPerson = (id: number) => request<Person>(`${BASE}/${id}`);
export const addPerson = (name: string, address: string) =>
  request<Person>(BASE, { method: 'POST', body: JSON.stringify({ name, address }) });
export const updatePerson = (id: number, name: string, address: string) =>
  request<Person>(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify({ name, address }) });
export const deletePerson = (id: number) =>
  request<void>(`${BASE}/${id}`, { method: 'DELETE' });
