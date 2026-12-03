# AI-integration — beslut och kontrakt (sprint 3)

**Beslutad design:** 2026-11-19 · **Status (2026-12-02):** v1.1 mergad via #151. På `feature/extended-recipe-preferences` finns v1.2 med mat-humör, utökade val och bibehållen kompatibilitet med v1.1. Ny deploy och manuell verifiering återstår. #135 och missbruksskydd (#138) är kvar.

Relaterade kort: [#125](https://github.com/BnL-Studios/im-hungry/issues/125) (design), [#127](https://github.com/BnL-Studios/im-hungry/issues/127) (modell och gratis API-åtkomst), [#128](https://github.com/BnL-Studios/im-hungry/issues/128) (integration), [#126](https://github.com/BnL-Studios/im-hungry/issues/126) (generera-sida), [#129](https://github.com/BnL-Studios/im-hungry/issues/129) (receptvy), [#29](https://github.com/BnL-Studios/im-hungry/issues/29) (US-26), [#30](https://github.com/BnL-Studios/im-hungry/issues/30) (US-27), [#31](https://github.com/BnL-Studios/im-hungry/issues/31) (US-28), [#22](https://github.com/BnL-Studios/im-hungry/issues/22) (US-05), [#23](https://github.com/BnL-Studios/im-hungry/issues/23) (US-68), [#24](https://github.com/BnL-Studios/im-hungry/issues/24) (US-67).

## 1. Val av modell

- **Designbeslut:** Google Gemini 3.8 Flash, API-ID `gemini-3.8-flash`, är den prioriterade modellen för receptkvalitet.
- **Kodens standard:** `gemini-3.5-flash-lite` används om `GEMINI_MODEL` inte sätts. Sätt `GEMINI_MODEL=gemini-3.8-flash` på servern för att köra designvalet.
- **Reserv:** `GEMINI_BACKUP_MODEL` aktiverar ett extra försök med en annan modell **endast när den är satt**. Koden gör två försök med primärmodellen och därefter ett reservförsök; standardkonfigurationen har alltså ingen reserv.
- **Motivering:** båda listas med kostnadsfri text-in- och utdata på Gemini API:s Free Tier. 3.8 Flash stöder strukturerad JSON och ger mer utrymme för receptkvalitet; Flash-Lite fungerar som snabb standard i den implementerade koden.
- **Verifierat i teamet:** riktiga anrop ger recept i appen. Kontrollera fortfarande i **vårt** AI Studio-projekt vilka RPM/TPM/RPD-gränser som gäller och om konto-/åldersverifiering krävs; gratisnivå betyder inte obegränsade anrop.
- **Kostnad:** undvik att aktivera fakturering för att kringgå gratiskvoten utan ett nytt gemensamt beslut. Hantera 429 och slut på kvot som fel. Sätt inga fasta kvotsiffror i kod eller dokument, de kan ändras.
- **Dataskydd:** Gemini Free Tier kan använda inskickat innehåll för produktförbättring. Skicka enbart minsta nödvändiga inventariedata, aldrig kontouppgifter, identifierare för enhet eller hemligheter. Informera användaren före offentlig användning.

Verifierat 2026-11-19 i [Gemini 3.8 Flash-modellkort](https://aistudio.google.com/docs/models/gemini-3.8-flash), [Flash-Lite-modellkort](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite), [API-priser](https://aistudio.google.com/docs/pricing), [projektspecifika gränser](https://aistudio.google.com/docs/rate-limits) och [villkor](https://ai.google.dev/gemini-api/terms).

## 2. Arkitektur och ansvar

`MVP-beslut 2026-11-19, utökat 2026-12-02:` Requesten innehåller `ingredients` och `preferences`. v1.2 lägger till sex oberoende inställningar. De fyra grundfälten i svaret är `title`, `ingredients`, `steps` och `estimatedCookingTime`; `servings` tillkommer när den nya klienten begär portionsantal. Äldre klienter får fortfarande fyra fält.

```mermaid
flowchart TD
  UI[Generate Recipe-modalen] --> SNAP[Inventory-snapshot via repository]
  DB[(Lokal SQLite + Drizzle)] --> SNAP
  SNAP -->|HTTPS: ingredients + valfria preferenser| EDGE[Supabase Edge Function: generate-recipe]
  EDGE -->|GEMINI_API som serverhemlighet| GEM[Gemini - standard gemini-3.5-flash-lite]
  GEM -->|Strukturerad JSON| EDGE
  EDGE -->|Recept med ev. portionsantal eller HTTP-fel| CLIENT[features/recipes: schema- och lagerkontroll]
  CLIENT --> RESULT[/recipe eller begripligt felläge i modalen]
```

- **Mobilen** äger inventariet lokalt och skickar en ögonblicksbild endast när användaren trycker på Generera. Den validerar svaret mot denna snapshot och aktuellt lager innan receptet markeras som tillagningsbart. Genereringen förändrar aldrig inventariet.
- **Edge Function** i `supabase/functions/generate-recipe/` är ett litet Deno/TypeScript-lager (`index.ts`, `handler.ts`, `core.ts`) som validerar request och AI-svar, använder serverhemligheten och returnerar kontraktet nedan eller ett tydligt HTTP-fel. Den kan inte läsa mobilens SQLite direkt.
- **Gemini** skapar ett recept utifrån enbart listade råvaror; appen och Edge Function är ansvariga för tillgänglighetskontrollen.
- Ingen separat Java/Node-server eller molnlagring av skafferiet behövs. Mobilens routes hålls i `src/app/`, skärmar i `src/screens/` och recept-API/validering i `src/features/recipes/`.

## 3. API-kontrakt v1.2 — utökade preferenser

**Endpoint:** `POST /functions/v1/generate-recipe` med `Content-Type: application/json`. Endpointens åtkomstskydd beskrivs i avsnitt 5.

### Request (`ingredients` + valfritt `preferences`)

```json
{
  "ingredients": [
    { "id": 1, "name": "Kokt ris", "quantity": 500, "unit": "g" },
    { "id": 2, "name": "Ägg", "quantity": 4, "unit": "qty" },
    { "id": 3, "name": "Lök", "quantity": 2, "unit": "qty" }
  ],
  "preferences": {
    "cravings": ["comforting"],
    "cuisines": ["swedish", "italian"],
    "maxCookingTime": 30,
    "servings": 2,
    "mealType": "dinner",
    "complexity": "simple"
  },
  "avoidTitles": ["Tidigare visat receptnamn"]
}
```

Ingrediensposterna motsvarar befintliga SQLite-fält: positivt heltals-`id`, `name` (1–80 tecken), positivt ändligt `quantity` och `unit` (`g`, `ml` eller `qty`; i användargränssnittet visas `qty` som `st`). Ingen fast gräns för antal råvaror; hela listan skickas. Lokal och hostad funktion har samma storleksgräns på 256 KiB (UTF-8). Avvisa okända toppnivåfält, dubblett-ID, otillåtna enheter och för stora requests.

Den nya klienten skickar alltid objektet `preferences`, även om det är tomt. Följande fält är valfria:

- `cravings`: flera av `comforting`, `fresh`, `hearty`, `light`, `indulgent`, `spicy`, `sweet`, `adventurous`. Tom lista eller utelämnat fält = Överraska mig.
- `cuisines`: flera av `swedish`, `italian`, `french`, `greek`, `mexican`, `indian`, `thai`, `japanese`, `chinese`, `korean`, `middle-eastern`. `asian` stöds för äldre klienter. Tom lista eller utelämnat fält = alla.
- `maxCookingTime`: heltal 1–480 minuter; appen erbjuder 15, 30, 45, 60, 90, 120 eller ingen gräns.
- `servings`: heltal 1–12, standard i nya modalen 1.
- `mealType`: `breakfast`, `brunch`, `lunch`, `dinner`, `snack`, `dessert`.
- `complexity`: `effortless`, `simple`, `moderate`, `challenging`.
- `avoidTitles`: valfri lista med 0–20 unika, tidigare visade receptnamn (1–120 tecken). Klienten skickar sin recepthistorik så att AI:n prioriterar ett annat förslag (#145). Fältet påverkar aldrig lager- eller tidskrav. Om en äldre deployad funktion avvisar fältet gör klienten ett automatiskt återförsök utan `avoidTitles`, så appen fungerar även innan den nya funktionen är deployad.

Maxtid och portionsantal är krav. Övriga fält är önskemål som AI:n försöker uppfylla utan att gå utanför lagret. Okända fält, dubbletter och ogiltiga värden avvisas.

**Bakåtkompatibilitet:** v1.1-anrop med exakt `cuisine`, `maxCookingTime`, `servings` normaliseras till det nya interna kontraktet, med de tidigare tillåtna värdena. Anrop utan `preferences` behåller v1.1:s standard (30 minuter, 2 portioner, valfritt kök). Båda äldre formerna får fyra svarsfält. Ett explicit tomt objekt i v1.2 innebär däremot inga extra krav.

### Lyckat svar (HTTP 200: fyra grundfält samt portionsantal när det begärs)

```json
{
  "title": "Stekt kokt ris med ägg och lök",
  "ingredients": [
    { "id": 1, "quantity": 200, "unit": "g" },
    { "id": 2, "quantity": 2, "unit": "qty" },
    { "id": 3, "quantity": 1, "unit": "qty" }
  ],
  "steps": [
    "Värm det redan kokta riset i en stekpanna.",
    "Tillsätt finhackad lök och stek under omrörning.",
    "Rör ner äggen och tillaga tills de är genomstekta."
  ],
  "estimatedCookingTime": 20,
  "servings": 2
}
```

- `title`: receptets namn, icke-tom sträng.
- `ingredients`: använda råvaror med `id` från requesten, positiv `quantity` och samma `unit` som i inventariet. Namnet hämtas från snapshoten i appen — AI behöver inte skapa det en gång till. Implementeringen tillåter **endast unika ID:n**; dubbletter avvisas i stället för att summeras.
- `steps`: en icke-tom lista med tydliga, ordnade tillagningssteg. Varje steg som använder en råvara upprepar mängd och enhet, t.ex. ”Stek 200 g ris” (#135).
- `estimatedCookingTime`: uppskattad **total tillagningstid i minuter**, positivt heltal som inte får överstiga `preferences.maxCookingTime` när preferenser skickades.

- `servings`: krävs i v1.2-svaret om portionsantal begärts och måste matcha valet. Alla mängder gäller hela receptet. Äldre v1.1-svar får inte detta extrafält.

**Ingen `status`, `recipe`-wrapper eller annan metadata i ett lyckat svar.** Fältnamnen är kontraktets exakta stavning och ska användas likadant i Supabase, mobilapp, tester och receptskärm.

### Fel (separat från lyckat recept)

När inget rimligt recept kan genereras eller anropet misslyckas returneras ett HTTP-fel; detta är **inte** ett recept med fyra tomma fält.

```json
{
  "error": {
    "code": "NO_RECIPE",
    "message": "Inget recept kan göras med dessa råvaror och mängder."
  }
}
```

- `NO_RECIPE` (422): inget giltigt recept kunde hittas med lagret och eventuella krav på tid/portioner; visa begripligt meddelande.
- `INVALID_REQUEST` (400): tom/ogiltig ingredienslista, dubblett-ID, otillåten enhet, ogiltiga preferenser eller felaktig JSON.
- `REQUEST_TOO_LARGE` (413): requesten är större än 256 KiB.
- `RATE_LIMITED` (429): API-kvot eller rate limit nådd.
- `MODEL_UNAVAILABLE` (502/503), `MODEL_ERROR` (502), `INVALID_RECIPE` (502), `TIMEOUT` (504) och `INTERNAL_ERROR` (500): tekniska fel utan att exponera hemligheter eller leverantörens råa internfel. `METHOD_NOT_ALLOWED` (405) returneras för andra metoder än POST/OPTIONS.
- Nätverksfel kan uppstå utan HTTP-svar och ska visas tydligt i appen. Inventariet ska fortfarande fungera offline.

## 4. Receptregler och validering

1. Prompten kräver att **enbart inskickade råvaror** används. Vatten, salt och stekfett får antas finnas som basvaror utan inventory-ID; andra kryddor måste finnas i listan. Ingen implicit inköpslista.
2. Begär Geminis **structured output / JSON Schema** för grundfälten och vid behov portionsantalet. Validera ändå resultatet i Edge Function och mobilen: modellen är inte en källa till sanning om tillgänglighet.
3. Varje `ingredients[].id` måste finnas i requestens snapshot. Enheten måste matcha och den föreslagna mängden per unikt ID får inte överstiga tillgänglig mängd; dubblett-ID avvisas. Eventuella toleranser får endast avse dokumenterad flyttalsavrundning, aldrig faktisk brist.
4. Försök inte rätta modellens recept genom att automatiskt lägga till eller öka lagerrader. Avvisa ogiltigt resultat med `INVALID_RECIPE` eller `NO_RECIPE` och visa inget som tillagningsbart.
5. Om inventariet ändras medan anropet körs kontrollerar mobilen mot nuvarande saldo innan receptet visas. `toRecipeView` döljer dessutom rader utan snapshot-namn eller med mängd ≤ 0.
6. Receptbegäran är **read-only**: inga råvaror läggs till, ändras eller dras av; resultatet sparas inte permanent i MVP:n.
7. Maxtid och portionsantal kontrolleras mot det validerade receptsvaret både på servern och i appen. AI:n bedömer rimlig portionsstorlek; lagermängder och deklarerat portionsantal kan kontrolleras deterministiskt, men inte måltidens faktiska storlek. Önskemål om kök, mat-humör, måltid och svårighetsgrad får aldrig åsidosätta lagerregler eller uttryckliga krav.

[Google: Structured outputs](https://aistudio.google.com/docs/structured-output).

## 5. API-nyckel, säkerhet och åtkomst

- Generera en projekt-API-nyckel i [Google AI Studio](https://aistudio.google.com/api-keys). Ett verkligt API-anrop är testat i appen och ger recept. Kontrollera löpande att projektet har rätt gratiskvot och tillgång till vald modell.
- **Viktigt:** koden läser nyckeln från `Deno.env.get("GEMINI_API")` i `core.ts`, inte från `GEMINI_API_KEY` som tidigare dokumentation angav. För lokal körning används en ignorerad env-fil (`supabase/.env` enligt `supabase/.env.example`). Lägg **aldrig** privat nyckel i Git eller `EXPO_PUBLIC_*`.
- **Modellval:** designen föreskriver `gemini-3.8-flash`, men koden defaultar till `gemini-3.5-flash-lite`. Sätt den icke-hemliga `GEMINI_MODEL=gemini-3.8-flash` i Supabase för att köra designvalet. `GEMINI_BACKUP_MODEL` aktiverar ett extra reservförsök när den sätts.
- En app utan inloggning kan inte säkra en publik funktion genom att endast skicka en publikt inbyggd nyckel. `verify_jwt = false` är **inte** ett missbruksskydd. Kräv före publik driftsättning konkreta request-begränsningar och serverbaserad rate limiting/kvot, övervakning samt ett medvetet åtkomstbeslut.
- För sprintdemo: börja med en lokal eller åtkomstbegränsad testmiljö; exponera inte en oskyddad kostnadsdrivande endpoint. Logga aldrig fulla skafferi-payloads eller API-nycklar.
- Se [Supabase Secrets](https://supabase.com/docs/guides/functions/secrets), [Securing Edge Functions](https://supabase.com/docs/guides/functions/auth) och [Rate limiting](https://supabase.com/docs/guides/functions/examples/rate-limiting).

## 6. Implementationsordning och acceptans

- [x] **#125 — Designbeslut:** modell, gränser, ansvar, request/response, fel och valideringsstrategi dokumenterade och mergade via #132.
- [x] **#127 — Modellval:** `gemini-3.8-flash` är designval; koden kör `gemini-3.5-flash-lite` som standard och kan sätta primär/reservmodell via env.
- [x] **#127 — Konto:** riktiga anrop med serverlagrad nyckel ger recept i appen. Kvotgränser kan ändras och följs upp i AI Studio.
- [x] **#128 — Kod:** Edge Function validerar indata/AI-svar och hanterar 429, timeout och fel; grundflödet deployades via #140, v1.1 deployades 2026-11-30 och testas i CI.
- [x] **#126 — Kod:** mobilen läser SQLite-snapshot, anropar tjänsten och visar laddning, tomt läge och fel i modalen.
- [x] **#129 / US-68 — Kod:** `/recipe` presenterar titel, tid, råvaror och steg; mergad via #150.
- [x] **US-05 / US-67 — Kod:** klienten läser lagret igen och avvisar ändrade/otillräckliga mängder; genereringen skriver aldrig till SQLite. Täckt av `generate.test.ts`, `view-model.test.ts` och kontraktstester.
- [x] **#29 / US-26 — Kod:** modalen har flera valbara kök/matstilar, och valet skickas till Gemini. Grundversionen mergades via #151.
- [x] **#30 / US-27 — Kod på branch:** maxtid väljs före generering och recept med längre tid avvisas av både Edge Function och klienten.
- [x] **#31 / US-28 — Kod:** antal portioner väljs före generering, visas på receptskärmen och saknas aldrig i anropet.
- [x] **#28 / #145 — Kod:** `/recipe` erbjuder ett nytt förslag med samma preferenser och historiken skickas som `avoidTitles` så att AI:n prioriterar ett annat recept.
- [x] **#135 — Kod:** prompten kräver mängd och enhet i varje steg, och matlagningsläget visar en ingrediensrad med mängder så att användaren slipper scrolla.
- [ ] **#147 — Prompt:** rollen som erfaren kock, realistiska proportioner och tydliga doneness-signaler är tillagda i prompten, men effekten måste verifieras manuellt mot riktig Gemini.

**Status:** v1.1 mergad via #151; v1.2 finns på feature-branch och behöver deployas. #28, #135 och #145 finns i arbetsträdet; #147 är promptförbättrad men inte utvärderad. CI och manuell verifiering följs upp i PR:n.

## Kör receptflödet

**Hostat (normalt läge):** kopiera `mobile/.env.example` till `mobile/.env` och ange `EXPO_PUBLIC_SUPABASE_URL` samt `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Klienten bygger själv URL:en `/functions/v1/generate-recipe`; alternativt kan hela URL:en sättas med `EXPO_PUBLIC_GENERATE_RECIPE_URL`. Starta om Expo, lägg till råvaror, öppna fliken **Generate Recipe**, välj kök/stil, maxtid och portioner och tryck på **Generera recept**. Lyckat resultat visas på `/recipe` med valen sammanfattade.

Deploya ändringar i Edge Function från **repots rot** med `npx supabase functions deploy generate-recipe --no-verify-jwt`. Om projektet inte är länkat, kör först `npx supabase link --project-ref <PROJECT_REF>` från roten. Att köra kommandona i `mobile/` skapar en felplacerad `mobile/supabase/.temp/linked-project.json`; ta bort den mappen och länka om från roten. Befintlig hemlighet `GEMINI_API` behålls.

**Lokal demo (valfritt):** kopiera `supabase/.env.example` till `supabase/.env`, fyll i `GEMINI_API` och kör från repots rot:

```sh
RECIPE_LOCAL_DEMO=1 deno run \
  --env-file=supabase/.env \
  --allow-env=RECIPE_LOCAL_DEMO,DENO_DEPLOYMENT_ID,GEMINI_API,GEMINI_MODEL,GEMINI_BACKUP_MODEL \
  --allow-net=127.0.0.1:8787,generativelanguage.googleapis.com \
  supabase/functions/generate-recipe/local-demo.ts
```

`local-demo.ts` anropar `handle()` från `handler.ts` och lyssnar på port 8787. `handler.ts` kräver `RECIPE_LOCAL_DEMO=1`, loopback-origin och avsaknad av `DENO_DEPLOYMENT_ID`; den hostade `index.ts` fail-close med 403. Sätt `EXPO_PUBLIC_GENERATE_RECIPE_URL=http://127.0.0.1:8787/functions/v1/generate-recipe` i `mobile/.env` och starta om Expo. Android-emulatorn behöver `adb reverse tcp:8787 tcp:8787`. Använd aldrig en tunnel/publik proxy för lokal demo.

Installera Deno 2 för att köra Edge Function-testerna:

```sh
deno test --allow-env=RECIPE_LOCAL_DEMO,DENO_DEPLOYMENT_ID supabase/functions/generate-recipe
```

Gemini-nyckeln används enbart på servern (`GEMINI_API`, se avsnitt 5). Innan bred publicering behövs åtkomstskydd och kvotbegränsning (#138).

`generateFromInventory` returnerar en `RecipeResult` med `recipe` (grundfälten och eventuellt portionsantal), `snapshot` (namn per ingrediens-ID) och de valda `preferences`. Resultatet hålls i `RecipeProvider` och visas på `/recipe`. Tjänsten läser lagret igen före visning och skriver aldrig till SQLite.

**Senast uppdaterad:** 2026-11-30.
