import type { Request, Response } from "express";
import * as users from "../services/users.service.ts";
import type { UserInput, UserPatch } from "../types/models.ts";
import { bodyInput, notFound, pathId } from "./http.ts";

export async function list(_req: Request, res: Response): Promise<void> {
  res.json(await users.listUsers());
}

export async function get(_req: Request, res: Response): Promise<void> {
  const user = await users.getUser(pathId(res));
  if (user === null) return notFound(res, "Пользователь");
  res.json(user);
}

export async function create(_req: Request, res: Response): Promise<void> {
  const result = await users.createUser(bodyInput<UserInput>(res));
  if (result.kind === "duplicate") {
    res.status(409).json({ error: "Email уже занят" });
    return;
  }
  res.status(201).json(result.value);
}

export async function update(_req: Request, res: Response): Promise<void> {
  const result = await users.updateUser(pathId(res), bodyInput<UserPatch>(res));
  if (result.kind === "duplicate") {
    res.status(409).json({ error: "Email уже занят" });
    return;
  }
  if (result.kind === "missing") return notFound(res, "Пользователь");
  if (result.kind === "ok") res.json(result.value);
}

export async function remove(_req: Request, res: Response): Promise<void> {
  if (!(await users.deleteUser(pathId(res)))) return notFound(res, "Пользователь");
  res.status(204).end();
}
