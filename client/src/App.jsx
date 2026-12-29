import { lazy, Suspense } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Header from './components/Header.jsx';
import Status from './components/Status.jsx';
import Home from './pages/Home.jsx';
import EventPage from './pages/EventPage.jsx';
import TicketPage from './pages/TicketPage.jsx';
import Account from './pages/Account.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NewEvent from './pages/NewEvent.jsx';

// The camera library is large, so only organizers at the gate download it.
const Scan = lazy(() => import('./pages/Scan.jsx'));

function Organizer({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  return user ? children : <Navigate to="/login" state={{ from: pathname }} replace />;
}

export default function App() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-5 py-8">
        <Suspense fallback={<Status />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/events/:id" element={<EventPage />} />
            <Route path="/pass/:code" element={<TicketPage />} />
            <Route path="/login" element={<Account key="login" />} />
            <Route path="/signup" element={<Account key="signup" signup />} />
            <Route path="/dashboard" element={<Organizer><Dashboard /></Organizer>} />
            <Route path="/dashboard/new" element={<Organizer><NewEvent /></Organizer>} />
            <Route path="/dashboard/scan/:id" element={<Organizer><Scan /></Organizer>} />
            <Route
              path="*"
              element={
                <>
                  <h1>Page not found</h1>
                  <Link to="/" className="link mt-4 inline-block">See upcoming events</Link>
                </>
              }
            />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}
