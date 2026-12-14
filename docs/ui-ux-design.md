# UI/UX and visual identity

**Date:** 2026-12-03 · **Status:** Fresh Kitchen, Bob Le Chef, Fresh & Friendly, and the design system foundation are joint design decisions by Benjamin and Leo. Detailed screen design and verification remain.

## Our starting point

I'm Hungry! should feel clean, airy, fresh, and playful. Bob Le Chef is the app's personality and the one who suggests recipes, not just a logo. The interface should be simple and native-first; features should not need to be hidden to the point of being hard to find.

### Fresh Kitchen

| Color | Hex | Intended role |
|---|---|---|
| Cream | `#FAF8F2` | Light background |
| Forest | `#243C2B` | Headings, icons, and contrast |
| Lime | `#BEE36B` | Primary actions, selections, and brand accent |
| Paprika | `#FF805A` | Sparse expressive accents |
| Ink | `#242722` | Body text |

The palette and basic semantic tokens are chosen. Full contrast checks, dark mode, and color proportions remain to be verified.

### Bob Le Chef

Approved character reference: the concept image **Bob Le Chef — Character concept exploration for I'm Hungry!**, 2026-12-03 (image ID 6fc0831f-42ea-4586-a5f5-657db2ff8bd3). Classic Bob A and the large hero illustration are the starting point. Bob is a living chef's hat, not a human: a soft three-pointed white/cream silhouette, a lime band at the bottom, small rounded forest-green arms and feet, simple dark oval eyes, and an expressive little mouth. A warm, subtle edge/shadow shape and a paprika-colored tongue when the mouth is open. Keep the proportions and expression from the reference.

An SVG collection has been produced separately. It has not been reviewed or imported in this PR. Add the approved master image and SVG sources to version control when available, and document file names and usage. The character form in the reference takes precedence over new sketches.

Duolingo is the primary reference for simple form and expression; Headspace and Finch are complementary references. We use our own consistent illustration language for ingredients, utensils, food moods, empty states, and future step illustrations as well. Flat colors, soft geometry, clear silhouettes, few details, no heavy outlines or textures. Motion and squash/stretch bring it to life. Functional navigation icons may be standard platform icons.

## Interface and scope

- Native-first (Expo/React Native): use the platform's navigation, sheets, menus, and gestures where appropriate.
- Air and hierarchy before decorative cards. Keep text short, but keep clear labels where icons are ambiguous.
- Secondary tools in menus, modals, or sub-screens. Important actions remain visible.
- Bob may express himself in relevant states without blocking the work. Loading and errors must still be clear and accessible.
- Test contrast, dynamic text size, touch targets, screen readers, and reduced motion.

Current main has the tabs Home, Generate Recipe, and Ingredients, the recipe modal `/generate-recipe`, and the result screen `/recipe`. We are not changing navigation, logic, or MVP scope in the design exploration. Saved recipes, a separate cook mode, and image generation can be discussed later as separate features.

## UI concepts and chosen option

The same four screens in each concept: Home, Ingredients, the recipe modal, and the recipe result. Same content, color palette, and Bob for a fair comparison. Swedish screen text is used in the sketches to match the current app; final language and labels are decided later.

| Concept | Direction | Trade-off |
|---|---|---|
| **A — Fresh & Friendly (chosen)** | Large Bob on an airy home screen, rounded heading typography, lime for the main action, simple illustrated lists. | Clear relationship to Bob, risk of the home screen feeling too empty. |
| B — Kitchen Editorial | Typographically strong, generous margins, larger food illustrations, forest as the visual base and lime as a spot accent. Bob more restrained. | Sophisticated and calm, risk of Bob becoming too peripheral. |
| C — Playful Kitchen | Soft organic color areas, small expressive Bob vignettes, more playful illustrations, and clear selections. | More character, risk of visual noise and custom components. |

We (Benjamin and Leo) have jointly chosen A — Fresh & Friendly after comparing the three concepts. We want to keep the clean, bright, airy expression, the rounded headings, the clear lime main action, and Bob's prominent role. B is more restrained, and C has more decorative surfaces than we want. The concept image from 2026-12-03 (image ID a73beea4-c55a-46e5-8c32-fdcb1a71bd93) is a visual reference for the UI direction, not a finished implementation specification. The previously approved Bob reference still applies to the character, even if the UI sketch deviates from it.

The design system foundation is now chosen as described in the next section. Navigation, detailed screen layouts, and the remaining illustrations are still outstanding.

## Design system — jointly chosen foundation

**Status:** Joint decision by Benjamin and Leo on 2026-12-03. The design system foundation is chosen; not yet implemented or verified on devices. See decision 09 in the decision record.

### Typography

- A: [Fredoka](https://fonts.google.com/specimen/Fredoka) for expressive headings + the platform system font for functional text (**chosen**).
- B: [Nunito](https://fonts.google.com/specimen/Nunito) + system font, rounded but more restrained.
- C: [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) + system font, geometric and modern.
- Base hierarchy: display 36–40, screen title 28–32, section title 20–22, body text 16–17, list row 16, metadata 13–14. Support dynamic text size and Swedish characters. Check fonts, license, and actual weights before integration.

### Semantic colors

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

Calculated contrast ratios per WCAG relative luminance: Forest on Cream 11.26:1; Forest on Lime 8.19:1; white on Lime 1.46:1 (failed); Forest on Paprika 4.83:1; Ink on Cream 14.24:1; muted on Cream 4.73:1. Use dark text on lime. Full checks of all states, focus, icons, and dark mode remain.

### Components, shape, and spacing

Three shape options for comparison: A — Soft & Friendly: soft pill-shaped buttons + rounded fields (chosen); B consistently rounded rectangles; C more restrained, system-like shapes. Chosen option A uses fully round primary buttons, radius 12–16 for fields and selections, 20–24 for larger custom surfaces; native sheets keep the platform shape. No decorative shadows on standard controls.

- Primary action: lime with forest-green text, 52–56 high; one clear main action per screen.
- Secondary action: forest-green text on a subtle neutral surface or a simple text button. Destructive actions get their own semantic color and confirmation where needed.
- Icon buttons: clear symbol, accessible label, and a touch target of at least 48 x 48 logical units as a shared goal (iOS normally 44 pt, Android 48 dp).
- Selections: lime or light lime with a dark checkmark and label. Do not indicate selection by color alone.
- Fields: subtle neutral background, visible label, clear focus and error states.
- List rows: open, illustrated ingredient rows with name and quantity; subtle divider where needed, no cards per ingredient.
- Spacing: 4, 8, 12, 16, 24, 32, 48; screen margins 20–24, list rows at least 56, section spacing 24–32. Adapt for larger text and small screens.
- Native-first applies to the tab bar, navigation, sheets, menus, pickers, and gestures. Brand customization of custom content components should not require rebuilding native behaviors.
- States: normal, pressed, focus, disabled, loading, error, and selected. Maintain readability and support screen readers/reduced motion.

We have jointly chosen Fredoka + the system font and Soft & Friendly, including lime with forest-green text, generous spacing, and restrained use of borders and shadows. Sizes and radii are starting values, not locked pixel measurements. Pressed states get subtle color/scale feedback and native haptics where needed. No changes to app code in this PR.

## Navigation and home screen — proposal for joint review

**Status:** Proposal 2026-12-03, not decided. Starting point: Fresh & Friendly and decisions 08–09.

### Current state

On main, `mobile/src/app/(tabs)/_layout.tsx` has three tabs (Home, Generate Recipe, Ingredients). Tapping the Generate tab opens `/generate-recipe` as a modal; it is not a separate destination in the mobile flow. `mobile/src/app/(tabs)/index.tsx` shows an instruction list. The root stack also includes `add-ingredient`, `edit-ingredient`, and `recipe`. We keep functionality and routes in the design proposals.

### Navigation

| Option | Structure | Trade-off |
|---|---|---|
| A — Bob as the central action (recommended) | Home, Bob/Cook (opens the recipe modal), Ingredients | Direct access to Bob from both tabs; close to the existing code. The middle button is an action, not a destination. |
| B — Two destinations | Home, Ingredients; recipe button inside the screens | Conventional and simple, but starting a recipe requires a visible action on each screen. |
| C — Future kitchen | Home, Ingredients, Recipes; recipe start via a screen action | Natural structure once saved recipes exist. Outside current functionality. |

Proposal A: keep a platform-like tab bar, cream/white surface, forest for the active tab, muted color for the others, thin dividers where needed. Use an approved small Bob SVG for the middle action if it is clear at icon size. The label Bob versus Cook is under discussion; the accessible label must state that the action opens recipe generation. Opening/closing the modal preserves the previous destination, scroll position, and focus. No new custom floating tab bar. Headers, safe areas, and system back and modal behaviors are respected. Evaluate C first when saved recipes actually exist.

### Home screen

Three layout options:

| Option | Expression | Trade-off |
|---|---|---|
| A — Bob in the center | Airy hero with approved Bob, a short greeting, one large lime button, and a small link to ingredients. | Clear identity; may feel empty if everything else is removed. |
| B — My kitchen | Smaller Bob, main button, and a more prominent inventory overview. | Practical, but risks becoming a dashboard. |
| C — Conversation with Bob | Bob and a short speech bubble, main button, and a contextual way forward. | Personal, but bubbles risk making every state too chatty. |

Recommendation: A with a subtle contextual ingredient link from B. The home screen should feel like the user meets their chef, not like an instruction page or dashboard. No AI calls just to display greetings; use local state and already-known data. Suggested short Swedish texts are examples, not final copy.

- Normal state (ingredients exist): Bob welcomes the user, a heading in Fredoka, a clear lime button "I'm hungry!" that opens the existing recipe modal, and a subtle row linking to ingredients with a count if available from actual local data.
- Empty pantry: Bob with a fitting expression; "What do you have at home?" and the primary action "Add ingredient". The middle action must still handle an empty stock clearly via the existing flow.
- Loading/error for local ingredients: show clear status and an option to retry where supported; do not treat unknown data as an empty stock.
- Ongoing recipe generation: handled in the existing modal, not in a new home-screen feature.
- Future saved recipes/ongoing cooking: only add relevant shortcuts when the feature exists; no empty placeholders for features not yet built.

Layout goals: safe area, a small wordmark area (not a final logo), a flexible airy hero, the primary action near the thumb zone, at most one subtle secondary row, a native tab bar. No invented recipe suggestions, accounts, settings features, or statistics. With large text/a small screen, content must be scrollable and actions reachable. The Bob SVG must be reused without redrawing; sketches with a simplified symbol are placeholders. The user should not have to read a multi-step instruction to start cooking.

No navigation or home-screen option has been decided yet. Update the decision record when Benjamin and Leo have chosen a direction. No app code is changed in this documentation PR.

## Further work

1. Produce detailed screen design and navigation based on the actual app; define placement, states, and motion for Bob.
2. Verify fonts, components, contrast, and accessibility on iOS/Android; complete illustrations and tokens where needed.
3. Implement incrementally via small PRs without accidentally changing existing functionality.

## Design log

| Date | Status | Change |
|---|---|---|
| 2026-12-03 | Joint decision | Fresh Kitchen, a living chef's hat as Bob, an approved concept image, and a consistent flat illustration style. |
| 2026-12-03 | Guideline | Airy, playful, native-first, and progressive disclosure of secondary features. |
| 2026-12-03 | Joint decision | A — Fresh & Friendly chosen over B and C. Detailed layout and navigation remain. |
| 2026-12-03 | Joint decision | Fredoka + native system font, Soft & Friendly, semantic colors, lime buttons with forest text, component shapes, and generous spacing chosen. Verification remains. |
| 2026-12-03 | Proposal | Navigation A–C and home screen A–C; recommendation of a central Bob action and an airy hero with a subtle ingredient link. |

Update this document and the decision record when a direction is actually chosen. Document the options, reasons, consequences, and which sketches/assets underpin the choice.
