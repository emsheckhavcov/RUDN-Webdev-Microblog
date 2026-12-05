import { Router } from "express";
import { validatePathId } from "../controllers/http.ts";
import * as users from "../controllers/users.controller.ts";
import { validateCreateUser, validateUpdateUser } from "../middleware/users.validation.ts";
import { jsonBody } from "../middleware/validation.ts";

export const usersRouter = Router();

usersRouter.param("id", validatePathId);
usersRouter.get("/", users.list);
usersRouter.get("/:id", users.get);
usersRouter.post("/", jsonBody, validateCreateUser, users.create);
usersRouter.patch("/:id", jsonBody, validateUpdateUser, users.update);
usersRouter.delete("/:id", users.remove);
