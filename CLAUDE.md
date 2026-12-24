# Editable FreeAppStore starter

This source is app-owned after scaffolding. Keep existing screens, layouts and data.
The SDK Shell is the supported default; a custom accessible frame is supported.
Navigate with the Shell nav: one icon + word NavItem per primary screen. For 3-5
primary screens set Shell navPlacement="bottom": phones and tablets (below 1024px)
get a bottom tab bar and PageHeader titles hide visually; the topbar keeps the actions. The app's name shows only in the 16px bottom bar.
Mobile-first: the topbar is the only bar at the top. Put screen actions (new, edit,
export, back) in Shell headerActions as 44px icon buttons with aria-label; don't
resize or override the frame. No second row, logo strip or action bar under it.
Content starts right under the topbar: no big decorative screen title; keep a
visually hidden h1.
Apps are account-less by default: the topbar shows only a settings icon that opens
Settings (your preferences, Appearance, Install, About). Declare preferences with
Shell's settings prop and read them with useSetting(key); they are saved on the device.
Add signIn to Shell only when a feature needs an account: it adds Settings > Account.
Keep a reachable Settings page, shared theme/text preferences,
keyboard navigation, visible focus, loading/error feedback and page zoom.
Follow the UI rules (docs/ui-rules.md). The ones most often broken: no sideways
scroll from 320px at Huge text; dvh/svh, never 100vh; a bottom bar pads the safe area
once and content scrolls clear of it; touch targets 44px (24px minimum with a mouse);
inputs use a 16px font; the keyboard never hides the focused field. Run fas screencheck.
Public screens stay public; gate private features at their data boundary.
Share the existing SDK/Auth instance with Shell, Settings and connected features.

Choose device-local, private-account, public-shared or room storage for the feature.
Never treat collections or room broadcasts as private storage. Do not ask end users
for developer API keys: the SDK proxy supports server-side key injection.
No payments, ads or direct trackers. Preserve SDK Tailwind @source and @theme wiring.

Use fas add <capability> --dry-run for infrastructure changes. Resolve reported
package prerequisites before applying; root recipe imports need a root SDK dependency.
Keep edited capability files and review conflicts rather than overwriting them.
Keep one PWA controller and register busy guards for unsaved work and capture.

Before reporting completion, typecheck and build; exercise a real user flow,
including sequential keyboard typing (not only programmatic fill), associated
labels, save + reload, validation failures, and settings icon/Settings return navigation.
Check the browser favicon separately from the PWA manifest/install icon.
Dev/build generates raster icons from the app-owned SVG using web/pwa-assets.config.ts.
Keep custom artwork, HTML and manifest paths consistent; prebuilt custom icons are supported.
Remove the generated-asset .gitignore entries if adopting prebuilt icons at those paths.
Settings is a separate route: keep drafts/reading position in app-owned route state and
pause playback or capture in effect cleanup. A PWA busy guard only guards updates.
Use available browser tooling; state explicitly when runtime checks were not run.
UI rules:
https://github.com/freeappstore-online/platform/blob/main/docs/ui-rules.md
Practical review guide:
https://github.com/freeappstore-online/platform/blob/main/docs/app-verification.md
Optional editable form/dialog example:
https://github.com/freeappstore-online/platform/blob/main/docs/ui.md#editable-forms

Canonical source and guidance:
https://github.com/freeappstore-online/platform/blob/main/docs/composable-starter-contract.md
https://github.com/freeappstore-online/platform/blob/main/docs/starter-release.md
https://github.com/freeappstore-online/platform/blob/main/CONTRIBUTING.md#updating-the-external-app-starter-repositories

# Buddha Altar

A quiet Buddhist altar for a phone: choose how the Buddha is shown, make offerings,
chant along with real recordings, turn a prayer wheel, move mala beads, sit with a
timer, read a daily saying. Everything is saved on the device (`web/src/lib/altar.ts`);
there are no accounts.

Respect comes first; this is for people who practise.
- No scores, streaks, merit counts, rankings, ads or paid offerings.
- The Buddha is the highest thing in the picture. Offerings stand below him, and
  nothing is ever drawn over his face.
- Options in `data/buddha.ts` are forms the traditions use. Add no novelty ones.
- Traditions differ. Say which one a verse or custom belongs to.

No screen scrolls the page. `Stage` gives the picture the height the controls leave;
`Pages` turns long text a page at a time by measured height. Check new screens at phone
sizes and at Huge text.

The app updates itself when opened (`fas-capabilities/pwa.ts`), but never while someone
is chanting or sitting: `setBusy` in `lib/rest.ts`.

Sayings (`data/sayings.ts`) are word for word. Many "Buddha quotes" online are in no
scripture, so add one only after reading it in the named translation:
- Dhammapada, F. Max Muller, 1881: Project Gutenberg eBook 2017.
- Sutta-Nipata, V. Fausboll, 1881: Sacred Books of the East 10,
  archive.sacred-texts.com/bud/sbe10.

Chants (`data/prayers.ts`, screen `Prayers.tsx`): the originals are traditional. The
English is this app's own, except where a chant has a `credit` and in the Metta Sutta in
English (Fausboll). Leave out practices that need an initiation. They were read in:
- Pali with a `credit`: A Chanting Guide, dhammatalks.org (CC BY-NC 4.0). Other Pali:
  Spirit Rock chant sheets, Pittsburgh Buddhist Center Vandana book.
- Heart Sutra: D. K. Jordan, UCSD (Chinese, pinyin); Village Zendo and Sogenji sutra books
  (Japanese reading). Its mantra in Sanskrit, Korean and Vietnamese: Wikipedia.
- Great Compassion Mantra (Nilakantha Dharani), Four Great Vows, Nianfo, Namu Myoho Renge
  Kyo, Om mani padme hum: Wikipedia.
- Other Japanese: Soto texts at terebess.hu, Village Zendo. Other Chinese:
  thedailyenlightenment.com, purelanders.com.
- Tibetan: lotsawahouse.org, yowangdu.com.

Recordings (`data/recordings.ts`) are real people chanting, streamed from the page that
publishes them, so they need the internet. Add one only after reading its licence on its
own page and matching its words to the chant; it is credited beside the words. Never pass
a computer voice off as chanting.

Pictures are drawn in code (`art/`); a `Wide` strip holds one colour only. Bells, beats
and music are calculated in `lib/samples.ts`. Sound starts only from a tap.
