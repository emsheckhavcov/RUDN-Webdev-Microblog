import type { Request, Response } from "express";
import * as comments from "../services/comments.service.ts";
import type { CommentInput, CommentPatch } from "../types/models.ts";
import { bodyInput, notFound, pathId } from "./http.ts";

export async function list(_req: Request, res: Response): Promise<void> {
  const result = await comments.listComments(pathId(res));
  if (result === null) return notFound(res, "Пост");
  res.json(result);
}

export async function create(_req: Request, res: Response): Promise<void> {
  const result = await comments.createComment(pathId(res), bodyInput<CommentInput>(res));
  if (result.kind === "missing-post") return notFound(res, "Пост");
  if (result.kind === "invalid-author") {
    res.status(400).json({ error: "Пользователь из authorId не существует" });
    return;
  }
  if (result.kind === "ok") res.status(201).json(result.value);
}

export async function update(_req: Request, res: Response): Promise<void> {
  const result = await comments.updateComment(pathId(res), bodyInput<CommentPatch>(res));
  if (result === null) return notFound(res, "Комментарий");
  res.json(result);
}

export async function remove(_req: Request, res: Response): Promise<void> {
  if (!(await comments.deleteComment(pathId(res)))) return notFound(res, "Комментарий");
  res.status(204).end();
}
