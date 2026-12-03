# I'm Hungry!

**Från råvaror till middag.** I'm Hungry! är en mobilapp som ska hjälpa hemmakockar att hålla koll på vad de har hemma och få AI-genererade receptförslag utifrån tillgängliga råvaror och mängder.

Projektet byggs av **BnL Studios** inom en Scrum-kurs. Det är under utveckling, inte en färdig app.

> **Aktuellt läge (2026-12-02):** Appen byggs med Expo SDK 58, TypeScript och Expo Router. Matförrådet lagras lokalt med SQLite och Drizzle ORM. Grundflödet och val för kök, maxtid och portioner är mergade via #150 och #151. På `feature/extended-recipe-preferences` utökas receptmodalen med mat-humör, flera kök, valfri maxtid, fler portionsval, måltid och svårighetsgrad. Kontrakt v1.2 är bakåtkompatibelt med v1.1. Den nya funktionen behöver deployas och testas i appen; #138 (auth/rate limiting) kvarstår.

## Mål och MVP

Målgrupp: studenter och andra som ofta har råvaror hemma men svårt att bestämma vad de kan laga med just de mängderna.

| Ingår i MVP:n | Hur det ska fungera | Status (2026-11-30) |
|---|---|---|
| Matförråd | Visa, lägga till, korrigera och ta bort råvaror med mängd och enhet. | Implementerat (US-01–US-04). Skalor räknas om till basenheterna g/ml/st. |
| Lokal lagring | Inventariet finns kvar efter omstart och kan hanteras utan internet. | Implementerat med Expo SQLite + Drizzle. |
| Ett receptförslag | Skicka en begäran till Edge Function och visa ett AI-genererat recept utifrån råvarorna som finns. | Implementerat (#140–#142, #29–#31 mergade via #151): modalen skickar `ingredients` och validerade preferenser samt validerar svaret mot snapshot och aktuellt saldo. Riktigt AI-anrop är testat i appen. |
| Resultat och fel | Visa recepttitel, tid, ingredienser, mängder och steg, eller ett begripligt felmeddelande. | Implementerat på `/recipe`: titel, tid, ingredienser och numrerade steg samt laddnings-, fel- och tom-lägen i modalen. |

Utanför MVP:n: användarkonton, molnsynkronisering, favoriter, recepthistorik, automatiska avdrag, ytterligare avancerade preferenser, inköpslistor och streckkodsskanning. **Inventariet fungerar offline; receptgenerering kräver internet.** Lokal data synkroniseras inte mellan enheter och kan förloras vid avinstallation.

Se [MVP](docs/mvp.md), [Product Backlog](docs/USER_STORIES.md), [sprint 1](docs/sprintar/sprint-1/planning.md), [sprint 2](docs/sprintar/sprint-2/planning.md), [sprint 3](docs/sprintar/sprint-3/planning.md) och [AI-integrationsdesignen](docs/ai-integration.md).

## Teknik och arkitektur

| Del | Val | Status |
|---|---|---|
| Mobilapp | React Native, Expo SDK 58, TypeScript och Expo Router | Implementerad i `mobile/` |
| Navigation | Tre flikar: Hem, Generate Recipe och Råvaror; `add-ingredient`, `edit-ingredient` och `/generate-recipe` som modaler samt `/recipe` som egen skärm | Implementerad |
| Lokal databas | Expo SQLite | Implementerad |
| ORM och migrationer | Drizzle ORM + Drizzle Kit | Implementerade; två migrationer |
| Matförrådets UI | Lista från SQLite, lägga till/ändra/ta bort, skalor, validering och fel/empty-state | Implementerat (PR #122 + sprint 2) |
| Recept-gateway | Supabase Edge Functions (Deno/TypeScript); [API-kontrakt v1.2](docs/ai-integration.md) med ingredienslista + valfria preferenser in och fyra grundfält samt ev. portionsantal ut | v1.1 mergad via #151; v1.2 behöver deployas; kontraktet ligger i `shared/recipe-contract.ts` |
| AI-tjänst | `gemini-3.5-flash-lite` som kodstandard; `gemini-3.8-flash` är designvalet och kan sättas med `GEMINI_MODEL` | Edge Function anropar Gemini med serverhemligheten `GEMINI_API`; `GEMINI_BACKUP_MODEL` är valfritt. Riktiga anrop ger recept i appen. |
| Test | Vitest: validering, skalor, enheter, migrationer, receptklient och receptvy | 6 testfiler, 44 tester |
| CI | GitHub Actions: mobilapp, Edge Function och Supabase Preview | Jobben finns i `ci.yml`; status för den uppdaterade branchen kontrolleras i PR-granskningen |
| Process | Scrum, trunk-based development, granskade PR:er, squash merge | Dokumenterat |

```mermaid
flowchart TD
    subgraph Phone[Användarens telefon]
      App[Expo / React Native UI]
      Logic[features/inventory: validering och hooks]
      DB[(Lokal SQLite)]
      App --> Logic --> DB
    end
    App -->|"HTTPS: ingredients + valfria preferenser"| Edge[Supabase Edge Function]
    Edge -->|"GEMINI_API som serverhemlighet"| AI[Gemini - standard gemini-3.5-flash-lite]
    AI -->|"strukturerat recept"| Edge
    Edge -->|"validerat recept med ev. portionsantal"| App[/recipe]
```

Grundflödet och v1.1 är implementerade och har tidigare deployats. v1.2 kräver ny deploy och manuell verifiering. Kvar är auth/rate limiting (#138) och ett medvetet modellval.

**Viktig säkerhetsgräns:** API-nyckeln (`GEMINI_API`) ligger bara som hemlighet i Edge Function, aldrig i appen. Funktionens indata och AI-svar valideras. Funktionen är i dagsläget publik utan användarautentisering eller rate limiting (#138 är öppen); begränsa missbruk och kostnader innan bred publicering. Klienten kontrollerar receptets mängder mot sitt lokala inventarie; funktionens begäran är inte bevis för vad som faktiskt är lagrat på telefonen.

Läs [arkitekturen och dataintegritet](docs/arkitektur.md), [databasschemat](docs/databasschema.md) och [beslutsloggen](docs/beslutslogg.md).

## Kom igång

**Krav:** Git, Node.js 22 eller senare och npm samt simulator/emulator eller mobil med stöd för Expo. Projektet har en `package-lock.json`, så använd `npm ci` för reproducerbar installation. Migrationstestet använder `node:sqlite`, som kräver Node 22+.

```bash
git clone https://github.com/BnL-Studios/im-hungry.git
cd im-hungry/mobile
npm ci
npx expo start
```

Välj i Expo-terminalen om du vill köra i simulator, emulator eller på en telefon. Beroende på vilka native-moduler som tillkommer kan en **development build** behövas. Se [Expo-dokumentationen](https://docs.expo.dev/get-started/start-developing/).

## Testning och CI

Kör från `mobile/`:

```bash
npx tsc --noEmit       # typkontroll
npm test               # Vitest: validering, enheter och migrationer
npm run lint           # ESLint via expo lint
npx expo-doctor        # kontrollera beroenden och konfiguration
```

Testfilerna ligger i `mobile/src/features/`:

- `inventory/validation.test.ts` testar inmatningsreglerna, decimaler vid redigering och avrundning (300 mg → 0,3 g).
- `inventory/scales.test.ts` testar skalornas omvandling till basenheter och flyttalsavrundning.
- `inventory/units.test.ts` testar enheter och formatering.
- `inventory/migrations.test.ts` kör de riktiga SQL-migrationerna mot en temporär SQLite-databas och kontrollerar att `CHECK`-begränsningarna stoppar ogiltiga rader.
- `recipes/generate.test.ts` testar receptklientens anrop, preferenser, endpoint-validering och felhantering.
- `recipes/view-model.test.ts` testar att receptvyn visar valen och bara råvaror med giltigt namn och positiv mängd.

Totalt 6 testfiler / 44 tester. [GitHub Actions-CI](.github/workflows/ci.yml) kör vid PR och push till `main` tre jobs: `Mobile (Node 22)` (installation, Expo-konfiguration, lint, typkontroll och Vitest), `Recipe Edge Function` (`deno test`) och `Supabase Preview`.

**Branch protection:** kontrollerna heter **Mobile (Node 22)**, **Recipe Edge Function** och **Supabase Preview**. Om branch protection fortfarande kräver den gamla kontrollen **Backend (Java 21)** måste en GitHub-administratör byta till de nya kontrollerna. Detta sker inte automatiskt.

[GitHub Actions](https://github.com/BnL-Studios/im-hungry/actions) · [Git-arbetsflöde](docs/git-workflow.md)

## Aktuellt läge

Läge 2026-12-02 (sprint 3, `feature/extended-recipe-preferences` ovanpå #151):

- Flikarna **Hem**, **Generate Recipe** och **Råvaror**; `add-ingredient`, `edit-ingredient` och `/generate-recipe` öppnas som modaler, och `/recipe` är en egen skärm.
- Startsidan visar **Im hungry** och tre instruktionssteg.
- Råvarulistan läser från lokal SQLite via Drizzle och `useLiveQuery`; lägga till, ändra mängd och ta bort med bekräftelse fungerar.
- Två Drizzle-migrationer med `CHECK`-begränsningar för positiv mängd och tillåtna enheter.
- Generate-fliken öppnar modalen med val för mat-humör, kök, maxtid, portioner, måltid och svårighetsgrad: snapshot → Edge Function → validering mot nuvarande saldo → `/recipe`. Tomt lager, nätverksfel och timeout visas som svenska meddelanden i modalen. Inget skrivs tillbaka till förrådet.
- `shared/recipe-contract.ts` används av både mobilapp och Edge Function; 7 Vitest-testfiler (49 tester). CI-jobben finns i `ci.yml`.

Återstår innan PR:en kan mergas:

- Granska utökade receptpreferenser, kontrollera CI och testa v1.2 i appen.
- Auth/rate limiting (#138) innan endpointen exponeras bredare.
- Manuellt verifiera #28 (nytt förslag), #135 (mängder i stegen), #145 (undvik upprepade förslag) och #147 (realistiska recept) mot riktig Gemini. Koden är uppdaterad men funktionen är inte deployad i denna ändring.

**Legacy:** Spring Boot-koden är borttagen. Ingen Java-server eller molndatabas behövs för matförrådet i målarkitekturen.

## Projektstruktur

```text
im-hungry/
├── mobile/                          # Expo-mobilapp
│   ├── app.json
│   ├── package.json
│   ├── drizzle/                     # Genererade SQL-migrationer + metadata
│   ├── src/
│   │   ├── app/                     # Routes (Expo Router)
│   │   │   ├── _layout.tsx          # Rot-Stack + DatabaseProvider + RecipeProvider
│   │   │   ├── add-ingredient.tsx   # Modal route
│   │   │   ├── edit-ingredient.tsx  # Modal route
│   │   │   ├── generate-recipe.tsx  # Tunn modal route
│   │   │   ├── recipe.tsx           # Tunn receptroute
│   │   │   └── (tabs)/
│   │   │       ├── _layout.tsx      # Hem + Generate Recipe + Råvaror
│   │   │       ├── index.tsx        # Hem: Im hungry + instruktioner
│   │   │       ├── generate.tsx     # Web-fallback till modalen
│   │   │       └── ingredients/
│   │   │           └── index.tsx    # Tunn route till IngredientsScreen
│   │   ├── screens/                 # Skärmkomponenter
│   │   │   ├── IngredientsScreen.tsx
│   │   │   ├── AddIngredientScreen.tsx
│   │   │   ├── EditIngredientScreen.tsx
│   │   │   ├── GenerateRecipeModalScreen.tsx
│   │   │   └── GeneratedRecipeScreen.tsx
│   │   ├── features/inventory/      # Enheter, skalor, validering, repository + tester
│   │   ├── features/recipes/        # generate, context, view-model + tester
│   │   └── db/                      # Drizzle-schema, client, provider
│   └── ...
├── shared/recipe-contract.ts        # API-kontrakt v1.2, delat med Edge Function
├── supabase/functions/generate-recipe/  # Deno: index.ts, core.ts, tester
├── docs/
│   ├── arkitektur.md                # Lokal SQLite + implementerad Edge Function
│   ├── databasschema.md             # Databasschema (SQLite)
│   ├── databasschema.dbml           # Redigerbar DBML
│   ├── mvp.md
│   ├── USER_STORIES.md
│   ├── beslutslogg.md
│   ├── definition-of-done.md
│   ├── git-workflow.md
│   ├── gruppkontrakt.md
│   ├── sprintar/
│   └── reflektioner/
├── .github/
│   ├── workflows/ci.yml
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
└── README.md
```

**Var kod hamnar:** `mobile/src/app/` innehåller endast routes; varje fil där blir en skärm. `mobile/src/screens/` har skärmkomponenter, `mobile/src/features/` domän- och datalager, `mobile/src/db/` Drizzle-schema och databasprovider, och `mobile/drizzle/` de genererade migrationerna. `shared/recipe-contract.ts` delas av mobil och server. `supabase/functions/generate-recipe/` innehåller den deployade Edge Functionen (`index.ts`, `handler.ts`, `core.ts`), lokala demo-/testhjälpare och Deno-tester.

## Team och arbetsflöde

| Namn | GitHub |
|---|---|
| Benjamin Simmons | [@SimmoM8](https://github.com/SimmoM8) |
| Leo Spenner | [@spennerr](https://github.com/spennerr) |

Vi använder kortlivade branches från `main`, pull requests, minst en annan persons godkännande, och **Squash and merge** som standard. Enligt [gruppkontraktet](docs/gruppkontrakt.md) granskar vi PR:er inom 24 timmar och mergar inte våra egna PR:er.

[GitHub Project-board](https://github.com/orgs/BnL-Studios/projects/1) · [Issues](https://github.com/BnL-Studios/im-hungry/issues) · [Pull requests](https://github.com/BnL-Studios/im-hungry/pulls)

## Dokumentation

| Dokument | Syfte |
|---|---|
| [MVP](docs/mvp.md) | Omfattning och avgränsningar |
| [Product Backlog](docs/USER_STORIES.md) | User stories och acceptanskriterier |
| [Arkitektur](docs/arkitektur.md) | Ansvar, dataflöden, AI-gateway och säkerhet |
| [AI-integrationsdesign](docs/ai-integration.md) | Modellval, gratisnivå, request med valfria preferenser, receptfält inklusive portionsantal, felkoder, validering och implementeringsstatus |
| [Databasschema](docs/databasschema.md) · [DBML](docs/databasschema.dbml) | Lokal SQLite-modell |
| [Beslutslogg](docs/beslutslogg.md) | Tidigare och gällande teknikbeslut |
| [UI/UX och visuell identitet](docs/ui-ux-design.md) | Varumärke, Bob Le Chef, illustrationsspråk och designförslag |
| [UI/UX-implementation](docs/ui-ux-implementation.md) | Implementeringsstatus och verifiering av designgrund, navigation och startsida |
| [Git-arbetsflöde](docs/git-workflow.md) | Branches, PR, CI och squash merge |
| [Definition of Done](docs/definition-of-done.md) | Kvalitetskrav per story |
| [Gruppkontrakt](docs/gruppkontrakt.md) | Teamregler |
| [Sprintdokumentation](docs/sprintar/) | Planning, standup, review, retro |
| [Individuella reflektioner](docs/reflektioner/) | Kursreflektioner |

**Senast uppdaterad:** 2026-12-02 (utökade receptpreferenser på feature-branch; sprint 3 pågår).
