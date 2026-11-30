# Sprint planning: sprint 2

<!--
  INSTRUKTION
  Fylls i på måndagen, efter retron. Ungefär 30 minuter.
  1. Titta på retrons åtgärder: påverkar de planeringen?
  2. Bestäm sprintmålet: en mening om vad sprinten ska ge, inte en lista med stories.
  3. Se över kapaciteten: är någon borta?
  4. Välj stories uppifrån i backloggen tills ni tror att ni har tillräckligt. Bara stories med acceptanskriterier.
  5. Sätt en ansvarig per story, och flytta dem till "Att göra" på boarden.
  Det är bättre att ta in för lite och plocka in mer än att ta in för mycket.
-->

**Datum:** 2026-11-16
**Deltagare:** Benjamin Simmons, Leo Spenner
**Product Owner denna sprint:** Leo Spenner
**Scrum Master denna sprint:** Benjamin Simmons

> **Historisk status 2026-11-17 (efter board-sortering och kodstatus):** Sprint 2 pågick 2026-11-16–2026-11-20. US-01/US-02 var klara sedan sprint 1 (#122, mergad). Sprint Backlog hade 8 kort: #22, #125–#129, #23 och #24. #26, #27, #123 och #124 låg i **In Progress** (alla Leo) med koden implementerad lokalt (commit `f160032`). Product Backlog var ner till 68 kort.

> **Uppdatering 2026-11-25 (läge på `main` = `b6e14b6`):** alla fyra inventory-korten är mergeade via #130/#141. Receptkorten #125, #126, #127 och #128 är stängda; kod och deployment kom via #140–#142. På feature-branchen `screen-and-page-for-generate-recipe` är flödet uppdelat i `/generate-recipe`-modal och `/recipe`-skärm. **Öppna kort:** #22, #23, #24, #143, #129 (koden finns men GitHub är inte uppdaterad) och #138 (auth/rate limiting). Riktig Gemini-generering är testad i appen med hemligheten `GEMINI_API`; kodstatus är inte samma som DoD/merge-status.

## Sprintmål

> Efter sprinten ska användaren kunna hålla matförrådet korrekt (ändra mängd/ta bort råvara) och påbörja/få ett första fungerande receptflöde från lagret: begära ett AI-förslag (US-05), läsa ett komplett recept (US-68) och förstå när inget giltigt recept kan erbjudas (US-67).

## Kapacitet

- Två utvecklare under veckan 2026-11-16–2026-11-20 (sprint 2).
- Inga kända frånvaroanmälningar vid planeringstillfället; uppdatera om något ändras.
- Sprint 1 levererade US-01/US-02 (2 M) enligt plan. Sprint 2 tar in 2 S + 2 M + 1 L, varav US-05 redan är nedbruten i fem kort (#125–#129).
- **Obs:** Omfattningen är fortfarande stor (receptflöde med ny infrastruktur). Leverera inventory-delarna (#26/#27) tidigt och flytta receptdelar som inte blir DoD-klara till sprint 3 i stället för att stressa igenom dem.

## Från förra retron

Åtgärder som tas med in i planeringen (preliminärt underlag från sprint 1-retro, att bekräfta på retron 2026-11-16):

- Uppdatera README/docs i samma PR som beteendet ändras. — *Ansvarig: den som äger PR:en*
- Logga standup varje dag, även kort. — *Ansvarig: alla*
- Testa nya flöden på både native och webb innan PR. — *Ansvarig: den som äger PR:en*
- Dela upp arbetet i små PR:er som kan granskas och mergas. — *Ansvarig: alla*

## Valda stories

Stories från Must-backloggen (inventory + receptflöde). Issue-nummer och ansvariga är hämtade från GitHub 2026-11-17; justera på planning om fördelningen ändras.

| Issue | Story | Storlek | Ansvarig |
|---|---|---|---|
| [#26](https://github.com/BnL-Studios/im-hungry/issues/26) | US-03 – Korrigera en mängd i matförrådet (Must, Inventory) | M | Leo |
| [#27](https://github.com/BnL-Studios/im-hungry/issues/27) | US-04 – Ta bort en råvara från matförrådet (Must, Inventory) | S | Leo |
| [#22](https://github.com/BnL-Studios/im-hungry/issues/22) | US-05 – Få ett grundläggande AI-recept från mitt matförråd (Must, Recipe discovery), inkl. delkort #125–#129 | L | Benjamin & Leo |
| [#23](https://github.com/BnL-Studios/im-hungry/issues/23) | US-68 – Läsa ett komplett recept i appen (Must, Recipe discovery) | S | TBD |
| [#24](https://github.com/BnL-Studios/im-hungry/issues/24) | US-67 – Förstå när inget giltigt recept kan erbjudas (Must, Recipe discovery) | M | TBD |

**Totalt:** 2 S, 2 M, 1 L (fem stories). US-05 är nedbruten i fem implementationskort nedan.

**Boardstatus 2026-11-17 (historisk):** #22, #125–#129, #23 och #24 låg i Sprint Backlog (8 st). #26, #27, #123 och #124 låg i In Progress (Leo). **Uppdatering 2026-11-25:** #26, #27, #123, #124, #125, #126, #127 och #128 är stängda. #22, #23, #24, #143 och #129 är öppna trots implementerad kod; #135 och #138 är öppna. Boardens exakta kolumner för övriga kort har inte verifierats i denna uppdatering.

### Sprintbacklog: konkreta kort

Receptflödet ligger som delkort under US-05 (#22). Korten nedan är de som faktiskt ligger i Sprint Backlog; ordningen speglar beroenden.

| Kort | Vad | Koppling | Ansvarig | Beror på | Boardstatus |
|---|---|---|---|---|---|
| [#22](https://github.com/BnL-Studios/im-hungry/issues/22) | US-05-epic: samlar receptflödet | US-05 | Benjamin & Leo | – | **Öppen** – kod mergad, väntar på verifiering |
| [#127](https://github.com/BnL-Studios/im-hungry/issues/127) | Välj AI-modell och sätt upp gratis API-prenumeration | US-05 | Benjamin | – | **Stängd** – modellval dokumenterat; konto/secret att bekräfta |
| [#125](https://github.com/BnL-Studios/im-hungry/issues/125) | Besluta och designa AI-implementationen (flöde, verktyg, svarsformat) | US-05 | Benjamin | #127 | **Stängd** (#132) |
| [#128](https://github.com/BnL-Studios/im-hungry/issues/128) | Koppla upp appen mot AI-API:t via Edge Function | US-05 | Benjamin | #125, #127 | **Stängd** – implementerad/deployad (#140, #142) |
| [#126](https://github.com/BnL-Studios/im-hungry/issues/126) | Skapa "generera recept"-sida med enkel knapp | US-05 | Benjamin | #125 | **Stängd** – knapp och fel-lägen på Home (#141) |
| [#129](https://github.com/BnL-Studios/im-hungry/issues/129) | Skapa receptskärm: titel, ingredienser och steg | US-68 | Leo | #128, #126 | **Öppen** – receptvyn ligger på Home, ingen separat skärm |
| [#23](https://github.com/BnL-Studios/im-hungry/issues/23) | US-68 – läsa ett komplett recept (storykort; implementation i #129) | US-68 | Leo | #129 | **Öppen** – kod finns på Home |
| [#24](https://github.com/BnL-Studios/im-hungry/issues/24) | US-67 – förstå när inget giltigt recept kan erbjudas (implementation i PR för #126) | US-67 | Benjamin | #125, #128 | **Öppen** – fel/tomt-läge implementerat |

### Kort som var In Progress 2026-11-17 (alla mergeade)

| Kort | Vad | Koppling | Ansvarig |
|---|---|---|---|
| [#26](https://github.com/BnL-Studios/im-hungry/issues/26) | US-03 – korrigera mängd | Sprintmål | Leo |
| [#27](https://github.com/BnL-Studios/im-hungry/issues/27) | US-04 – ta bort råvara | Sprintmål | Leo |
| [#123](https://github.com/BnL-Studios/im-hungry/issues/123) | Nummertangentbord för mängd i add-ingredient | US-02 (förbättring) | Leo |
| [#124](https://github.com/BnL-Studios/im-hungry/issues/124) | Extra enhetsknappar i add-ingredient | US-36 (Could) | Leo |

**Historisk kodstatus 2026-11-25:** alla fyra korten är mergeade via #130/#141 — numeriskt tangentbord, skalor (mg/g/kg, ml/dl/L, st/dussin) som avrundas och sparas i basenheter, ändra mängd och borttagning med bekräftelse. `main` hade fem Vitest-testfiler (31 tester); feature-branchen hade sex filer / 34 tester. Uppdaterat läge finns i uppföljningen 2026-11-30 nedan.

**Historisk kapacitetsrisk 2026-11-25:** inventory-spåret var levererat och riktig Gemini-generering verifierad. Då återstod PR/merge för #143/#129 samt #138 (auth/rate limiting).

**Historiskt att lösa 2026-11-25:** GitHub var inte synkat med koden för #22, #23, #24, #143 och #129. #24 saknade ett eget implementationskort och #23 var inte explicit kopplad till #129.

*MVP-ändring 2026-11-19:* US-06 (välja mat-humör) flyttas till **Should/efter MVP**. Den ingår inte i sprint 2:s receptbegäran, som skickar endast ingredienslistan och returnerar `title`, `ingredients`, `steps` och `estimatedCookingTime`. Se [kontrakt v1](../../ai-integration.md).

*Notering om "sub-issues" till US-05:* I backloggen är receptflödet uppdelat i US-05 (generering), US-68 (presentation) och US-67 (fel/tomma/ogiltiga fall). Tillsammans täcker de den användbara vertikala kedjan för receptförslag.

## Risker och osäkerheter

- **Stor scope (historisk risk):** fem kort för receptflödet plus två inventory-stories och två sidokort på fem dagar för två utvecklare. Inventory och receptkod är levererade; kvar är granskning/merge och GitHub-städning.
- **AI-modell/konto:** `gemini-3.8-flash` är designval och `gemini-3.5-flash-lite` är kodens standard enligt [AI-designen](../../ai-integration.md). Riktiga anrop fungerar med serverhemligheten `GEMINI_API`; kvot och modellåtkomst följs upp i AI Studio. #125/#127/#128 är stängda.
- **Ny infrastruktur:** `supabase/functions/generate-recipe/` finns och är deployad (#140, #142); kontraktet delas med mobilen via `shared/recipe-contract.ts`. Grundflödet hade `ingredients` in och fyra fält ut; v1.1 tillåter dessutom validerade preferenser. Riktiga anrop ger recept i appen.
- **Kvalitet/säkerhet:** svar får inte föreslå recept som kräver mer/andra råvaror än lagret. Kontraktet avvisar dubbla ID:n och fel enheter; klienten läser lagret igen och receptvyn filtrerar ogiltiga rader. Täckt av tester och manuell körning med riktig modell. #138 (auth/rate limiting) är öppen.
- **Fyra kort hos Leo (klara):** #26, #27, #123 och #124 är stängda och mergeade. #123/#124 var förbättringar utanför sprintmålet.
- **US-67 utan delkort:** #24 ligger nu i Sprint Backlog men har inget implementationskort. Fel-, timeout- och tomt-lager-flöden riskerar att bli bortglömda; lägg dem explicit i PR:en för #126 (eller skapa ett delkort).
- **Delat datalager/UI:** US-03/US-04 rör samma inventory-skärmar och repository som tidigare; samordna för att undvika mergekonflikter.
- **Validering:** samma regler som vid inmatning ska gälla vid ändring av mängd (mängd > 0, giltig enhet/mängdformat).
- **Beroenden:** #127 → #125 → #128 → (#126, #129). #23 stängs av #129; #24 av #126 (fel/timeout/tomt lager) och bygger på att #128 kan producera ett felresultat.

## Förslag: PR-indelning och fördelning

Ursprungligt förslag från planning 2026-11-17 — en historisk plan, inte en lista över öppna PR:er. **Läget 2026-11-25:** mergeade: #132 (dokument), #140 (Edge Function), #141 (mobil/receptvy), #142 (delat kontrakt). PR #139 och #131 stängdes utan merge och ersattes. Receptflödet ligger nu på `screen-and-page-for-generate-recipe` och väntar på granskning/merge; enligt DoD granskas och mergas varje PR av den andra teammedlemmen.

| Ord | Branch / PR | Stänger | Ansvarig | Reviewer | Beror på |
|---|---|---|---|---|---|
| 1 | `fix/add-ingredient-input` | #123, #124 | Leo | Benjamin | – (redan i In Progress) |
| 2 | `feat/edit-ingredient-amount` | #26 | Leo | Benjamin | 1 (valfritt) |
| 3 | `feat/remove-ingredient` | #27 | Leo | Benjamin | 2 |
| 4 | `docs/ai-design-model-decision` | #125 (design); #127 modellval, men inte konto/setup | Benjamin | Leo | – |
| 5 | `feat/generate-recipe-api` | #128 | Benjamin | Leo | 4 |
| 6 | `feat/generate-recipe-screen` | #126, #24 | Benjamin | Leo | 5 (UI kan mockas efter 4) |
| 7 | `feat/recipe-detail` | #129, #23 | Leo | Benjamin | 5, 6 |

- **Fördelning:** Leo tar inventory-spåret + receptskärmen (4 PR:er, #123/#124 bundlade). Benjamin tar AI-grunden, API:t och generera-sidan inkl. US-67 (3 PR:er).
- **PR 4:** modellval, gratisnivå/rate limits, svarsformat och secret-setup i Supabase. API-nyckeln commitas aldrig.
- **PR 6:** fel-, timeout- och tomt-lager-lägen ligger i samma PR som genereringsknappen. Vill ni ha #24 som egen PR måste ett delkort skapas först.
- **PR 2/3:** samma `repository.ts` och `IngredientsScreen.tsx` — gör dem sekventiellt.
- **Fallback:** #123/#124 är nu implementerade tillsammans med #26/#27 i samma lokala kod; om granskningen drar ut på tiden prioriteras inventory-PR:erna före receptspåret.

**Uppföljning 2026-11-30:** [API-kontrakt v1.1](../../ai-integration.md) bygger vidare på det som mergades via #140–#142. Generering i modalen `/generate-recipe` och receptvyn på `/recipe` är mergade via #150; riktig Gemini-generering är testad i appen med hemligheten `GEMINI_API`. På `feature/us-26-27-28-recipe-preferences` skickas även validerade preferenser för #29–#31. #135 och #138 måste lösas innan hela sprint 3-scopen kan kallas klar.

**Senast uppdaterad:** 2026-11-30 (status synkad med koden; historisk planering behållen).
