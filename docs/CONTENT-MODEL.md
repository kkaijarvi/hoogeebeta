# Landing-sivun sisältömalli (ContentItem)

Tässä dokumentissa määritellään kaikki muokattavat tekstikentät kortti kortilta. Jokainen kenttä vastaa tietokantataulun `landing_content` riviä, jossa `id` on alla oleva avain ja `value` on merkkijono tai JSON.

## Taulurakenne (Supabase / PostgreSQL)

```sql
-- Esimerkki: landing_content
id         TEXT PRIMARY KEY,   -- esim. "next-match.opponent"
value      TEXT NOT NULL,     -- raaka teksti tai JSON
updated_at TIMESTAMPTZ DEFAULT now(),
updated_by TEXT               -- myöhemmin: käyttäjätunnus
```

## Mapaus: ContentItem-id → nykyinen HTML

| ContentItem id | Kortti (section id) | Nykyinen sisältö / kentän kuvaus |
|----------------|--------------------|-----------------------------------|
| `next-match.opponent` | next-match | "T2013 - HYPS" |
| `next-match.venue` | next-match | "MÄNTYLINNAN TN" |
| `next-match.countdown` | next-match | "12:10:08" |
| `news.body` | news | Koko ajankohtaista-teksti (yksi kappale) |
| `weather.temp` | weather | "-6°" (myöhemmin API) |
| `weather.place` | weather | "Matinkylä" |
| `welcome.body` | welcome | Tervetuloa-teksti (yksi kappale) |
| `results.items` | results | JSON-taulukko: [{ "match": "T2013 - HYPS", "score": "2–1" }, ...] |
| `player-of-the-week.name` | player-of-the-week | "Amelié von Schantz" |
| `player-of-the-week.team` | player-of-the-week | "T2013" |
| `player-of-the-week.description` | player-of-the-week | Kuvaus teksti |
| `attendance.percent` | attendance | "73" (numero) |
| `attendance.label` | attendance | "Koko seuran tasolla." |
| `shop.items` | shop | JSON-taulukko: [{ "label": "Seurahuivi 18 €", ... }] tai raaka teksti |
| `drift-shop.body` | drift-shop | Koko Drift Shop -teksti |
| `partners.body` | partners | Yhteistyössä -kuvausteksti (vasen puoli) |
| `announcements.body` | announcements | Tiedotteet-teksti |
| `camps.body` | camps | Leirit-teksti |
| `football-school.body` | football-school | Jalkapallokoulu (JPK) -teksti |
| `hoogee-bonito.body` | hoogee-bonito | Hoogee Bonito -teksti |
| `hoogee-story.body` | hoogee-story | Hoogeen tarina -teksti |
| `office.address` | office | "Madetie 4A, 02170 ESPOO" |
| `office.email` | office | "toimisto@hoogee.fi" |

## Kentät, joita ei tarvitse muokata adminissa (vakio tai API)

- **Kentät-kortti (fields)**: otsikko "KENTÄT" voi olla vakio; karttakuva on staattinen tai tulee palvelusta.
- **Galleria-kortti (gallery)**: otsikko "GALLERIA"; kuva vaihdetaan tiedostopohjaisesti tai myöhemmin mediasisällöistä.
- **Seuraava ottelu**: aika "Alkaa" / laskuri voi tulla Palloliiton rajapinnasta; adminissa muokataan vain vastustaja ja paikka haluttaessa.
- **Sää**: lämpötila ja paikka tulevat sää-API:sta; adminissa voi olla vain "paikan nimi" -override.

## Yhteenveto

- **Muokattavia tekstikenttiä** on noin 20–25 kpl (joitakin kortteja useampi kenttä).
- Admin-UI:ssa jokainen rivi taulukkoa = yksi lomakerivi (label + input/textarea). Monimutkaisemmat (esim. `results.items`, `shop.items`) voidaan ensin tallentaa JSON-merkkijonona tai yksinkertaisena pilkulla eroteltuna tekstinä ja parsia palvelimella.
