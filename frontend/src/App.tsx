/**
 * Person Manager — single-page UI for basic CRUD operations on persons.
 *
 * The form holds three controlled inputs (ID, name, address). Buttons call the
 * backend through `api.ts`; results are shown in a table and a status message.
 * Clicking a table row copies that person into the form for editing/deleting.
 */
import { useState } from 'react';
import type { Person } from './types';
import * as api from './api';

export default function App() {
  // Form field values. `id` is kept as a string because it is bound to a text input.
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  // Persons currently shown in the results table.
  const [persons, setPersons] = useState<Person[]>([]);
  // Status line shown under the buttons; `isError` switches it to error styling.
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  /** Displays a status message (success by default, error when `error` is true). */
  const show = (msg: string, error = false) => {
    setMessage(msg);
    setIsError(error);
  };

  /**
   * Validates the ID field and returns it as a positive integer.
   * Shows an error message and returns null if the field is empty or invalid.
   */
  const parsedId = (): number | null => {
    const n = Number(id);
    if (!id || !Number.isInteger(n) || n <= 0) {
      show('Enter a valid ID first', true);
      return null;
    }
    return n;
  };

  /** Runs an async action and reports any thrown error in the status message. */
  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (e) {
      show((e as Error).message, true);
    }
  };

  /** Creates a new person from the name/address fields, then puts the new ID into the form. */
  const handleAdd = () =>
    run(async () => {
      const p = await api.addPerson(name, address);
      setId(String(p.id));
      show(`Added ${p.name} with ID ${p.id}`);
      await refreshList();
    });

  /** Loads the person with the entered ID into the form and shows only that row in the table. */
  const handleGetOne = () =>
    run(async () => {
      const n = parsedId();
      if (n === null) return;
      const p = await api.getPerson(n);
      setName(p.name);
      setAddress(p.address);
      setPersons([p]);
      show(`Found person ${p.id}`);
    });

  /** Reloads the full person list into the table without changing the status message. */
  const refreshList = async () => setPersons(await api.getAllPersons());

  /** Fetches all persons and reports how many were found. */
  const handleGetAll = () =>
    run(async () => {
      const all = await api.getAllPersons();
      setPersons(all);
      show(`${all.length} person(s) found`);
    });

  /** Saves the current name/address to the person with the entered ID. */
  const handleUpdate = () =>
    run(async () => {
      const n = parsedId();
      if (n === null) return;
      const p = await api.updatePerson(n, name, address);
      show(`Updated person ${p.id}`);
      await refreshList();
    });

  /** Deletes the person with the entered ID after a browser confirmation, then clears the form. */
  const handleDelete = () =>
    run(async () => {
      const n = parsedId();
      if (n === null) return;
      if (!confirm(`Delete person ${n}?`)) return;
      await api.deletePerson(n);
      show(`Deleted person ${n}`);
      setName('');
      setAddress('');
      setId('');
      await refreshList();
    });

  /** Copies a clicked table row into the form so it can be updated or deleted. */
  const selectRow = (p: Person) => {
    setId(String(p.id));
    setName(p.name);
    setAddress(p.address);
  };

  return (
    <div className="container">
      <h1>Person Manager</h1>

      {/* Input fields (controlled components bound to state above) */}
      <div className="form">
        <label>
          ID <small>(for get / update / delete)</small>
          <input value={id} onChange={e => setId(e.target.value)} placeholder="e.g. 1" />
        </label>
        <label>
          Name
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" />
        </label>
        <label>
          Address
          <input value={address} onChange={e => setAddress(e.target.value)} placeholder="Street, city" />
        </label>
      </div>

      {/* CRUD action buttons */}
      <div className="buttons">
        <button onClick={handleAdd}>Add new person</button>
        <button onClick={handleGetOne}>Get one person</button>
        <button onClick={handleGetAll}>Get all persons</button>
        <button onClick={handleUpdate}>Update person</button>
        <button className="danger" onClick={handleDelete}>Delete person</button>
      </div>

      {/* Status message, shown only when there is something to report */}
      {message && <p className={isError ? 'msg error' : 'msg'}>{message}</p>}

      {/* Results table; hidden when empty. Rows are clickable to select a person. */}
      {persons.length > 0 && (
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Address</th></tr>
          </thead>
          <tbody>
            {persons.map(p => (
              <tr key={p.id} onClick={() => selectRow(p)} title="Click to select">
                <td>{p.id}</td><td>{p.name}</td><td>{p.address}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
