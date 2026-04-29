import type { Article } from "@prisma/client";

import { prisma } from "../db/prisma";

export class RankingService {
  async getTopArticlesByCity(site: string, limit = 10): Promise<Article[]> {
    return prisma.article.findMany({
      where: { site },
      orderBy: { score: "desc" },
      take: limit
    });
  }

  async getGlobalTopArticles(limit = 10): Promise<Article[]> {
    return prisma.article.findMany({
      orderBy: { score: "desc" },
      take: limit
    });
  }
}

export const rankingService = new RankingService();

export async function getTopArticles(site: string, limit = 10): Promise<Article[]> {
  return rankingService.getTopArticlesByCity(site, limit);
}
