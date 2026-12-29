import { useState } from 'react';

export function Field({ label, multiline, ...props }) {
  const Control = multiline ? 'textarea' : 'input';
  return (
    <label className="block font-semibold">
      {label}
      <Control className="field font-normal" {...props} />
    </label>
  );
}

// Handles the busy state and the error message for any form.
export function Form({ onSubmit, action, children }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit(Object.fromEntries(new FormData(event.target)));
    } catch (problem) {
      setError(problem.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      {children}
      {error && (
        <p role="alert" className="text-reject font-semibold">
          {error}
        </p>
      )}
      <button className="btn w-full" disabled={busy}>
        {action}
      </button>
    </form>
  );
}
