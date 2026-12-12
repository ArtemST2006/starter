'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface EditablePost {
  id: string;
  title: string;
  body: string;
  author: string;
}

export function PostEditForm({ post }: { post: EditablePost }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: post.title,
    body: post.body,
    author: post.author,
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setBusy(true);

    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(result.error ?? `Не удалось сохранить пост (${response.status})`);
      }

      setSaved(true);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось сохранить пост');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card post-edit-form" onSubmit={submit}>
      <h2>Редактировать пост</h2>

      {error && <p className="error" role="alert">Ошибка: {error}</p>}
      {saved && <p className="success" role="status">Изменения сохранены.</p>}

      <label htmlFor="post-title">Заголовок</label>
      <input
        id="post-title"
        name="title"
        required
        maxLength={200}
        value={form.title}
        onChange={(event) => setForm({ ...form, title: event.target.value })}
      />

      <label htmlFor="post-body">Текст</label>
      <textarea
        id="post-body"
        name="body"
        required
        maxLength={10000}
        rows={5}
        value={form.body}
        onChange={(event) => setForm({ ...form, body: event.target.value })}
      />

      <label htmlFor="post-author">Автор</label>
      <input
        id="post-author"
        name="author"
        required
        maxLength={100}
        value={form.author}
        onChange={(event) => setForm({ ...form, author: event.target.value })}
      />

      <button type="submit" disabled={busy}>
        {busy ? 'Сохраняем…' : 'Сохранить изменения'}
      </button>
    </form>
  );
}
