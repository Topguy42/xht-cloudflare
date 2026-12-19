import { useEffect, useRef, useState } from 'react';
import { getWispSessionId } from '/src/utils/wispSession';

const POLL_MS = 2000;
const MAX_LINES = 300;

export default function WorkerLogPanel() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState([]);
  const after = useRef(0);

  useEffect(() => {
    if (!open || import.meta.env.DEV) return;

    const session = getWispSessionId();
    const poll = async () => {
      try {
        const res = await fetch(`/debug/logs?s=${session}&after=${after.current}`, { cache: 'no-store' });
        if (!res.ok) return;
        const { events } = await res.json();
        if (!events.length) return;
        after.current = events[events.length - 1].seq;
        setLines(prev => [...prev, ...events].slice(-MAX_LINES));
      } catch {
        /* retry on next tick */
      }
    };

    poll();
    const timer = setInterval(poll, POLL_MS);
    return () => clearInterval(timer);
  }, [open]);

  return (
    <div style={{ position: 'fixed', bottom: 8, left: 8, zIndex: 9999, fontFamily: 'monospace', fontSize: 12 }}>
      {open && (
        <div
          style={{
            width: 460,
            maxWidth: '90vw',
            height: 300,
            overflowY: 'auto',
            marginBottom: 6,
            padding: 8,
            background: 'rgba(0, 0, 0, 0.92)',
            color: '#d4d4d4',
            border: '1px solid #444',
            borderRadius: 6,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-all',
          }}
        >
          {import.meta.env.DEV
            ? 'Logs come from the deployed Worker and are not available in the local preview.'
            : lines.length === 0 && 'No proxy events yet. Load something through the proxy.'}
          {lines.map(e => (
            <div key={e.seq}>
              {new Date(e.time).toLocaleTimeString()} {e.message}
            </div>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        style={{
          padding: '4px 10px',
          background: '#222',
          color: '#eee',
          border: '1px solid #555',
          borderRadius: 4,
          cursor: 'pointer',
        }}
      >
        {open ? 'Hide logs' : 'Logs'}
      </button>
    </div>
  );
}
