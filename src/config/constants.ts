export const VALID_CATEGORIES = ["Real Estate", "Business", "Sports", "News", "National"] as const;

export const VALID_SORT_FIELDS = ["score", "views", "ctr", "revenue"] as const;

export type ArticleCategory = (typeof VALID_CATEGORIES)[number];

export type SortField = (typeof VALID_SORT_FIELDS)[number];
