import express, { type NextFunction, type Request, type Response } from "express";

import { articlesRouter } from "./routes/articles";
import { HttpError } from "./lib/errors";

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/articles", articlesRouter);

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof HttpError) {
      res.status(error.statusCode).json({ error: error.message });
      return;
    }

    if (error instanceof Error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.status(500).json({ error: "Unexpected server error" });
  });

  return app;
}
