-- CreateTable
CREATE TABLE "articles" (
    "id" SERIAL NOT NULL,
    "site" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "views" INTEGER NOT NULL,
    "ctr" DOUBLE PRECISION NOT NULL,
    "revenue" DOUBLE PRECISION NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "articles_site_idx" ON "articles"("site");

-- CreateIndex
CREATE INDEX "articles_score_idx" ON "articles"("score");
