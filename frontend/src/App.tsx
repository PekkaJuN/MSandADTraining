import { useState } from 'react';
import type { Person } from './types';
import * as api from './api';

export default function App() {
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [persons, setPersons] = useState<Person[]>([]);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const show = (msg: string, error = false) => {
    setMessage(msg);
    setIsError(error);
  };

  const parsedId = (): number | null => {
    const n = Number(id);
    if (!id || !Number.isInteger(n) || n <= 0) {
      show('Enter a valid ID first', true);
      return null;
    }
    return n;
  };

  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (e) {
      show((e as Error).message, true);
    }
  };

  const handleAdd = () =>
    run(async () => {
      const p = await api.addPerson(name, address);
      setId(String(p.id));
      show(`Added ${p.name} with ID ${p.id}`);
      await refreshList();
    });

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

  const refreshList = async () => setPersons(await api.getAllPersons());

  const handleGetAll = () =>
    run(async () => {
      const all = await api.getAllPersons();
      setPersons(all);
      show(`${all.length} person(s) found`);
    });

  const handleUpdate = () =>
    run(async () => {
      const n = parsedId();
      if (n === null) return;
      const p = await api.updatePerson(n, name, address);
      show(`Updated person ${p.id}`);
      await refreshList();
    });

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

  const selectRow = (p: Person) => {
    setId(String(p.id));
    setName(p.name);
    setAddress(p.address);
  };

  return (
    <div className="container">
      <h1>Person Manager</h1>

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

      <div className="buttons">
        <button onClick={handleAdd}>Add new person</button>
        <button onClick={handleGetOne}>Get one person</button>
        <button onClick={handleGetAll}>Get all persons</button>
        <button onClick={handleUpdate}>Update person</button>
        <button className="danger" onClick={handleDelete}>Delete person</button>
      </div>

      {message && <p className={isError ? 'msg error' : 'msg'}>{message}</p>}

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
