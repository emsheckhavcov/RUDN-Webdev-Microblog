import type { UserPatch } from "../types/models.ts";
import { emailValue, has, invalid, ok, trimmedText, validatedBody } from "./validation.ts";

const displayNameValue = trimmedText(1, 50);

export const validateCreateUser = validatedBody((body) => {
  const email = emailValue(body.email);
  if (email === undefined) return invalid("email");
  const displayName = displayNameValue(body.displayName);
  if (displayName === undefined) return invalid("displayName");
  return ok({ email, displayName });
});

export const validateUpdateUser = validatedBody((body) => {
  const patch: UserPatch = {};
  if (has(body, "email")) {
    const email = emailValue(body.email);
    if (email === undefined) return invalid("email");
    patch.email = email;
  }
  if (has(body, "displayName")) {
    const displayName = displayNameValue(body.displayName);
    if (displayName === undefined) return invalid("displayName");
    patch.displayName = displayName;
  }
  return Object.keys(patch).length ? ok(patch) : invalid("email или displayName");
});
