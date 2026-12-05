export type User = {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
};

export type Author = Pick<User, "id" | "displayName">;

export type Post = {
  id: number;
  title: string;
  body: string;
  author: Author;
  commentsCount: number;
  createdAt: string;
};

export type Comment = {
  id: number;
  postId: number;
  body: string;
  author: Author;
  createdAt: string;
};

export type UserInput = Pick<User, "email" | "displayName">;
export type UserPatch = Partial<UserInput>;
export type PostInput = Pick<Post, "title" | "body"> & { authorId: number };
export type PostPatch = Partial<Pick<Post, "title" | "body">>;
export type CommentInput = Pick<Comment, "body"> & { authorId: number };
export type CommentPatch = Pick<Comment, "body">;

export type PostSort = "new" | "old" | "title";

export type PostFilters = {
  authorId?: number;
  q?: string;
  sort: PostSort;
  limit: number;
  page: number;
};

export type Outcome<T, Reason extends string> =
  | { kind: "ok"; value: T }
  | { kind: Reason };
