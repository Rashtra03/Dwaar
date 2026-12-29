import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { Field, Form } from '../components/Form.jsx';

export default function NewEvent() {
  const { authApi } = useAuth();
  const navigate = useNavigate();

  async function create(values) {
    // The input gives local time without a zone; send it as an exact moment.
    const startsAt = new Date(values.startsAt).toISOString();
    await authApi('/events', { body: { ...values, startsAt } });
    navigate('/dashboard');
  }

  return (
    <>
      <h1>Create event</h1>
      <Form onSubmit={create} action="Create event">
        <Field label="Title" name="title" maxLength={120} required />
        <Field label="Venue" name="venue" maxLength={160} required />
        <Field label="Date and time" name="startsAt" type="datetime-local" required />
        <Field label="Capacity" name="capacity" type="number" min={1} max={100000} required />
        <Field label="Description (optional)" name="description" multiline rows={4} maxLength={2000} />
      </Form>
    </>
  );
}
