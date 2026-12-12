# Готовый проект (Next.js)

## Запуск

```bash
npm i
npm run dev        # http://localhost:3000
```

Проверка: `curl localhost:3000/api/posts` → `[]`; создать пост на главной; чат в двух вкладках.

## Что реализовано

- App Router: `/`, `/posts/[id]`, `/chat`.
- Server Components читают данные напрямую (`lib/store`).
- Route handlers: `GET/POST /api/posts`, `GET/DELETE /api/posts/[id]`, `GET/POST /api/chat`, SSE `/api/chat/stream`.
- Валидация zod, коды 200/201/204/400/404.
- Чат: SSE + `EventSource`, история из файла.

## Проверки

```bash
npm run typecheck
npm run build
```

## Ограничения

JSON-хранилище (`data/db.json`), один инстанс SSE, без авторизации.
