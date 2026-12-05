# RUDN Webdev Microblog

Отдельный проект курса «Веб-разработка. Продвинутый уровень». Домашнее задание № 1: REST API микроблога на Express, TypeScript и PostgreSQL. Клиентской части и аутентификации на этом этапе нет.

## Запуск

Нужны Node.js 22.18+ и отдельная база PostgreSQL с поддержкой ICU. Для локальной работы:

```sh
npm ci
createdb microblog
cp .env.example .env
```

Укажи свою строку `DATABASE_URL` в `.env`. Затем:

```sh
npm run db:reset
npx tsc
npm run dev
```

`db:reset` удаляет и заново создаёт **таблицы микроблога в указанной базе**. Не запускай её на рабочей базе с нужными данными. При сбросе добавляются три пользователя, пять постов и пять комментариев.

По умолчанию API слушает `http://localhost:3001`. Если порт занят, измени `PORT` в `.env`. Префикса `/api` нет.

## Маршруты

| Сущность | Маршруты |
| --- | --- |
| Пользователи | `GET /users`, `GET /users/:id`, `POST /users`, `PATCH /users/:id`, `DELETE /users/:id` |
| Посты | `GET /posts`, `GET /posts/:id`, `POST /posts`, `PATCH /posts/:id`, `DELETE /posts/:id` |
| Комментарии | `GET /posts/:postId/comments`, `POST /posts/:postId/comments`, `PATCH /comments/:id`, `DELETE /comments/:id` |

Примеры для Insomnia или терминала:

```sh
curl -sS 'http://localhost:3001/posts?authorId=2&q=express&sort=title&page=1&limit=5'
curl -sS 'http://localhost:3001/posts/1/comments'
```

При создании поста или комментария передай числовой `authorId` существующего пользователя. Подробнее об устройстве и проверке см. [отчёт](report.md).
