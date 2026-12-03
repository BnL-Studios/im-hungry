# Arkitektur — lokal databas och implementerad AI-gateway

**Status (2026-12-03):** Datalagret, matförrådets UI och grundflödet är mergade. Kök/maxtid/portioner mergades via #151; `feature/extended-recipe-preferences` utökar kontraktet till v1.2. Ny deploy och manuell verifiering återstår. #28, #135 och #145 är implementerade i arbetsträdet; #147 har en skärpt prompt som kräver manuell AI-verifiering. #138 är kvar.

## Översikt

```mermaid
flowchart TD
  subgraph Phone[Användarens telefon]
    UI[Expo / React Native]
    S[Screens: IngredientsScreen + Add/EditIngredientScreen]
    V[features/inventory: skalor, validering och enheter]
    R[Repository och useLiveQuery]
    DB[(SQLite på enheten)]
    UI --> S
    S --> V
    S --> R
    V --> R
    R --> DB
    DB -->|"ändringshändelse"| R
  end
  S -->|"HTTPS: ingredients + valfria preferenser"| Edge[Supabase Edge Function - Deno/TypeScript]
  Edge -->|"GEMINI_API som serverhemlighet"| AI[Gemini - standard gemini-3.5-flash-lite]
  AI -->|"strukturerat recept"| Edge
  Edge -->|"validerat recept"| Recipe[/recipe]
```

Grundflödet är testat med v1.1. Utökningen v1.2 måste deployas och verifieras. Kvar är modellval och missbruksskydd (#138).

**Två olika ansvar:** SQLite lagrar *data på telefonen*. Supabase används **endast** för att köra en Edge Function som säkert anropar AI; ingen Supabase PostgreSQL-databas krävs för MVP:n.

## 1. Matförrådet: helt lokalt

Implementerat i sprint 1–2:

- Inventariet sparas per appinstallation med `expo-sqlite` i databasen `imhungry.db`.
- Drizzle ORM ligger bakom `features/inventory/repository.ts`. Skärmarna innehåller ingen SQL.
- `IngredientsScreen` läser via `useInventoryItems` (`useLiveQuery`). Listan uppdateras automatiskt när `inventory_items` ändras och visar laddning, tomt läge och fel.
- `AddIngredientScreen` använder numeriskt tangentbord, en skalväljare (`scales.ts`) och `parseIngredientInput`. Skalor räknas om med flyttalsavrundning till basenheterna g/ml/st innan `useAddIngredient` sparar. Formuläret öppnas som modal från fliken **Råvaror**.
- `EditIngredientScreen` öppnas som modal via `/edit-ingredient?id=<id>`, validerar med `parseQuantityInput` och skriver med `useUpdateIngredient`.
- `IngredientsScreen` tar bort råvaror via `useRemoveIngredient` efter bekräftelse (`Alert.alert` på native, `window.confirm` på webb).
- Appen är låst till ljust läge (`userInterfaceStyle: "light"`) och använder Fresh Kitchen-tokens i `mobile/src/theme.ts` (cream, lime, forest, Fredoka) i hela flödet.
- SQLite-begränsningar skyddar lagrade värden även om TypeScript-validering missas: `quantity > 0` och `unit in ('g', 'ml', 'qty')`.
- Drizzle Kit skapar granskade, versionshanterade migrationer som körs vid appstart innan databasfrågor utförs.
- Två migrationer finns: `0000_freezing_rick_jones.sql` skapar tabellen och `0001_woozy_the_order.sql` lägger till `CHECK`-begränsningarna och bevarar befintliga rader.
- Inventariet fungerar utan internet. Det finns **ingen** automatisk säkerhetskopia, kontosynk eller överföring mellan telefoner.

**Ännu inte implementerat:** missbruksskydd (#138). Nytt receptförslag med bibehållna preferenser (#28), mängder i steg (#135) och undvikande av upprepade förslag (#145) finns i arbetsträdet och kräver manuell verifiering. #147 har en skärpt prompt men är inte utvärderat mot riktig Gemini.

## 2. Receptbegäran: implementerad och deployad

**Beslut 2026-11-19, utökat 2026-12-02:** Modellvalet är oförändrat. API v1.2 skickar `ingredients` och valfria fält i `preferences` för mat-humör, kök, maxtid, portioner, måltid och svårighetsgrad. Receptsvaret har fyra grundfält och vid nytt portionsval `servings`. Se [AI-integrationsdesignen](ai-integration.md). Flödet fungerar så här:

1. Användaren trycker på fliken **Generate Recipe**, som öppnar modalen `/generate-recipe` med sex receptinställningar.
2. Mobilappen hämtar ett **ögonblicksutdrag** ur lokal SQLite. Ingredienslistan (ID, namn, mängd och basenhet) och de validerade preferenserna skickas över HTTPS.
3. Supabase Edge Function (Deno/TypeScript) validerar indata, begränsar tillåtna fält och rimlig storlek och anropar AI-leverantören med API-nyckel från serverlagrad hemlighet.
4. Funktionen validerar AI-svarets struktur och grundläggande receptbegränsningar. Den skickar tillbaka ett JSON-resultat eller ett tydligt fel (t.ex. timeout, tjänsten otillgänglig, kvot nådd).
5. Appen validerar att föreslagna ingredienser refererar till **befintliga inventory-ID:n med korrekta basenheter och tillgängliga mängder per unikt ID**, först mot snapshoten och sedan mot aktuellt lager om något hunnit ändras. Dubblett-ID avvisas. Om receptet inte är giltigt visas en begriplig fel-/alternativvy. Ingenting dras automatiskt från lagret.

**Begränsning:** Edge Function har ingen direkt insyn i SQLite och kan därför **inte oberoende verifiera telefonens verkliga saldo**. Den kan validera mot den inskickade listan. Appen ansvarar för kontrollen mot lagret på enheten och eventuell förändring sedan begäran gjordes.

## 3. Säkerhet och missbruksskydd

- **Aldrig:** Lägg en privat Gemini/OpenAI-nyckel i React Native-kod, Git, apppaketet eller `EXPO_PUBLIC_*`.
- **Serverhemligheter:** Lagra AI-nyckeln via Supabases hantering av Edge Function-secrets.
- **Ingen inloggning i MVP:n:** funktionen är i dagsläget deployad och anropsbar utan användarautentisering. En publik/`verify_jwt = false`-konfiguration är **inte** ett missbruksskydd; #138 (auth, rate limiting, övervakning) är öppen. Begränsa exponeringen tills skydden finns. En publik/anon-nyckel i appen är inte hemlig.
- **Indatavalidering:** Ingen fast gräns för antal råvaror. Begränsa total requeststorlek till 256 KiB, validera namn, mängder, enheter och alla preferenser. Avvisa okända fält och fritext.
- **Svar:** Validera mot [kontrakt v1.2](ai-integration.md). Kontrollera ID, enhet, mängd, maxtid och begärt portionsantal; AI:n ansvarar för rimliga portionsmängder.
- **Dataminimering:** Skicka inte identitet, enhets-ID eller andra personuppgifter för receptbegäran när det inte behövs.
- **Offline-fel:** Visa tydligt när AI-funktionen inte kan nås. Matförrådet ska fortsätta fungera.

## 4. Mappstruktur

```text
mobile/
  src/
    app/                       # Expo Router: endast routes
      _layout.tsx              # Rot-Stack + DatabaseProvider + RecipeProvider
      add-ingredient.tsx       # Modal route
      edit-ingredient.tsx      # Modal route
      generate-recipe.tsx      # Tunn modal route
      recipe.tsx               # Tunn receptroute
      (tabs)/
        _layout.tsx            # Hem + Generate Recipe + Råvaror
        index.tsx              # Hem: Im hungry + instruktioner
        generate.tsx           # Web-fallback till modalen
        ingredients/index.tsx  # Tunn route
    screens/                   # Skärmkomponenter
      IngredientsScreen.tsx
      AddIngredientScreen.tsx
      EditIngredientScreen.tsx
      GenerateRecipeModalScreen.tsx
      RecipePreferencesForm.tsx
      GeneratedRecipeScreen.tsx
    features/
      inventory/               # Enheter, skalor, validering, repository, 4 tester
      recipes/                 # generate, preferences, context, view-model, 2 tester
    db/
      client.ts                # Memoiserad Drizzle-instans (useDatabase)
      provider.tsx             # SQLiteProvider + migrationer vid start
      schema.ts                # Drizzle-schema (sanningskälla)
  drizzle/                     # Genererade SQL-migrationer och metadata
shared/recipe-contract.ts      # API-kontrakt v1.2, delat med servern
supabase/functions/
  generate-recipe/             # Deployad Deno-funktion: index.ts, handler.ts, core.ts, tester
```

Routes i `src/app/` hålls tunna: de importerar skärmar från `src/screens/` och domänlogik från `src/features/`. `db/` innehåller allt som rör databasen, så skärmar och features slipper SQL. `features/inventory/` har det delade datalagret för matförrådet, `features/recipes/` receptanrop, context och visningslogik, och `shared/` kontraktet som både mobil och Edge Function använder.

## 5. Teknisk verifiering

**Implementerat:**

- Lista, tomt läge och felvy är implementerade mot lokal SQLite.
- Lägga till, ändra mängd och bekräftad borttagning är implementerade med delad validering och repository-hooks.
- Skalor räknas om och avrundas till basenheter.
- Receptflödet har modal med preferensval, laddning/fel, snapshot och re-check mot lagret; `/recipe` visar receptet och valen inklusive bekräftat portionsantal.

**Automatiskt verifierat:**

- Ogiltig mängd/enhet stoppas av validering och SQLite `CHECK`-begränsningar; skalor och flyttalsavrundning täcks av egna tester.
- Migration från tom installation och från föregående databasversion bevarar existerande data.
- Receptkontrakt, preferensvalidering, maxtid, dubblettavvisning, lagerkontroll och visningsfiltrering täcks av `generate.test.ts`, `view-model.test.ts` och Edge Function-tester.
- Sex Vitest-testfiler / 44 tester. CI kör lint, typkontroll, Vitest och `deno test`.

**Manuellt verifierat i sessionen:**

- Receptgenerering med riktig Gemini-nyckel har testats med v1.1; v1.2 behöver deployas och verifieras.

**Att kontrollera i samband med PR-granskning:**

- Att listan uppdateras direkt efter save och att datan finns kvar efter appomstart.
- Att flödet fungerar på både native och webb, inklusive modalens stängning och tangentbord.
- Att GitHub Actions är grönt på den uppdaterade branchen och att inga hemligheter förekommer i byggd kod eller Git.
- Att flödet fungerar med nätverksfel och ändrat saldo.

## Beslut och externa referenser

- [Beslutsloggen](beslutslogg.md), beslut 03, 06–07 · [AI-integrationsdesign och API-kontrakt](ai-integration.md) (#125).
- [MVP](mvp.md) · [Databasschema](databasschema.md) · [Sprint 1](sprintar/sprint-1/planning.md) · [Sprint 3](sprintar/sprint-3/planning.md).
- [Expo SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) · [Drizzle / Expo SQLite](https://orm.drizzle.team/docs/sqlite/connect-expo-sqlite) · [Supabase Edge Functions](https://supabase.com/docs/guides/functions).

**Senast uppdaterad:** 2026-12-02 (v1.2 på feature-branch; deploy återstår).
