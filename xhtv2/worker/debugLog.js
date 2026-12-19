const MAX_EVENTS = 500;

const events = [];
let seq = 0;

export function logEvent(session, ...parts) {
  const message = parts.join(' ');
  console.log(message);
  if (!session) return;
  events.push({ seq: ++seq, session, time: new Date().toISOString(), message });
  if (events.length > MAX_EVENTS) events.shift();
}

export function eventsFor(session, after) {
  return events
    .filter(event => event.session === session && event.seq > after)
    .map(({ seq, time, message }) => ({ seq, time, message }));
}
