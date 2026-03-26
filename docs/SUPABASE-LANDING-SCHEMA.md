# landing_content – taulurakenne (Supabase / PostgreSQL)

Seuran ja joukkuesivujen sisältö. `team_id` NULL = seuran yhteinen sisältö, muuten joukkuekohtainen.

```sql
-- Laajennettu taulu (team_id lisätty)
CREATE TABLE IF NOT EXISTS landing_content (
  id         TEXT NOT NULL,       -- esim. "next-match.opponent" tai "next-match.opponent" (seura) / sama id joukkueella
  team_id    TEXT,                -- NULL = seura, "T2013" = joukkuesivu
  value      TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now(),
  updated_by TEXT,
  PRIMARY KEY (id, COALESCE(team_id, ''))
);

-- Indeksi joukkuehaulle
CREATE INDEX IF NOT EXISTS idx_landing_content_team ON landing_content (team_id);

-- Esimerkkirivejä (seura)
INSERT INTO landing_content (id, team_id, value) VALUES
  ('next-match.opponent', NULL, 'T2013 - HYPS'),
  ('next-match.venue', NULL, 'MATINKYLÄ TN2'),
  ('next-match.countdown', NULL, '12:10:08');

-- Esimerkkirivejä (joukke T2013)
INSERT INTO landing_content (id, team_id, value) VALUES
  ('next-match.opponent', 'T2013', 'T2013 - HYPS'),
  ('next-match.venue', 'T2013', 'MATINKYLÄ TN2');
```

Käyttö: hae seuran sisältö `WHERE team_id IS NULL`, joukkueen sisältö `WHERE team_id = $1`. Puuttuvat kentät täydennetään seuran oletuksilla.
