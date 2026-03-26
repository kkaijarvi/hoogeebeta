# Cursor/VS Code - automaattinen dev-näkymä

## Yhden kerran tehtävä

Jotta Next.js -palvelin käynnistyy automaattisesti kansiota avattaessa:

1. **Salli automaattiset tehtävät:**  
   **Cmd+Shift+P** (Mac) / **Ctrl+Shift+P** (Windows) → kirjoita: **Tasks: Manage Automatic Tasks in Folder**  
   Valitse **Allow Automatic Tasks in Folder**.

2. **Sulje ja avaa workspace uudelleen** (tai käynnistä Cursor uudelleen).

Tämän jälkeen dev-palvelin käynnistyy portissa 3000 aina, kun avaat `hoogee-landing` -kansion.

## Web-näkymä päivittyy automaattisesti

- Avaa Cursorin **Simple Browser**: **Cmd+Shift+P** → **Simple Browser: Show** ja syötä osoite: **http://localhost:3000**
- Kun dev-palvelin on käynnissä, **tallennetut muutokset** päivittävät sivun automaattisesti (Next.js Fast Refresh / HMR).

Jos näkymä ei päivity, kokeile kovaa päivitystä selaimessa (**Cmd+Shift+R** / **Ctrl+Shift+R**).
