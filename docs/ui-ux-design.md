# UI/UX och visuell identitet

**Datum:** 2026-12-03 · **Status:** Fresh Kitchen, Bob Le Chef och Fresh & Friendly är gemensamma designval av Benjamin och Leo. Detaljer återstår.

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

Paletten är vald. Exakta semantiska tokens, kontraster, mörkt läge och färgproportioner återstår att testa.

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

Exakt typsnitt, komponentradier, navigation, illustrationer och färgfördelning återstår att fastställa.

## Fortsatt arbete

1. Definiera färgtokens, typografi, spacing, komponenter, tillgänglighet och Bob-tillstånd.
2. Ta fram skärmdesign utifrån den faktiska appen och verifiera i iOS/Android.
3. Implementera stegvis via små PR:er utan att ändra befintlig funktionalitet oavsiktligt.

## Designlogg

| Datum | Status | Ändring |
|---|---|---|
| 2026-12-03 | Gemensamt beslut | Fresh Kitchen, levande kockmössa som Bob, godkänd konceptbild och sammanhängande platt illustrationsstil. |
| 2026-12-03 | Riktlinje | Luftigt, lekfullt, native-first och progressiv visning av sekundära funktioner. |
| 2026-12-03 | Gemensamt beslut | A — Fresh & Friendly valt framför B och C. Detaljerad layout och navigation återstår. |

Uppdatera detta dokument och [beslutsloggen](beslutslogg.md) när en riktning faktiskt väljs. Dokumentera alternativ, skäl, konsekvenser och vilka skisser/assets som ligger till grund för valet.
