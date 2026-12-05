INSERT INTO users (email, display_name, created_at) VALUES
  ('anna@example.com', 'Анна', '2026-11-20T08:00:00Z'),
  ('boris@example.com', 'Борис', '2026-11-20T08:05:00Z'),
  ('vera@example.com', 'Вера', '2026-11-20T08:10:00Z');

INSERT INTO posts (title, body, author_id, created_at)
SELECT entry.title, entry.body, u.id, entry.created_at::timestamptz
FROM (VALUES
  (1, 'Первый пост', 'Привет, микроблог!', 'anna@example.com', '2026-11-20T09:00:00Z'),
  (2, 'Express и PostgreSQL', 'Подключаю базу к REST API.', 'boris@example.com', '2026-11-20T10:00:00Z'),
  (3, 'Заметки про TypeScript', 'Разбираюсь со строгими типами.', 'vera@example.com', '2026-11-20T10:00:00Z'),
  (4, 'Express и PostgreSQL', 'Продолжаю добавлять маршруты.', 'anna@example.com', '2026-11-20T11:00:00Z'),
  (5, 'Планы на неделю', 'Выделю время для тестирования.', 'boris@example.com', '2026-11-20T12:00:00Z')
) AS entry(position, title, body, email, created_at)
JOIN users u ON u.email = entry.email
ORDER BY entry.position;

INSERT INTO comments (post_id, author_id, body, created_at)
SELECT p.id, u.id, entry.body, entry.created_at::timestamptz
FROM (VALUES
  (1, 'Привет! Рад видеть первый пост.', 'boris@example.com', 1, '2026-11-20T09:10:00Z'),
  (2, 'Ждём продолжения.', 'vera@example.com', 1, '2026-11-20T09:10:00Z'),
  (3, 'Какие типы ты используешь?', 'anna@example.com', 3, '2026-11-20T10:20:00Z'),
  (4, 'Добавлю примеры.', 'vera@example.com', 3, '2026-11-20T10:25:00Z'),
  (5, 'Хороший план.', 'anna@example.com', 5, '2026-11-20T12:30:00Z')
) AS entry(position, body, email, post_id, created_at)
JOIN users u ON u.email = entry.email
JOIN posts p ON p.id = entry.post_id
ORDER BY entry.position;
