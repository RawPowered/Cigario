# Cigario Atelier V0.8 — Luxury Experience Implementation Contract

**Baseline:** Cigario V0.7.2, installed and running on Android as `app.cigario.atelier.dev`. Offline WebView, Java/Gradle, four CEO-approved themes, 18 inventory regression checks and 30 backend-contract checks. Existing collection state and PHP/MariaDB V2 initial-import contract remain authoritative.

**Release approach:** V0.8.0 foundation is implemented in the attached Windows build kit. V0.8.1 and V0.8.2 are explicitly separate release gates for production-grade book animation and interactive 3D. No account hosting or AI API is required to test V0.8.0.

## Nonnegotiable product constraints

1. Preserve Cigario Earth (original), Leather Black, Marble White (white/cream/brushed luxury gold/carbon-graphite), and Tobacco Leather Brown.
2. Every theme changes materials, surfaces, focus controls, reading treatment, icon accents, dock, and book presentation coherently. Photographic cigar reference imagery must not be recolored.
3. App opens quickly; nothing artificially blocks access. Expensive effects load only when relevant.
4. Inventory, humidor records, transfers, adjustments, lot provenance, journals, exports, and backend import IDs never change as a side effect of theme/reading settings.
5. Honor system reduced motion, adjustable text size, touch minimums and readable contrast. Offline mode has no network dependency.
6. Preserve `app.cigario.atelier.dev` and advance `versionCode`; do not advise uninstalling a data-bearing APK without a backup.

## V0.8.0 — Delivered implementation scope

| ID | Feature | Source paths | Acceptance requirement |
|---|---|---|---|
| AT-800 | One authoritative screen-motion controller | `app.js`, `themes/atelier-v080.css` | Back/forward/tab do not run overlapping CSS and View Transition animations; reduced motion works |
| AT-801 | Deep material skins | `themes/atelier-v080.css`, `assets/texture-*` | Marble veining, organic Earth grain, black leather and cognac tobacco are visually distinct; no image tint |
| AT-802 | Authentic journal shell | `app.js` `journal()`, `themes/atelier-v080.css` | Paper-bound single-page view, tasteful page turns, prev/next and horizontal swipe, readable dates and review text |
| AT-803 | Tactile writing surface | `#review-form`, `themes/atelier-v080.css` | Paper texture, ruled text area, focus elevation; existing quick/advanced reviews persist unchanged |
| AT-804 | Display preferences | `experience/display-preferences.js`, `app.js` `reading()` | Reader scale 85-135%, compact/standard/comfortable density, material richness, reduce motion, high contrast, future 3D toggle |
| AT-805 | Local separation | `cigario-atelier-display-v080` | Preferences are saved independently from `cigario-offline-v03`; inventory event ledger remains byte-for-byte unchanged |
| AT-806 | Offline startup | `index.html`, existing `atelier-boot` | No external API or remote font, no artificial delay, no internet permission |
| AT-807 | Windows Android build | `BUILD-APP.cmd`, `BUILD.ps1`, `PROJECT` | Official Gradle build, source ZIP hash, `APK-OUTPUT` logs; local Windows compilation still required |
| AT-808 | Offline humidor scene interface | Documentation below | Explicit scene contract exists; **NOT marketed as a completed 3D feature** |

### Journal interaction semantics

- `Journal` is one note per virtual page; page number and date are always visible.
- `Previous`, `Next` and horizontal swipe choose between saved entries, with no change to source review order or underlying IDs.
- The page turn is intentionally **lightweight transitional relief** rather than fake photo-realistic physical page curling. Real page folding is the V0.8.1 implementation gate.
- Editing remains in the correct inventory lot. The quick and advanced data shapes (`mode`, `thirds`, `draw`, `construction`) remain backward compatible.
- Text size affects paper review and editor, not metadata that must fit small phone controls.

### UX performance budgets (qualification targets, not measured device results)

- Screen navigation: visually complete within 220 ms on representative modern Android devices; no keypress-triggered full-screen rerender.
- UI input response: target under 50 ms for touch feedback; at least 44 CSS-pixel tap targets for important actions.
- Cold start: display useful UI by first available render, no artificial hold. Test measured median and P95 separately.
- Paper and theme texture assets: compressed WebP, fully local; no external font or shader downloads in offline build.
- On long forms: navigation dock fixed, primary action visible above it, input/IME never obscured. Respect native Android system insets exactly once.
- Motion fallback for older WebViews and users preferring reduced motion: instant DOM transitions without layout jumps.

## V0.8.1 — Real paper journal and writing excellence (NOT yet delivered)

- Qualify **StPageFlip** (https://github.com/Nodlik/StPageFlip) for mobile, offline bundling, license and content accessibility. Its MIT-licensed HTML/canvas page-fold engine is a candidate, not an automatic adoption.
- Replace V0.8.0's restrained rotateY hint with verified page curl in the notebook only. Never use page flip while composing a note or while a field has focus.
- Preserve keyboard navigation, screen reader access and reduce-motion instant next/prev.
- Introduce optional ruled/blank/field-notebook sheets without changing the `reviews` schema.
- Test rapid page turns, 100+ entries, resume, keyboard, low-memory activity recreation, and cross-device export.

## V0.8.2 — Interactive 3D humidor (NOT yet delivered)

### Read-only scene boundary

```mermaid
flowchart LR
  UI[Humidors Screen] --> Adapter[Scene Adapter]
  Adapter --> Model[Local GLB + theme material profile]
  Adapter --> Camera[Rotate / zoom / lid animation]
  Adapter --> Read[Read-only store selector]
  Read --> Ledger[(Existing offline ledger)]
  Adapter --> Action[Open selected inventory lot]
  Action --> Existing[Existing lot management / audits]
```

- Evaluate `<model-viewer>` (https://github.com/google/model-viewer) against Three.js (https://github.com/mrdoob/three.js). Prefer a **locally bundled** renderer, not a CDN, with verified model provenance, commercial use rights, license notices and offline rendering.
- Create an original, physically coherent humidor model: real lid hinge, cedar interior, trays, compartments, bronze hardware, realistic illumination, dimensions and texture scale. Do **not** reuse copyrighted brand marks or unsourced commercial 3D models.
- Show immediate 2D poster while the 3D code and GLB load; defer initializing WebGL until the humidor view is opened and the user has not disabled 3D.
- Interactions: smooth one-finger orbit, two-finger zoom/pan, lid open/close, tap a compartment to filter the existing stock list. Quantity is always read from the event ledger. No scene manipulation may silently mutate stock.
- Performance targets: model bundle budget initially <= 1.5 MB compressed for standard scene (revise after tests), no main-thread load spikes > 100 ms, stable 45-60 FPS on representative modern phone while actively manipulating, 30 FPS fallback or poster-only on weak hardware, and automatic suspend while hidden.
- Reliability: canvas loss recovers to static poster; low-memory and high-texture cases degrade without impacting ledger.
- Performance and visual quality must pass physical Android testing. Safari PWA and iPhone must be tested separately before declaring iOS support.

## V0.8.3 — Collector polish and release gate (NOT yet delivered)

Polish focus and press states, screen-reader announcements, copy, haptics only where permitted, empty states, gesture discoverability, onboarding and account-ready navigation. No promotional or tobacco-sales flows. Repeat full regression suite and real-device memory/scroll testing.

## Source layout and ownership

```text
PROJECT/
  app/src/main/assets/web/
    app.js                         # existing app + journal / navigation
    app.css                        # protected baseline CSS
    themes/
      engine.js                    # existing 4-theme selector
      themes.css                   # established theme tokens
      atelier-effects.css         # older styling (superseded where conflicting)
      atelier-mobile-v072.css      # proven native footer / inset geometry
      atelier-v080.css             # V0.8.0 material, notebook, motion overrides
    experience/
      display-preferences.js       # separate local preferences
    assets/
      texture-marble-atelier-v080.webp
      texture-journal-paper-v080.webp
      texture-journal-marble-v080.webp
    integration/contract.js       # unchanged, guarded backend import contract
  app/build.gradle                # 0.8.0 / build 80, same app ID
BUILD-APP.cmd / BUILD.ps1         # Windows Gradle toolchain
source.zip / source-manifest.json # source integrity
```

## QA and acceptance gates

1. **Static:** JS parse for every file; source ZIP integrity; manifest hashes; PHP integration files unchanged; no Internet permission.
2. **Regression:** The current 18 inventory tests and 30 integration checks must pass with no exceptions.
3. **UI:** 360x780, 390x844, 430x932 screen checks; footer 66 CSS px; no horizontal overflow; inspect Earth, Leather Black, Marble White, Tobacco Brown and notebook/reading controls.
4. **Preferences:** 125% text size renders larger journal text, theme persistence and material intensity update without changing serialized collection lots/events/reviews; restore works.
5. **Journal:** Existing review visible, page count correct, next/prev and touch swipe move to correct review, quick/advanced form submissions remain valid; reduced motion disables page-turn animation.
6. **Device:** Windows Gradle build, `adb install -r`, Android launch, native keyboard, Back behavior, dark/light device system UI, performance profiling and offline relaunch. **Still pending in this execution environment.**
7. **3D:** No interactive 3D release claim until V0.8.2 scene meets model authenticity, FPS, poster fallback and ledger correctness on actual devices.

## Reference implementation options

- StPageFlip: https://github.com/Nodlik/StPageFlip (future tactile page-fold qualification)
- Three.js: https://github.com/mrdoob/three.js (future custom 3D scene option)
- Google `<model-viewer>`: https://github.com/google/model-viewer (future offline GLB viewer option)
- Motion: https://motion.dev/docs/animate-view (not added to V0.8.0; current native WebView is better served by one small transform/opacity controller)
- MDN View Transitions: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API (evaluated; full-page snapshots disabled in current Android-first baseline after visible overlap/jank)

**Governance note:** All library choices require final commercial-license notice, version pinning, offline bundling and empirical device QA. Existing V0.7.2 remains the rollback baseline until V0.8.0 is successfully compiled and tested on Windows/Android.
