export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Only real strings get through, so objects like { "$ne": null } never reach a query.
export function text(value, label, { max = 120, required = true } = {}) {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (required && !clean) throw new HttpError(400, `${label} is required.`);
  if (clean.length > max) throw new HttpError(400, `${label} must be ${max} characters or fewer.`);
  return clean;
}

export function email(value) {
  const clean = text(value, 'Email', { max: 160 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    throw new HttpError(400, 'Enter a valid email address.');
  }
  return clean;
}
