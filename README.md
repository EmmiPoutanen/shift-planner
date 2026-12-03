# Shift-planner

Kevyt Next.js- ja React-pohjainen fullstack-sovellus kuvitteellisen yrityksen poissaolojen hallintaan.

Sovelluksessa esihenkilö voi tarkastella siivoojien työviikkoa, kirjata poissaoloja ja jakaa töitä uudelleen sopiville työntekijöille. Kaikki työntekijät, asiakkaat ja kohteet ovat kuvitteellisia.

Kokeile sovellusta: <https://shift-planner-nu.vercel.app>

Ratkaistava ongelma on työvuorojen hallinta esimerkiksi sairaus- ja poissaolotilanteissa. Sovelluksen avulla työvuoro voidaan helposti siirtää sopivimmalle sijaiselle. Monessa järjestelmässä parhaan työntekijän löytäminen tehtävään voi olla hankalaa.

## Toiminnallisuus

- Työntekijöiden viikko- ja päiväkohtaiset työvuorot sekä jäljellä oleva työaika.
- Koko päivän tai osan päivästä kattavan poissaolon kirjaaminen.
- Poissaolon vuoksi ilman tekijää jääneiden töiden jakaminen uudelleen.
- Sovellus tarjoaa sijaisehdotukset perusteluineen. Sovellus huomioi muun muassa työntekijän saatavuuden, osaamisen, auton käyttömahdollisuuden ja siirtymät kohteiden välillä.
- Asiakasviestien simulointi, jos sopivaa sijaista ei löydy.
- Demon palauttaminen alkutilaan.

Jokaisella kävijällä on oma selainkohtainen demoistunto, joka on voimassa kaksi tuntia. Muutokset eivät vaikuta muiden kävijöiden tietoihin. Työvuorojen säännöt tarkistetaan myös palvelimella, ja ristiriitainen tallennus estetään, jos tietoja on jo muutettu toisessa välilehdessä.

## Teknologiavalinnat ja perustelut

Sovelluksen arkkitehtuuri on pyritty pitämään mahdollisimman yksinkertaisena. Sovellus hyödyntää muutamia npm-paketteja, jotka helpottavat ja suoraviivaistavat kehitystä sekä parantavat lopputuloksen laatua.

- **React + TypeScript** – Reactilla käyttöliittymä voidaan jakaa selkeisiin komponentteihin. TypeScript tekee koodin toiminnasta ennustettavampaa ja auttaa havaitsemaan virheitä jo kehitysvaiheessa.
- **Next.js** – Käyttöliittymä ja palvelimen rajapinta ovat samassa projektissa, joten erillistä backend-palvelua ei tarvita.
- **Tailwind CSS + Radix UI** – Tailwind tuo kevyen tyylikirjaston ilman erillistä CSS-arkkitehtuuria. Radix tarjoaa valmiita käyttöliittymäkomponentteja, jotka tukevat saavutettavuutta.
- **SQLite + Drizzle ORM** – Kevyt tietokantaratkaisu, joka ei vaadi paikallisesti erillistä tietokantapalvelinta. Drizzle tarjoaa tyypitetyt tietokantakyselyt ja hallitut tietokannan rakennemuutokset. Julkaistussa demossa tietokantana voidaan käyttää Turson libSQL-tietokantaa.
- **Zod** – Palvelimelle tulevien tietojen rakenteen tarkistaminen ennen niiden käsittelyä.
- **Vitest + Playwright** – Vitestillä testataan sääntöjä ja tietokannan toimintaa. Playwrightilla testataan keskeisiä käyttötapauksia selaimessa.

Työvuorojen käsittelylogiikka on erotettu käyttöliittymästä ja tietokannasta, jotta sääntöjä voidaan testata itsenäisesti.

Sovellus on toteutettu kevyellä spec-driven development -mallilla. Kehittäjä vastaa arkkitehtuurin suunnittelusta, sovelluksen speksistä, katselmoinnista sekä validoinnista. Vaatimukset ja toteutussuunnitelma kirjataan ennen toteutusta.

## Sovelluksen ajaminen

Sovellus on julkaistu Vercelissä (linkki ylempänä). Jos haluat ajaa tätä lokaalisti, seuraa alla olevia ohjeita.

Asennettuna tulee olla

- Node.js 24 ja npm.

Kloonaa tai lataa projekti ja siirry projektikansioon.

```sh
git clone xxx
cd shift-planner
```

Asenna riippuvuudet ja käynnistä sovellus:

```sh
npm ci
cp .env.example .env.local
npm run db:migrate
npm run dev
```

Avaa <http://localhost:3000>. Tietokannan rakennemuutokset luovat paikallisen SQLite-tiedoston `data/demo.db`. Ensimmäinen käynti selaimella luo oman demoistunnon ja sen esimerkkitiedot. Paikallinen käyttö ei vaadi ulkoisia palveluita tai tunnuksia.

"Tuotantoversion" voi ajaa paikallisesti komennoilla:

```sh
npm run build
npm start
```

### Demon kokeileminen

Avaa sivupalkista **Näin kokeilet demoa** tai valitse työntekijän päivä suoraan viikkonäkymästä.

Suunnitellut esimerkkitapaukset:

- **Aino Korhonen, keskiviikko 2.12.2026:** Kirjaa koko päivän poissaolo. Kolme työtä jää ilman tekijää, ja voit vertailla niille sopivia sijaisia. Voit myös kokeilla poissaoloa esim. klo 9.00–9.30, jolloin vain yksi kokonainen työ jää ilman tekijää.
- **Eeva Saarinen, keskiviikko 2.12.2026:** Kirjaa koko päivän poissaolo. Työ vaatii osaamista, jota sopivilla sijaisilla ei ole. Kokeile asiakasviestin simulointia: siirtopyyntö jättää työn ratkaisematta ja peruutus merkitsee työn perutuksi. Oikeita viestejä ei lähetetä.

Demon kalenteri kattaa ajanjakson 30.11.–13.12.2026. Nykyhetki on kiinnitetty päivään 2.12.2026, jotta esimerkit toimivat samalla tavalla kokeiluajankohdasta riippumatta. Aikaisempia päiviä ei voi muokata. Voit aloittaa demon uudelleen valitsemalla **Palauta alkutilaan**. Tällöin demosession data palautetaan alkutilaan.

## Testaus

Koodi on formatoitu ja lintattu käyttämällä Prettieriä ja ESLintiä. Näillä varmistetaan koodin laatua, pidetään tyyli yhtenäisenä ja vähennetään syntaksi- sekä tyylivirheitä. Tyypit tarkistetaan TypeScriptillä. Lisäksi sovellukselle on toteutettu kattavat yksikkö- ja integraatiotestit.

Komentoja:

```sh
npm run check
npx playwright install chromium
npm run test:e2e
```

`npm run check` tarkistaa muotoilun, lint-säännöt ja tyypit, ajaa yksikkö- ja integraatiotestit sekä tekee tuotantokoosteen. Selaintestit käyttävät tuotantobuildia ja omaa väliaikaista tietokantaa, joten ne eivät muuta paikallisen demon tietoja. Yksikkötestit voi ajaa erikseen komennolla `npm run test:unit` ja integraatiotestit komennolla `npm run test:integration`.

Selaintestit ajetaan peräkkäin. Väliaikaisen tietokannan istunnot ja istuntojen luontilaskuri tyhjennetään ennen jokaista testiä, jotta aiemmat testit eivät kuluta seuraavan testin istuntokiintiötä. Tyhjennys odottaa tietokantalukon vapautumista enintään viisi sekuntia; pysyvä lukko tai muu tietokantavirhe keskeyttää testin. Sovelluksen istuntorajoitukset ovat käytössä myös testeissä.

GitHub Actions on määritetty ajamaan samat tarkistukset ja selaintestit. Automaattiset selaintestit kattavat Chromiumin; Firefoxia ja WebKitiä ei ole varmennettu. Vercel deployment ajetaan vasta onnistuneen ci-ajon jälkeen.

## Julkaiseminen

Sovellus on julkaistu Vercelissä. Julkaisu hyödyntää Turson libSQL-tietokantaa.

Oman/uuden julkaisuympäristön käyttöönotto:

1. Luo demolle oma Turso libSQL -tietokanta.
2. Aseta `DATABASE_URL` ja `DATABASE_AUTH_TOKEN` palvelimen ympäristömuuttujiin (.env.local). Älä tallenna tunnuksia versionhallintaan.
3. Aja `npm run db:migrate` näillä ympäristömuuttujilla ennen sovelluksen käynnistämistä. Tämä luo tarvittavat taulut.
4. Käytä Vercelissä Node.js 24:ää sekä komentoja `npm ci` ja `npm run build`. Käytä esikatseluissa ja testeissä erillistä tietokantaa.

## Oletukset ja rajoitukset

- Demo keskittyy poissaoloihin ja töiden uudelleenjakamiseen. Se ei sisällä muuta ERP-järjestelmän kaltaista toimintaa.
- Kuvitteelliset työntekijät, kohteet ym. on kovakoodattu repositorioon.
- Demon nykyhetki on kiinnitetty yhteen päivään.
- Sovellus ei toteuta tekstien lokalisointia (esim. i18n).
- Kirjautumista/pääsynhallintaa ei tässä toteutettu.
- Vaikka sovellus tarjoaa käyttäjäkohtaisen sessioinnin, tässä demossa se on yritetty pitää mahdollisimman yksinkertaisena.
- Demon käyttöä on rajoitettu aktiivisten sessioiden kokonaismäärällä ja uusien sessioiden luontitiheydellä. Väärinkäyttö voisi siten tilapäisesti estää sovelluksen käytön.
- Tietomalli on suunniteltu demokäyttöön. Demosession tila tallennetaan JSON-muotoisena relaatiotietokantaan. Tämä yksinkertaistaa sessioiden eristämistä. Tuotantototeutuksessa tietomalli suunniteltaisiin kunnolla.
- Mobiilikäyttö ei ole optimaalinen, osa toiminnoista puuttuu.
