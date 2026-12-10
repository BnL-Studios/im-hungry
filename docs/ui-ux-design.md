# UI/UX och visuell identitet

**Datum:** 2026-12-03 · **Status:** Fresh Kitchen, Bob Le Chef, Fresh & Friendly och designsystemets grund är gemensamma designval av Benjamin och Leo. Navigation och startsidans grund är också valda. Övrig skärmdesign och verifiering återstår.

## Det vi utgår från

I'm Hungry! ska kännas rent, luftigt, fräscht och lekfullt. Bob Le Chef är appens personlighet och den som föreslår recept, inte bara en logotyp. Gränssnittet ska vara enkelt och native-first; funktionerna ska inte behöva gömmas så att de blir svåra att hitta.

### Fresh Kitchen

| Färg | Hex | Avsedd roll |
|---|---|---|
| Cream | `#FAF8F2` | Ljus bakgrund |
| Forest | `#243C2B` | Rubriker, ikoner och kontrast |
| Lime | `#BEE36B` | Primära handlingar, val och varumärkesaccent |
| Paprika | `#FF805A` | Sparsamma uttrycksfulla accenter |
| Ink | `#242722` | Löptext |

Paletten och grundläggande semantiska tokens är valda. Fullständig kontrastkontroll, mörkt läge och färgproportioner återstår att verifiera.

### Bob Le Chef

Godkänd karaktärsreferens: konceptbilden **Bob Le Chef — Character concept exploration for I'm Hungry!**, 2026-12-03 (bild-id 6fc0831f-42ea-4586-a5f5-657db2ff8bd3). Classic Bob A och den stora hjälteillustrationen är utgångspunkten. Bob är en levande kockmössa, inte en människa: mjuk treflikig vit/cream-siluett, limefärgat band längst ned, små rundade forestgröna armar och fötter, enkla mörka ovala ögon och en uttrycksfull liten mun. Varm, diskret kant/skuggform och paprikafärgad tunga vid öppen mun. Behåll proportioner och uttryck från referensen.

En SVG-samling har tagits fram separat. Den har inte granskats eller importerats i denna PR. Lägg in godkänd masterbild och SVG-källor i versionshanteringen när de finns tillgängliga och dokumentera filnamn och användning. Referensens karaktärsform har företräde framför nya skisser.

Duolingo är främsta referens för enkel form och uttryck; Headspace och Finch är kompletterande referenser. Vi använder ett eget sammanhängande illustrationsspråk även för råvaror, redskap, mat-humör, tomma lägen och framtida stegillustrationer. Platta färger, mjuk geometri, tydliga siluetter, få detaljer, inga tunga konturer eller texturer. Rörelse och squash/stretch ger liv. Funktionella navigationsikoner kan vara vanliga plattformsikoner.

## Gränssnitt och avgränsning

- Native-first (Expo/React Native): använd plattformens navigation, sheets, menyer och gester där det passar.
- Luft och hierarki före dekorativa kort. Håll texten kort, men behåll tydliga etiketter där ikoner är otydliga.
- Sekundära verktyg i menyer, modaler eller underskärmar. Viktiga handlingar förblir synliga.
- Bob får uttrycka sig i relevanta lägen utan att blockera arbetet. Laddning och fel ska fortfarande vara tydliga och tillgängliga.
- Testa kontrast, dynamisk textstorlek, tryckytor, skärmläsare och minskad rörelse.

Nuvarande main har flikarna Hem, Generate Recipe och Råvaror, receptmodalen `/generate-recipe`, samt resultatskärmen `/recipe`. Vi ändrar inte navigation, logik eller MVP-omfattning i designutforskningen. Sparade recept, separat cook mode och bildgenerering kan diskuteras senare som egna funktioner.

## UI-koncept och valt alternativ

Samma fyra skärmar i varje koncept: Hem, Råvaror, receptmodal och receptresultat. Samma innehåll, färgpalett och Bob för en rättvis jämförelse. Svenska skärmtexter används i skisserna för att matcha nuvarande app; slutliga språk och etiketter beslutas senare.

| Koncept | Inriktning | Avvägning |
|---|---|---|
| **A — Fresh & Friendly (valt)** | Stor Bob på luftig startsida, rundad rubriktypografi, lime som huvudhandling, enkla illustrerade listor. | Tydlig relation till Bob, risk för att startsidan blir för tom. |
| B — Kitchen Editorial | Typografiskt starkt, generösa marginaler, större matillustrationer, forest som visuell bas och lime som punktaccent. Bob mer återhållsam. | Sofistikerat och lugnt, risk att Bob blir för perifer. |
| C — Playful Kitchen | Mjuka organiska färgytor, små uttrycksfulla Bob-vinjetter, mer lekfulla illustrationer och tydliga val. | Mer karaktär, risk för visuellt brus och specialkomponenter. |

Vi (Benjamin och Leo) har gemensamt valt A — Fresh & Friendly efter att ha jämfört de tre koncepten. Vi vill behålla det rena, ljusa och luftiga uttrycket, de rundade rubrikerna, den tydliga limefärgade huvudhandlingen och Bobs framträdande roll. B är mer återhållsamt och C har fler dekorativa ytor än vi vill ha. Konceptbilden från 2026-12-03 (bild-id a73beea4-c55a-46e5-8c32-fdcb1a71bd93) är visuell referens för UI-riktningen, inte en färdig implementeringsspecifikation. Den tidigare godkända Bob-referensen gäller fortfarande för karaktären, även om UI-skissen avviker från den.

Designsystemets grund, navigationens form och startsidans riktning är valda enligt avsnitten nedan. Övriga skärmlayouter och illustrationer återstår.

## Designsystem — gemensamt vald grund

**Status:** Gemensamt beslut av Benjamin och Leo 2026-12-03. Designsystemets grund är vald; ännu inte implementerad eller verifierad på enheter. Se beslut 09 i beslutsloggen.

### Typografi

- A: [Fredoka](https://fonts.google.com/specimen/Fredoka) för uttrycksfulla rubriker + plattformens systemtypsnitt för funktionell text (**valt**).
- B: [Nunito](https://fonts.google.com/specimen/Nunito) + systemtypsnitt, rundat men mer återhållsamt.
- C: [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) + systemtypsnitt, geometriskt och modernt.
- Grundhierarki: display 36–40, skärmrubrik 28–32, sektionsrubrik 20–22, brödtext 16–17, listrad 16, metadata 13–14. Stöd dynamisk textstorlek och svenska tecken. Kontrollera typsnitt, licens och faktiska vikter innan integration.

### Semantiska färger

| Token | Hex |
|---|---|
| background | #FAF8F2 |
| surface | #FFFFFF |
| surfaceSubtle | #F0F1E8 |
| actionPrimary | #BEE36B |
| brandForeground | #243C2B |
| text | #242722 |
| textMuted | #687265 |
| accent | #FF805A |
| divider | #E5E5DC |
| destructive | #B42318 |

Beräknade kontraster enligt WCAG:s relativa luminans: Forest på Cream 11,26:1; Forest på Lime 8,19:1; vit på Lime 1,46:1 (underkänd); Forest på Paprika 4,83:1; Ink på Cream 14,24:1; muted på Cream 4,73:1. Använd mörk text på lime. Fullständig kontroll av alla tillstånd, fokus, ikoner och mörkt läge återstår.

### Komponenter, form och spacing

Tre formalternativ för jämförelse: A — Soft & Friendly: mjuka pillformade knappar + rundade fält (valt); B konsekvent rundade rektanglar; C mer återhållsamma systemnära former. Valt alternativ A använder helrunda primära knappar, radie 12–16 för fält och val, 20–24 för större egna ytor; native sheets behåller plattformens form. Inga dekorativa skuggor på standardkontroller.

- Primär handling: lime med forestgrön text, 52–56 hög; en tydlig huvudhandling per skärm.
- Sekundär handling: forestgrön text på diskret neutral yta eller enkel textknapp. Destruktiv handling får egen semantisk färg och bekräftelse där det behövs.
- Ikonknappar: tydlig symbol, tillgänglig etikett och tryckyta minst 48 x 48 logiska enheter som gemensamt mål (iOS normalt 44 pt, Android 48 dp).
- Val: lime eller ljus lime med mörk bock och etikett. Markera inte val enbart med färg.
- Fält: diskret neutral bakgrund, synlig etikett, tydlig fokus- och felstatus.
- Listrader: öppna, illustrerade råvarurader med namn och mängd; diskret avdelare vid behov, inga kort per råvara.
- Spacing: 4, 8, 12, 16, 24, 32, 48; skärmmarginal 20–24, listrader minst 56, sektionsavstånd 24–32. Anpassa vid större text och små skärmar.
- Native-first gäller för tabbar, navigation, sheets, menyer, pickers och gester. Varumärkesanpassning av egna innehållskomponenter ska inte kräva att native-beteenden byggs om.
- Tillstånd: normal, tryckt, fokus, inaktiv, laddning, fel och valt. Behåll läsbarhet och stöd skärmläsare/minskad rörelse.

Vi har gemensamt valt Fredoka + systemtypsnitt och Soft & Friendly, inklusive lime med forestgrön text, generös spacing och återhållsam användning av ramar och skuggor. Storlekar och radier är utgångsvärden, inte låsta pixelmått. Pressade tillstånd får diskret färg-/skalrespons och vid behov native haptik. Inga ändringar i appkod i denna PR.

## Navigation och startsida — gemensamt vald riktning

**Status:** Gemensamt beslut av Benjamin och Leo 2026-12-03. Se beslut 10. Ännu ej implementerat.

### Nuläge

På main har `mobile/src/app/(tabs)/_layout.tsx` tre flikar (Hem, Generate Recipe, Råvaror). Generate-flikens tryck öppnar `/generate-recipe` som modal; den är inte en egen destination i mobilflödet. `mobile/src/app/(tabs)/index.tsx` visar en instruktionslista. Rotstacken visar även `add-ingredient`, `edit-ingredient` och `recipe`. Vi behåller funktionalitet och rutter i designförslagen.

### Navigation

| Alternativ | Struktur | Avvägning |
|---|---|---|
| A — Bob som central handling (valt) | Hem, Bob/Laga (öppnar receptmodal), Råvaror | Direkt åtkomst till Bob från båda flikarna; ligger nära befintlig kod. Mittknappen är en handling, inte en destination. |
| B — Två destinationer | Hem, Råvaror; receptknapp inne på skärmarna | Konventionellt och enkelt, men receptstart kräver synlig handling på respektive skärm. |
| C — Framtida kök | Hem, Råvaror, Recept; receptstart via skärmhandling | Naturlig struktur när sparade recept finns. Utanför nuvarande funktionalitet. |

Vi väljer A, men med en tydligt upphöjd och större central Bob-knapp enligt den tidigare navigationsskissen (referens: Screenshot 2026-12-03 at 14.28.43.png). En rund limeyta med Bob, creamfärgad luftspalt mot den ljusa rundade navigationsytan och en etikett under knappen. Bob ligger delvis ovanför navigationsfältets övre kant; han är en handling, inte en vanlig flik. För nuvarande funktionalitet använder vi Hem, Bob och Råvaror, inte de fem destinationerna i referensskissen. Sparade recept och andra sidor kan läggas till symmetriskt kring Bob när funktionerna finns. Etiketten Bob är rekommenderad utgångspunkt; slutlig copy och exakta mått verifieras i design/implementation. Använd godkänd Bob-SVG om tydlig i ikonstorlek. Behåll Expo Routers navigationsbeteende, safe areas, systemets tillbaka- och modalbeteenden; en anpassad tabbar eller central knapp är motiverad för denna särskilda visuella form, men bygg inte om routinglogiken. Tillgänglig etikett ska ange receptgenerering; öppning/stängning av modal bevarar föregående destination, scrollposition och fokus. Avsätt plats för upphöjningen så att innehåll och tryckytor inte överlappar.

### Startsida

Tre layoutalternativ:

| Alternativ | Uttryck | Avvägning |
|---|---|---|
| A — Bob i centrum (valt) | Luftig hero med godkänd Bob, kort hälsning, en stor limeknapp och liten länk till råvaror. | Tydlig identitet; kan upplevas tom om allt annat tas bort. |
| B — Mitt kök | Mindre Bob, huvudknapp och mer framträdande inventarieöversikt. | Praktiskt, men riskerar att bli en dashboard. |
| C — Samtal med Bob | Bob och en kort pratbubbla, huvudknapp och kontextuell väg vidare. | Personligt, men bubblor riskerar att göra varje läge för pratigt. |

Vi väljer A med en diskret kontextuell råvarulänk från B för nuvarande startsida. Vi har flera framtida idéer för startsidan och andra destinationer, men fyller inte ytan med platshållare innan funktionerna finns. Startsidan ska kännas som att användaren möter sin kock, inte som en instruktionssida eller dashboard. Inga AI-anrop bara för att visa hälsningar; använd lokala tillstånd och redan kända data. Förslag till korta svenska texter är exempel, inte slutlig copy.

- Normalt läge (råvaror finns): Bob välkomnar användaren, rubrik i Fredoka, en tydlig limeknapp "Jag är hungrig!" som öppnar befintlig receptmodal, diskret rad till råvaror med antal om det finns från faktisk lokal data.
- Tomt förråd: Bob med passande uttryck; "Vad har du hemma?" och primär handling "Lägg till råvara". Mittåtgärden ska fortsatt hantera tomt lager begripligt via befintligt flöde.
- Laddning/fel för lokala råvaror: visa begriplig status och möjlighet att försöka igen där det stöds; behandla inte okänd data som tomt lager.
- Pågående receptgenerering: hanteras i befintlig modal, inte i en ny startsidesfunktion.
- Framtida sparade recept/pågående matlagning: lägg endast till relevanta genvägar när funktionen finns; inga tomma platshållare för ännu ej byggda features.

Layoutmål: safe area, liten ordmärkesyta (ej slutlig logotyp), flexibel luftig hero, primär handling nära tumområdet, högst en diskret sekundär rad, navigationsfält med upphöjd Bob-knapp. Inga påhittade receptförslag, konton, inställningsfunktioner eller statistik. Vid stor text/liten skärm ska innehåll kunna scrollas och handlingarna vara nåbara. Bob-SVG ska återanvändas utan omritning; skisser med förenklad symbol är platshållare. Användaren behöver inte läsa en instruktion i flera steg för att börja laga mat.

Navigationens form och startsidans grund är gemensamt valda. Exakta mått, tillgänglighet, SVG och slutlig copy verifieras under implementation. Ingen appkod ändras i denna dokumentations-PR.

## Råvaror och råvaruhantering — gemensamt vald riktning

**Status:** Gemensamt beslut av Benjamin och Leo 2026-12-03, se beslut 11. Implementation i separat feature-PR; verifiering återstår.

### Nuläge och avgränsning

`IngredientsScreen.tsx` visar en alfabetisk FlatList med namn, mängd och separata ändra-/ta bort-knappar. SQLite-tabellen `inventory_items` har id, name, quantity och unit (g, ml, qty). Kategorier och individuella råvaruikoner saknas i datamodellen. `AddIngredientScreen.tsx` hanterar namn, mängd, enhet, skala och validering. `EditIngredientScreen.tsx` ändrar endast mängden. Befintliga modaler, validering, enhetsomräkning och bekräftelse vid borttagning ska bevaras.

### Alternativ för listan

| Alternativ | Avvägning |
|---|---|
| A — Illustrerad lista (valt nu) | En öppen rad per råvara, lätt att läsa även vid stort förråd. |
| B — Grid | Större illustrationer och mer visuellt uttryck; mindre effektivt för stora listor och långa namn. |
| C — Kategoriserad lista (framtida riktning) | Naturliga grupper, men kräver kategoridata och egen funktionalitet. |

Valt A: creamfärgad bakgrund, en tydlig Fredoka-rubrik (undvik dubblerad native header), synlig limefärgad plusknapp, sökfält under rubriken, därefter en öppen lista med illustration/ikon till vänster, namn, mängd till höger och diskret menyikon. Ingen kortbakgrund per rad. Använd en gemensam generisk Ionicons-råvarusymbol tills riktiga illustrationer finns. Ingen extern bildhämtning eller AI för ikoner i stylingarbetet. Namn och mängd är fortsatt faktiska lagrade uppgifter. Långa namn och dynamisk textstorlek får inte klippas.

Sök är ett valt litet lokalt funktionstillägg: filtrera namn direkt utan AI/nätverk eller ändring av databas. Behåll alfabetisk sortering. Visa separat läge för inga sökträffar och tomt förråd. Vänta med filter, gridinställning, kategori och AI-genererade ikoner tills motsvarande behov/funktioner har beslutats.

### Interaktioner

- Tryck på raden öppnar befintlig mängdredigering. En tillgänglig menyknapp ger synlig väg till Ändra mängd och Ta bort. Använd native menyer där möjligt, med motsvarande webbfallback. Eventuella swipe/long-press-gester är kompletterande, inte enda åtkomst.
- Borttagning behåller befintlig bekräftelse och felhantering.
- Lägg till öppnar befintlig modal. Vald layout: namn, mängd och ett kombinerat enhets-/skalval, en stor limeknapp Spara råvara. Alla åtta befintliga skalor bevaras. För att stödja exemplet 1,5 kg tillåts decimaler i skalade vikt-/volymmått; heltalskravet kvarstår för basenheter och styck/dussin. Befintliga faktorer, basenheter, positiva mängder och maxgräns bevaras. Ingen ny AI-inmatning i denna iteration.
- Mängdredigering: råvarunamn och aktuell mängd, nytt mängdfält med enhet, tydlig spara-knapp. Direktinmatning med +/- för styck. Redigering av namn eller enhet är inte befintlig funktion.
- Bob är diskret i tomt förråd och fel-/laddningslägen där han hjälper användaren, inte i varje rad. Återanvänd #161 och befintlig Bob-komponent när #164 är integrerad.

### Tillgänglighet och genomförande

Använd delade tokens från designbeslut 09, Ionicons och plattformsnära beteende. Sikta på minst 48 logiska enheters tryckyta, läsbara mängder, etiketter på ikonknappar, valindikator utöver färg, tangentbordsstöd och safe areas. Behåll virtualiserad lista för stora förråd. Råvaruvyn och modalerna implementeras i en egen avgränsad PR som bygger på #164. Inga framtida funktioner eller nya databasfält införs utan separat beslut.

## Fortsatt arbete

1. Ta fram detaljerad design för receptmodal och receptresultat; definiera tillstånd och rörelse för Bob.
2. Verifiera typsnitt, komponenter, kontraster och tillgänglighet på iOS/Android; komplettera illustrationer och tokens där det behövs.
3. Implementera stegvis via små PR:er utan att ändra befintlig funktionalitet oavsiktligt.

## Designlogg

| Datum | Status | Ändring |
|---|---|---|
| 2026-12-03 | Gemensamt beslut | Fresh Kitchen, levande kockmössa som Bob, godkänd konceptbild och sammanhängande platt illustrationsstil. |
| 2026-12-03 | Riktlinje | Luftigt, lekfullt, native-first och progressiv visning av sekundära funktioner. |
| 2026-12-03 | Gemensamt beslut | A — Fresh & Friendly valt framför B och C. Detaljerad layout och navigation återstår. |
| 2026-12-03 | Gemensamt beslut | Fredoka + native systemtypsnitt, Soft & Friendly, semantiska färger, limeknappar med foresttext, komponentformer och generös spacing valda. Verifiering återstår. |
| 2026-12-03 | Gemensamt beslut | Navigation A med upphöjd, större och visuellt avskild Bob-knapp enligt referensskiss; startsida A med diskret råvarulänk. Framtida destinationer läggs till när funktionerna finns. |
| 2026-12-03 | Gemensamt beslut | Illustrerad råvarulista, lokalt sökfält, radmenyer och kombinerat enhets-/skalval. Generisk ikon tills SVG-bibliotek finns; kategorier och AI-ikoner senare. |

Uppdatera detta dokument och [beslutsloggen](beslutslogg.md) när en riktning faktiskt väljs. Dokumentera alternativ, skäl, konsekvenser och vilka skisser/assets som ligger till grund för valet.
