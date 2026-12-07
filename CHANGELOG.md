# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-07

### Added

- Snowman-to-snowman sphere collision volumes with mass-weighted separation:
  grounded snowmen stand shoulder-to-shoulder, falling ones slide off, and
  neighbouring towers bump and tilt instead of clipping through each other.
- Castle bridges ("堆城堡"): hold Ctrl or Alt while dropping a snowman between
  two standing snowmen to cradle it in the saddle and build multi-row
  pyramids; supports re-sync when the pillars move and collapse naturally.

## [0.1.0] - 2026-12-07

First public release of **Western Frost Eastern Drift** as the `dsh-frost-snow`
plugin package.

### Added

- Light (细雪) and heavy (大雪) snowfall modes on a single `shell.overlay`
  canvas, scaled to the viewport area (68–155 and 210–430 flakes).
- Physically accumulated snow on the composer's `[data-composer-card]` outline:
  collision deposit, 4 px buckets, angle-of-repose relaxation, 16.5 px cap,
  typing-driven melt with popping specks, and an Enter melt pulse.
- Independently generated hoarfrost in all four composer corners, reacting to
  snow coverage and temperature.
- Snowballs: rub the snow ridge to roll one, throw on release, gravity and
  rolling friction, fall-off-screen behaviour, 20-ball cap.
- Two-tier and three-tier snowmen (0.42–0.88 radius ratio) with a top hat and
  four random scarf palettes.
- Snowman stacking with forward-kinematics joint coupling, damped-spring sway,
  and a natural lean-topple for towers that get too tall (6+).
- Composer snowflake button (left-click mode toggle, right-click pause), a
  General settings card, and a plugin-detail control card.
- Dark/light theme adaptation through `--dsw-*` tokens, `prefers-reduced-motion`
  support, and `visibilitychange` suspension.
- `docs/DETAIL.md` / `docs/DETAIL.zh.md` feature image and a validation script
  (`npm test`) for manifest, asset and module-id consistency.
- Chinese and English runtime dictionaries for the composer pill and the settings
  card, following the DSH Language setting.
