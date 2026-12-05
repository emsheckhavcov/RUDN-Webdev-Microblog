import express, { type RequestHandler } from "express";

export const jsonBody = express.json({ limit: "256kb" });

type Body = Record<string, unknown>;
type Rule<T> = (value: unknown) => T | undefined;

export type Validation<T> =
  | { valid: true; value: T }
  | { valid: false; error: string };

export function ok<T>(value: T): Validation<T> {
  return { valid: true, value };
}

export function invalid(field: string): Validation<never> {
  return { valid: false, error: `Проверь поле ${field}` };
}

export function isBody(value: unknown): value is Body {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function has(input: Body, field: string): boolean {
  return Object.hasOwn(input, field);
}

export function trimmedText(min: number, max: number): Rule<string> {
  return (value) => {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    const length = [...trimmed].length;
    return length >= min && length <= max && !trimmed.includes("\u0000") ? trimmed : undefined;
  };
}

export function emailValue(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return /^[^\s@\u0000]+@[^\s@\u0000]+$/u.test(trimmed) ? trimmed : undefined;
}

export function numericId(value: unknown): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : undefined;
}

export function validatedBody<T>(
  validate: (input: Body) => Validation<T>,
): RequestHandler {
  return (req, res, next) => {
    const input: unknown = req.body;
    if (!isBody(input)) {
      res.status(400).json({ error: "Тело запроса должно быть объектом JSON" });
      return;
    }
    const result = validate(input);
    if (!result.valid) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.locals.validatedBody = result.value;
    next();
  };
}
