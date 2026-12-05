import express from "express";
import { commentsRouter } from "./routes/comments.routes.ts";
import { handleError, notFound } from "./middleware/httpErrors.ts";
import { postsRouter } from "./routes/posts.routes.ts";
import { usersRouter } from "./routes/users.routes.ts";

const app = express();
app.disable("x-powered-by");
app.use("/users", usersRouter);
app.use("/posts", postsRouter);
app.use(commentsRouter);
app.use(notFound);
app.use(handleError);

const port = Number(process.env.PORT ?? "3001");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Укажи корректный PORT в .env");

app.listen(port, "127.0.0.1", () => {
  console.log(`Микроблог: http://localhost:${port}`);
});
