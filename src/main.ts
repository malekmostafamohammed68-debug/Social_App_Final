import express, { NextFunction, Request, Response } from "express";
import { envConfig } from "./common/config/env.config";
import { NotFoundException } from "./common/exceptions/app.error";
import { globalErrorHandler } from "./common/middlewares/global-error.middleware";
import { redisService } from "./common/services/redis.service";
import { connectDB } from "./DB/connection";
import modulesRouter from "./modules";
import dns from "node:dns/promises";
import { postRouter } from "./modules/post/post.controller";
import {
  commentsRouter,
  postCommentsRouter,
} from "./modules/comment/comment.controller";
import { notificationRouter } from "./modules/notification/notification.controller";
import { reactionRouter } from "./modules/reaction/reaction.controller";

dns.setServers(["8.8.8.8", "1.1.1.1"]);



const app = express();


app.use(express.json());
app.use(modulesRouter);

app.use("/posts", postRouter);
app.use("/posts/:postId/comments", postCommentsRouter);
app.use("/comments", commentsRouter);
app.use("/notifications", notificationRouter);
app.use("/reactions", reactionRouter);

app.use((req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundException(`Route ${req.originalUrl} not found`));
});


app.use(globalErrorHandler);
const bootstrap = async (): Promise<void> => {
  await connectDB();
  await redisService.connect();
  app.listen(envConfig.port, () => {
    console.log(`Server is running on port ${envConfig.port}`);
  });
};

bootstrap();


