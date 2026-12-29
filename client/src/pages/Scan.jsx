import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { useAuth } from '../auth.jsx';
import { Field, Form } from '../components/Form.jsx';
import Status from '../components/Status.jsx';
import { time } from '../format.js';
import { useLoad } from '../useLoad.js';

const RESULTS = {
  admitted: { title: 'Admitted', style: 'border-admit text-admit' },
  used: { title: 'Already used', style: 'border-reject text-reject' },
  invalid: { title: 'Not valid', style: 'border-reject text-reject' },
};

export default function Scan() {
  const { id } = useParams();
  const { authApi } = useAuth();
  const [count, setCount] = useState(0);
  const { data: event, error } = useLoad(() => authApi(`/events/${id}/summary`), [id]);
  const [checkedIn, setCheckedIn] = useState(null);
  const [result, setResult] = useState(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [problem, setProblem] = useState('');

  const scanner = useRef(null);
  const busy = useRef(false);
  const lastSeen = useRef({ code: '', at: 0 });

  const checkIn = useCallback(
    async (code) => {
      setProblem('');
      const data = await authApi(`/events/${id}/checkin`, { body: { code } });
      setResult(data);
      setCount((n) => n + 1);
      if (data.result === 'admitted') navigator.vibrate?.(100);
    },
    [authApi, id]
  );

  // Refresh the total after each scan, including scans made at other gates.
  useEffect(() => {
    authApi(`/events/${id}/summary`).then((data) => setCheckedIn(data.checkedIn), () => {});
  }, [authApi, id, count]);

  // The camera calls this many times a second while a code is in view.
  async function onCameraRead(code) {
    const now = Date.now();
    const stillInView = code === lastSeen.current.code && now - lastSeen.current.at < 4000;
    lastSeen.current = { code, at: now };
    if (stillInView || busy.current) return;

    busy.current = true;
    try {
      await checkIn(code);
    } catch (failure) {
      setResult(null);
      setProblem(failure.message);
      lastSeen.current = { code: '', at: 0 }; // allow a retry
    } finally {
      busy.current = false;
    }
  }

  async function stopCamera() {
    const active = scanner.current;
    scanner.current = null;
    if (active?.isScanning) await active.stop();
    setCameraOn(false);
  }

  async function startCamera() {
    setProblem('');
    setCameraOn(true);
    const next = new Html5Qrcode('reader');
    scanner.current = next;
    try {
      await next.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 220, height: 220 } }, onCameraRead);
      // The organizer may have left the page while the camera was starting.
      if (scanner.current !== next) await next.stop();
    } catch {
      scanner.current = null;
      setCameraOn(false);
      setProblem('The camera did not start. Allow camera access, or type the code below.');
    }
  }

  useEffect(
    () => () => {
      const active = scanner.current;
      scanner.current = null;
      if (active?.isScanning) active.stop();
    },
    []
  );

  if (!event) return <Status error={error} />;
  const shown = result && RESULTS[result.result];

  return (
    <div className="mx-auto max-w-sm">
      <Link to="/dashboard" className="link">Back to my events</Link>
      <h1 className="mt-3">{event.title}</h1>
      <p className="mt-2 text-xl font-semibold">
        {checkedIn ?? event.checkedIn} of {event.registered} checked in
      </p>

      <div aria-live="assertive">
        {shown && (
          <div key={count} className={`stamp mt-5 bg-white ${shown.style}`}>
            <p className="text-4xl font-bold">{shown.title}</p>
            {result.name && <p className="text-text text-xl font-semibold">{result.name}</p>}
            {result.result === 'used' && <p>First scanned at {time(result.checkedInAt)}</p>}
            <p className="text-muted">{result.code}</p>
          </div>
        )}
        {problem && <p className="text-reject mt-4 font-semibold">{problem}</p>}
      </div>

      <div id="reader" className="bg-ink mt-5 overflow-hidden" />
      {cameraOn ? (
        <button className="btn-quiet mt-3 w-full" onClick={stopCamera}>Stop camera</button>
      ) : (
        <button className="btn w-full" onClick={startCamera}>Start camera</button>
      )}

      <Form onSubmit={({ code }) => checkIn(code)} action="Check in code">
        <Field label="Or type the pass code" name="code" placeholder="XXXX-XXXX-XXXX" autoCapitalize="characters" autoComplete="off" required />
      </Form>
    </div>
  );
}
