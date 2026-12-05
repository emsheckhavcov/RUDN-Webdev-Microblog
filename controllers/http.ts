import type { RequestParamHandler, Response } from "express";

export function positiveInteger(value: unknown): number | undefined {
  if (typeof value !== "string" || !/^[0-9]+$/.test(value)) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export const validatePathId: RequestParamHandler = (_req, res, next, value: string) => {
  const id = positiveInteger(value);
  if (id === undefined) {
    res.status(400).json({ error: "Идентификатор должен быть целым положительным числом" });
    return;
  }
  res.locals.pathId = id;
  next();
};

export function pathId(res: Response): number {
  const id: unknown = res.locals.pathId;
  if (typeof id !== "number") throw new Error("Идентификатор маршрута не проверен");
  return id;
}

export function bodyInput<T>(res: Response): T {
  const input: unknown = res.locals.validatedBody;
  if (input === undefined) throw new Error("Тело маршрута не проверено");
  return input as T;
}

export function notFound(res: Response, entity: string): void {
  res.status(404).json({ error: `${entity} не найден` });
}
