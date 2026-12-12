'use client';

import { useEffect, useRef, useState } from 'react';
import type { Message } from '@/lib/types';

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const messageIds = useRef(new Set<string>());

  useEffect(() => {
    let disposed = false;
    const source = new EventSource('/api/chat/stream');

    function addMessage(message: Message) {
      if (messageIds.current.has(message.id)) return;
      messageIds.current.add(message.id);
      setMessages((current) => [...current, message]);
    }

    source.onopen = () => setStatus('online');
    source.onerror = () => setStatus('offline');
    source.onmessage = (event) => {
      const data = JSON.parse(event.data) as
        | { type: 'ready' }
        | { type: 'message' } & Message;
      if (data.type === 'message') {
        addMessage(data as Message);
      }
    };

    fetch('/api/chat')
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<Message[]>;
      })
      .then((history) => {
        if (disposed) return;

        for (const message of history) messageIds.current.add(message.id);
        setMessages((current) => {
          const byId = new Map(history.map((message) => [message.id, message]));
          for (const message of current) byId.set(message.id, message);
          return [...byId.values()];
        });
      })
      .catch(() => {
        if (!disposed) setError('Не удалось загрузить историю чата.');
      });

    return () => {
      disposed = true;
      source.close();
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
