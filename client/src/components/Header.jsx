import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Header() {
  const { user, save } = useAuth();

  return (
    <header className="bg-ink text-white">
      <nav className="mx-auto flex max-w-2xl items-center gap-5 px-5 py-3">
        <Link to="/" className="mr-auto flex items-center gap-2 text-2xl font-bold">
          <img src="/favicon.svg" alt="" className="size-7 rounded-[6px] ring-1 ring-white/30" />
          Dwaar
        </Link>
        {user ? (
          <>
            <Link to="/dashboard">My events</Link>
            <button className="cursor-pointer" onClick={() => save(null)}>
              Log out
            </button>
          </>
        ) : (
          <Link to="/login">Organizer log in</Link>
        )}
      </nav>
    </header>
  );
}
