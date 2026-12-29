const format = (value, options) => new Intl.DateTimeFormat('en-IN', options).format(new Date(value));

export const day = (value) => format(value, { day: 'numeric' });
export const month = (value) => format(value, { month: 'short' });
export const time = (value) => format(value, { hour: 'numeric', minute: '2-digit' });
export const dateTime = (value) =>
  format(value, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
