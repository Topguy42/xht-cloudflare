const TOKEN_KEY = 'workerDebugToken';
const POLL_MS = 2000;

export function startWorkerLogs() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return;

  let after = 0;
  let timer;

  const poll = async () => {
    try {
      const res = await fetch(`/debug/logs?after=${after}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (!res.ok) {
        console.warn('[worker logs] stopped, status', res.status);
        clearInterval(timer);
        return;
      }
      const { events } = await res.json();
      for (const event of events) {
        console.log(`[worker ${event.time}] ${event.message}`);
        after = event.seq;
      }
    } catch {
      /* network error, retry on next tick */
    }
  };

  poll();
  timer = setInterval(poll, POLL_MS);
}
