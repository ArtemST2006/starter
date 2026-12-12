'use client';

import { useEffect, useRef, useState } from 'react';
import type { Message } from '@/lib/types';

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let historyRequest: AbortController | undefined;
    const source = new EventSource('/api/chat/stream');

    async function loadHistory() {
      historyRequest?.abort();
      const request = new AbortController();
      historyRequest = request;

      try {
        const response = await fetch('/api/chat', { signal: request.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const history: Message[] = await response.json();
        if (request.signal.aborted) return;

        setMessages((current) => {
          const byId = new Map(current.map((message) => [message.id, message]));
          for (const message of history) byId.set(message.id, message);
          return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at));
        });
        setHistoryError(false);
      } catch {
        if (!request.signal.aborted) setHistoryError(true);
      }
    }

    source.onerror = () => {
      historyRequest?.abort();
      setStatus('offline');
    };
    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as
        | { type: 'ready' }
        | ({ type: 'message' } & Message);
      if (data.type === 'ready') {
        setStatus('online');
        void loadHistory();
      } else {
        setMessages((current) =>
          current.some((message) => message.id === data.id) ? current : [...current, data]
        );
      }
    };

    return () => {
      source.close();
      historyRequest?.abort();
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const payload = { author: author.trim() || 'Аноним', text: text.trim() };
    if (!payload.text) return;
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? `HTTP ${res.status}`);
      return;
    }
    setError(null);
    setText('');
  }

  return (
    <>
      <p className="muted">
        {status === 'online' ? 'онлайн' : status === 'connecting' ? 'подключение…' : 'нет соединения'}
      </p>
      {error && <p className="error">Ошибка: {error}</p>}
      {historyError && <p className="error">Не удалось загрузить историю чата.</p>}

      <div className="chat">
        {messages.length === 0 && <p className="muted">Сообщений пока нет.</p>}
        {messages.map((message) => (
          <div key={message.id} className="chat-message">
            <strong>{message.author}</strong>{' '}
            <span className="muted">{new Date(message.created_at).toLocaleTimeString('ru-RU')}</span>
            <p>{message.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form className="chat-form" onSubmit={send}>
        <input placeholder="Ваше имя" value={author} onChange={(e) => setAuthor(e.target.value)} />
        <input placeholder="Сообщение" value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit" disabled={status === 'offline'}>
          Отправить
        </button>
      </form>
    </>
  );
}
