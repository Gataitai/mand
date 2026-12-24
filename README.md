# Website CBS het Wonderwijs

Website gemaakt met SvelteKit. Alle pagina's worden bij het bouwen omgezet naar gewone HTML-bestanden.

## Starten

```sh
npm install       # eenmalig: onderdelen installeren
npm run dev       # ontwikkelserver met direct resultaat
npm run build     # website bouwen naar de map build/
npm run preview   # de gebouwde website lokaal bekijken
npm run check     # controle op fouten
```

De inhoud van `build/` kan op elke webserver worden gezet. Dubbelklikken op een HTML-bestand werkt niet: er is een webserver nodig. Stel `404.html` in als foutpagina. Staat de website in een submap, bouw dan met `BASE_PATH=/submap npm run build`.

## Publiceren

Elke push naar `main` zet de website automatisch op GitHub Pages (`.github/workflows/pages.yml`). Eenmalig nodig: kies op GitHub bij Settings > Pages > Source voor "GitHub Actions".

## Structuur

| Plek | Inhoud |
| --- | --- |
| `src/routes/+page.svelte` | Home |
| `src/routes/ons-wonderwijs/een-dag-bij-ons-op-school/` | Een dag bij ons op school |
| `src/routes/ons-wonderwijs/onze-speerpunten/` | Onze speerpunten |
| `src/routes/ons-wonderwijs/onze-leerlingen/` | Onze leerlingen |
| `src/routes/+error.svelte` | Foutpagina |
| `src/routes/+layout.svelte` | Header, footer en paginaovergang |
| `src/lib/inhoud/dagrooster.ts` | De tijden en onderdelen van de schooldag |
| `src/lib/inhoud/kernwaarden.ts` | De kernwaarden |
| `src/lib/inhoud/leerlingen.ts` | De blokken op Onze leerlingen |
| `src/lib/dagslinger-lijn.ts` | De vorm van de dagslinger (lineaal en kwaststreek) |
| `src/lib/menu.ts` | Menu-instellingen |
| `src/lib/inhoud/vakiconen.ts` | De icoontjes bij vakken en onderdelen, op naam |
| `src/lib/verf.ts` | De verf die over het middagvlak stroomt |
| `src/lib/aandacht.ts` | Merkt welke kaart onder de muis of midden in beeld staat |
| `src/lib/components/` | Header, footer, badges, tekeningen en de dagslinger |
| `src/lib/styles/app.css` | Kleuren, maten en basisstijlen |
| `src/lib/assets/` | Afbeeldingen en iconen |

## Vormgeving aanpassen

Bovenaan `src/lib/styles/app.css` staan alle instellingen, met uitleg per groep:

- kleuren: de basiskleuren en waar ze voor gebruikt worden (`--kleur-…`);
- ruimtes: de schaal `--ruimte-1` t/m `--ruimte-8` en het gebruik ervan (`--gat-…`, `--sectie`, `--vlak-binnen`, `--marge`);
- breedtes (`--breedte`) en hoeken (`--hoek`);
- de zes lettergroottes (`--maat-…`).

De website heeft twee omslagpunten: 700px en 1000px.

## Een tijd toevoegen

Zet in `src/lib/inhoud/dagrooster.ts` een blok op de juiste plek in de lijst `momenten`:

```ts
{ tijd: '10.15', titel: 'Pauze', tekst: 'Korte uitleg.', onderdelen: ['Buiten spelen'], dagdeel: 'ochtend' },
```

`titel` en `dagdeel` zijn verplicht. De tijd van het eerste moment staat boven het ochtendvlak, met `beginTitel` ernaast. De momenten worden per `dagdeel` samen in één vlak gezet (ochtend en middag) en de slinger wordt vanzelf langer. Het moment met `einde: true` (het einde van de schooldag) staat los onder de middag, aan het eind van de lijn. De eerste en laatste tijd worden ook op de homepagina en bovenaan de dagpagina getoond. De tijden in de inleidende zin van de dagpagina en in de paginabeschrijving pas je daar zelf aan.

## Een pagina of menu-item toevoegen

1. Maak een map onder `src/routes/`, bijvoorbeeld `src/routes/contact/`, met daarin `+page.svelte`.
2. Geef de pagina in `<svelte:head>` een eigen titel (`… | CBS het Wonderwijs`) en beschrijving, en precies een `h1`.
3. Voeg in `src/lib/menu.ts` een regel toe, bijvoorbeeld `{ label: 'Contact', route: '/contact' }`. Voor een uitklapmenu gebruik je `items`.

Header en footer nemen het menu automatisch over.

## Logo

Het logo in het menu staat in `src/lib/assets/logo-tekst.webp` (alleen de letters). Vervang dat bestand om het te wijzigen.
Het oorspronkelijke logo met kwast, potlood en lijnen is bewaard in `src/lib/assets/logo.webp`. Wil je dat terug, pas dan de import, `width` en `height` aan in `src/lib/components/Header.svelte`, en `--logo-hoogte` in `src/lib/styles/app.css` (was 3.25rem, en 4rem vanaf 700px).

## Placeholders

Zoek in de map `src/` op `PLACEHOLDER`.

| Placeholder | Plek |
| --- | --- |
| `CONTACTGEGEVENS` | `src/lib/components/Footer.svelte`, niet zichtbaar |
| `AANVULLENDE TEKST OCHTEND` | `src/lib/inhoud/dagrooster.ts`, niet zichtbaar |
| `EXTRA TIJDEN` | `src/lib/inhoud/dagrooster.ts`, niet zichtbaar |
| `AANVULLENDE TEKST EIGENAARSCHAP` | `src/lib/inhoud/kernwaarden.ts`, niet zichtbaar |
| `ONZE LEERLINGEN – ONDERDEEL A, B en C` | `src/lib/inhoud/leerlingen.ts`, zichtbaar als kaders op de pagina |
