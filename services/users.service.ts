import * as users from "../repositories/users.repository.ts";
import type { UserInput, UserPatch } from "../types/models.ts";

export function listUsers() {
  return users.list();
}

export function getUser(id: number) {
  return users.get(id);
}

export function createUser(input: UserInput) {
  return users.create(input);
}

export function updateUser(id: number, patch: UserPatch) {
  return users.update(id, patch);
}

export function deleteUser(id: number) {
  return users.remove(id);
}
