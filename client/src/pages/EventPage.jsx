import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { Field, Form } from '../components/Form.jsx';
import Status from '../components/Status.jsx';
import { dateTime } from '../format.js';
import { useLoad } from '../useLoad.js';

export default function EventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: event, error } = useLoad(() => api(`/events/${id}`), [id]);

  if (!event) return <Status error={error} />;

  async function register(body) {
    const { code } = await api(`/events/${id}/register`, { body });
    navigate(`/pass/${code}`);
  }

  return (
    <>
      <h1>{event.title}</h1>
      <p className="mt-3 font-semibold">{dateTime(event.startsAt)}</p>
      <p className="text-muted">{event.venue}</p>
      {event.description && <p className="mt-4 whitespace-pre-line">{event.description}</p>}

      <section className="border-line mt-8 border-t pt-6">
        {event.closed && <p className="font-semibold">Registration has closed.</p>}
        {!event.closed && !event.seatsLeft && <p className="font-semibold">This event is full.</p>}
        {!event.closed && event.seatsLeft > 0 && (
          <>
            <h2>Get your pass</h2>
            <p className="text-muted">{event.seatsLeft} seats left</p>
            <Form onSubmit={register} action="Get pass">
              <Field label="Full name" name="name" autoComplete="name" maxLength={80} required />
              <Field label="Email" name="email" type="email" autoComplete="email" required />
            </Form>
          </>
        )}
      </section>
    </>
  );
}
