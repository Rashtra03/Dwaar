import { Link } from 'react-router-dom';
import { api } from '../api.js';
import DateBlock from '../components/DateBlock.jsx';
import Status from '../components/Status.jsx';
import { time } from '../format.js';
import { useLoad } from '../useLoad.js';

export default function Home() {
  const { data: events, error } = useLoad(() => api('/events'), []);

  return (
    <>
      <h1>Upcoming events</h1>
      <p className="text-muted mt-2">Register, then show the QR code on your phone at the gate.</p>

      {!events && <Status error={error} />}
      {events?.length === 0 && (
        <p className="mt-8">
          No events are open yet. Organizers can <Link to="/dashboard/new" className="link">create one</Link>.
        </p>
      )}

      <ul className="divide-line mt-6 divide-y">
        {events?.map((event) => (
          <li key={event.id}>
            <Link to={`/events/${event.id}`} className="group flex gap-4 py-5">
              <DateBlock value={event.startsAt} />
              <div>
                <h2 className="group-hover:underline">{event.title}</h2>
                <p className="text-muted">
                  {time(event.startsAt)}, {event.venue}
                </p>
                <p className="font-semibold">{event.seatsLeft ? `${event.seatsLeft} seats left` : 'Full'}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
