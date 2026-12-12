# Стартовое состояние: почти готовый Next.js-проект

Блог и чат на App Router, RSC, route handlers, SSE и **PostgreSQL**. Нужно дописать **3 небольшие функции** — 20–40 минут.

## Что готово

- Страницы `/`, `/posts/[id]`, `/chat`; API-роуты; валидация zod; SSE-поток.
- Слой БД на `pg`: пул, ленивое создание схемы, запросы (`lib/db.ts`, `lib/store.ts`).
- Тесты: `npm test` (сейчас **красные** — это задачи).
- CI, Dockerfile, docker-compose (db + web), приёмка и деплой — готовы.

## Запуск

```bash
cp .env.example .env.local        # DATABASE_URL
docker compose up -d db           # PostgreSQL :5432
npm i
npm run dev                       # http://localhost:3000
```

Всё в контейнерах: `docker compose up -d --build`.

## Задачи (20–40 минут)

| # | Файл | Что | Время |
|---|---|---|---|
| 1 | `lib/post-input.ts` | `parsePost` через `PostInput.safeParse` | 10–15 |
| 2 | `lib/message-input.ts` | `parseMessage` через `MessageInput.safeParse` | 5–10 |
| 3 | `lib/sse.ts` | `formatSse`: `data: <json>\n\n` | 5–10 |

## Проверки

```bash
npm test           # 9 тестов: 3 задачи → зелёные
npm run typecheck
npm run build
bash scripts/acceptance.sh
docker compose exec db psql -U postgres -d blog -c 'select count(*) from posts;'
```
