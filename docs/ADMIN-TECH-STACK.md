# Admin-toiminnallisuuden teknologiapino

Tämä dokumentti kuvaa ehdotetun teknologiapinon, jolla toteutetaan salasanalla suojattu admin-näkymä ja korttien sisällön muokkaus palvelimelle tallennettuna.

## Ehdotettu pino

| Kerros | Teknologia | Perustelu |
|--------|------------|-----------|
| **Frontend + API** | **Next.js** (App Router) + TypeScript + Tailwind CSS | Nykyinen landing on jo Tailwind-pohjainen; Next.js tarjoaa API-reitit (`/api/...`), palvelinpuolen renderöinnin ja helppo hostaus (Vercel). TypeScript auttaa ylläpidossa. |
| **Tietokanta** | **Supabase** (PostgreSQL) | Ilmainen tier riittää alkuun; taulut ja REST/API selkeitä; mahdollistaa myöhemmin myös auth-käyttäjät Supabasen kautta. |
| **Autentikointi (vaihe 1)** | Yksinkertainen **env-salasanasuojaus** | `ADMIN_PASSWORD` ympäristömuuttujassa; lomake vertaa hashia server-puolella. Nopea saada käyttöön ilman käyttäjähallintaa. |
| **Autentikointi (vaihe 2, valinnainen)** | **NextAuth.js** tai Supabase Auth | Kun tarvitaan useita ylläpitäjiä tai roolit; kirjautuminen sähköpostilla tai käyttäjätunnuksella. |
| **Hostaus** | **Vercel** (tai vastaava) | Next.js-projektit deployataan helposti; ympäristömuuttujat salasanalle ja tietokantayhteydelle. |

## Mitä tarvitaan käyttöönottoon

- **Supabase-tili**: [supabase.com](https://supabase.com) – luodaan projekti ja taulu `landing_content`.
- **Vercel-tili** (tai muu hostari): deploytaan Next.js-sovellus ja asetetaan `ADMIN_PASSWORD` sekä Supabase-avaimet ympäristömuuttujiksi.
- **Node.js** paikallisesti: kehitys ja build (`npm run build`).

## Hyväksyntä

Tätä pinoa voidaan pitää suunnitelman oletusratkaisuna. Jos haluat eri tietokannan (esim. PlanetScale) tai eri auth-ratkaisun, se voidaan dokumentoida tähän ja mukauttaa toteutusvaiheessa.
