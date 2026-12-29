import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import DateBlock from '../components/DateBlock.jsx';
import Status from '../components/Status.jsx';
import { time } from '../format.js';
import { useLoad } from '../useLoad.js';

export default function Dashboard() {
  const { authApi } = useAuth();
  const { data: events, error } = useLoad(() => authApi('/events/mine'), []);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>My events</h1>
        <Link to="/dashboard/new" className="btn">Create event</Link>
      </div>

      {!events && <Status error={error} />}
      {events?.length === 0 && <p className="mt-8">You have no events yet. Create one to start issuing passes.</p>}

      <ul className="divide-line mt-6 divide-y">
        {events?.map((event) => (
          <li key={event.id} className="flex gap-4 py-5">
            <DateBlock value={event.startsAt} />
            <div className="flex-1">
              <h2>{event.title}</h2>
              <p className="text-muted">
                {time(event.startsAt)}, {event.venue}
              </p>
              <p className="font-semibold">
                {event.registered} of {event.capacity} registered, {event.checkedIn} checked in
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link to={`/dashboard/scan/${event.id}`} className="btn">Scan passes</Link>
                <Link to={`/events/${event.id}`} className="btn-quiet">Registration page</Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
