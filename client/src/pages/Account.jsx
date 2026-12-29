import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Field, Form } from '../components/Form.jsx';

export default function Account({ signup = false }) {
  const { save } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();

  async function submit(body) {
    save(await api(signup ? '/auth/signup' : '/auth/login', { body }));
    navigate(state?.from ?? '/dashboard', { replace: true });
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1>{signup ? 'Create an organizer account' : 'Organizer log in'}</h1>
      <Form onSubmit={submit} action={signup ? 'Create account' : 'Log in'}>
        {signup && <Field label="Name" name="name" autoComplete="name" maxLength={80} required />}
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field
          label={signup ? 'Password (8 characters or more)' : 'Password'}
          name="password"
          type="password"
          autoComplete={signup ? 'new-password' : 'current-password'}
          minLength={signup ? 8 : undefined}
          maxLength={72}
          required
        />
      </Form>
      <p className="mt-5">
        {signup ? 'Already have an account? ' : 'New organizer? '}
        <Link to={signup ? '/login' : '/signup'} state={state} className="link">
          {signup ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </div>
  );
}
