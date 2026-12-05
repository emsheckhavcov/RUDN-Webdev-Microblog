import { pool } from "../db/pool.ts";
import type { Comment, CommentInput, CommentPatch, Outcome } from "../types/models.ts";

type CommentRow = {
  id: number;
  post_id: number;
  body: string;
  author_id: number;
  author_display_name: string;
  created_at: Date;
};

type EmptyCommentRow = { [K in keyof CommentRow]: null };
type MaybeCommentRow = CommentRow | EmptyCommentRow;

const fields = "c.id, c.post_id, c.body, c.author_id, c.created_at, u.display_name AS author_display_name";

function mapComment(row: CommentRow): Comment {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    author: { id: row.author_id, displayName: row.author_display_name },
    createdAt: row.created_at.toISOString(),
  };
}

export async function listForPost(postId: number): Promise<Comment[] | null> {
  const { rows } = await pool.query<MaybeCommentRow>(
    `SELECT ${fields}
     FROM posts p
     LEFT JOIN comments c ON c.post_id = p.id
     LEFT JOIN users u ON u.id = c.author_id
     WHERE p.id = $1::bigint
     ORDER BY c.created_at ASC, c.id ASC`,
    [postId],
  );
  if (!rows.length) return null;
  return rows.flatMap((row) => row.id === null ? [] : [mapComment(row)]);
}

export async function create(
  postId: number,
  input: CommentInput,
): Promise<Outcome<Comment, "missing-post" | "invalid-author">> {
  const { rows } = await pool.query<MaybeCommentRow & { post_exists: boolean }>(
    `WITH target_post AS (
       SELECT id FROM posts WHERE id = $1::bigint FOR KEY SHARE
     ), target_author AS (
       SELECT id FROM users WHERE id = $2::bigint FOR KEY SHARE
     ), inserted AS (
       INSERT INTO comments (post_id, author_id, body)
       SELECT p.id, a.id, $3 FROM target_post p CROSS JOIN target_author a
       RETURNING id, post_id, body, author_id, created_at
     )
     SELECT EXISTS(SELECT 1 FROM target_post) AS post_exists, ${fields}
     FROM (VALUES (1)) AS seed(result)
     LEFT JOIN inserted c ON TRUE
     LEFT JOIN users u ON u.id = c.author_id`,
    [postId, input.authorId, input.body],
  );
  const row = rows[0];
  if (!row.post_exists) return { kind: "missing-post" };
  if (row.id === null) return { kind: "invalid-author" };
  return { kind: "ok", value: mapComment(row) };
}

export async function update(id: number, patch: CommentPatch): Promise<Comment | null> {
  const { rows } = await pool.query<CommentRow>(
    `WITH updated AS (
       UPDATE comments SET body = $2 WHERE id = $1::bigint
       RETURNING id, post_id, body, author_id, created_at
     )
     SELECT ${fields}
     FROM updated c
     JOIN users u ON u.id = c.author_id`,
    [id, patch.body],
  );
  return rows[0] ? mapComment(rows[0]) : null;
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM comments WHERE id = $1::bigint", [id]);
  return result.rowCount === 1;
}
