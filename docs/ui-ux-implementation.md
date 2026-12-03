# UI/UX — implementation

**Datum:** 2026-12-03 · **Status:** Implementerat på `feat/fresh-friendly-foundation`, ännu inte verifierat på enhet. Designbesluten är gemensamma (Benjamin och Leo). Se [UI/UX och visuell identitet](ui-ux-design.md), beslut 08–09 i [beslutsloggen](beslutslogg.md) och [PR #163](https://github.com/BnL-Studios/im-hungry/pull/163) för beslut 10 om navigation och startsida.

## Vad ingår?

- `mobile/src/ui/theme.ts`: Fresh Kitchen, semantiska färger, typografi, spacing och radier.
- `DesignFonts` och `DisplayText`: lokal Fredoka SemiBold för rubriker, systemtypsnitt för övrig text. Systemfont som fallback vid fontladdningsfel. OFL-licens ligger bredvid fonten. Ingen ny npm-dependency i designbranchen.
- `Button`: gemensam limeknapp med foresttext, tryck-, inaktiv- och laddningsläge.
- `Bob`: återanvänder oförändrade SVG-filer från #161 via befintlig expo-image. Classic i navigationen, Welcome på startsidan, Empty pantry och Worried vid relevanta tillstånd. Statiska poser i detta steg (ingen automatisk animation).
- `FreshTabBar`: upphöjd cirkel, creamfärgad luftspalt, ljus rundad yta. Befintliga Ionicons för Hem och Råvaror; Bob är en central handling som öppnar befintlig modal. Expo Router behåller route-state; destinationerna byts via router.navigate och Bob öppnar modalen via router.push.
- Startsida: Bob, kort rubrik, receptknapp och råvarulänk. Live-query avgör normalt, tomt, laddning och fel; inga extra AI-anrop. Tomt lager erbjuder Lägg till råvara. Ingen ny funktionalitet för recept, sparade recept, konton eller matlagning.

Måtten (84/72 för Bob-ringen/cirkeln) är första implementeringsvärden som verifieras på enhet. SVG:erna har sin egen godkända illustrationspalett och har inte färgats om. Fontkälla: [Expo Google Fonts Fredoka](https://github.com/expo/google-fonts/tree/master/font-packages/fredoka), [OFL](https://github.com/google/fonts/blob/main/ofl/fredoka/OFL.txt). SVG-laddning: [Expo Image SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/image/).

## Korrigering 2026-12-03

Vid manuell körning på iOS rapporterades en krasch vid tryck på en vanlig flik: `Cannot read property 'emit' of undefined`. Den anpassade tabbaren använde ett navigation-objekt som inte fanns vid körning. Vi använder nu Expo Routers publika `router.navigate` för Hem/Råvaror, utan beroende av `navigation.emit`. Vald flik kommer fortfarande från route-state; Bob öppnar fortsatt receptmodalen. Omtryck på redan vald flik är en no-op. Tabbarens utseende är oförändrat. Korrigeringen behöver verifieras i simulatorn.

## Verifiering

Kör `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm test` och `npx expo-doctor` från `mobile/`. Test för startsidans tillstånd finns i `features/inventory/home-state.test.ts`. CI och manuella tester krävs före merge.

Manuell kontroll på iOS och Android:

- Fredoka laddas lokalt, svenska tecken visas, systemfont fungerar som fallback.
- Bob-SVG syns i båda storlekarna och visar rätt uttryck; ingen överlappning med innehåll eller systemets safe area.
- Hem/Råvaror växlar normalt; Bob öppnar receptmodal från båda och stängning återgår till samma flik. Befintliga recept- och råvaruflöden fungerar.
- Tomt lager, fel/laddning och ändring av råvaror efter modalstängning ger rätt startsidestillstånd.
- Större text, VoiceOver/TalkBack, små skärmar, horisontellt läge, kontrast, tangentbord och tryckytor.
- Kontrollera webbens route- och SVG-fallback där webbstöd används.

## Råvaror — implementation på feat/fresh-friendly-pantry

Gemensamt godkänd riktning (Benjamin och Leo), se beslut 11 i dokumentations-PR #163. Bygger på #164, ännu ej verifierat på enhet.

- Cream, Fredoka, lime-plusknapp, lokal sökning och virtualiserad alfabetisk lista. Tryck på raden för mängdredigering; meny för ändra/ta bort. iOS ActionSheetIOS, Android/web React Native Modal som fallback, befintlig bekräftelse före borttagning.
- IngredientIcon är en gemensam Ionicons-fallback tills råvaruillustrationer finns. Ingen ny ikon- eller kategoridata, inget AI-anrop. Bob vid tomt förråd och läsfel.
- Lägg till: ett enhetsval samlar samtliga åtta befintliga skalor (mg/g/kg, ml/dl/L, st/dussin). Basenheter och omräkning bevaras. För att stödja godkänt exempel 1,5 kg tillåts decimaler i skalade vikt-/volymmått; heltalskravet kvarstår för basenheter och styck/dussin. Omräknad mängd måste vara positiv och inom befintlig gräns. Redigering behåller decimalstöd och ger +/- för styck. Åtgärdar även tidigare evig laddning vid saknad råvara eller läsfel.
- Delade formstilar, Button och ChoiceMenu. Native stackmodaler och befintlig routing kvar. Ingen databas-/API-ändring eller ny npm-dependency i råvarubranchen.
- Nya tester i presentation.test.ts: sökning, enhetsalternativ, omräkning, decimalgränser och stegning. Kör hela testsviten inklusive tidigare valideringstester.

Manuell verifiering: sök med svenska tecken, rensa sök, tomt förråd vs inga träffar, lång lista och långa namn; lägg till med varje skala och decimal kg/dl; ändra mängd och avbryt; öppna meny, avbryt och bekräfta borttagning; kontrollera tangentbord, stora textstorlekar, iOS/Android/web samt Bob-navigationen. Receptflödet och framtida kategorier/AI-ikoner är inte del av denna PR.


## Samordning med Leos ändringar (#165)

Integrationsbranch `feat/fresh-friendly-integration` utgår från main 7bdba797 och sammanför #164 och #166. Beslut 08–11 (gemensamma beslut av Benjamin och Leo) styr visuella konflikter. Behåller Leos receptpreferenser, matlagningsläge /cook, steg och progress, regenerering, titelhistorik och avoidTitles genom mobil/shared/Supabase. Ingen ändring av AI-kontraktet i integrationen.

En designgrund i `src/ui/`: tokens, DisplayText och lokalt Fredoka, Button med samtliga varianter och laddningsetikett, Bob med alla tidigare använda poser via expo-image, EmptyState, ChoiceMenu. Kökets flervalsmodal bevaras; enkla val återanvänder ChoiceMenu. Ingen duplicerad theme/Bob-komponent. Leos paket och lockfil behålls i detta steg för att inte ändra dependency-resolution före verifiering; den tidigare SVG-importkedjan kan tas bort separat efter test.

Prioritering: den godkända navigationen, hemvyn, råvarulistan och formulären ersätter konkurrerande presentation. Leos återhämtningshandling vid saknad råvara eller fel bevaras. Recipe och cook behåller funktionsflöden och provisorisk layout, med gemensamma tokens, rubriker och knappar. Matlagningsinstruktioner och funktionstext använder systemfont. Generera nytt förslag spärrar matlagningsstart medan en ny recipe hämtas.

Verifiering återstår: CI, simulator, samtliga receptpreferenser, val av flera kök, stänga modal, tomt förråd, alla åtta mått, sökning, redigering, borttagning, regeneration med title history, /cook med första/sista steget, saknat recept, tillgänglighet. Kontrollera Supabase-deployment separat; ingen deploy utförs i denna PR.

### Uppföljning 2026-12-03

Benjamin har provat den samordnade appen och återkopplat att den ser bra ut. Fullständig kontroll av alla scenarier ovan är inte separat bekräftad. Första CI-körningen för #167: Recipe Edge Function godkänd; mobilens lint stoppade körningen på ett oescapat apostroftecken i startsidan. Apostrofen och en överflödig lint-direktivkommentar korrigeras utan ändring av utseende eller funktion. Typecheck och mobiltest behöver fortfarande köras i CI.
