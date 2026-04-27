INSERT INTO sites (name, city_slug, auto_publish) VALUES
  ('New York Daily Local', 'new-york', TRUE),
  ('Chicago Neighborhood News', 'chicago', FALSE),
  ('San Francisco Bay Bulletin', 'san-francisco', TRUE)
ON CONFLICT (city_slug) DO NOTHING;

WITH ny AS (
  SELECT id FROM sites WHERE city_slug = 'new-york'
),
chi AS (
  SELECT id FROM sites WHERE city_slug = 'chicago'
),
sf AS (
  SELECT id FROM sites WHERE city_slug = 'san-francisco'
),
ins AS (
  INSERT INTO articles (site_id, title, body, author, source_type, source_reference, ai_ready, status, published_at)
  SELECT ny.id,
         'Subway Expansion Approved',
         'City council approved a new subway expansion line.',
         'Local Desk',
         'manual',
         NULL,
         TRUE,
         'published',
         NOW()
  FROM ny
  UNION ALL
  SELECT chi.id,
         'New Farmers Market Opens',
         'A weekend market opened downtown with 80 vendors.',
         'Food Reporter',
         'manual',
         NULL,
         FALSE,
         'pending_review',
         NULL
  FROM chi
  UNION ALL
  SELECT sf.id,
         'AI Startups Boost Hiring',
         'Local AI startups announce major hiring plans.',
         'Tech Beat',
         'ai_feed',
         'ingestor-job-44',
         TRUE,
         'published',
         NOW()
  FROM sf
  RETURNING id, title
)
INSERT INTO article_metrics (article_id, views, ctr, revenue, score)
SELECT
  ins.id,
  CASE
    WHEN ins.title = 'Subway Expansion Approved' THEN 1200
    WHEN ins.title = 'New Farmers Market Opens' THEN 350
    ELSE 1800
  END AS views,
  CASE
    WHEN ins.title = 'Subway Expansion Approved' THEN 0.1167
    WHEN ins.title = 'New Farmers Market Opens' THEN 0.06
    ELSE 0.14
  END AS ctr,
  CASE
    WHEN ins.title = 'Subway Expansion Approved' THEN 210.50
    WHEN ins.title = 'New Farmers Market Opens' THEN 30.00
    ELSE 430.00
  END AS revenue,
  (
    (
      CASE
        WHEN ins.title = 'Subway Expansion Approved' THEN 0.1167
        WHEN ins.title = 'New Farmers Market Opens' THEN 0.06
        ELSE 0.14
      END
    ) * 0.4
    +
    (
      CASE
        WHEN ins.title = 'Subway Expansion Approved' THEN 1200
        WHEN ins.title = 'New Farmers Market Opens' THEN 350
        ELSE 1800
      END
    ) * 0.2
    +
    (
      CASE
        WHEN ins.title = 'Subway Expansion Approved' THEN 210.50
        WHEN ins.title = 'New Farmers Market Opens' THEN 30.00
        ELSE 430.00
      END
    ) * 0.4
  ) AS score
FROM ins;

INSERT INTO subscribers (site_id, email)
SELECT s.id, v.email
FROM (VALUES
  ('new-york', 'reader1@example.com'),
  ('new-york', 'reader2@example.com'),
  ('chicago', 'weeklydigest@example.com'),
  ('san-francisco', 'bayreader@example.com')
) AS v(city_slug, email)
JOIN sites s ON s.city_slug = v.city_slug
ON CONFLICT (site_id, email) DO NOTHING;
