<div align="center">

# ❄️ Western Frost Eastern Drift

**A winter micro-migration for the DeepSeek Harness composer**

**中文名:** 细雪冻渐 · **npm:** `dsh-frost-snow`

[![License: MIT](https://img.shields.io/badge/license-MIT-4c8fd0.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-plugin-9db8d2.svg)](https://github.com/hamster4477/western-frost-eastern-drift)
[![Version](https://img.shields.io/badge/version-1.0.0-b9cfe4.svg)](CHANGELOG.md)

> *"Chinese learning as the body, Western frost as the application."*
> A cyber-era "Westward learning, eastward drift" that happens right above the prompt box.

</div>

Google Antigravity quietly dusted its input box with a winter-limited "Frost & Snow Dust". So that **DeepSeek Harness (DSH)** users staring at a terminal at midnight while an agent runs don't miss the romance, this plugin brings the same idea across ecosystems — with a restrained, canvas-only take on seasonal ambience.

<p align="center">
  <img src="docs/preview.svg" alt="Snow drifting above the composer, a snow pile along its top edge, and a two-tier snowman wearing a scarf and top hat" width="640">
</p>

<p align="center"><sub>Hand-drawn illustration (<code>docs/preview.svg</code>), not a screenshot. Enable the plugin to see the real thing.</sub></p>

<p align="center">
  <a href="#install"><b>🚀 Install</b></a> ·
  <a href="#features">✨ Features</a> ·
  <a href="#usage">🕹️ Usage</a> ·
  <a href="#limits">📊 Limits</a> ·
  <a href="#faq">❓ FAQ</a> ·
  <a href="#development">🛠️ Development</a> ·
  <a href="#credits">🙏 Credits</a> ·
  <a href="#license">📄 License</a>
</p>

---

<a id="features"></a>

## ✨ Features

### Two snowfall modes

| Mode | Snowflakes on screen | Depth layers | Best for |
| --- | --- | --- | --- |
| **Light** (default) | ~68–155, scaled by viewport area | 2 (distant dust + mid-ground soft flakes) | Everyday coding and diff reading |
| **Heavy** | ~210–430 | 3 (+ near-field rotating snow crystals) | Watching it snow, or filling the composer fast |
| **Off** | 0 | — | Focus mode |

### Accumulated snow, not a texture

- Flakes collide with `[data-composer-card]` and settle with mass conservation: 4 px buckets plus an angle-of-repose (0.42) relaxation, capped at 16.5 px.
- The pile follows the composer's rounded outline as the layout moves or scales between the new-session home and an active conversation.
- Typing thaws the pile and frost slightly and pops white specks; pressing Enter gives a larger melt pulse.
- Each of the four corners grows its own hoarfrost — layered frost haze, high-resolution ice-needle cracks, feathery rosettes and fine crystals, never mirrored.

### Snow you can play with

| Action | Result |
| --- | --- |
| Press and rub sideways on the snow ridge | Rolls a snowball that grows with distance (max radius 20.5 px) |
| Release | A gentle throw; gravity, spin and friction can roll it off the screen |
| Drop a small ball onto a bigger one (ratio 0.42–0.88) | A **two-tier snowman** |
| Add a third, smaller ball (or place the two-tier on a bigger base) | A **three-tier snowman** with a top hat and a randomly coloured scarf |
| Drag one snowman onto another's head | **Snowman stacking** with joint coupling and damped-spring sway |
| Stack too tall or top-heavy | It never vanishes: it leans, rotates and tumbles off the screen |
| Double-click a snowman | Melts into snow dust |

### Restraint and performance

- The overlay canvas sets `pointer-events: none` and never blocks clicks, selection or dragging. Snowman hit-testing listens on `window` and only reacts when you actually touch snow.
- `visibilitychange` stops `requestAnimationFrame` in a background tab and resets the clock on return — no time jump.
- Honours `prefers-reduced-motion: reduce`: flakes stop drifting and the scene stays still.
- Device pixel ratio capped at 2, flakes drawn from offscreen sprites, at most 20 snowballs — the GPU stays available for inference.

### Native look

- The snowflake button on the right of the composer uses DSH's sizing, type scale and `--dsw-*` design tokens.
- Light and dark themes are both handled: cool white flakes and pale ice rims in dark mode, low-saturation crystals in light mode so nothing disappears into white.

### Privacy

No network requests, no session data read or uploaded, nothing written into the session log. The only persistence is the appearance preference in `localStorage`:

```json
{ "mode": "light", "lastActive": "light", "frost": true, "seasonalOnly": false }
```

Key: `dsh.xixue-dongjian.v1`.

<a id="install"></a>

## 🚀 Install

**Requires** a DSH build that provides the `shell.overlay`, `conversation.input.right`, `settings.general.item` and `plugins.detail.section` slots. Verified on **0.2.2-rc.5** (Desktop and Web).

### From a local checkout (recommended for development)

1. `git clone https://github.com/hamster4477/western-frost-eastern-drift.git`
2. Open DSH → **Settings → Plugins → Add plugin** and pick the repository root.
3. Enable **Western Frost Eastern Drift** in the Plugins list. No restart needed; the snowflake button appears next to the composer.

A local directory is linked, not copied: edit `client.js`, refresh the page, and the change is live.

### From npm (once published)

Use the package name in **Add plugin**:

```text
dsh-frost-snow
```

<a id="usage"></a>

## 🕹️ Usage

- **Snowflake button at the right of the composer**: left-click toggles light ↔ heavy; right-click pauses/resumes. The label shows Light snow, Heavy snow or Snow off.
- **Settings → General → Western Frost Eastern Drift**: full card — off / light / heavy, the composer-frost switch, "winter months only" (Dec–Feb), and "clear snow and snowmen".
- **Plugins → Western Frost Eastern Drift details**: the same card; changes apply and persist immediately.

> Tip: switch to Heavy, leave the composer near the bottom of the screen for ten seconds or so, then rub the ridge to start rolling snowballs.

<a id="limits"></a>

## 📊 Limits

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

<a id="faq"></a>

## ❓ FAQ

**No snow?**
Check that the plugin is enabled, the button doesn't read Snow off, "winter months only" isn't on outside Dec–Feb, and the OS "reduce motion" setting isn't freezing the flakes (expected behaviour).

**No pile on the composer?**
Flakes must actually land on the composer's top edge. Heavy mode fills it much faster; also check that composer frost is enabled.

**Will it interfere with IME input?**
No. It never intercepts keyboard events, never calls `preventDefault`, and never touches the draft; it only observes `input`/`keydown` inside the composer to trigger melting.

**How do I remove it completely?**
Disable or remove the plugin in Plugins, then delete `dsh.xixue-dongjian.v1` from `localStorage`.

<a id="development"></a>

## 🛠️ Development

```text
western-frost-eastern-drift/
├─ client.js            # the whole browser implementation (canvas, physics, UI)
├─ index.js             # host entry; only exists to mount a plugin row
├─ cordis.patch.yml     # bundle patch inserting the dsh-frost-snow row
├─ package.json         # manifest with dsh.bundle / dsh.client
├─ icon.svg             # plugin icon
├─ locale/              # list/detail titles, descriptions and detail doc paths
├─ docs/                # DETAIL.md (detail image) and preview.svg
└─ scripts/validate.mjs # npm test: manifest, assets, syntax, id consistency
```

**There is no build step.** `client.js` is the browser module itself: it registers a lazy factory through `window.__ModuleLoader__.load({ id, factory })`, and `require('react')` comes from the host module table. Edit and refresh (or let HMR reload it).

UI copy lives in the `STRINGS.zh` / `STRINGS.en` dictionaries at the top of `client.js`; `npm test` checks that both dictionaries share the same keys and that every key a component references exists.

```bash
npm test
```

The check verifies that the package name matches in `package.json`, `cordis.patch.yml` and `client.js`, that locales and detail documents exist, that the icon and images stay within size limits, and that `index.js` / `client.js` parse.

**Code map** (matching the section comments in `client.js`): reactive store → math helpers → offscreen sprites → hoarfrost generator → composer geometry → physics constants → snowman forward kinematics → snowball/snowman/toppling → pointer interaction → typing melt → rendering → main loop → DSH controls/styles → slot registration.

<a id="credits"></a>

## 🙏 Credits

- Inspired by Google Antigravity's **Frost & Snow Dust**, and by the product instinct that ambience can stay restrained.
- Thanks to **DeepSeek Harness** for the non-invasive extension points.
- Thanks to everyone who looks up from a finished agent run and watches the snow for a moment.

<a id="license"></a>

## 📄 License

[MIT](LICENSE) © 2026 Western Frost Eastern Drift contributors

> Google Antigravity and DeepSeek / DeepSeek Harness are trademarks of their respective owners. This is a community project, not affiliated with Google or DeepSeek.

---

<p align="center"><a href="README.md">中文</a> · English</p>
