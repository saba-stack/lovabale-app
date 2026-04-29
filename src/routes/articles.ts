import { Router, type Request, type Response, type NextFunction } from "express";

import {
  VALID_CATEGORIES,
  VALID_SORT_FIELDS,
  type ArticleCategory,
  type SortField
} from "../config/constants";
import { articleService, type CreateArticleInput, type UpdateArticleInput } from "../services/articleService";
import { HttpError } from "../lib/errors";

const articlesRouter = Router();

function toNumber(value: unknown, fieldName: string): number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new HttpError(400, `${fieldName} must be a valid number`);
  }

  return value;
}

function toStringValue(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${fieldName} is required`);
  }

  return value.trim();
}

function toCategory(value: unknown): ArticleCategory {
  const category = toStringValue(value, "category") as ArticleCategory;

  if (!VALID_CATEGORIES.includes(category)) {
    throw new HttpError(
      400,
      `category must be one of: ${VALID_CATEGORIES.join(", ")}`
    );
  }

  return category;
}

function toSortField(value: unknown): SortField {
  if (typeof value !== "string") {
    return "score";
  }

  if (VALID_SORT_FIELDS.includes(value as SortField)) {
    return value as SortField;
  }

  throw new HttpError(
    400,
    `sortBy must be one of: ${VALID_SORT_FIELDS.join(", ")}`
  );
}

function parseIdParam(value: string | string[] | undefined): number {
  const normalized = Array.isArray(value) ? value[0] : value;
  const id = Number.parseInt(normalized ?? "", 10);

  if (Number.isNaN(id)) {
    throw new HttpError(400, "id must be a valid number");
  }

  return id;
}

function parseCreateArticle(body: Record<string, unknown>): CreateArticleInput {
  return {
    site: toStringValue(body.site, "site"),
    title: toStringValue(body.title, "title"),
    category: toCategory(body.category),
    views: toNumber(body.views, "views"),
    ctr: toNumber(body.ctr, "ctr"),
    revenue: toNumber(body.revenue, "revenue")
  };
}

function parseUpdateArticle(body: Record<string, unknown>): UpdateArticleInput {
  const updateData: UpdateArticleInput = {};

  if (body.site !== undefined) {
    updateData.site = toStringValue(body.site, "site");
  }

  if (body.title !== undefined) {
    updateData.title = toStringValue(body.title, "title");
  }

  if (body.category !== undefined) {
    updateData.category = toCategory(body.category);
  }

  if (body.views !== undefined) {
    updateData.views = toNumber(body.views, "views");
  }

  if (body.ctr !== undefined) {
    updateData.ctr = toNumber(body.ctr, "ctr");
  }

  if (body.revenue !== undefined) {
    updateData.revenue = toNumber(body.revenue, "revenue");
  }

  if (Object.keys(updateData).length === 0) {
    throw new HttpError(400, "At least one valid field must be provided for update");
  }

  return updateData;
}

articlesRouter.get(
  "/",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const site = typeof req.query.site === "string" ? req.query.site : undefined;
      const category =
        typeof req.query.category === "string"
          ? toCategory(req.query.category)
          : undefined;
      const sortBy = toSortField(req.query.sortBy);

      const articles = await articleService.getArticles({ site, category, sortBy });
      res.status(200).json({ data: articles });
    } catch (error) {
      next(error);
    }
  }
);

articlesRouter.post(
  "/",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const article = await articleService.createArticle(parseCreateArticle(req.body));
      res.status(201).json({ data: article });
    } catch (error) {
      next(error);
    }
  }
);

articlesRouter.patch(
  "/:id",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseIdParam(req.params.id);

      const article = await articleService.updateArticle(id, parseUpdateArticle(req.body));
      res.status(200).json({ data: article });
    } catch (error) {
      next(error);
    }
  }
);

articlesRouter.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = parseIdParam(req.params.id);

      const article = await articleService.deleteArticle(id);
      res.status(200).json({ data: article });
    } catch (error) {
      next(error);
    }
  }
);

export { articlesRouter };
