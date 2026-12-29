import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { api } from '../api.js';
import Status from '../components/Status.jsx';
import { dateTime, time } from '../format.js';
import { useLoad } from '../useLoad.js';

export default function TicketPage() {
  const { code } = useParams();
  const { data: ticket, error } = useLoad(() => api(`/tickets/${encodeURIComponent(code)}`), [code]);
  const [qr, setQr] = useState('');

  useEffect(() => {
    if (ticket) QRCode.toDataURL(ticket.code, { width: 560, margin: 1 }).then(setQr);
  }, [ticket]);

  if (!ticket) return <Status error={error} />;

  return (
    <div className="mx-auto max-w-sm">
      <article className="pass">
        <div className="px-6 py-5">
          <h1 className="text-3xl">{ticket.event.title}</h1>
          <p className="mt-3 font-semibold">{dateTime(ticket.event.startsAt)}</p>
          <p className="text-muted">{ticket.event.venue}</p>
          <p className="mt-4 text-xl font-semibold">{ticket.name}</p>
        </div>
        <div className="perforation px-6 py-5 text-center">
          {qr && <img src={qr} alt="QR code for this pass" className="mx-auto w-full max-w-64" />}
          <p className="mt-2 text-xl font-semibold tracking-wider">{ticket.code}</p>
          {ticket.checkedInAt && (
            <p className="text-reject mt-2 font-semibold">Used at {time(ticket.checkedInAt)}</p>
          )}
        </div>
      </article>

      <p className="text-muted mt-4">
        Save this pass now. It admits one person once, so don't share the code.
      </p>
      {qr && (
        <a href={qr} download={`pass-${ticket.code}.png`} className="btn no-print mt-3 w-full">
          Download QR code
        </a>
      )}
    </div>
  );
}
