import { DatabaseError } from "pg";
import { pool } from "../db/pool.ts";
import type { Outcome, User, UserInput, UserPatch } from "../types/models.ts";

type UserRow = {
  id: number;
  email: string;
  display_name: string;
  created_at: Date;
};

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at.toISOString(),
  };
}

function isDuplicateEmail(error: unknown): boolean {
  return error instanceof DatabaseError && error.code === "23505" && error.constraint === "users_email_key";
}

export async function list(): Promise<User[]> {
  const { rows } = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users ORDER BY id ASC",
  );
  return rows.map(mapUser);
}

export async function get(id: number): Promise<User | null> {
  const { rows } = await pool.query<UserRow>(
    "SELECT id, email, display_name, created_at FROM users WHERE id = $1::bigint",
    [id],
  );
  return rows[0] ? mapUser(rows[0]) : null;
}

export async function create(input: UserInput): Promise<Outcome<User, "duplicate">> {
  try {
    const { rows } = await pool.query<UserRow>(
      `INSERT INTO users (email, display_name) VALUES ($1, $2)
       RETURNING id, email, display_name, created_at`,
      [input.email, input.displayName],
    );
    return { kind: "ok", value: mapUser(rows[0]) };
  } catch (error) {
    if (isDuplicateEmail(error)) return { kind: "duplicate" };
    throw error;
  }
}

export async function update(id: number, patch: UserPatch): Promise<Outcome<User, "missing" | "duplicate">> {
  try {
    const { rows } = await pool.query<UserRow>(
      `UPDATE users
       SET email = COALESCE($2, email), display_name = COALESCE($3, display_name)
       WHERE id = $1::bigint
       RETURNING id, email, display_name, created_at`,
      [id, patch.email ?? null, patch.displayName ?? null],
    );
    return rows[0] ? { kind: "ok", value: mapUser(rows[0]) } : { kind: "missing" };
  } catch (error) {
    if (isDuplicateEmail(error)) return { kind: "duplicate" };
    throw error;
  }
}

export async function remove(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM users WHERE id = $1::bigint", [id]);
  return result.rowCount === 1;
}
