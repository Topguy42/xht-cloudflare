const MAX_EVENTS = 500;

const events = [];
let seq = 0;

export function logEvent(...parts) {
  const message = parts.join(' ');
  console.log(message);
  events.push({ seq: ++seq, time: new Date().toISOString(), message });
  if (events.length > MAX_EVENTS) events.shift();
}

export function eventsAfter(after) {
  return events.filter(event => event.seq > after);
}
