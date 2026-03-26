# Hoogee landing – Admin- ja migraatiodokumentaatio

Tässä kansiossa on suunnitelmat ja määrittelyt admin-toiminnallisuuden ja Next.js -siirron toteutukseen.

| Tiedosto | Sisältö |
|----------|--------|
| **ADMIN-TECH-STACK.md** | Valittu teknologiapino (Next.js, Supabase, env-salasana, Vercel) ja hyväksyntä. |
| **CONTENT-MODEL.md** | Sisältömalli: ContentItem-id:t, mapaus nykyiseen HTML:ään ja taulurakenne. |
| **ADMIN-AUTH-AND-UI.md** | Kirjautuminen (salasana / NextAuth) ja admin-sivun lomakerakenne korttikohtaisesti. |
| **MIGRATION-STRATEGY.md** | Vaiheittainen suunnitelma siirrosta index.html → Next.js -komponentit. |

Kun olet valmis toteuttamaan, lue ensin MIGRATION-STRATEGY.md ja toteuta sitten stack ADMIN-TECH-STACK.md:n mukaan; sisällön kentät tulevat CONTENT-MODEL.md:stä ja admin-UI ADMIN-AUTH-AND-UI.md:stä.
