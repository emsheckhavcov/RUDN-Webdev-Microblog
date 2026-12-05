import { Router } from "express";
import { validatePathId } from "../controllers/http.ts";
import * as posts from "../controllers/posts.controller.ts";
import { validateCreatePost, validateUpdatePost } from "../middleware/posts.validation.ts";
import { jsonBody } from "../middleware/validation.ts";

export const postsRouter = Router();

postsRouter.param("id", validatePathId);
postsRouter.get("/", posts.list);
postsRouter.get("/:id", posts.get);
postsRouter.post("/", jsonBody, validateCreatePost, posts.create);
postsRouter.patch("/:id", jsonBody, validateUpdatePost, posts.update);
postsRouter.delete("/:id", posts.remove);
