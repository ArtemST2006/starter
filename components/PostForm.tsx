'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const empty = { title: '', body: '', author: '' };

export function PostForm() {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }
      setForm(empty);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Новый пост</h2>
      {error && <p className="error">Ошибка: {error}</p>}
      <input
        placeholder="Заголовок"
        value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
      />
      <textarea
        placeholder="Текст"
        rows={3}
        value={form.body}
        onChange={(e) => setForm({ ...form, body: e.target.value })}
      />
      <input
        placeholder="Автор"
        value={form.author}
        onChange={(e) => setForm({ ...form, author: e.target.value })}
      />
      <button type="submit" disabled={busy}>
        {busy ? 'Отправка…' : 'Опубликовать'}
      </button>
    </form>
  );
}
