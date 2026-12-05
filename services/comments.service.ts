import * as comments from "../repositories/comments.repository.ts";
import type { CommentInput, CommentPatch } from "../types/models.ts";

export function listComments(postId: number) {
  return comments.listForPost(postId);
}

export function createComment(postId: number, input: CommentInput) {
  return comments.create(postId, input);
}

export function updateComment(id: number, patch: CommentPatch) {
  return comments.update(id, patch);
}

export function deleteComment(id: number) {
  return comments.remove(id);
}
