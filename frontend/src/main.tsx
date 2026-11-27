/**
 * Application entry point: mounts the root <App /> component into the
 * `#root` element defined in index.html and loads the global stylesheet.
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './App.css';

// The non-null assertion is safe because index.html always contains <div id="root">.
ReactDOM.createRoot(document.getElementById('root')!).render(
  // StrictMode enables extra development-only checks (e.g. double-invoking renders).
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
