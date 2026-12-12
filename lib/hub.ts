import type { Message } from './types';

type Listener = (message: Message) => void;

// В одном инстансе достаточно Set; при нескольких инстансах нужен Redis/pub-sub
const listeners = new Set<Listener>();

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publish(message: Message): void {
  for (const listener of listeners) {
    try {
      listener(message);
    } catch {
      // слушатель мог отключиться — не роняем остальных
    }
  }
}

export function subscribersCount(): number {
  return listeners.size;
}
