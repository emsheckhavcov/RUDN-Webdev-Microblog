import { invalid, numericId, ok, trimmedText, validatedBody } from "./validation.ts";

const bodyValue = trimmedText(1, 1000);

export const validateCreateComment = validatedBody((body) => {
  const text = bodyValue(body.body);
  if (text === undefined) return invalid("body");
  const authorId = numericId(body.authorId);
  if (authorId === undefined) return invalid("authorId");
  return ok({ body: text, authorId });
});

export const validateUpdateComment = validatedBody((body) => {
  const text = bodyValue(body.body);
  return text === undefined ? invalid("body") : ok({ body: text });
});
