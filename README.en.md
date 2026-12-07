<div align="center">

# ❄️ Western Frost Eastern Drift

**DSH Plugin** · A winter micro-migration for the DeepSeek Harness composer

<sub><a href="README.md">中文</a> · English</sub>

[![License: MIT](https://img.shields.io/badge/license-MIT-4c8fd0.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-plugin-9db8d2.svg)](https://github.com/hamster4477/western-frost-eastern-drift)
[![Version](https://img.shields.io/badge/version-0.2.0-b9cfe4.svg)](CHANGELOG.md)

> *"Chinese learning as the body, Western frost as the application."*
> A cyber-era "Westward learning, eastward drift" that happens right above the prompt box.

</div>

<p align="center">
  <img src="docs/preview.svg" alt="Snow drifting above the composer, a snow pile along its top edge, and a two-tier snowman wearing a scarf and top hat" width="640">
</p>

<p align="center"><sub>Illustration of the effect (<code>docs/preview.svg</code>).</sub></p>

**One-line install:**

```bash
dsh plugin --profile desktop add https://github.com/hamster4477/western-frost-eastern-drift/releases/download/v0.2.0/dsh-frost-snow-0.2.0.tgz
```

Prefer the UI: DSH → **Settings → Plugins → Add plugin** → pick this repository, or paste the package name `dsh-frost-snow`. Requires DSH **0.2.2-rc.5+**.

<p align="center">
  <a href="#install">🚀 Install</a> ·
  <a href="#about">📜 Name</a> ·
  <a href="#features">✨ Features</a> ·
  <a href="#config">⚙️ Config</a> ·
  <a href="#limits">📊 Limits</a> ·
  <a href="#faq">❓ FAQ</a> ·
  <a href="#credits">🙏 Credits</a> ·
  <a href="#version">🗂 Version</a>
</p>

Light and heavy snowfall, a pile that really builds up on the composer's top edge and melts as you type, snowballs you can roll with the pointer, two- and three-tier snowmen, and snowman stacking. Everything renders locally on canvas: no network, no session data.

<a id="about"></a>

## 📜 What's in the name?

The name is a pun on 西学东渐 — “Western learning spreading east”. Here, frost spreads east:

- **West (the reference)**: Google's front-end restraint in micro-interactions and ambience — slow snow, thin frost, no full-screen blizzard widget.
- **East (the graft)**: non-invasive integration into DSH; no core settings touched, no inference resources taken, just one `<canvas>` in `shell.overlay`.
- **Snow dust**: multi-depth flakes on their own canvas, each with its own radius, alpha, phase and sinusoidal drift; light mode keeps roughly **68–155 flakes** by viewport area.
- **Frost gradient**: the snow on the composer's top edge is not a texture — it is **pixel-by-pixel accumulation**, settling at the angle of repose, melting as you type, with independent hoarfrost in each corner.

<a id="install"></a>

## 🚀 Install

### CLI (recommended)

```bash
dsh plugin --profile desktop add https://github.com/hamster4477/western-frost-eastern-drift/releases/download/v0.2.0/dsh-frost-snow-0.2.0.tgz
```

Replace `desktop` with your profile (Web usually uses `web`). The command installs the package and selects its bundle; **Plugins** should then list **Western Frost Eastern Drift**.

### Local checkout (for development)

1. `git clone https://github.com/hamster4477/western-frost-eastern-drift.git`
2. Open DSH → **Settings → Plugins → Add plugin** and pick the repository root.
3. Enable **Western Frost Eastern Drift**. No restart needed; the snowflake button appears next to the composer.

A local directory is linked, not copied: edit `client.js`, refresh the page, and the change is live.

### Offline tarball

Download `dsh-frost-snow-0.2.0.tgz` from [Releases](https://github.com/hamster4477/western-frost-eastern-drift/releases), then:

```bash
dsh plugin --profile desktop add "file:/absolute/path/dsh-frost-snow-0.2.0.tgz"
```

Windows example: `"file:F:\Downloads\dsh-frost-snow-0.2.0.tgz"`.

<a id="features"></a>

## ✨ Features &amp; interactions

### Two snowfall modes

| Mode | Snowflakes on screen | Depth layers | Best for |
| --- | --- | --- | --- |
| **Light** (default) | ~68–155, scaled by viewport area | 2 (distant dust + mid-ground soft flakes) | Everyday coding and diff reading |
| **Heavy** | ~210–430 | 3 (+ near-field rotating snow crystals) | Watching it snow, or filling the composer fast |
| **Off** | 0 | — | Focus mode |

### Accumulated snow

- Flakes collide with `[data-composer-card]` and settle with mass conservation: 4 px buckets plus an angle-of-repose (0.42) relaxation, capped at 16.5 px.
- The pile follows the composer's rounded outline as the layout moves or scales.
- Typing thaws the pile and frost slightly and pops white specks; pressing Enter gives a larger melt pulse.
- Each of the four corners grows its own hoarfrost — layered haze, ice-needle cracks and feathery rosettes, never mirrored.

### Snow you can play with

| Action | Result |
| --- | --- |
| Press and rub sideways on the snow ridge | Rolls a snowball that grows with distance (max radius 20.5 px) |
| Release | A gentle throw; gravity and friction can roll it off the screen |
| Drop a small ball onto a bigger one (ratio 0.42–0.88) | A **two-tier snowman** |
| Add a third, smaller ball (or place the two-tier on a bigger base) | A **three-tier snowman** with a top hat and a randomly coloured scarf |
| Drag one snowman onto another's head | **Snowman stacking** with joint coupling and damped-spring sway |
| Hold Ctrl / Alt and drop a snowman between two others | Bridges them into a **castle saddle** for multi-row pyramid building |
| Snowmen near or above each other | Have **collision volumes**: shoulder-to-shoulder separation, and falling snowmen slide off |
| Stack too tall or top-heavy | It never vanishes: it leans, rotates and tumbles off the screen |
| Double-click a snowman | Melts into snow dust |

### Restraint & privacy

- The overlay canvas sets `pointer-events: none` and never blocks clicks, selection or dragging.
- `visibilitychange` stops `requestAnimationFrame` in a background tab; `prefers-reduced-motion` freezes the flakes.
- No network requests, no telemetry, no session data. The only persistence is the appearance preference in `localStorage`.

<a id="config"></a>

<details>
<summary>Full configuration and project layout</summary>

### Configuration

| Setting | Where | Values |
| --- | --- | --- |
| Snowfall mode | Snowflake button at the composer / settings card | Off · Light · Heavy |
| Composer frost | Settings → General → 细雪冻渐 / plugin details | On / off |
| Winter months only | Same | Snow only Dec–Feb; otherwise treated as off |
| Clear snow and snowmen | Same | Removes the current pile and snowmen |
| Appearance preference | Browser `localStorage` | Key `dsh.xixue-dongjian.v1`, shape below |

```json
{ "mode": "light", "lastActive": "light", "frost": true, "seasonalOnly": false }
```

### Project layout

```text
western-frost-eastern-drift/
├─ client.js            # the whole browser implementation (canvas, physics, UI)
├─ index.js             # host entry; only exists to mount a plugin row
├─ cordis.patch.yml     # bundle patch inserting the dsh-frost-snow row
├─ package.json         # manifest with dsh.bundle / dsh.client
├─ icon.svg             # plugin icon
├─ locale/              # list/detail titles, descriptions and detail doc paths
├─ docs/                # DETAIL.md (detail image) and preview.svg
└─ scripts/validate.mjs # npm test: manifest, assets, syntax, id and dictionary parity
```

### Build and check

**There is no build step.** `client.js` is the browser module itself: it registers a lazy factory through `window.__ModuleLoader__.load({ id, factory })`, and `require('react')` comes from the host module table. Edit and refresh (or let HMR reload it).

UI copy lives in the `STRINGS.zh` / `STRINGS.en` dictionaries at the top of `client.js`; `npm test` checks that both dictionaries share the same keys and that every key a component references exists.

```bash
npm test
```

### Code map

| Section | Contents |
| --- | --- |
| persistent reactive state | preference storage, store, `useStore` |
| math & noise helpers | winter window, theme detection, damping and noise |
| offscreen snow sprites | pre-rendered flake sprites |
| hoarfrost generator | corner crystals and ice-needle cracks |
| composer card geometry tracking | rounded `[data-composer-card]` outline |
| physical constants | pile and rigid-body parameters |
| Forward-Kinematics snowman geometry | snowman joints in world space |
| snowball / snowman / toppling | merging, stacking, toppling |
| pointer interaction | rubbing, throwing, hit testing |
| typing-driven melt | thaw and popping specks |
| rendering | frost, pile, snowballs, snowmen |
| main animation loop | physics step and drawing |
| DSH UI controls / styles | native-looking controls and `--dsw-*` styles |
| apply | slot and dictionary registration with cleanup |

</details>

<a id="limits"></a>

<details>
<summary>📊 Limits and known issues</summary>

| Item | Value |
| --- | --- |
| Light particles | 68–155 (viewport-scaled) |
| Heavy particles | 210–430 |
| Max pile height | 16.5 CSS px |
| Max snowballs | 20 |
| Device pixel ratio | ≤ 2 |
| Render layers | One full-screen canvas plus offscreen sprites |
| Background behaviour | `requestAnimationFrame` paused via `visibilitychange` |

It **does not** modify your draft, read conversation text, make network requests, or change DSH configuration or session data.

**Known limitations**

- UI copy ships in Chinese and English and follows the DSH Language setting; other languages fall back to English.
- Only verified on the Chromium-based DSH Desktop and Web builds. Firefox/Safari should work in principle but are untested.
- Heavy mode can drop frames on low-end integrated graphics; switch to Light or Off.

</details>

<a id="faq"></a>

<details>
<summary>❓ FAQ</summary>

**No snow?**
Check that the plugin is enabled, the button doesn't read Snow off, "winter months only" isn't on outside Dec–Feb, and the OS "reduce motion" setting isn't freezing the flakes (expected behaviour).

**No pile on the composer?**
Flakes must actually land on the composer's top edge. Heavy mode fills it much faster; also check that composer frost is enabled.

**Will it interfere with IME input?**
No. It never intercepts keyboard events, never calls `preventDefault`, and never touches the draft; it only observes `input`/`keydown` inside the composer to trigger melting.

**How do I remove it completely?**
Disable or remove the plugin in Plugins, then delete `dsh.xixue-dongjian.v1` from `localStorage`.

</details>

<a id="version"></a>

<details>
<summary>🗂 Version</summary>

- Current version **0.2.0**, the first public release; see [CHANGELOG.md](CHANGELOG.md).

</details>

<a id="credits"></a>

## 🙏 Credits

- Inspired by Google Antigravity's **Frost & Snow Dust**, and by the product instinct that ambience can stay restrained.
- Thanks to **DeepSeek Harness** for the `shell.overlay`, `conversation.input.right`, `settings.general.item` and `plugins.detail.section` extension points.
- Thanks to everyone who looks up from a finished agent run and watches the snow for a moment.

## 📄 License

[MIT](LICENSE) © 2026 Western Frost Eastern Drift contributors

> Google Antigravity and DeepSeek / DeepSeek Harness are trademarks of their respective owners. This is a community project, not affiliated with Google or DeepSeek.
