import { DatabaseError } from "pg";
import { pool } from "../db/pool.ts";
import type { Outcome, Post, PostFilters, PostInput, PostPatch, PostSort } from "../types/models.ts";

type PostRow = {
  id: number;
  title: string;
  body: string;
  author_id: number;
  author_display_name: string;
  comments_count: number;
  created_at: Date;
};

const ORDER: Record<PostSort, string> = {
  new: "p.created_at DESC, p.id DESC",
  old: "p.created_at ASC, p.id ASC",
  title: "p.title ASC, p.id ASC",
};

const fields = `p.id, p.title, p.body, p.created_at, u.id AS author_id,
  u.display_name AS author_display_name, count(c.id)::integer AS comments_count`;
const joins = `JOIN users u ON u.id = p.author_id
  LEFT JOIN comments c ON c.post_id = p.id`;
const group = "GROUP BY p.id, p.title, p.body, p.created_at, u.id, u.display_name";

function mapPost(row: PostRow): Post {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    author: { id: row.author_id, displayName: row.author_display_name },
    commentsCount: row.comments_count,
    createdAt: row.created_at.toISOString(),
  };
}

export async function list(filters: PostFilters): Promise<Post[]> {
  const values: Array<number | string> = [];
  const bind = (value: number | string): string => {
    values.push(value);
    return "$" + values.length;
  };

  const predicates: string[] = [];
  if (filters.authorId !== undefined) predicates.push(`p.author_id = ${bind(filters.authorId)}::bigint`);
  if (filters.q) {
    predicates.push(filters.q.includes("\u0000")
      ? "FALSE"
      : `strpos(lower(p.title COLLATE "und-x-icu"), lower(${bind(filters.q)}::text COLLATE "und-x-icu")) > 0`);
  }

  const where = predicates.length ? "WHERE " + predicates.join(" AND ") : "";
  const order = ORDER[filters.sort];
  const limit = bind(filters.limit);
  const offset = bind(((BigInt(filters.page) - 1n) * BigInt(filters.limit)).toString());

  const { rows } = await pool.query<PostRow>(
    `WITH page_rows AS (
       SELECT p.id, p.title, p.body, p.created_at, p.author_id
       FROM posts p
       ${where}
       ORDER BY ${order}
       LIMIT ${limit}::integer OFFSET ${offset}::bigint
     )
     SELECT ${fields}
     FROM page_rows p
     ${joins}
     ${group}
     ORDER BY ${order}`,
    values,
  );
  return rows.map(mapPost);
}

export async function get(id: number): Promise<Post | null> {
  const { rows } = await pool.query<PostRow>(
    `SELECT ${fields}
     FROM posts p
     ${joins}
     WHERE p.id = $1::bigint
     ${group}`,
    [id],
  );
  return rows[0] ? mapPost(rows[0]) : null;
}

export async function create(input: PostInput): Promise<Outcome<Post, "invalid-author">> {
  try {
    const { rows } = await pool.query<PostRow>(
      `WITH inserted AS (
         INSERT INTO posts (title, body, author_id)
         SELECT $1, $2, u.id FROM users u WHERE u.id = $3::bigint
         RETURNING id, title, body, created_at, author_id
       )
       SELECT p.id, p.title, p.body, p.created_at, u.id AS author_id,
              u.display_name AS author_display_name, 0::integer AS comments_count
       FROM inserted p
       JOIN users u ON u.id = p.author_id`,
      [input.title, input.body, input.authorId],
    );
    return rows[0] ? { kind: "ok", value: mapPost(rows[0]) } : { kind: "invalid-author" };
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "23503" && error.constraint === "posts_author_id_fkey") {
      return { kind: "invalid-author" };
    }
    throw error;
  }
}

export async function update(id: number, patch: PostPatch): Promise<Post | null> {
  const { rows } = await pool.query<PostRow>(
    `WITH updated AS (
       UPDATE posts
       SET title = COALESCE($2, title), body = COALESCE($3, body)
       WHERE id = $1::bigint
       RETURNING id, title, body, created_at, author_id
     )
     SELECT ${fields}
     FROM updated p
     ${joins}
     ${group}`,
    [id, patch.title ?? null, patch.body ?? null],
  );
  return rows[0] ? mapPost(rows[0]) : null;
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM posts WHERE id = $1::bigint", [id]);
  return result.rowCount === 1;
}
