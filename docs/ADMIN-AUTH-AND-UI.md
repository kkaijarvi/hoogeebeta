# Kirjautuminen ja admin-käyttöliittymä

## 1. Kirjautumisratkaisu

### Vaihe 1: Yksinkertainen salasanasuojaus (suositus alkuun)

- **Toiminta**: Admin-sivulle (`/admin`) ei pääse ilman salasanaa.
- **Toteutus**:
  - Frontend: `/admin` näyttää kirjautumislomakkeen (yksi kenttä: salasana). Ei sessionia vielä, vaan lomake lähettää salasanan **vain POST-pyynnössä** API:in kautta.
  - API: `POST /api/admin/login` – vertaa lähetettyä salasanaa ympäristömuuttujaan `ADMIN_PASSWORD`. Jos oikein, palauttaa HTTP-only evästeen tai JWT:n (esim. alle 1 h voimassaolo), jossa claim `role: admin`.
  - Seuraavat pyynnöt: `GET/PUT /api/content/*` tarkistavat evästeen/JWT:n; jos puuttuu tai virheellinen, 401.
- **Turvallisuus**: Salasana ei koskaan kovakoodata; vain hash (bcrypt) tai suora vertailu env-arvoon server-puolella. HTTPS pakollinen tuotannossa.

### Vaihe 2 (valinnainen): NextAuth tai Supabase Auth

- **NextAuth**: Sessio evästeellä, voi käyttää "Credentials"-provideria (käyttäjätunnus + salasana) tai sähköpostilinkkiä. Admin-rooli voidaan tarkistaa sessionissa.
- **Supabase Auth**: Jos käyttäjät tallennetaan Supabaseen, kirjautuminen Supabase Authilla; API tarkistaa JWT:n Supabasen puolella.

## 2. Admin-sivun lomakerakenne

### Sivun rakenne (`/admin`)

- **Yläpalkki**: "Hoogee – Sisällön hallinta" + Uloskirjautuminen -nappi.
- **Sisältö**: Scrollattava lista **korteista samassa järjestyksessä** kuin landingilla. Jokainen kortti on oma lohkonsa:
  - **Kortin otsikko** (esim. "Seuraava ottelu") ja pieni visuaalinen viittaus (vapaaehtoinen pieni placeholder).
  - **Muokattavat kentät** alla: label + input tai textarea. Esim. "Vastustaja" → input, "Paikka" → input.
  - **Tallenna**-nappi per kortti tai yksi "Tallenna kaikki" ylhäällä (tallentaa vain muuttuneet).

### Lomakekentät korttitain

| Kortti | Kentät (label + tyyppi) |
|--------|--------------------------|
| Seuraava ottelu | Vastustaja (input), Paikka (input), Laskuri (input, valinnainen) |
| Ajankohtaista | Teksti (textarea) |
| Sää | Paikan nimi (input) – lämpötila tulee API:sta |
| Tervetuloa | Teksti (textarea) |
| Tulokset | Tulokset (textarea: yksi ottelu per rivi, esim. "T2013 - HYPS 2–1") tai JSON-editori |
| Viikon pelaaja | Nimi (input), Joukkue (input), Kuvaus (textarea) |
| Kuukauden osallistumis % | Prosentti (number), Teksti (input) |
| Shop | Tuotteet (textarea: yksi per rivi, esim. "Seurahuivi 18 €") |
| Drift Shop | Teksti (textarea) |
| Yhteistyössä | Kuvaus (textarea) |
| Tiedotteet | Teksti (textarea) |
| Leirit | Teksti (textarea) |
| Jalkapallokoulu (JPK) | Teksti (textarea) |
| Hoogee Bonito | Teksti (textarea) |
| Hoogeen tarina | Teksti (textarea) |
| Toimisto | Osoite (input), Sähköposti (input) |

### Tallennusflow

1. Käyttäjä muokkaa kenttää ja painaa "Tallenna" (tai "Tallenna [Kortin nimi]").
2. Frontend lähettää `PUT /api/content/[id]` (esim. `PUT /api/content/next-match.opponent`) body: `{ "value": "..." }`.
3. Server tarkistaa evästeen/JWT:n, validoi `value` (pituus, kiellettyjä merkkejä), päivittää Supabasen taulun.
4. Vastaus 200 + päivitetty arvo; frontend voi näyttää "Tallennettu" -viestin.
5. Julkinen landing-sivu hakee sisällön `getServerSideProps` / Server Component -datalla ja revalidoi tarvittaessa (esim. 60 s), joten muutokset näkyvät kävijöille pian.

### Käytettävyys

- Selkeät otsikot ja kortin nimet, jotta ylläpitäjä tietää, mitä kenttää muokkaa.
- Mahdollinen pieni esikatselu (vapaaehtoinen): "Näyttää landingilla näin: …" lainaus teksteistä.
