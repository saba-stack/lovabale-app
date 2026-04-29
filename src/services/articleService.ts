import type { Article } from "@prisma/client";

import { prisma } from "../db/prisma";
import type { ArticleCategory, SortField } from "../config/constants";
import { HttpError } from "../lib/errors";

export type CreateArticleInput = {
  site: string;
  title: string;
  category: ArticleCategory;
  views: number;
  ctr: number;
  revenue: number;
};

export type UpdateArticleInput = Partial<CreateArticleInput>;

export type ListArticlesInput = {
  site?: string;
  category?: ArticleCategory;
  sortBy?: SortField;
};

export class ArticleService {
  recalculateScore(views: number, ctr: number, revenue: number): number {
    return views * ctr + revenue;
  }

  async createArticle(input: CreateArticleInput): Promise<Article> {
    const score = this.recalculateScore(input.views, input.ctr, input.revenue);

    return prisma.article.create({
      data: {
        ...input,
        score
      }
    });
  }

  async getArticles(filters: ListArticlesInput): Promise<Article[]> {
    const { site, category, sortBy = "score" } = filters;

    return prisma.article.findMany({
      where: {
        ...(site ? { site } : {}),
        ...(category ? { category } : {})
      },
      orderBy: {
        [sortBy]: "desc"
      }
    });
  }

  async updateArticle(id: number, updates: UpdateArticleInput): Promise<Article> {
    const existing = await prisma.article.findUnique({ where: { id } });

    if (!existing) {
      throw new HttpError(404, `Article ${id} not found`);
    }

    const shouldRecomputeScore =
      updates.views !== undefined ||
      updates.ctr !== undefined ||
      updates.revenue !== undefined;

    const dataToUpdate: UpdateArticleInput & { score?: number } = {
      ...updates
    };

    if (shouldRecomputeScore) {
      const nextViews = updates.views ?? existing.views;
      const nextCtr = updates.ctr ?? existing.ctr;
      const nextRevenue = updates.revenue ?? existing.revenue;

      dataToUpdate.score = this.recalculateScore(nextViews, nextCtr, nextRevenue);
    }

    return prisma.article.update({
      where: { id },
      data: dataToUpdate
    });
  }

  async deleteArticle(id: number): Promise<Article> {
    const existing = await prisma.article.findUnique({ where: { id } });

    if (!existing) {
      throw new HttpError(404, `Article ${id} not found`);
    }

    return prisma.article.delete({ where: { id } });
  }
}

export const articleService = new ArticleService();
