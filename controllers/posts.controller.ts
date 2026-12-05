import type { Request, Response } from "express";
import * as posts from "../services/posts.service.ts";
import type { PostFilters, PostInput, PostPatch } from "../types/models.ts";
import { bodyInput, notFound, pathId, positiveInteger } from "./http.ts";

type FiltersResult = { filters: PostFilters } | { error: string };

function parseFilters(query: Request["query"]): FiltersResult {
  const authorId = query.authorId === undefined ? undefined : positiveInteger(query.authorId);
  if (query.authorId !== undefined && authorId === undefined) return { error: "Некорректный authorId" };

  if (query.q !== undefined && typeof query.q !== "string") return { error: "Некорректный q" };

  const sort = query.sort ?? "new";
  if (sort !== "new" && sort !== "old" && sort !== "title") return { error: "Некорректный sort" };

  const limit = query.limit === undefined ? 10 : positiveInteger(query.limit);
  if (limit === undefined || limit > 50) return { error: "limit должен быть от 1 до 50" };

  const page = query.page === undefined ? 1 : positiveInteger(query.page);
  if (page === undefined) return { error: "page должен быть целым положительным числом" };

  return { filters: { authorId, q: query.q?.trim(), sort, limit, page } };
}

export async function list(req: Request, res: Response): Promise<void> {
  const result = parseFilters(req.query);
  if ("error" in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(await posts.listPosts(result.filters));
}

export async function get(_req: Request, res: Response): Promise<void> {
  const post = await posts.getPost(pathId(res));
  if (post === null) return notFound(res, "Пост");
  res.json(post);
}

export async function create(_req: Request, res: Response): Promise<void> {
  const result = await posts.createPost(bodyInput<PostInput>(res));
  if (result.kind === "invalid-author") {
    res.status(400).json({ error: "Пользователь из authorId не существует" });
    return;
  }
  res.status(201).json(result.value);
}

export async function update(_req: Request, res: Response): Promise<void> {
  const post = await posts.updatePost(pathId(res), bodyInput<PostPatch>(res));
  if (post === null) return notFound(res, "Пост");
  res.json(post);
}

export async function remove(_req: Request, res: Response): Promise<void> {
  if (!(await posts.deletePost(pathId(res)))) return notFound(res, "Пост");
  res.status(204).end();
}
