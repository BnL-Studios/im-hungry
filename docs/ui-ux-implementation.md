# UI/UX — implementation

**Datum:** 2026-12-03 · **Status:** Implementerat på `feat/fresh-friendly-foundation`, ännu inte verifierat på enhet. Designbesluten är gemensamma (Benjamin och Leo). Se [UI/UX och visuell identitet](ui-ux-design.md), beslut 08–09 i [beslutsloggen](beslutslogg.md) och [PR #163](https://github.com/BnL-Studios/im-hungry/pull/163) för beslut 10 om navigation och startsida.

## Vad ingår?

- `mobile/src/ui/theme.ts`: Fresh Kitchen, semantiska färger, typografi, spacing och radier.
- `DesignFonts` och `DisplayText`: lokal Fredoka SemiBold för rubriker, systemtypsnitt för övrig text. Systemfont som fallback vid fontladdningsfel. OFL-licens ligger bredvid fonten. Ingen ny npm-dependency.
- `PrimaryButton`: gemensam limeknapp med foresttext, tryck-, inaktiv- och laddningsläge.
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

Råvarulistan och övriga skärmar får sin fullständiga design i kommande avgränsade PR:er. Inga databasmigrationer eller API-ändringar.
