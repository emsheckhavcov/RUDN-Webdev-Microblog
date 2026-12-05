import * as posts from "../repositories/posts.repository.ts";
import type { PostFilters, PostInput, PostPatch } from "../types/models.ts";

export function listPosts(filters: PostFilters) {
  return posts.list(filters);
}

export function getPost(id: number) {
  return posts.get(id);
}

export function createPost(input: PostInput) {
  return posts.create(input);
}

export function updatePost(id: number, patch: PostPatch) {
  return posts.update(id, patch);
}

export function deletePost(id: number) {
  return posts.remove(id);
}
