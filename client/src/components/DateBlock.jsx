import { day, month } from '../format.js';

export default function DateBlock({ value }) {
  return (
    <div className="bg-marigold text-ink w-16 shrink-0 self-start py-2 text-center leading-none">
      <div className="text-3xl font-bold">{day(value)}</div>
      <div className="mt-1 font-semibold">{month(value)}</div>
    </div>
  );
}
