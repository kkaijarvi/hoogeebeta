# Vaiheittainen siirto: index.html → Next.js

Tämä dokumentti kuvaa, miten nykyinen staattinen `hoogee-landing/index.html` siirretään Next.js -projektiin ilman että layout tai tyylit menevät rikki.

## Vaihe 1: Next.js-projektin luonti

- Luo uusi projekti: `npx create-next-app@latest hoogee-web --typescript --tailwind --eslint --app --src-dir`.
- Kopioi Tailwind-konfiguraatio: värit (`hoogeeBlue`, `hoogeeLightBlue`, `hoogeeBg`), `borderRadius.card`, `boxShadow.card`, fonttipino – nykyisestä `index.html`-scriptistä tai luo `tailwind.config.ts` vastaavasti.
- Lisää globaalit tyylit: `page-bg` ja `::before` -vesileimalogo (tai vastaava) `app/globals.css`:ään tai layoutiin.

## Vaihe 2: Layout ja yhteiset osat

- **Root layout** (`app/layout.tsx`): sama `lang="fi"`, fontti ja taustaväri; wrappaa `{children}`.
- **Header-komponentti**: otsikko "HOOGEESSA ON HYVÄ OLLA", joukkue-dropdown (`<select>`) ja kielivalinta (FI/SV). Erottele oma tiedosto, esim. `components/Header.tsx`.
- Varmista, että pääsivu renderöi Headerin ja alla main-alueen (grid).

## Vaihe 3: Kortit komponentteina

- Jokaiselle korttityypille oma komponentti samassa järjestyksessä kuin nykyisessä HTML:ssä:
  - `NextMatch`, `News`, `Weather`, `Welcome`, `Results`, `PlayerOfTheWeek`, `Fields`, `Gallery`, `Attendance`, `Shop`, `DriftShop`, `Partners`, `Announcements`, `Camps`, `FootballSchool`, `HoogeeBonito`, `HoogeeStory`, `Office`, `Admin`.
- Kopioi jokaisen kortin **HTML + Tailwind-luokat** sellaisenaan komponentin returniin; korvaa vain staattinen teksti propsilla tai (vaihe 4) datalla API/tietokannasta.
- **Grid**: käytä samaa `grid-cols-1 sm:grid-cols-2 lg:grid-cols-12` ja `col-span-*` -arvoja kuin nykyisessä tiedostossa. Voit pitää kortit yhdessä `main`-elementissä tai mapata taulukosta.

## Vaihe 4: Data landing-sivulle

- Luo **palvelinpuolen data-haku**: esim. `getLandingContent()` joka lukee Supabasesta taulun `landing_content` (tai käyttää oletusarvoja, jos taulua ei ole).
- Etusivulla (`app/page.tsx`): kutsu data-haku ja välitä tulos korttikomponenteille propseina (esim. `content={{ nextMatch: {...}, news: {...}, ... }}`).
- Kortit lukevat tekstinsä propseista; layout ja luokat pysyvät samoina.

## Vaihe 5: Admin-sivu ja API

- Luo reitit: `app/admin/page.tsx` (suojattu, kirjautumislomake jos ei sessiota) ja `app/api/content/[id]/route.ts` (GET/PUT).
- Admin-sivun lomakkeet kuten dokumentissa ADMIN-AUTH-AND-UI.md; tallennus kutsuu PUT `/api/content/[id]`.
- Kirjautuminen: ensin env-salasana + eväste/JWT kuten ADMIN-AUTH-AND-UI.md.

## Vaihe 6: Staattiset resurssit

- Kuvat (`hoogee-logo.png`, `kartta.png`, `galleria.png`, `lippis.png`, `viikonpelaaja.png`, yrityslogot) siirretään `public/`-kansioon; viittaukset pysyvät samoina (`/kartta.png` jne.) tai päivitetään polut tarvittaessa.
- ADMIN-kortin klikkaus: linkki `href="/admin"` (tai `router.push('/admin')`).

## Tarkistuslistaa siirron jälkeen

- [ ] Etusivu näyttää visuaalisesti samalta kuin nykyinen `index.html` (desktop + mobiili).
- [ ] Vesileimalogo, värit ja korttien pyöristykset säilyvät.
- [ ] Kaikki kortit näkyvät oikeassa järjestyksessä ja gridissä.
- [ ] Admin-kortista pääsee `/admin`-sivulle; kirjautuminen ja sisällön muokkaus toimii.
- [ ] Muokatut tekstit näkyvät etusivulla (data haetaan palvelimelta).
