import "dotenv/config";

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required");
}

const adapter = new PrismaPg(connectionString);
const prisma = new PrismaClient({ adapter });

const CATEGORIES = ["Real Estate", "Business", "Sports", "News", "National"] as const;

type Category = (typeof CATEGORIES)[number];

type SeedInput = {
  site: string;
  title: string;
  category: Category;
  views: number;
  ctr: number;
  revenue: number;
  score: number;
};

const CITY_COUNT = 21;

const CITY_TITLES: Record<string, string[]> = {
  Dallas: [
    "Housing Prices Surge",
    "New Cafe Opens",
    "City Council Approves Transit Plan",
    "Flood Mitigation Project Expands",
    "Downtown Office Demand Rebounds"
  ],
  Miami: [
    "Local Team Wins",
    "Crime Rates Drop",
    "Waterfront District Attracts Startups",
    "Port Expansion Adds New Jobs",
    "Hurricane Readiness Campaign Launches"
  ],
  NYC: [
    "TikTok Trend Goes Viral",
    "Subway Upgrades Reach Midtown",
    "Broadway Season Breaks Records",
    "Neighborhood Retail Sales Rise",
    "City Schools Expand STEM Programs"
  ]
};

const CITY_BASE: Record<string, { views: number; ctr: number; revenue: number }> = {
  Dallas: { views: 1200, ctr: 0.12, revenue: 45 },
  Miami: { views: 2000, ctr: 0.1, revenue: 60 },
  NYC: { views: 5000, ctr: 0.2, revenue: 120 }
};

function calculateScore(views: number, ctr: number, revenue: number): number {
  return views * ctr + revenue;
}

function buildSeedRows(): SeedInput[] {
  const rows: SeedInput[] = [];
  const cities = Object.keys(CITY_BASE);

  cities.forEach((city) => {
    const cityTitles = CITY_TITLES[city] ?? [];
    const base = CITY_BASE[city];

    for (let index = 0; index < CITY_COUNT; index += 1) {
      const title =
        cityTitles[index] ?? `${city} Community Bulletin ${index + 1}`;
      const category = CATEGORIES[index % CATEGORIES.length];
      const views = base.views + index * 115 + (index % 3) * 70;
      const ctr = Number((base.ctr + (index % 4) * 0.01).toFixed(2));
      const revenue = base.revenue + index * 4 + (index % 2) * 3;

      rows.push({
        site: city,
        title,
        category,
        views,
        ctr,
        revenue,
        score: calculateScore(views, ctr, revenue)
      });
    }
  });

  rows[0] = {
    site: "Dallas",
    title: "Housing Prices Surge",
    category: "Real Estate",
    views: 1200,
    ctr: 0.12,
    revenue: 45,
    score: calculateScore(1200, 0.12, 45)
  };
  rows[1] = {
    site: "Dallas",
    title: "New Cafe Opens",
    category: "Business",
    views: 800,
    ctr: 0.15,
    revenue: 30,
    score: calculateScore(800, 0.15, 30)
  };
  rows[CITY_COUNT] = {
    site: "Miami",
    title: "Local Team Wins",
    category: "Sports",
    views: 2000,
    ctr: 0.1,
    revenue: 60,
    score: calculateScore(2000, 0.1, 60)
  };
  rows[CITY_COUNT + 1] = {
    site: "Miami",
    title: "Crime Rates Drop",
    category: "News",
    views: 1500,
    ctr: 0.08,
    revenue: 25,
    score: calculateScore(1500, 0.08, 25)
  };
  rows[CITY_COUNT * 2] = {
    site: "NYC",
    title: "TikTok Trend Goes Viral",
    category: "National",
    views: 5000,
    ctr: 0.2,
    revenue: 120,
    score: calculateScore(5000, 0.2, 120)
  };

  return rows;
}

async function main(): Promise<void> {
  const data = buildSeedRows();

  await prisma.$executeRawUnsafe('TRUNCATE TABLE "articles" RESTART IDENTITY CASCADE;');

  await prisma.article.createMany({
    data
  });

  console.log(`Seeded ${data.length} articles across Dallas, Miami, and NYC.`);
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
