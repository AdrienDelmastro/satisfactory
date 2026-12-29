import "server-only";

type Listener = () => void;

const globalForEvents = globalThis as unknown as { listeners?: Set<Listener> };
const listeners = (globalForEvents.listeners ??= new Set<Listener>());

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyChange() {
  for (const listener of listeners) listener();
}
