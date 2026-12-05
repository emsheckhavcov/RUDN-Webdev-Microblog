import type { PostPatch } from "../types/models.ts";
import { has, invalid, numericId, ok, trimmedText, validatedBody } from "./validation.ts";

const titleValue = trimmedText(1, 100);
const bodyValue = trimmedText(1, 5000);

export const validateCreatePost = validatedBody((body) => {
  const title = titleValue(body.title);
  if (title === undefined) return invalid("title");
  const text = bodyValue(body.body);
  if (text === undefined) return invalid("body");
  const authorId = numericId(body.authorId);
  if (authorId === undefined) return invalid("authorId");
  return ok({ title, body: text, authorId });
});

export const validateUpdatePost = validatedBody((body) => {
  const patch: PostPatch = {};
  if (has(body, "title")) {
    const title = titleValue(body.title);
    if (title === undefined) return invalid("title");
    patch.title = title;
  }
  if (has(body, "body")) {
    const text = bodyValue(body.body);
    if (text === undefined) return invalid("body");
    patch.body = text;
  }
  return Object.keys(patch).length ? ok(patch) : invalid("title или body");
});
