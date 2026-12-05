import type { ErrorRequestHandler, RequestHandler } from "express";

function errorType(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("type" in error)) return undefined;
  return typeof error.type === "string" ? error.type : undefined;
}

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Маршрут не найден" });
};

export const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof URIError || errorType(error) === "entity.parse.failed") {
    res.status(400).json({ error: "Некорректный запрос" });
    return;
  }
  if (errorType(error) === "entity.too.large") {
    res.status(413).json({ error: "Слишком большое тело запроса" });
    return;
  }
  if (errorType(error) === "encoding.unsupported" || errorType(error) === "charset.unsupported") {
    res.status(400).json({ error: "Не поддерживается кодировка запроса" });
    return;
  }

  console.error("Необработанная ошибка сервера", error instanceof Error ? error.name : "");
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
};
