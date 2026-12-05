import { Router } from "express";
import { validatePathId } from "../controllers/http.ts";
import * as comments from "../controllers/comments.controller.ts";
import { validateCreateComment, validateUpdateComment } from "../middleware/comments.validation.ts";
import { jsonBody } from "../middleware/validation.ts";

export const commentsRouter = Router();

commentsRouter.param("postId", validatePathId);
commentsRouter.param("id", validatePathId);
commentsRouter.get("/posts/:postId/comments", comments.list);
commentsRouter.post("/posts/:postId/comments", jsonBody, validateCreateComment, comments.create);
commentsRouter.patch("/comments/:id", jsonBody, validateUpdateComment, comments.update);
commentsRouter.delete("/comments/:id", comments.remove);
