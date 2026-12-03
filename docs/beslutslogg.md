# Beslutslogg

Dokumentation av viktiga produkt- och teknikbeslut för **I'm Hungry!**. Varje beslut beskriver bakgrund, övervägda alternativ, motivering och konsekvenser.

> **Aktuellt (2026-11-30):** Vi använder lokal Expo SQLite + Drizzle ORM för inventariet och en Supabase Edge Function för AI. Spring Boot/PostgreSQL är ersatta teknikval. Matförrådet är mergat via #122/#130/#141; receptflödet med `/generate-recipe` och `/recipe` är mergat via #150. På branchen `feature/us-26-27-28-recipe-preferences` skickas även validerade preferenser för #29–#31. Den uppdaterade v1.1-funktionen är deployad och receptgenerering fungerar i appen; preferensvalen är testerstade men inte separat manuellt verifierade. Sex Vitest-testfiler / 36 tester är gröna lokalt. #135/#138 är kvar. Historiska beslut finns kvar nedan.

## Översikt

| Nr | Beslut | Datum | Status |
|:--:|---|---|---|
| **01** | [App-idé och MVP](#beslut-01) | 2026-10-27 | **Gäller** |
| **02** | [Tidigare teknikstack](#beslut-02) | 2026-10-27 | **Ersatt av 06** |
| **03** | [AI-leverantör: Gemini Flash](#beslut-03) | 2026-10-27 | **Gäller; modell vald, integration deployad och riktigt anrop verifierat** |
| **04** | [Databasleverantör: Supabase](#beslut-04) | 2026-10-27 | **Ersatt av 06** (Edge Function enligt 07) |
| **05** | [Utvecklingsflöde: Trunk-Based Development](#beslut-05) | 2026-10-27 | **Gäller** |
| **06** | [Lokal mobilarkitektur: Expo, SQLite och Drizzle](#beslut-06) | 2026-11-02 | **Gäller** |
| **07** | [AI-gateway: Supabase Edge Function](#beslut-07) | 2026-11-02 | **Gäller; implementerad och deployad** |
| **08** | [Visuell identitet och UI/UX](#beslut-08) | 2026-12-03 | **Gäller; gemensamt beslut av Benjamin och Leo** |
| **09** | [Designsystem: typografi, färger och komponenter](#beslut-09) | 2026-12-03 | **Gäller; ej implementerat** |
| **10** | [Navigation och startsida](#beslut-10) | 2026-12-03 | **Gäller; ej implementerat** |
| **11** | [Råvarulista och råvaruhantering](#beslut-11) | 2026-12-03 | **Gäller; verifiering återstår** |

---

<a id="beslut-01"></a>
## 01 — App-idé och MVP

**Datum:** 2026-10-27 · **Status:** Gäller

> **Beslut**
> Vi bygger en vardagsapp där användaren håller koll på sina livsmedel och råvaror i hemmet. Utifrån vad som finns i kylskåp och skafferi genererar en AI ett receptförslag.

### Bakgrund

Vi behövde enas om vilken typ av app vi bygger och vad som ska ingå i första versionen (MVP), innan vi satte upp projektet och valde teknik.

### Övervägda alternativ

- **Alternativ A:** Receptapp med sökfunktion och sparade favoriter.
- **Alternativ B:** Inköpslisteapp med delning i hushållet.
- **Alternativ C (valt):** Vardagsapp för att hålla koll på livsmedel och råvaror i hemmet, som med AI föreslår recept utifrån vad som finns i kyl och skafferi.

### Motivering

Vi valde alternativ C för att det löser ett verkligt problem: man vet inte vad man ska laga och slänger mat i onödan. AI-delen är det som gör appen unik jämfört med en vanlig receptapp, och den knyter ihop lagerhållningen med ett konkret värde för användaren. A och B valdes bort eftersom de redan finns som färdiga appar och inte ger samma koppling mellan det man har hemma och ett konkret recept.

### Konsekvenser

**MVP:n innehåller:**

- Registrera, visa, ändra och ta bort råvaror med mängd och enhet.
- Ett AI-receptförslag som tar **ingredienslistan och valfria enkla preferenser** som indata och returnerar recepttitel, använda ingredienser, tillagningssteg och uppskattad tid i minuter.
- Begripliga fel- och tomma lägen när ett giltigt recept inte går att få.

**Utanför MVP:n:** mat-humör (US-06; tidigare planerat för MVP), inloggning/konton, delning i hushåll, molnsynk, inköpslista, näringsberäkning, streckkodsskanning, favoriter, recepthistorik och automatiska avdrag. Dessa ligger i backloggen.

**Status 2026-11-25:** Hela matförrådsflödet är mergat (#122, #130, #141). Receptintegration är implementerad och deployad (#140–#142); på feature-branchen öppnar fliken **Generate Recipe** modalen `/generate-recipe` och resultatet visas på `/recipe`. Ett riktigt anrop med teamnyckel ger recept i appen. Koden på branchen väntar på PR/merge för #143/#129; mat-humör är flyttat till efter MVP enligt förenkling 2026-11-19.

---

<a id="beslut-02"></a>
## 02 — Tidigare teknikstack: React Native, Spring Boot och PostgreSQL

**Datum:** 2026-10-27 · **Status:** Ersatt av [beslut 06](#beslut-06)

> **Historisk beskrivning:** Avsnittet nedan visar tidigare val; se beslut 06 för aktuellt teknikval.

> **Beslut**
> React Native i frontend, Spring Boot i backend och PostgreSQL som databas. PostgreSQL driftas via **Supabase** enligt [beslut 04](#beslut-04).

### Bakgrund

Vi behövde välja teknik innan vi satte upp projektet. Appen ska fungera som en mobil vardagsapp och ha både lagring av livsmedel och AI-genererade recept.

### Övervägda alternativ

- **Alternativ A:** React + Node/Express + PostgreSQL (webb först).
- **Alternativ B:** Flutter + Firebase.
- **Alternativ C (valt då):** React Native, Spring Boot och PostgreSQL.

### Motivering

React Native ger en native mobilapp för både iOS och Android med samma kodbas, vilket passar en app man använder i köket och i butiken. Spring Boot ger en stabil backend med bra stöd för REST-API och integration mot AI-tjänsten. PostgreSQL passar datamodellen med livsmedel, platser och recept och har bra stöd i Spring Boot via JPA. Firebase valdes bort för att vi inte ville låsa oss vid en leverantör.

### Konsekvenser

- Frontend (TypeScript) och backend (Java) är olika språk, så API-kontraktet behöver hållas tydligt.
- Teamet behövde lära sig Spring Boot och PostgreSQL.
- En gemensam PostgreSQL-miljö behövde sättas upp.

**Varför beslutet ersattes:** För MVP:ns lilla lokala matförråd gav den extra backend- och databasserveringen inte proportionell nytta. Spring Boot-koden togs bort i PR #104.

---

<a id="beslut-03"></a>
## 03 — AI-leverantör: Gemini Flash

**Datum:** 2026-10-27 · **Uppdaterat:** 2026-11-25 · **Status:** Gäller för AI-valet; integrationen är byggd och riktiga anrop är testade, modellvalet kan styras med env · **Ersätter:** tidigare DeepSeek-idé

> **Beslut**
> Vi använder **Google Gemini 3.8 Flash** (API-ID `gemini-3.8-flash`) som designval för receptgenereringen. Reserv för manuell utvärdering är **Gemini 3.5 Flash-Lite** (`gemini-3.5-flash-lite`), som också är kodens standard. Sätt `GEMINI_MODEL=gemini-3.8-flash` på servern för att köra designvalet.

### Bakgrund

Appens kärnfunktion är att generera receptförslag utifrån livsmedlen i hemmet. Vi behövde välja AI-leverantör och modell innan vi bygger integrationen i backend. Efter att först ha tittat på DeepSeek landade vi i Gemini.

### Övervägda alternativ

- DeepSeek (open source, men API debiteras per token).
- OpenAI (GPT).
- Anthropic (Claude).
- Google Gemini Flash (**valt**, exakt modell `gemini-3.8-flash`; reserv `gemini-3.5-flash-lite`).
- Egen lokal modell via t.ex. Ollama.

### Motivering

Gemini 3.8 Flash har strukturerade JSON-svar och text-in/utdata som listas som kostnadsfria på Gemini API:s Free Tier (kontrollerat 2026-11-19). Vi prioriterar en stabil Flash-modell med tillräcklig förmåga att följa inventarie- och mängdkrav framför en tyngre betald modell. Gemini 3.5 Flash-Lite kan testas med samma kontrakt vid kvot- eller kapacitetsproblem. **Detta är en leverantörs- och modellrekommendation baserad på officiella villkor, inte en verifierad API-prenumeration eller garanterad tillgång i vårt projekt.** Exakta rate limits och åtkomst måste kontrolleras med teamets egen API-nyckel. Se [AI-integrationsdesignen](ai-integration.md).

### Konsekvenser

- **API-nyckel:** koden läser `Deno.env.get("GEMINI_API")` (tidigare dokumenterat som `GEMINI_API_KEY`). Nyckeln ligger i Edge Functionens hemlighetshantering, aldrig i React Native-appen, Git eller `EXPO_PUBLIC_*`. Riktiga anrop med teamets nyckel ger recept i appen; kvot och modellåtkomst följs upp i AI Studio.
- **Begränsningar på gratisnivån:** Gratisnivån är hastighetsbegränsad och kontoberoende. Exakta RPM/TPM/RPD-siffror syns per projekt i Google AI Studios rate-limit-konsol. Hantera 429-svar, återförsök med gräns och slut på kvot; ingen fakturering aktiveras utan nytt beslut.
- **Dataanvändning:** På gratisnivån får Google använda prompts och svar för att förbättra sina produkter. Vi skickar därför **inte** känsliga personuppgifter – bara livsmedelslistor. Vid behov av mer kapacitet eller dataskydd flyttar vi projektet till betald nivå.
- **Utbytbar AI-tjänst:** AI-anropet läggs bakom Edge Functionen så att vi kan byta modell eller leverantör utan att röra mobilappen.
- **Kontrakt:** Begäran och svar är specificerade i [AI-integrationsdesignen](ai-integration.md) (#125), inklusive inventarie-ID, mängdkontroll och fel.
- **Status (2026-11-25):** Modell och design valda; Edge Function är implementerad och deployad. Hemligheten heter `GEMINI_API`, koden defaultar till `gemini-3.5-flash-lite`, och ett verkligt anrop är testat i appen. Källor: [modellkort](https://aistudio.google.com/docs/models/gemini-3.8-flash), [rate limits](https://aistudio.google.com/docs/rate-limits), [priser](https://aistudio.google.com/docs/pricing) och [villkor](https://ai.google.dev/gemini-api/terms).

---

<a id="beslut-04"></a>
## 04 — Databasleverantör: Supabase

**Datum:** 2026-10-27 · **Status:** Ersatt av [beslut 06](#beslut-06)

> **Historisk beskrivning:** Supabase används inte längre som inventariedatabas. Supabase Edge Function används däremot enligt beslut 07. · **Relaterat:** [Beslut 02 – Teknikstack](#beslut-02)

> **Beslut**
> Vi använder **Supabase som leverantör för vår PostgreSQL-databas**. PostgreSQL är fortfarande databastekniken och Spring Boot är fortsatt appens backend.

### Bakgrund

Vi hade valt PostgreSQL i teknikstacken men behövde även bestämma var databasen ska köras och hur teamet kommer åt en gemensam utvecklingsmiljö.

### Alternativ

- Drifta PostgreSQL själva, lokalt eller på en egen server.
- Använda en annan hanterad PostgreSQL-tjänst.
- **Använda Supabase som hanterad PostgreSQL-leverantör (valt).**

### Motivering

Supabase ger en hanterad PostgreSQL-miljö och minskar behovet av att sätta upp och underhålla databasservern. Det gör det enklare för ett team på två personer att fokusera på applikationens funktioner.

### Konsekvenser

- **Arkitektur:** React Native skulle kommunicera med Spring Boot-backendens API, som läser och ändrar data i PostgreSQL via Supabase.
- **Konfiguration och säkerhet:** Databasens autentiseringsuppgifter och anslutningsinformation hålls utanför versionshanteringen.
- **Databasschema:** Vi dokumenterar tabeller och relationer i `docs/databasschema.md` och behåller DBML-källan.
- **Avgränsning:** Supabase Auth, Storage och direkt åtkomst från mobilappen kräver egna beslut.

**Varför beslutet ersattes:** Inventariet behöver ingen molndatabas i MVP:n; det lagras lokalt i SQLite enligt beslut 06. Supabase behålls bara som värd för Edge Function enligt beslut 07.

---

<a id="beslut-05"></a>
## 05 — Utvecklingsflöde: Trunk-Based Development

**Datum:** 2026-10-27 · **Status:** Gäller

> **Beslut**
> Vi följer **Trunk-Based Development (TBD)** med `main` som gemensam huvudgren. Vi arbetar i små, kortlivade branches och integrerar ändringar regelbundet via pull requests. **Squash and merge är standard.**

### Bakgrund

Vi är två utvecklare som bygger samma applikation under en Scrum-kurs. Vi behöver ett enkelt Git-arbetsflöde som underlättar kodgranskning och kontinuerlig integrering utan att ändringar samlas i långlivade grenar.

### Alternativ

- GitFlow med separata, mer långlivade `develop`- och release-grenar.
- Arbete direkt på `main` utan pull-request-granskning.
- **Trunk-Based Development med små, kortlivade branches och pull requests (valt).**

### Motivering

Täta integrationer och mindre ändringar minskar risken för stora merge-konflikter och gör det enklare att granska varandras kod. Det passar ett litet team som behöver visa fungerande resultat under varje sprint.

### Konsekvenser

- **Huvudgren:** `main` är vår trunk och ska hållas i fungerande skick. Vi använder ingen långlivad `develop`-gren.
- **Branches:** Varje avgränsad ändring görs på en kortlivad branch som utgår från aktuell `main`. Vi hämtar ändringar från `main` regelbundet.
- **Pull requests:** Vi öppnar små pull requests och låter den andra teammedlemmen granska innan merge. Enligt gruppkontraktet granskar vi inom 24 timmar och mergar inte vår egen PR. Branchskyddet på `main` ska kräva minst ett godkännande.
- **Merge-strategi:** **Squash and merge** är standard så att en PR blir en sammanhållen commit på `main`.
- **Integrering:** Färdiga, granskade ändringar mergas tillbaka till `main` så snart som möjligt.
- **Ofärdigt arbete:** Större funktioner delas upp i mindre, säkra leveranser. Funktioner som ännu inte är redo att exponeras hålls avstängda eller isolerade.
- **Kvalitet:** Varje merge ska uppfylla teamets Definition of Done och relevanta CI-kontroller.

---

<a id="beslut-06"></a>
## 06 — Lokal mobilarkitektur: Expo, SQLite och Drizzle ORM

**Datum:** 2026-11-02 · **Status:** Gäller · **Ersätter:** [02](#beslut-02) och [04](#beslut-04)

> **Beslut**
> React Native + Expo + TypeScript används för mobilappen. Matförrådet sparas **lokalt i Expo SQLite** och databasåtkomsten hanteras med **Drizzle ORM**. Drizzle Kit genererar migrationsfiler som versionshanteras och tillämpas i appen.

### Bakgrund

Den tidigare Spring Boot-/PostgreSQL-stackens extra drift och API-lager ger inte proportionell nytta för MVP:ns lilla lokala matförråd.

### Övervägda alternativ

- Behålla Spring Boot och Supabase PostgreSQL.
- Expo SQLite med handskriven SQL och egen migrationshantering.
- **Expo SQLite med Drizzle ORM och Drizzle Kit (valt).**

### Motivering

Lokala inventarieoperationer ska fungera utan internet. Drizzle ger ett enhetligt TypeScript-schema, typade frågor och en tydlig migrationsprocess, samtidigt som SQLite ansvarar för faktisk lagring och transaktioner.

### Konsekvenser

- UI-anrop går via verksamhetsoperationer till repositories/Drizzle, inte direkt via SQL i komponenter. Det är implementerat i `features/inventory/`.
- En SQLite-databas finns per appinstallation; ingen kontosynk eller automatisk återställning i MVP:n.
- Schema och migrationer är teknisk sanningskälla. [Databasschemat](databasschema.md) är implementerat, inte ett utkast.
- Validera mängd och enhet både i kod och med SQLite-begränsningar. Testa migrering från befintlig databas utan dataförlust.
- De gamla backendfilerna togs bort i PR #104 tillsammans med flytten till `mobile/`. CI använder `Mobile (Node 22)`; branch protection kan behöva uppdateras manuellt.
- **Sprint 1–2 (2026-11-17):** Listan läser från SQLite (PR #122). Lägga till, ändra mängd och ta bort med bekräftelse är implementerade; skalor sparas som basenheter. Fyra testfiler täcker validering, skalor, enheter och migrationer.

---

<a id="beslut-07"></a>
## 07 — Receptgenerering via Supabase Edge Function

**Datum:** 2026-11-02 · **Status:** Gäller; implementerad och deployad (v1.1 deployad 2026-11-30)

> **Beslut**
> Vid receptbegäran skickar Expo-appen **endast ingredienslistan** till en **Supabase Edge Function (Deno/TypeScript)**. Funktionen validerar indata, anropar Gemini med en **serverlagrad privat API-nyckel** och returnerar på framgång exakt fyra fält: `title`, `ingredients`, `steps`, `estimatedCookingTime`. Matförrådet lagras fortfarande bara lokalt i SQLite.

### Bakgrund

AI-recept kräver en säker anropsväg. En privat AI-nyckel som byggs in i en distribuerad mobilapp kan extraheras. Samtidigt vill teamet inte drifta en egen långlivad applikationsserver.

### Övervägda alternativ

- Anropa Gemini direkt från mobilen med privat nyckel (**bortvalt av säkerhetsskäl**).
- Egen Spring Boot-/Node-server som AI-gateway.
- On-device AI utan internet (utanför MVP:ns nuvarande omfattning).
- **Supabase Edge Function som serverlös AI-gateway (valt).**

### Motivering

En Edge Function kan förvara AI-nyckeln på serversidan och gör det möjligt att validera och begränsa API-anrop utan att introducera en egen databas eller en omfattande backend.

### Konsekvenser

- **Dataflöde:** SQLite → appens begäran (`ingredients` med ID, namn, mängd, enhet samt valfria, validerade preferenser) → Edge Function → AI → funktion → app. Lyckat svar innehåller fyra receptfält utan `status`- eller `recipe`-wrapper. Begäran görs bara när användaren vill ha recept.
- **Onlinekrav:** Receptgenerering kräver uppkoppling. Matförrådet fungerar offline.
- **Säkerhet:** Lägg AI-nyckeln i Supabase-funktionens hemlighetshantering. Validera förfrågningsstorlek, tillåtna värden och AI-svarets format; hantera fel och kvotgränser.
- **Skydd mot missbruk:** MVP:n saknar användarkonton. En publik Edge Function kan missbrukas; säkra rate limiting, kvoter, övervakning och en rimlig anropskontroll **innan publik lansering**. En publik Supabase-nyckel är inte hemlig.
- **Korrekthet:** Funktionen kan kontrollera AI:s recept mot de **inskickade** ingredienserna men känner inte den lokala databasens faktiska saldo. Mobilappen måste kontrollera receptet mot sitt lokala inventarie innan det visas som genomförbart.
- **Dataminimering:** Skicka inte användarkonto eller andra personuppgifter i onödan.
- **Framtid:** AI-leverantören kan bytas bakom funktionen utan att mobilappens lokala datalager ändras.
- **Status i sprint 2:** Ingen `supabase/`-kod, ingen anropsklient och ingen receptvy finns ännu. Inventariets CRUD är nu klart i koden; receptflödet är nästa steg.

Detaljer och API-kontrakt finns i [arkitekturdokumentet](arkitektur.md) och [AI-integrationsdesignen](ai-integration.md).

---

<a id="beslut-08"></a>
## 08 — Visuell identitet och UI/UX

**Datum:** 2026-12-03 · **Status:** Gäller; gemensamt beslut av Benjamin och Leo. Designsystemets grund har valts i beslut 09; navigation och startsida i beslut 10.

> **Beslut**
> Vi utgår från färgpaletten Fresh Kitchen och Bob Le Chef som en levande kockmössa. Gränssnittet ska vara rent, luftigt och native-first, med ett sammanhängande, lekfullt och platt illustrationsspråk. Vi (Benjamin och Leo) har också valt UI-koncept A — Fresh & Friendly som grund för den fortsatta skärmdesignen.

### Bakgrund

Hittills har vi prioriterat funktionaliteten. När vi nu arbetar med appens utseende vill vi skapa en tydlig identitet där Bob känns som användarens egen kock.

### Övervägda alternativ

- Färgpaletter: Fresh Kitchen (vald), Chez Bob och Pop Kitchen.
- Karaktärsdesign: mänsklig kock, abstrakt figur och levande kockmössa (vald).
- Traditionell tecknad restaurangmaskot eller enkel platt illustration (vald, med Duolingo som främsta inspirationsreferens).
- UI-koncept: A — Fresh & Friendly (valt), B — Kitchen Editorial och C — Playful Kitchen.

### Motivering

En enkel, igenkännbar figur kan uttrycka olika känslor och användas i många storlekar. Fresh Kitchen ger en ljus, fräsch grund med tydliga accenter. Native-first och gott om luft ger plats för Bob utan att göra vardagsfunktionerna svårare att använda. Fresh & Friendly ligger närmast vår gemensamma ambition om ett rent, luftigt och lekfullt gränssnitt med Bob i en tydlig roll.

### Konsekvenser

- Följ den godkända Bob-referensen och färgpaletten i [UI/UX och visuell identitet](ui-ux-design.md).
- Utveckla illustrationsspråket konsekvent för övrig grafik; använd plattformens funktionella ikoner där det passar.
- Utgå från Fresh & Friendly och beslut 09 vid fortsatt skärmdesign. Befintliga flikar och funktioner ändras inte genom detta beslut.
- Vi fattar fortsatta designbeslut gemensamt och dokumenterar val och motivering löpande. Ändringar i kod och dokument granskas genom PR.

---

<a id="beslut-09"></a>
## 09 — Designsystem: typografi, färger och komponenter

**Datum:** 2026-12-03 · **Status:** Gäller; gemensamt beslut av Benjamin och Leo. Implementering och verifiering återstår.

> **Beslut**
> Vi väljer Fredoka för uttrycksfulla rubriker och plattformens systemtypsnitt för funktionell text. Komponentriktningen är Soft & Friendly: limefärgade, pillformade primärknappar med forestgrön text, mjukt rundade fält, generös spacing och få dekorativa ramar eller skuggor. Vi utgår från de semantiska färger, storlekar och radier som dokumenteras i [designsystemet](ui-ux-design.md).

### Bakgrund

Efter att ha valt Fresh & Friendly behövde vi en gemensam grund för komponenter och typografi så att kommande skärmar får ett konsekvent uttryck.

### Övervägda alternativ

- Typografi: Fredoka + systemtypsnitt (valt), Nunito + systemtypsnitt och Plus Jakarta Sans + systemtypsnitt.
- Komponentformer: Soft & Friendly (valt), Modern & Structured och Native & Understated.

### Motivering

Fredokas mjuka former passar Bob och ger rubrikerna en egen identitet, medan systemtypsnittet behåller den naturliga läsbarheten i vardagsfunktionerna. Rundade huvudhandlingar, öppna listor och luftiga ytor passar det valda uttrycket utan att göra hela gränssnittet till en illustration. Forest på Lime har beräknad kontrast 8,19:1; vit text på Lime har endast 1,46:1 och används därför inte för huvudknappar.

### Konsekvenser

- Utgå från gemensamma färg-, typografi-, spacing- och komponenttokens vid implementation. Storlekar och radier är startvärden som anpassas vid behov.
- Använd native navigation, sheets, menyer och pickers där det passar. Undvik att bygga om systembeteenden för dekoration.
- Verifiera fontlicens, svenska tecken, dynamisk textstorlek, kontrast, tillgängliga etiketter, tryckytor, minskad rörelse och tillstånd på iOS/Android.
- Navigation och startsida har valts i beslut 10; övrig skärmlayout, Bob-tillstånd och ytterligare illustrationer återstår. Inga ändringar i appkod görs genom dokumentationsbeslutet.

---

<a id="beslut-10"></a>
## 10 — Navigation och startsida

**Datum:** 2026-12-03 · **Status:** Gäller; gemensamt beslut av Benjamin och Leo. Implementering och verifiering återstår.

> **Beslut**
> Bob ska vara en central, större och visuellt avskild handling i navigationsfältet. Vi väljer en rund limefärgad knapp som höjs delvis ovanför navigationsfältet, enligt vår tidigare referensskiss. Startsidan ska tills vidare vara luftig och enkel med Bob i centrum, en tydlig huvudhandling och diskret åtkomst till råvaror.

### Bakgrund

Vi har flera idéer för startsidan och framtida destinationer, men i dagsläget finns inte funktionaliteten för att fylla dem. Receptgenereringen nås redan genom en central modalåtgärd i navigationen.

### Övervägda alternativ

- Navigation: central Bob-handling (valt, med upphöjd knapp), två vanliga destinationer med receptknapp i innehållet, eller en framtida navigation med sparade recept.
- Startsida: Bob i centrum (valt), inventarieöversikt eller en mer samtalsbaserad startsida. Vi behåller en diskret råvarulänk från inventariealternativet.

### Motivering

Bob är appens personlighet och receptgenereringen dess centrala handling. Den upphöjda knappen skiljer handlingen från vanliga destinationer och gör den lätt att hitta. Vi vill inte fylla startsidan eller navigationen med tomma sektioner innan de planerade funktionerna finns.

### Konsekvenser

- Nuvarande flöde får Hem, central Bob-handling och Råvaror. Bob öppnar befintlig receptmodal utan att byta destination.
- Den visuella tabbaren får anpassas för Bob, som ett medvetet undantag från standardutseendet. Behåll Expo Routers navigationslogik, modalbeteende, safe areas och tillgänglighet. Reservera plats för den upphöjda knappen.
- Startsidan visar godkänd Bob-illustration, kort hälsning, primär handling för receptgenerering och en diskret råvarulänk. Vid tomt förråd erbjuds i stället att lägga till råvara; skilj okänd data från tomt lager.
- Framtida destinationer och startsidesinnehåll läggs till när funktionerna finns. Referensskissens fem platser innebär inte att vi bygger tomma flikar nu.
- Exakta mått, SVG, etiketter och plattformsbeteende verifieras vid implementation. Se [UI/UX och visuell identitet](ui-ux-design.md).

---

<a id="beslut-11"></a>
## 11 — Råvarulista och råvaruhantering

**Datum:** 2026-12-03 · **Status:** Gemensamt beslut av Benjamin och Leo. Verifiering återstår.

> **Beslut**
> Vi väljer en luftig, illustrerad råvarulista med lokal sökning, synlig plusknapp, mängdredigering vid tryck på raden och en meny för ytterligare handlingar. Lägg till-formuläret får ett kombinerat enhets-/skalval. Vi använder en generisk ikon tills det gemensamma illustrationsbiblioteket finns.

### Bakgrund

Det befintliga förrådet behöver kunna hantera många råvaror utan att upprepa ändra- och ta bort-knappar på varje rad.

### Övervägda alternativ

- Illustrerad lista (vald), grid (avvaktar) och kategoriserad lista (framtida funktion).
- Separata val för basenhet och skala eller ett kombinerat val (valt).

### Motivering

Listan ger en tydlig överblick över namn och mängd. Sökning gör större förråd lättare att navigera. Kombinerade enhetsval döljer interna lagringsdetaljer utan att ta bort befintliga skalor.

### Konsekvenser

- Behåll lokal SQLite, basenheter, konvertering och bekräftelse före borttagning. Stöd decimaler i skalade vikt-/volymmått för exempel som 1,5 kg; övriga heltalsregler i add-formuläret kvarstår.
- Mängdredigering behåller direktinmatning och får stegning för styck. Inga ändringar av namn eller enhet införs i denna iteration.
- Native-first, delade designtokens och Ionicons-fallback. Ingen ny kategoridata, AI-ikonfunktion eller extern bildhämtning.
- Kategorier, grid och illustrationsbibliotek behandlas separat. Se [UI/UX-designen](ui-ux-design.md) och implementationsdokumentationen.

---

## Uppdateringar

| Datum | Ändring | Varför |
|---|---|---|
| 2026-10-27 | Beslut 01–05 skapade. | Första teknik- och produktvalen. |
| 2026-11-02 | Beslut 06–07 ersatte Spring Boot/PostgreSQL med lokal SQLite och Edge Function. | Enklare MVP med lokal data och säker AI-gateway. |
| 2026-11-13 | Status och konsekvenser uppdaterade; platshållare borttagna. | Dokumentationen ska spegla sprint 1. Inga nya arkitekturbeslut togs. |
| 2026-11-17 | Status synkad med koden: PR #122 mergad, US-03/US-04, skalor och 4 testfiler implementerade. CI kör lint. | Dokumentationen ska spegla sprint 2. Inga nya arkitekturbeslut togs. |
| 2026-11-19 | Beslut 03 preciserat till `gemini-3.8-flash` med Flash-Lite som reserv. AI-kontrakt, validering och säkerhetsgräns dokumenterade i `ai-integration.md`. | #125 design klar för review; #127 API-konto/nyckel inte ännu verifierat. |
| 2026-11-19 | Beslut 01/07 och API v1 förenklade: endast ingredienslista in, fyra receptfält ut; US-06 flyttad utanför MVP. | Teamets beslut att minimera första vertikala receptflödet. |
| 2026-11-23 | Status synkad med `main`: receptflödet implementerat/deployat (#140–#142). Dokumenterat att koden läser `GEMINI_API` och defaultar till Flash-Lite. | Inga nya teknikbeslut; beskrivningen skulle matcha koden tills modell/secret verifierats. |
| 2026-11-25 | Receptflödet dokumenterat med `/generate-recipe`-modal och `/recipe`-skärm på feature-branch; riktig Gemini-generering verifierad, 6 testfiler / 34 tester. | Dokumentationen ska spegla koden och skilja kodstatus från öppna issue/PR:er (#143/#129, #135, #138). |
| 2026-11-30 | Kontrakt v1.1 utökar requesten med validerade preferenser för kök, maxtid och portioner; svaret är fortfarande fyra fält. 6 testfiler / 36 tester. | #29–#31 ska kunna staplas på receptflödet utan att inventariet ändras eller contractet blir bredare i svaret. |
| 2026-12-03 | Beslut 08 och UI/UX-dokument tillagda. | Bevara teamets gemensamma val av varumärkesriktning och Fresh & Friendly samt skilja dem från öppna detaljfrågor. |
| 2026-12-03 | Beslut 09 tillagt. | Dokumentera vårt gemensamma val av Fredoka, systemtypsnitt, Soft & Friendly och designsystemets grund. |
| 2026-12-03 | Beslut 10 tillagt. | Dokumentera gemensamt val av upphöjd Bob-knapp och avskalad startsida, utan att föregripa framtida funktioner. |
| 2026-12-03 | Beslut 11 tillagt. | Dokumentera gemensamt vald råvarudesign och förenklade enhetsval. |
