export default function Status({ error }) {
  return error ? (
    <p role="alert" className="text-reject mt-6 font-semibold">
      {error}
    </p>
  ) : (
    <p className="text-muted mt-6">Loading…</p>
  );
}
