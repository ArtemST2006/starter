# Блог и чат на Next.js

## Локальный запуск

Нужны Node.js 20 и Docker с Compose.

```bash
cp .env.example .env.local
docker compose up -d --wait db
npm ci
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000). Посты и сообщения хранятся в PostgreSQL. Приложение берёт адрес базы из `DATABASE_URL` в `.env.local`.

## API

- `GET /api/health` проверяет доступность БД.
- `GET /api/posts` показывает список, `POST /api/posts` создаёт пост.
- `GET /api/posts/[id]` читает пост, `PUT /api/posts/[id]` обновляет заголовок, текст и автора, `DELETE /api/posts/[id]` удаляет пост. Для изменения можно использовать форму на странице поста.
- `GET /api/chat` возвращает до 50 последних сообщений, `POST /api/chat` сохраняет сообщение. Открытые вкладки получают новые сообщения через `/api/chat/stream`.

## Проверки

```bash
npm run typecheck
npm test
npm run build
```

При запущенном приложении выполните `bash scripts/acceptance.sh`. Удалённый адрес можно передать первым аргументом. В GitHub Actions приёмка запускается с отдельной базой после сборки.
