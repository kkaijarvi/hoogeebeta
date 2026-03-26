# Hoogee Web (Next.js)

Seuran etusivu ja joukkuesivut. Käynnistä: `npm install` ja `npm run dev`.

- **Etusivu** (`/`): kaikki kortit, seuran sisältö.
- **Sääkortti**: hakee ajankohtaisen sään Open-Meteolta (Matinkylä).
- **Joukkuenäkymä** (`/joukkueet/[teamId]`): valitun joukkueen kortit ja sisältö (dropdown yläpalkissa).

Kuvat: kopioi projektin juuresta tarvittavat kuvat kansioon `public/` (esim. `hoogee-logo.png`, `amelie.png`, `kartta.png`, `galleria.png`).

## Supabase (valinnainen)

Joukkue- ja seurasisällön haku tietokannasta: aseta `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Taulurakenne: katso `docs/SUPABASE-LANDING-SCHEMA.md`. Jos Supabase ei ole konfiguroitu, käytetään staattista sisältöä.

## 404 dev-tilassa

Jos `npm run dev` antaa 404:aa sekä etusivulle että `/api/weather`-reitille, syynä on usein **EMFILE (too many open files)** – tiedostowatcher ei pysty seuraamaan kansioita. Korjaus:

1. **Käytä tuotantobuildia:** `npm run build` ja sitten `npm run start` (tai `npm run start:port` portissa 3005). Reitit toimivat buildissa.
2. **Vähennä avointen tiedostojen määrää:** sulje turhat sovellukset tai kasvata rajaa: `ulimit -n 10240` (tai suurempi) ennen `npm run dev`.
