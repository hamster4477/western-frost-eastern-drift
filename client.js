/*
 * Western Frost Eastern Drift (细雪冻渐) — DeepSeek Harness Client Plugin
 *
 * Faithful Antigravity-inspired winter snowfall & progressive composer freezing:
 *   - 100% pure physical snow accumulation: every pixel of snow on the composer
 *     comes from falling snowflakes colliding with `[data-composer-card]`,
 *     settling via mass-conserving angle-of-repose relaxation.
 *   - Interactive Snowballs, 2-Tier & 3-Tier Snowmen, and Snowman Stacking ("叠罗汉"):
 *     * Rub along the snow ridge to smoothly scoop & roll a controllable snowball.
 *     * Stack small on big -> 2-tier snowman; add a 3rd smaller ball (or place
 *       onto a bigger base ball) -> classic 3-tier snowman with winter top hat.
 *     * Stack snowmen on snowmen ("叠罗汉") with exact forward-kinematics joint
 *       coupling & silky damped spring-pendulum sway.
 *     * Tall or top-heavy snowman towers never silently vanish — they smoothly
 *       lean past their balance point, topple over with spin, and tumble off
 *       the bottom of the screen!
 */
window.__ModuleLoader__.load({
  id: 'dsh-frost-snow',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PLUGIN_ID = 'dsh-frost-snow';
    // Legacy storage key: kept so saved preferences survive package renames.
    const STORAGE_KEY = 'dsh.xixue-dongjian.v1';
    const LOCALE_NS = 'dsh-frost-snow';

    // Runtime UI copy, registered into the client locale service so the
    // composer pill and the settings card follow the app language.
    const STRINGS = {
      zh: {
        'mode.off': '关闭',
        'mode.light': '小雪 · 细雪',
        'mode.heavy': '大雪 · 漫雪',
        'toggle.off': '停雪',
        'toggle.light': '细雪',
        'toggle.heavy': '大雪',
        'toggle.title.off': '细雪冻渐：已暂停飘雪 · 左键恢复',
        'toggle.title.light': '细雪冻渐：当前细雪（反重力风）· 左键切换大雪 · 右键暂停 · 搓雪球可堆两层/三层雪人及叠罗汉',
        'toggle.title.heavy': '细雪冻渐：当前大雪（全屏漫雪）· 左键切回细雪 · 右键暂停 · 搓雪球可堆两层/三层雪人及叠罗汉',
        'settings.title': '细雪冻渐',
        'settings.desc': '切换小雪或大雪；积雪由落雪物理累积并随打字缓融。在积雪上揉搓可搓雪球，支持两层/三层礼帽雪人、雪人叠罗汉与雪堡桥；雪人之间有碰撞体积，会并排让位、互相挤开。',
        'settings.intensity': '降雪强度',
        'frost.on': '对话框冰冻：已开启',
        'frost.off': '对话框冰冻：已关闭',
        'season.on': '仅冬季生效（12–2月）',
        'season.off': '全年随时生效',
        'reset': '清空积雪与雪人',
      },
      en: {
        'mode.off': 'Off',
        'mode.light': 'Light · Snow dust',
        'mode.heavy': 'Heavy · Snowfall',
        'toggle.off': 'Snow off',
        'toggle.light': 'Light snow',
        'toggle.heavy': 'Heavy snow',
        'toggle.title.off': 'Western Frost Eastern Drift: snowfall paused · left-click to resume',
        'toggle.title.light': 'Western Frost Eastern Drift: light snow (Antigravity style) · left-click for heavy snow · right-click to pause · rub the snow to roll snowballs and build two/three-tier snowmen',
        'toggle.title.heavy': 'Western Frost Eastern Drift: heavy snow (full screen) · left-click for light snow · right-click to pause · rub the snow to roll snowballs and build two/three-tier snowmen',
        'settings.title': 'Western Frost Eastern Drift',
        'settings.desc': 'Switch between light and heavy snow. The pile builds up from real falling snow and melts as you type. Rub the snow to roll snowballs, build two- or three-tier snowmen with top hats, stack them, and bridge two snowmen into a castle; snowmen now collide, so they stand shoulder-to-shoulder and push each other aside.',
        'settings.intensity': 'Snowfall intensity',
        'frost.on': 'Composer frost: on',
        'frost.off': 'Composer frost: off',
        'season.on': 'Winter months only (Dec–Feb)',
        'season.off': 'All year round',
        'reset': 'Clear snow and snowmen',
      },
    };

    // ---- persistent reactive state -----------------------------------------
    const DEFAULT_PREFS = {
      mode: 'light',        // 'light' (小雪/细雪) | 'heavy' (大雪) | 'off'
      lastActive: 'light',
      frost: true,          // 对话框冰冻（冻渐）开关
      seasonalOnly: false,  // 可选：仅冬季窗口生效
      resetSeq: 0,
    };

    function loadPrefs() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_PREFS };
        const parsed = JSON.parse(raw);
        const mode = parsed.mode === 'heavy' || parsed.mode === 'off' ? parsed.mode : 'light';
        const lastActive = parsed.lastActive === 'heavy' ? 'heavy' : 'light';
        return {
          mode,
          lastActive: mode === 'off' ? lastActive : mode,
          frost: parsed.frost !== false,
          seasonalOnly: parsed.seasonalOnly === true,
          resetSeq: 0,
        };
      } catch {
        return { ...DEFAULT_PREFS };
      }
    }

    function savePrefs(prefs) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          mode: prefs.mode,
          lastActive: prefs.lastActive,
          frost: prefs.frost,
          seasonalOnly: prefs.seasonalOnly,
        }));
      } catch {
        // ignore storage errors
      }
    }

    function createStore() {
      let state = loadPrefs();
      const listeners = new Set();

      function emit() {
        for (const fn of listeners) {
          try { fn(state); } catch {}
        }
      }

      return {
        get() { return state; },
        subscribe(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
        setMode(mode) {
          if (mode !== 'light' && mode !== 'heavy' && mode !== 'off') return;
          const nextLast = mode === 'off' ? state.lastActive : mode;
          state = { ...state, mode, lastActive: nextLast };
          savePrefs(state);
          emit();
        },
        toggleSnowMode() {
          if (state.mode === 'off') {
            this.setMode(state.lastActive || 'light');
          } else {
            this.setMode(state.mode === 'light' ? 'heavy' : 'light');
          }
        },
        togglePower() {
          if (state.mode === 'off') {
            this.setMode(state.lastActive || 'light');
          } else {
            this.setMode('off');
          }
        },
        setFrost(frost) {
          state = { ...state, frost: Boolean(frost) };
          savePrefs(state);
          emit();
        },
        setSeasonalOnly(seasonalOnly) {
          state = { ...state, seasonalOnly: Boolean(seasonalOnly) };
          savePrefs(state);
          emit();
        },
        resetFrost() {
          state = { ...state, resetSeq: state.resetSeq + 1 };
          emit();
        },
      };
    }

    function useStore(store) {
      const [snap, setSnap] = React.useState(() => store.get());
      React.useEffect(() => {
        setSnap(store.get());
        return store.subscribe(setSnap);
      }, [store]);
      return snap;
    }

    // ---- math & noise helpers ----------------------------------------------
    function isWinterWindow(now) {
      const m = now.getMonth() + 1;
      return m === 12 || m === 1 || m === 2;
    }

    function isDarkTheme() {
      return typeof document !== 'undefined' &&
        document.body !== null &&
        document.body.hasAttribute('data-ds-dark-theme');
    }

    function prefersReducedMotion() {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch {
        return false;
      }
    }

    function clamp(v, lo, hi) {
      return v < lo ? lo : v > hi ? hi : v;
    }

    function smoothstep(edge0, edge1, x) {
      const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
      return t * t * (3 - 2 * t);
    }

    function mulberry32(seed) {
      let a = seed >>> 0;
      return function rand() {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function hash2(ix, iy, seed) {
      let n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }

    function valueNoise2D(x, y, seed) {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const fx = x - ix;
      const fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx);
      const uy = fy * fy * (3 - 2 * fy);
      const a = hash2(ix, iy, seed);
      const b = hash2(ix + 1, iy, seed);
      const c = hash2(ix, iy + 1, seed);
      const d = hash2(ix + 1, iy + 1, seed);
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    }

    function fbm2D(x, y, seed) {
      return (
        valueNoise2D(x, y, seed) * 0.56 +
        valueNoise2D(x * 2.13 + 11.7, y * 2.13 + 5.3, seed + 101) * 0.30 +
        valueNoise2D(x * 4.41 + 29.1, y * 4.41 + 17.9, seed + 211) * 0.14
      );
    }

    // ---- offscreen snow sprites --------------------------------------------
    function makeCrispFlakeSprite(dark) {
      const size = 24;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      const cx = size / 2;
      const grad = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
      if (dark) {
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.45, 'rgba(244, 249, 255, 0.96)');
        grad.addColorStop(0.72, 'rgba(218, 232, 246, 0.35)');
        grad.addColorStop(1, 'rgba(200, 220, 240, 0)');
      } else {
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.42, 'rgba(214, 232, 250, 0.94)');
        grad.addColorStop(0.75, 'rgba(134, 178, 220, 0.42)');
        grad.addColorStop(1, 'rgba(120, 168, 214, 0)');
      }
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return c;
    }

    function makeFineCrystalSprite(dark) {
      const size = 36;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      const cx = size / 2;
      g.save();
      g.translate(cx, cx);
      g.strokeStyle = dark ? 'rgba(246, 251, 255, 0.95)' : 'rgba(132, 174, 214, 0.92)';
      g.lineCap = 'round';
      for (let i = 0; i < 6; i += 1) {
        g.save();
        g.rotate((Math.PI / 3) * i);
        g.lineWidth = 1.05;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -12.5);
        g.stroke();

        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(0, -6.2);
        g.lineTo(-3.4, -8.5);
        g.moveTo(0, -6.2);
        g.lineTo(3.4, -8.5);
        g.moveTo(0, -9.8);
        g.lineTo(-2.1, -11.3);
        g.moveTo(0, -9.8);
        g.lineTo(2.1, -11.3);
        g.stroke();
        g.restore();
      }
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(0, 0, 1.4, 0, Math.PI * 2);
      g.fill();
      g.restore();
      return c;
    }

    // ---- airy, feathered 4-corner asymmetric hoarfrost generator -----------
    function makeCornerHoarfrost(dark, cfg) {
      const { w, h, seed, density, reachX, reachY } = cfg;
      const scale = 2;
      const pw = w * scale;
      const ph = h * scale;

      function createStage(stage) {
        const c = document.createElement('canvas');
        c.width = pw;
        c.height = ph;
        const g = c.getContext('2d');
        const rand = mulberry32(seed + stage * 7919);

        const img = g.createImageData(pw, ph);
        const data = img.data;
        const rx = (stage === 0 ? reachX * 0.54 : reachX) * scale;
        const ry = (stage === 0 ? reachY * 0.58 : reachY) * scale;
        const baseR = dark ? 232 : 118;
        const baseG = dark ? 242 : 158;
        const baseB = dark ? 252 : 198;

        for (let py = 0; py < ph; py += 1) {
          const ny = py / ry;
          if (ny > 1.2) continue;
          const borderFadeY = smoothstep(ph - 4, ph * 0.62, py);
          for (let px = 0; px < pw; px += 1) {
            const nx = px / rx;
            if (nx > 1.2) continue;
            const borderFadeX = smoothstep(pw - 4, pw * 0.62, px);
            const borderFade = borderFadeX * borderFadeY;
            if (borderFade <= 0.002) continue;

            const cornerDist = Math.hypot(nx * 0.92, ny * 0.96);
            const edgeBias = Math.min(nx * 1.4, ny * 1.6) * 0.28;
            const d = cornerDist * 0.80 + edgeBias;
            if (d > 1.12) continue;

            const n = fbm2D(px * 0.018, py * 0.018, seed + stage * 53);
            const nFine = valueNoise2D(px * 0.10, py * 0.10, seed + 409 + stage * 31);
            const falloff = smoothstep(1.02, 0.08, d + (n - 0.5) * 0.45) * borderFade;
            if (falloff <= 0.004) continue;

            const grain = hash2(px, py, seed + 911 + stage * 17);
            const veil = falloff * falloff * (stage === 0 ? 0.14 : 0.09) * (0.65 + 0.55 * nFine);
            let grit = 0;
            if (grain > 0.87) {
              grit = ((grain - 0.87) / 0.13) * falloff * (stage === 0 ? 0.48 : 0.36);
            } else if (grain > 0.72 && nFine > 0.52) {
              grit = ((grain - 0.72) / 0.28) * falloff * 0.12;
            }
            const rimBoost = (px < 8 || py < 8)
              ? smoothstep(8, 0, Math.min(px, py)) * falloff * 0.24
              : 0;

            const alpha = clamp((veil + grit + rimBoost) * density, 0, 0.76);
            if (alpha <= 0.003) continue;

            const idx = (py * pw + px) * 4;
            const hi = grit > 0.14 || rimBoost > 0.12 ? 1 : 0;
            data[idx] = hi ? 255 : baseR;
            data[idx + 1] = hi ? 255 : baseG;
            data[idx + 2] = hi ? 255 : baseB;
            data[idx + 3] = Math.round(alpha * 255);
          }
        }
        g.putImageData(img, 0, 0);

        g.save();
        g.scale(scale, scale);
        g.lineCap = 'round';

        const needleColor = (a) =>
          dark
            ? `rgba(236, 245, 253, ${clamp(a, 0, 0.85).toFixed(3)})`
            : `rgba(116, 158, 200, ${clamp(a * 0.88, 0, 0.82).toFixed(3)})`;
        const hiColor = (a) =>
          `rgba(255, 255, 255, ${clamp(a, 0, 0.90).toFixed(3)})`;

        function drawMicroNeedle(x0, y0, angle, len, lw, alpha, withCilia) {
          const x1 = x0 + Math.cos(angle) * len;
          const y1 = y0 + Math.sin(angle) * len;
          const grad = g.createLinearGradient(x0, y0, x1, y1);
          grad.addColorStop(0, needleColor(alpha));
          grad.addColorStop(0.5, needleColor(alpha * 0.68));
          grad.addColorStop(1, needleColor(0));

          g.strokeStyle = grad;
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(x0, y0);
          const mx = (x0 + x1) * 0.5 + (rand() - 0.5) * len * 0.05;
          const my = (y0 + y1) * 0.5 + (rand() - 0.5) * len * 0.05;
          g.quadraticCurveTo(mx, my, x1, y1);
          g.stroke();

          if (withCilia && len > 16) {
            const count = Math.floor(len / (3.8 + rand() * 2.4));
            g.strokeStyle = needleColor(alpha * 0.45);
            g.lineWidth = Math.max(0.24, lw * 0.55);
            g.beginPath();
            for (let k = 1; k < count; k += 1) {
              const t = k / count;
              const bx = x0 + (x1 - x0) * t;
              const by = y0 + (y1 - y0) * t;
              const taper = 1 - t * 0.78;
              const cl = (2.0 + rand() * 4.5) * taper;
              const spread = 0.85 + rand() * 0.28;
              if (rand() < 0.72) {
                g.moveTo(bx, by);
                g.lineTo(bx + Math.cos(angle - spread) * cl, by + Math.sin(angle - spread) * cl);
              }
              if (rand() < 0.72) {
                g.moveTo(bx, by);
                g.lineTo(bx + Math.cos(angle + spread) * cl, by + Math.sin(angle + spread) * cl);
              }
            }
            g.stroke();
          }
        }

        const primaryCount = Math.round((stage === 0 ? 44 : 78) * density);
        for (let i = 0; i < primaryCount; i += 1) {
          const fromTop = rand() < 0.56;
          const tEdge = Math.pow(rand(), 1.55);
          const x0 = fromTop ? tEdge * reachX * (stage === 0 ? 0.56 : 0.88) : rand() * 3;
          const y0 = fromTop ? rand() * 3 : tEdge * reachY * (stage === 0 ? 0.56 : 0.86);

          const baseAng = fromTop
            ? (0.30 + rand() * 1.65)
            : (-0.22 + rand() * 1.42);
          const snapped = Math.round(baseAng / (Math.PI / 6)) * (Math.PI / 6);
          const ang = snapped * 0.42 + baseAng * 0.58 + (rand() - 0.5) * 0.18;

          const maxLen = (1 - tEdge * 0.58) * (stage === 0 ? 38 : 82);
          const len = (8 + rand() * maxLen) * (0.68 + 0.40 * density);
          const lw = 0.24 + rand() * (stage === 0 ? 0.34 : 0.30);
          const alpha = (0.16 + rand() * 0.34) * (1 - tEdge * 0.48) * density;
          drawMicroNeedle(x0, y0, ang, len, lw, alpha, rand() < (stage === 0 ? 0.36 : 0.46));
        }

        const webCount = Math.round((stage === 0 ? 74 : 155) * density);
        const spanX = stage === 0 ? reachX * 0.54 : reachX * 0.88;
        const spanY = stage === 0 ? reachY * 0.56 : reachY * 0.86;
        for (let i = 0; i < webCount; i += 1) {
          const u = Math.pow(rand(), 1.42);
          const v = Math.pow(rand(), 1.42);
          if (u + v > 1.18) continue;
          const cx = u * spanX;
          const cy = v * spanY;
          const fade = clamp(1 - Math.hypot(u, v) * 0.88, 0.06, 1);
          const hex = Math.floor(rand() * 12) * (Math.PI / 6) + (rand() - 0.5) * 0.22;
          const len = (5 + rand() * (stage === 0 ? 22 : 36)) * fade;
          const lw = 0.22 + rand() * 0.28;
          const alpha = (0.12 + rand() * 0.28) * fade * density;

          const x0 = cx - Math.cos(hex) * len * 0.4;
          const y0 = cy - Math.sin(hex) * len * 0.4;
          const x1 = cx + Math.cos(hex) * len * 0.6;
          const y1 = cy + Math.sin(hex) * len * 0.6;

          const wg = g.createLinearGradient(x0, y0, x1, y1);
          wg.addColorStop(0, needleColor(0));
          wg.addColorStop(0.45, needleColor(alpha));
          wg.addColorStop(1, needleColor(0));
          g.strokeStyle = wg;
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(x0, y0);
          g.lineTo(x1, y1);
          g.stroke();
        }

        const rosetteCount = Math.round((stage === 0 ? 8 : 14) * density);
        for (let i = 0; i < rosetteCount; i += 1) {
          const u = Math.pow(rand(), 1.65);
          const v = Math.pow(rand(), 1.65);
          if (u + v > 0.95) continue;
          const rx0 = u * spanX * 0.78;
          const ry0 = v * spanY * 0.78;
          const fade = clamp(1 - Math.hypot(u, v) * 0.92, 0.12, 1);
          const rays = 5 + Math.floor(rand() * 3);
          const baseRot = rand() * Math.PI * 2;
          const rAlpha = (0.20 + rand() * 0.34) * fade * density;
          g.strokeStyle = needleColor(rAlpha);
          g.lineWidth = 0.26 + rand() * 0.18;
          g.beginPath();
          for (let r = 0; r < rays; r += 1) {
            const a = baseRot + (r / rays) * Math.PI * 2 + (rand() - 0.5) * 0.24;
            const rl = (3.5 + rand() * (stage === 0 ? 7 : 11)) * fade;
            g.moveTo(rx0, ry0);
            g.lineTo(rx0 + Math.cos(a) * rl, ry0 + Math.sin(a) * rl);
          }
          g.stroke();
        }

        const glintCount = Math.round((stage === 0 ? 36 : 62) * density);
        for (let i = 0; i < glintCount; i += 1) {
          const u = Math.pow(rand(), 1.8);
          const v = Math.pow(rand(), 1.8);
          const gx = u * spanX * 0.84;
          const gy = v * spanY * 0.84;
          const fade = clamp(1 - Math.hypot(u, v), 0.10, 1);
          const r = 0.32 + rand() * 0.68;
          g.fillStyle = hiColor((0.26 + rand() * 0.48) * fade * density);
          g.beginPath();
          g.arc(gx, gy, r, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();

        g.save();
        g.globalCompositeOperation = 'destination-in';
        g.scale(pw, ph);
        const mask = g.createRadialGradient(0, 0, 0.18, 0, 0, 0.96);
        mask.addColorStop(0, 'rgba(255, 255, 255, 1)');
        mask.addColorStop(0.55, 'rgba(255, 255, 255, 0.82)');
        mask.addColorStop(0.82, 'rgba(255, 255, 255, 0.24)');
        mask.addColorStop(1, 'rgba(255, 255, 255, 0)');
        g.fillStyle = mask;
        g.fillRect(0, 0, 1, 1);
        g.restore();

        return c;
      }

      return {
        w,
        h,
        rim: createStage(0),
        bloom: createStage(1),
      };
    }

    function buildAssetPack(dark) {
      return {
        dark,
        flake: makeCrispFlakeSprite(dark),
        crystal: makeFineCrystalSprite(dark),
        corners: {
          tr: makeCornerHoarfrost(dark, { w: 260, h: 132, seed: 104729, density: 0.86, reachX: 215, reachY: 112 }),
          bl: makeCornerHoarfrost(dark, { w: 230, h: 122, seed: 224737, density: 0.72, reachX: 185, reachY: 100 }),
          tl: makeCornerHoarfrost(dark, { w: 165, h: 96,  seed: 350377, density: 0.34, reachX: 126, reachY: 76 }),
          br: makeCornerHoarfrost(dark, { w: 170, h: 98,  seed: 479909, density: 0.38, reachX: 132, reachY: 78 }),
        },
      };
    }

    // ---- composer card geometry tracking -----------------------------------
    function traceRoundRect(ctx, x, y, w, h, radii) {
      const [tl, tr, br, bl] = radii;
      ctx.beginPath();
      ctx.moveTo(x + tl, y);
      ctx.lineTo(x + w - tr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
      ctx.lineTo(x + w, y + h - br);
      ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
      ctx.lineTo(x + bl, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
      ctx.lineTo(x, y + tl);
      ctx.quadraticCurveTo(x, y, x + tl, y);
      ctx.closePath();
    }

    function findComposerCard() {
      const cards = document.querySelectorAll('[data-composer-card]');
      if (!cards || cards.length === 0) return null;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let best = null;
      let bestArea = 0;
      for (let i = 0; i < cards.length; i += 1) {
        const el = cards[i];
        const r = el.getBoundingClientRect();
        if (r.width < 160 || r.height < 36) continue;
        if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
        const area = r.width * r.height;
        if (area > bestArea) {
          bestArea = area;
          best = { el, rect: r };
        }
      }
      if (!best) return null;
      const cs = window.getComputedStyle(best.el);
      const maxR = Math.min(best.rect.width * 0.5, best.rect.height * 0.5);
      const parseR = (v) => clamp(parseFloat(v) || 16, 4, maxR);
      const radii = [
        parseR(cs.borderTopLeftRadius),
        parseR(cs.borderTopRightRadius),
        parseR(cs.borderBottomRightRadius),
        parseR(cs.borderBottomLeftRadius),
      ];
      return {
        el: best.el,
        left: best.rect.left,
        top: best.rect.top,
        right: best.rect.right,
        bottom: best.rect.bottom,
        width: best.rect.width,
        height: best.rect.height,
        radii,
      };
    }

    // ---- 100% pure physical snowpile & rigid-body constants ----------------
    const DRIFT_BUCKET = 4;
    const PHYSICAL_MAX_PILE = 16.5;
    const REPOSE_MAX_SLOPE = 0.42;
    const SUBLIMATION_BASE = 0.0020;
    const COMPACTION_RATE = 0.0045;
    const IDLE_BEFORE_REFREEZE_SEC = 2.6;

    // Rigid-body snowball & snowman physics
    const GRAVITY = 780;
    const BALL_MIN_R = 3.8;
    const BALL_MAX_R = 20.5;
    const MAX_BALLS = 20;
    const SNOWMAN_RATIO_MIN = 0.42;
    const SNOWMAN_RATIO_MAX = 0.88;
    const SNOWMAN_MIN_LOWER_R = 7.2;
    const SNOWMAN_MIN_UPPER_R = 4.0;
    // Cumulative top-of-tower lean (~32 deg) during big swings at 6+ snowmen triggers upper-stack cascade topple
    const TOPPLE_ANGLE = 0.56;
    const MIN_TOPPLE_TOWER_COUNT = 6;
    const SCARF_PALETTE = [
      { main: '#c84b54', stripe: '#f2d3d5' },
      { main: '#4f86bf', stripe: '#d4e8fa' },
      { main: '#4a8a6c', stripe: '#d2eee0' },
      { main: '#c6823f', stripe: '#f7e5ce' },
    ];

    const SKY_CFG = {
      light: {
        flakesPerMP: 72,
        minFlakes: 68,
        maxFlakes: 155,
        windBase: 3,
        windGust: 7,
      },
      heavy: {
        flakesPerMP: 225,
        minFlakes: 210,
        maxFlakes: 430,
        windBase: 14,
        windGust: 22,
      },
    };

    const IGNORED_KEYS = new Set([
      'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab',
      'Escape', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'Home', 'End', 'PageUp', 'PageDown', 'Insert',
      'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
    ]);

    // ---- exact Forward-Kinematics snowman geometry -------------------------
    /**
     * Computes exact local & world-space (rotated around foot pivot) geometry
     * for 2-tier and 3-tier snowmen. Because both physics and rendering use
     * this exact same foot pivot `(footX, footY)` and angle `sm.tilt`, stacked
     * snowmen ("叠罗汉") stay welded at sub-pixel precision with zero jitter!
     */
    function getSnowmanGeometry(sm) {
      const r0 = sm.tiers[0];
      const footX = sm.x;
      const footY = sm.y + r0;
      const tilt = sm.tilt || 0;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      const localSpheres = [];
      let localY = -r0; // center of bottom sphere relative to foot
      for (let i = 0; i < sm.tiers.length; i += 1) {
        const r = sm.tiers[i];
        if (i > 0) {
          const prevR = sm.tiers[i - 1];
          localY -= prevR * 0.86 + r * 0.74;
        }
        localSpheres.push({ ly: localY, r });
      }

      const spheres = localSpheres.map((ls) => ({
        x: footX - ls.ly * sinT,
        y: footY + ls.ly * cosT,
        r: ls.r,
        ly: ls.ly,
      }));

      const head = spheres[spheres.length - 1];
      const hasHat = sm.tiers.length >= 3;
      const hatHeight = hasHat ? clamp(head.r * 0.92, 5.2, 12.0) : 0;
      const crownHeight = -head.ly + head.r + (hasHat ? hatHeight * 0.85 : 0);
      const crownX = footX + crownHeight * sinT;
      const crownY = footY - crownHeight * cosT;

      return {
        footX,
        footY,
        spheres,
        head,
        hasHat,
        hatHeight,
        crownHeight,
        crownX,
        crownY,
      };
    }

    function SnowFrostOverlay({ store }) {
      const canvasRef = React.useRef(null);
      const prefs = useStore(store);
      const prefsRef = React.useRef(prefs);
      prefsRef.current = prefs;

      const lastResetSeqRef = React.useRef(prefs.resetSeq);

      React.useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || typeof canvas.getContext !== 'function') return undefined;
        const c2d = canvas.getContext('2d');
        if (!c2d) return undefined;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let running = true;
        let frameId = 0;
        let lastTs = 0;
        let elapsed = 0;

        let dark = isDarkTheme();
        let assets = buildAssetPack(dark);

        let flakes = [];
        let pops = [];
        let balls = [];
        let snowmen = [];
        let profile = new Float32Array(0);
        let buckets = 0;
        let trackedCard = null;
        let lastCardTop = null;
        let lastCardLeft = null;

        let frostLevel = 0;
        let frostVisual = 0;
        let lastTypeTs = -100;
        let lastBurstWallMs = 0;

        let hoverState = null;
        let drag = null;
        let bridgeModifierHeld = false;
        let nextId = 1;

        const still = prefersReducedMotion();

        function getActiveMode() {
          const p = prefsRef.current;
          if (p.mode === 'off') return 'off';
          if (p.seasonalOnly && !isWinterWindow(new Date())) return 'off';
          return p.mode;
        }

        function targetFlakeCount(mode) {
          if (mode === 'off') return 0;
          const cfg = SKY_CFG[mode];
          const mp = (width * height) / 1e6;
          return clamp(Math.round(mp * cfg.flakesPerMP), cfg.minFlakes, cfg.maxFlakes);
        }

        function spawnFlake(mode, initialSpread) {
          const heavy = mode === 'heavy';
          const roll = Math.random();
          let layer;
          if (heavy) {
            layer = roll < 0.46 ? 0 : roll < 0.88 ? 1 : 2;
          } else {
            layer = roll < 0.58 ? 0 : 1;
          }

          let r, vy, alpha, sway, rotSpeed, isCrystal;
          if (layer === 0) {
            r = heavy ? 0.85 + Math.random() * 1.0 : 0.70 + Math.random() * 0.75;
            vy = heavy ? 30 + Math.random() * 22 : 18 + Math.random() * 16;
            alpha = dark ? (0.30 + Math.random() * 0.36) : (0.38 + Math.random() * 0.36);
            sway = 5 + Math.random() * 8;
            rotSpeed = 0;
            isCrystal = false;
          } else if (layer === 1) {
            r = heavy ? 1.7 + Math.random() * 1.55 : 1.20 + Math.random() * 0.95;
            vy = heavy ? 46 + Math.random() * 28 : 26 + Math.random() * 18;
            alpha = dark ? (0.58 + Math.random() * 0.36) : (0.58 + Math.random() * 0.34);
            sway = 8 + Math.random() * 14;
            rotSpeed = 0;
            isCrystal = false;
          } else {
            r = 2.6 + Math.random() * 1.7;
            vy = 56 + Math.random() * 28;
            alpha = dark ? (0.66 + Math.random() * 0.30) : (0.62 + Math.random() * 0.30);
            sway = 12 + Math.random() * 18;
            rotSpeed = (Math.random() - 0.5) * 1.1;
            isCrystal = true;
          }

          return {
            x: Math.random() * width,
            y: initialSpread ? Math.random() * height : -(r * 2 + Math.random() * (heavy ? 50 : 90)),
            r,
            vy,
            sway,
            phase: Math.random() * Math.PI * 2,
            phaseSpeed: 0.6 + Math.random() * 0.7,
            windScale: layer === 0 ? 0.45 : layer === 1 ? 0.85 : 1.15,
            alpha,
            rot: Math.random() * Math.PI * 2,
            rotSpeed,
            isCrystal,
            layer,
          };
        }

        function spawnPopSpeck(x, y, vx, vy, r, life) {
          if (pops.length > 200) pops.shift();
          pops.push({ x, y, vx, vy, r, life, age: 0 });
        }

        function spawnCelebrationBurst(x, y, count) {
          for (let k = 0; k < count; k += 1) {
            const a = (k / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
            const sp = 34 + Math.random() * 72;
            spawnPopSpeck(
              x + Math.cos(a) * 5,
              y + Math.sin(a) * 3,
              Math.cos(a) * sp,
              Math.sin(a) * sp - 28,
              1.05 + Math.random() * 1.4,
              0.46 + Math.random() * 0.38
            );
          }
        }

        function ensurePile(cardWidth) {
          const wanted = Math.max(4, Math.ceil(cardWidth / DRIFT_BUCKET) + 1);
          if (wanted === buckets) return;
          const next = new Float32Array(wanted);
          if (profile.length > 1) {
            for (let i = 0; i < wanted; i += 1) {
              const srcPos = (i / (wanted - 1)) * (profile.length - 1);
              const lo = Math.floor(srcPos);
              const hi = Math.min(profile.length - 1, lo + 1);
              const frac = srcPos - lo;
              next[i] = profile[lo] * (1 - frac) + profile[hi] * frac;
            }
          }
          profile = next;
          buckets = wanted;
        }

        function getCardTopYAt(card, x) {
          const [tl, tr] = card.radii;
          const localX = clamp(x - card.left, 0, card.width);
          let baseY = card.top + 0.6;
          if (localX < tl) {
            const dx = tl - localX;
            baseY = card.top + tl - Math.sqrt(Math.max(0, tl * tl - dx * dx)) + 0.6;
          } else if (localX > card.width - tr) {
            const dx = localX - (card.width - tr);
            baseY = card.top + tr - Math.sqrt(Math.max(0, tr * tr - dx * dx)) + 0.6;
          }
          return baseY;
        }

        function getSnowHeightAt(card, x) {
          if (!buckets || x < card.left || x > card.right) return 0;
          const bi = clamp(Math.floor((x - card.left) / DRIFT_BUCKET), 0, buckets - 1);
          return profile[bi] || 0;
        }

        function getLocalSnowAround(card, x, spanBuckets) {
          if (!buckets || x < card.left - 8 || x > card.right + 8) return 0;
          const c = clamp(Math.floor((x - card.left) / DRIFT_BUCKET), 0, buckets - 1);
          let best = 0;
          for (let d = -spanBuckets; d <= spanBuckets; d += 1) {
            const i = c + d;
            if (i >= 0 && i < buckets && profile[i] > best) best = profile[i];
          }
          return best;
        }

        function scoopSnow(card, x, desiredAmount, radiusBuckets) {
          if (!buckets) return 0;
          const centre = clamp(Math.floor((x - card.left) / DRIFT_BUCKET), 0, buckets - 1);
          let taken = 0;
          for (let d = -radiusBuckets; d <= radiusBuckets; d += 1) {
            const idx = centre + d;
            if (idx < 0 || idx >= buckets) continue;
            const weight = 1 - Math.abs(d) / (radiusBuckets + 1);
            const avail = profile[idx];
            if (avail <= 0.05) continue;
            const take = Math.min(avail, desiredAmount * weight);
            profile[idx] -= take;
            taken += take;
          }
          return taken;
        }

        function depositFlake(card, x, flakeRadius) {
          if (!buckets) return;
          const local = x - card.left;
          const centre = Math.floor(local / DRIFT_BUCKET);
          const peakMass = 1.2 + flakeRadius * 0.95;
          const radius = 5;
          const sigma = 2.4;
          for (let d = -radius; d <= radius; d += 1) {
            const idx = centre + d;
            if (idx < 0 || idx >= buckets) continue;
            const w = Math.exp(-(d * d) / (2 * sigma * sigma));
            profile[idx] = Math.min(PHYSICAL_MAX_PILE, profile[idx] + peakMass * w);
          }
        }

        function stepSnowpilePhysics(dt, card, frostActive, isWarm) {
          if (!buckets) return 0;
          const [tl, tr] = card.radii;
          const edgeBucketsL = Math.max(2, Math.floor((tl * 0.65) / DRIFT_BUCKET));
          const edgeBucketsR = Math.max(2, Math.floor((tr * 0.65) / DRIFT_BUCKET));

          for (let pass = 0; pass < 5; pass += 1) {
            const forward = (pass & 1) === 0;
            if (forward) {
              for (let i = 0; i < buckets - 1; i += 1) {
                const diff = profile[i] - profile[i + 1];
                if (diff > REPOSE_MAX_SLOPE) {
                  const move = (diff - REPOSE_MAX_SLOPE) * 0.42;
                  profile[i] -= move;
                  profile[i + 1] += move;
                } else if (-diff > REPOSE_MAX_SLOPE) {
                  const move = (-diff - REPOSE_MAX_SLOPE) * 0.42;
                  profile[i + 1] -= move;
                  profile[i] += move;
                }
              }
            } else {
              for (let i = buckets - 2; i >= 0; i -= 1) {
                const diff = profile[i] - profile[i + 1];
                if (diff > REPOSE_MAX_SLOPE) {
                  const move = (diff - REPOSE_MAX_SLOPE) * 0.42;
                  profile[i] -= move;
                  profile[i + 1] += move;
                } else if (-diff > REPOSE_MAX_SLOPE) {
                  const move = (-diff - REPOSE_MAX_SLOPE) * 0.42;
                  profile[i + 1] -= move;
                  profile[i] += move;
                }
              }
            }

            for (let i = 1; i < buckets - 1; i += 1) {
              const avg = (profile[i - 1] + profile[i + 1]) * 0.5;
              const delta = (avg - profile[i]) * 0.14;
              profile[i] += delta;
              profile[i - 1] -= delta * 0.5;
              profile[i + 1] -= delta * 0.5;
            }

            for (let i = 0; i < edgeBucketsL; i += 1) {
              const keep = i / edgeBucketsL;
              profile[i] *= (0.35 + 0.65 * keep);
            }
            for (let i = 0; i < edgeBucketsR; i += 1) {
              const keep = i / edgeBucketsR;
              profile[buckets - 1 - i] *= (0.35 + 0.65 * keep);
            }
          }

          let sum = 0;
          for (let i = 0; i < buckets; i += 1) {
            let hVal = profile[i];
            if (hVal > 0) {
              let loss;
              if (!frostActive) {
                loss = (0.75 + hVal * 0.30) * dt;
              } else if (isWarm) {
                loss = (0.025 + hVal * 0.020) * dt;
              } else {
                loss = (SUBLIMATION_BASE + hVal * COMPACTION_RATE) * dt;
              }
              hVal = Math.max(0, Math.min(PHYSICAL_MAX_PILE, hVal - loss));
              profile[i] = hVal;
              sum += hVal;
            }
          }
          return sum / buckets;
        }

        // ---- snowball, 2/3-tier snowman, & smooth tower toppling -----------
        function createSnowball(x, y, r) {
          const rand = mulberry32((nextId * 2654435761) >>> 0);
          const specks = [];
          for (let i = 0; i < 7; i += 1) {
            const ang = rand() * Math.PI * 2;
            const dist = 0.2 + rand() * 0.58;
            specks.push({ a: ang, d: dist, s: 0.7 + rand() * 0.9 });
          }
          const ball = {
            id: nextId++,
            x,
            y,
            vx: 0,
            vy: 0,
            r,
            angle: rand() * Math.PI * 2,
            omega: 0,
            grounded: false,
            specks,
          };
          balls.push(ball);
          if (balls.length > MAX_BALLS) {
            const idx = balls.findIndex((b) => !drag || drag.entity !== b);
            if (idx >= 0) balls.splice(idx, 1);
          }
          return ball;
        }

        function isSnowmanRatioValid(rUpper, rLower) {
          if (rLower < SNOWMAN_MIN_LOWER_R || rUpper < SNOWMAN_MIN_UPPER_R) return false;
          const ratio = rUpper / rLower;
          return ratio >= SNOWMAN_RATIO_MIN && ratio <= SNOWMAN_RATIO_MAX;
        }

        function createSnowman(x, y, tiers, grounded, scarfOverride) {
          const sm = {
            id: nextId++,
            x,
            y, // center of bottom sphere tiers[0]
            vx: 0,
            vy: 0,
            tiers: tiers.slice(),
            grounded: Boolean(grounded),
            ridingOn: null,
            bridge: null,   // { left: smL, right: smR } when cradled between two snowmen ("堆城堡"!)
            riderOffsetX: 0,
            // Smooth continuous damped spring-pendulum state (ZERO jitter!)
            tilt: 0,
            localTilt: 0,
            tiltVel: 0,
            squish: 0,      // smooth vertical spring bounce
            squishVel: 0,
            toppled: false, // once toppled, tumbles cleanly off-screen with spin!
            omega: 0,
            scarf: scarfOverride || SCARF_PALETTE[nextId % SCARF_PALETTE.length],
            facing: Math.random() < 0.5 ? 1 : -1,
            scarfPhase: Math.random() * Math.PI * 2,
          };
          snowmen.push(sm);
          return sm;
        }

        function createSnowmanFromBalls(botBall, topBall) {
          const sm = createSnowman(
            botBall.x * 0.7 + topBall.x * 0.3,
            botBall.y,
            [botBall.r, topBall.r],
            botBall.grounded,
            null
          );
          sm.vx = (botBall.vx + topBall.vx) * 0.20;
          sm.squishVel = 2.4;
          spawnCelebrationBurst(sm.x, sm.y - botBall.r * 0.85, 16);
          return sm;
        }

        function upgradeSnowmanWithTopBall(sm, topBall) {
          sm.tiers.push(topBall.r);
          sm.squishVel = 2.6;
          sm.tiltVel += clamp((topBall.x - sm.x) * 0.04, -0.4, 0.4);
          const geom = getSnowmanGeometry(sm);
          spawnCelebrationBurst(geom.head.x, geom.head.y + geom.head.r * 0.5, 22);
        }

        function upgradeSnowmanWithBaseBall(sm, baseBall) {
          detachRidersOf(sm);
          sm.tiers.unshift(baseBall.r);
          sm.x = baseBall.x * 0.7 + sm.x * 0.3;
          sm.y = baseBall.y;
          sm.vx = baseBall.vx * 0.25;
          sm.vy = 0;
          sm.grounded = baseBall.grounded;
          sm.ridingOn = null;
          sm.bridge = null;
          sm.toppled = false;
          sm.tilt = 0;
          sm.localTilt = 0;
          sm.tiltVel = 0;
          sm.squishVel = 2.6;
          spawnCelebrationBurst(sm.x, sm.y - baseBall.r * 0.85, 22);
        }

        function isSupportedBy(child, parent) {
          if (child.ridingOn === parent) return true;
          if (child.bridge && (child.bridge.left === parent || child.bridge.right === parent)) return true;
          return false;
        }

        function hasRider(parent) {
          return snowmen.some((s) => s.ridingOn === parent);
        }

        function hasBridgeOver(smL, smR) {
          return snowmen.some(
            (s) => s.bridge &&
              ((s.bridge.left === smL && s.bridge.right === smR) ||
               (s.bridge.left === smR && s.bridge.right === smL))
          );
        }

        function detachRidersOf(parent) {
          for (const s of snowmen) {
            if (s.ridingOn === parent) {
              s.ridingOn = null;
              s.grounded = false;
              detachRidersOf(s);
            } else if (s.bridge && (s.bridge.left === parent || s.bridge.right === parent)) {
              const remaining = s.bridge.left === parent ? s.bridge.right : s.bridge.left;
              const slipDir = remaining ? Math.sign(s.x - remaining.x) || 1 : 1;
              s.bridge = null;
              s.grounded = false;
              s.vx += slipDir * 24;
              s.tiltVel += slipDir * 0.65;
            }
          }
        }

        function isAncestorOf(possibleAncestor, node, visited) {
          if (!node) return false;
          const seen = visited || new Set();
          if (seen.has(node)) return false;
          seen.add(node);
          if (node === possibleAncestor) return true;
          if (node.ridingOn && isAncestorOf(possibleAncestor, node.ridingOn, seen)) return true;
          if (node.bridge) {
            if (isAncestorOf(possibleAncestor, node.bridge.left, seen)) return true;
            if (isAncestorOf(possibleAncestor, node.bridge.right, seen)) return true;
          }
          return false;
        }

        function getTowerDepth(sm, visited) {
          const seen = visited || new Set();
          if (seen.has(sm)) return 0;
          seen.add(sm);
          if (sm.ridingOn) return 1 + getTowerDepth(sm.ridingOn, seen);
          if (sm.bridge) {
            return 1 + Math.max(
              getTowerDepth(sm.bridge.left, seen),
              getTowerDepth(sm.bridge.right, seen)
            );
          }
          return 0;
        }

        function getTowerChain(root) {
          const chain = [root];
          let cur = root;
          let guard = 0;
          while (guard < 24) {
            const next = snowmen.find((s) => s.ridingOn === cur && (!drag || drag.entity !== s));
            if (!next) break;
            chain.push(next);
            cur = next;
            guard += 1;
          }
          return chain;
        }

        function getSnowmanMass(sm) {
          let m = 0;
          for (let i = 0; i < sm.tiers.length; i += 1) m += sm.tiers[i] * sm.tiers[i];
          return Math.max(20, m);
        }

        /**
         * Exact circle-circle tangent saddle for a snowman (bottom radius rBot)
         * cradled between two supporting snowmen smL (left) and smR (right) —
         * enabling sturdy multi-row pyramid / castle building ("堆城堡")!
         */
        function computeCastleSaddle(rBot, smL, smR) {
          const gL = getSnowmanGeometry(smL);
          const gR = getSnowmanGeometry(smR);
          const leftFirst = gL.head.x <= gR.head.x;
          const sL = leftFirst ? gL : gR;
          const sR = leftFirst ? gR : gL;
          const leftSm = leftFirst ? smL : smR;
          const rightSm = leftFirst ? smR : smL;

          const xL = sL.head.x;
          const yL = sL.head.y - (sL.hasHat ? sL.hatHeight * 0.45 : 0);
          const rL = sL.head.r;
          const xR = sR.head.x;
          const yR = sR.head.y - (sR.hasHat ? sR.hatHeight * 0.45 : 0);
          const rR = sR.head.r;

          const dx = xR - xL;
          const dy = yR - yL;
          const D = Math.hypot(dx, dy);
          // Must be cleanly separated horizontally (not stacked vertically on top of each other)
          if (dx < Math.max(rL, rR) * 0.85 || Math.abs(dy) > D * 0.65) return null;

          // Cozy 8% snow nestle factor so snowmen sit snugly into the castle saddle
          const nest = 0.92;
          const dL = (rL + rBot) * nest;
          const dR = (rR + rBot) * nest;
          if (D >= (dL + dR) * 0.94 || D <= Math.abs(dL - dR) + 2) return null;

          const a = (dL * dL - dR * dR + D * D) / (2 * D);
          const hSq = dL * dL - a * a;
          if (hSq < 4) return null;
          const h = Math.sqrt(hSq);
          const ux = dx / D;
          const uy = dy / D;
          const mx = xL + a * ux;
          const my = yL + a * uy;
          // Upper saddle center for sm's bottom sphere
          const cx = mx + h * uy;
          const cy = my - h * ux;
          const slopeTilt = clamp(Math.atan2(dy, dx) * 0.42, -0.22, 0.22);

          return {
            left: leftSm,
            right: rightSm,
            x: cx,
            y: cy,
            tilt: slopeTilt,
            archX: (xL + xR) * 0.5,
            archY: Math.min(yL - rL, yR - rR) - 4,
          };
        }

        /**
         * Find the best pair of snowmen forming a castle-pyramid saddle near (px, py)
         * that can stably cradle `sm`.
         */
        function findBestCastleBridge(sm, maxSnapDist) {
          const rBot = sm.tiers[0];
          const candidates = [];
          for (let i = 0; i < snowmen.length; i += 1) {
            const s = snowmen[i];
            if (s === sm || s.toppled || hasRider(s) || (drag && drag.entity === s)) continue;
            if (!s.grounded && !s.bridge && !s.ridingOn) continue;
            if (isAncestorOf(sm, s)) continue;
            candidates.push(s);
          }

          let best = null;
          let bestDist = maxSnapDist;
          for (let i = 0; i < candidates.length; i += 1) {
            for (let j = i + 1; j < candidates.length; j += 1) {
              const a = candidates[i];
              const b = candidates[j];
              if (hasBridgeOver(a, b)) continue;
              const saddle = computeCastleSaddle(rBot, a, b);
              if (!saddle) continue;
              const d = Math.hypot(sm.x - saddle.x, sm.y - saddle.y);
              if (d < bestDist) {
                bestDist = d;
                best = saddle;
              }
            }
          }
          return best;
        }

        function mountSnowmanOnBridge(sm, saddle) {
          sm.ridingOn = null;
          sm.bridge = { left: saddle.left, right: saddle.right };
          sm.toppled = false;
          sm.x = saddle.x;
          sm.y = saddle.y;
          sm.vx = 0;
          sm.vy = 0;
          sm.grounded = true;
          sm.tilt = saddle.tilt;
          sm.localTilt = 0;
          sm.tiltVel = 0;
          sm.squishVel = 2.1;
          saddle.left.squishVel = -1.2;
          saddle.right.squishVel = -1.2;
          spawnCelebrationBurst(saddle.x, saddle.y + sm.tiers[0] * 0.65, 16);
        }

        function mountSnowmanOnSnowman(topSm, botSm) {
          const botGeom = getSnowmanGeometry(botSm);
          topSm.bridge = null;
          topSm.ridingOn = botSm;
          topSm.toppled = false;
          topSm.riderOffsetX = clamp((topSm.x - botGeom.crownX) * 0.25, -botGeom.head.r * 0.32, botGeom.head.r * 0.32);
          topSm.localTilt = clamp(topSm.riderOffsetX * 0.008, -0.05, 0.05);
          topSm.tiltVel = (topSm.riderOffsetX >= 0 ? 1 : -1) * (0.14 + Math.random() * 0.10);
          topSm.tilt = botSm.tilt + topSm.localTilt;
          topSm.x = botGeom.crownX + topSm.riderOffsetX;
          topSm.y = botGeom.crownY - topSm.tiers[0] * 0.88;
          topSm.vx = 0;
          topSm.vy = 0;
          topSm.grounded = true;
          topSm.squishVel = 2.0;
          botSm.squishVel = -1.4;
          botSm.tiltVel += clamp(topSm.riderOffsetX * 0.018, -0.22, 0.22);
          spawnCelebrationBurst(topSm.x, botGeom.crownY, 14);
        }

        /**
         * Topples a snowman (and every snowman riding above it) smoothly sideways
         * with realistic rotational tumble so tall/unstable towers fall dramatically
         * down past the composer and off the screen instead of disappearing!
         */
        function toppleSubtower(sm, dirSign) {
          const sign = dirSign >= 0 ? 1 : -1;
          // Gather sm and all its riders in bottom-to-top order
          const chain = [sm];
          let cur = sm;
          let guard = 0;
          while (guard < 20) {
            const next = snowmen.find((s) => s.ridingOn === cur);
            if (!next) break;
            chain.push(next);
            cur = next;
            guard += 1;
          }

          // Give the remaining parent underneath a small opposite recoil kick
          if (sm.ridingOn) {
            sm.ridingOn.tiltVel -= sign * 0.9;
            sm.ridingOn.squishVel = 1.4;
          }

          for (let k = 0; k < chain.length; k += 1) {
            const node = chain[k];
            const geom = getSnowmanGeometry(node);
            node.ridingOn = null;
            node.bridge = null;
            node.grounded = false;
            node.toppled = true;
            // Higher pieces whip sideways slightly faster like a real toppling tower
            node.vx = sign * (95 + k * 42 + Math.random() * 45);
            node.vy = -(30 + k * 24 + Math.random() * 25);
            node.omega = sign * (3.0 + k * 0.85 + Math.random() * 1.4);
            // Burst of snow puffs at each broken joint
            for (let p = 0; p < 7; p += 1) {
              spawnPopSpeck(
                geom.footX + (Math.random() - 0.5) * 10,
                geom.footY,
                sign * (25 + Math.random() * 65),
                -(20 + Math.random() * 55),
                0.95 + Math.random() * 1.3,
                0.42 + Math.random() * 0.35
              );
            }
          }
        }

        function stepRigidBodies(dt, card, wind) {
          // Shift grounded root snowballs & root snowmen cleanly when composer moves
          if (card && lastCardTop !== null && lastCardLeft !== null) {
            const dxCard = card.left - lastCardLeft;
            const dyCard = card.top - lastCardTop;
            if (Math.abs(dxCard) > 0.1 || Math.abs(dyCard) > 0.1) {
              for (const b of balls) {
                if (b.grounded && (!drag || drag.entity !== b)) {
                  b.x += dxCard;
                  b.y += dyCard;
                }
              }
              for (const sm of snowmen) {
                if (sm.grounded && !sm.ridingOn && !sm.bridge && (!drag || drag.entity !== sm)) {
                  sm.x += dxCard;
                  sm.y += dyCard;
                }
              }
            }
          }
          if (card) {
            lastCardTop = card.top;
            lastCardLeft = card.left;
          } else {
            lastCardTop = null;
            lastCardLeft = null;
          }

          // 1. Update Snowballs
          const consumedBalls = new Set();
          for (let i = balls.length - 1; i >= 0; i -= 1) {
            const b = balls[i];
            if (drag && drag.entity === b) continue;

            const prevY = b.y;
            b.vy += GRAVITY * dt;
            b.vx *= Math.max(0, 1 - 0.25 * dt);
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.angle += b.omega * dt;
            b.grounded = false;

            if (card) {
              const [tl, tr] = card.radii;
              const supportLeft = card.left + tl * 0.35;
              const supportRight = card.right - tr * 0.35;
              if (b.x >= supportLeft && b.x <= supportRight) {
                const baseTopY = getCardTopYAt(card, b.x);
                const snowH = getSnowHeightAt(card, b.x);
                const floorY = baseTopY - snowH * 0.55;
                if (prevY + b.r <= floorY + 14 && b.y + b.r >= floorY && b.vy >= -20) {
                  const impactVy = b.vy;
                  b.y = floorY - b.r;
                  if (impactVy > 95) {
                    b.vy = -impactVy * 0.22;
                    const puffCount = clamp(Math.round(impactVy / 70), 2, 7);
                    for (let k = 0; k < puffCount; k += 1) {
                      spawnPopSpeck(
                        b.x + (Math.random() - 0.5) * b.r * 1.4,
                        floorY - 1,
                        (Math.random() - 0.5) * 75 + b.vx * 0.3,
                        -(25 + Math.random() * 55),
                        0.9 + Math.random() * 1.2,
                        0.36 + Math.random() * 0.30
                      );
                    }
                  } else {
                    b.vy = 0;
                    b.grounded = true;
                  }

                  b.vx *= Math.pow(0.06, dt);
                  if (Math.abs(b.vx) < 4) b.vx = 0;
                  b.omega = b.vx / Math.max(3, b.r);

                  if (b.x < card.left + tl) {
                    b.vx -= 140 * dt;
                  } else if (b.x > card.right - tr) {
                    b.vx += 140 * dt;
                  }

                  if (Math.abs(b.vx) > 26 && b.r < BALL_MAX_R && snowH > 1.2) {
                    const picked = scoopSnow(card, b.x, Math.abs(b.vx) * dt * 0.004, 2);
                    if (picked > 0) {
                      b.r = Math.min(BALL_MAX_R, Math.sqrt(b.r * b.r + picked * 1.5));
                    }
                  }
                }
              }
            }

            // Check upgrading a 2-tier snowman -> 3-tier snowman or soft bounce
            for (let s = 0; s < snowmen.length; s += 1) {
              const sm = snowmen[s];
              if (sm.toppled || (drag && drag.entity === sm)) continue;
              const geom = getSnowmanGeometry(sm);
              const head = geom.head;
              const dHead = Math.hypot(b.x - head.x, b.y - head.y);
              if (
                sm.tiers.length === 2 &&
                !hasRider(sm) &&
                b.y < head.y - head.r * 0.25 &&
                Math.abs(b.x - head.x) <= head.r * 1.05 &&
                dHead <= b.r + head.r + 6 &&
                Math.hypot(b.vx, b.vy) < 340 &&
                isSnowmanRatioValid(b.r, head.r)
              ) {
                upgradeSnowmanWithTopBall(sm, b);
                consumedBalls.add(b);
                break;
              }
              for (let ti = 0; ti < geom.spheres.length; ti += 1) {
                const sp = geom.spheres[ti];
                const dx = b.x - sp.x;
                const dy = b.y - sp.y;
                const minDist = b.r + sp.r;
                const dist = Math.hypot(dx, dy);
                if (dist > 0.001 && dist < minDist) {
                  const nx = dx / dist;
                  const ny = dy / dist;
                  b.x = sp.x + nx * minDist;
                  b.y = sp.y + ny * minDist;
                  const vn = b.vx * nx + b.vy * ny;
                  if (vn < 0) {
                    b.vx -= 1.25 * vn * nx;
                    b.vy -= 1.25 * vn * ny;
                    // Gently nudge the snowman's pendulum spring when bonked by a snowball!
                    sm.tiltVel += clamp(-b.vx * 0.002, -0.6, 0.6);
                  }
                }
              }
            }
            if (consumedBalls.has(b)) continue;

            if (b.x - b.r < 0) {
              b.x = b.r;
              b.vx = Math.abs(b.vx) * 0.45;
            } else if (b.x + b.r > width) {
              b.x = width - b.r;
              b.vx = -Math.abs(b.vx) * 0.45;
            }

            if (b.y - b.r > height + 40) {
              consumedBalls.add(b);
            }
          }

          // 2. Snowball-to-Snowball Collisions & Automatic 2-Tier Snowman Stacking
          for (let i = 0; i < balls.length; i += 1) {
            const a = balls[i];
            if (consumedBalls.has(a) || (drag && drag.entity === a)) continue;
            for (let j = i + 1; j < balls.length; j += 1) {
              const b = balls[j];
              if (consumedBalls.has(b) || (drag && drag.entity === b)) continue;

              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const minDist = a.r + b.r;
              const distSq = dx * dx + dy * dy;
              if (distSq >= (minDist + 4) * (minDist + 4)) continue;

              const top = a.y < b.y ? a : b;
              const bot = top === a ? b : a;
              const horizAlign = Math.abs(top.x - bot.x);
              const relSpeed = Math.hypot(top.vx - bot.vx, top.vy - bot.vy);
              const isAbove = top.y < bot.y - bot.r * 0.40;

              if (
                isAbove &&
                horizAlign <= bot.r * 0.92 &&
                relSpeed < 340 &&
                (bot.grounded || Math.abs(bot.vy) < 45) &&
                isSnowmanRatioValid(top.r, bot.r)
              ) {
                createSnowmanFromBalls(bot, top);
                consumedBalls.add(a);
                consumedBalls.add(b);
                break;
              }

              const dist = Math.sqrt(distSq) || 0.001;
              if (dist < minDist) {
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minDist - dist;
                const massA = a.r * a.r;
                const massB = b.r * b.r;
                const totalMass = massA + massB;
                a.x -= nx * overlap * (massB / totalMass);
                a.y -= ny * overlap * (massB / totalMass);
                b.x += nx * overlap * (massA / totalMass);
                b.y += ny * overlap * (massA / totalMass);

                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const velAlongNormal = rvx * nx + rvy * ny;
                if (velAlongNormal < 0) {
                  const restitution = 0.18;
                  const imp = (-(1 + restitution) * velAlongNormal) / (1 / massA + 1 / massB);
                  a.vx -= (imp / massA) * nx;
                  a.vy -= (imp / massA) * ny;
                  b.vx += (imp / massB) * nx;
                  b.vy += (imp / massB) * ny;
                }
              }
            }
          }
          if (consumedBalls.size > 0) {
            balls = balls.filter((b) => !consumedBalls.has(b));
          }

          // 3. Update Root & Free-Falling / Toppled Snowmen
          const removedSnowmen = new Set();
          for (let i = 0; i < snowmen.length; i += 1) {
            const sm = snowmen[i];
            sm.scarfPhase += dt * (2.6 + Math.abs(wind) * 0.06);

            // Smooth damped vertical squish spring (replaces jagged sine bounce)
            const squishAcc = -110 * sm.squish - 12 * sm.squishVel;
            sm.squishVel += squishAcc * dt;
            sm.squish = clamp(sm.squish + sm.squishVel * dt, -0.22, 0.22);

            if ((drag && drag.entity === sm) || sm.ridingOn || sm.bridge) continue;

            const rBot = sm.tiers[0];
            const prevY = sm.y;
            sm.vy += GRAVITY * dt;
            sm.x += sm.vx * dt;
            sm.y += sm.vy * dt;

            if (sm.toppled) {
              // Toppled snowman spins gracefully end-over-end and tumbles cleanly off the screen!
              sm.tilt += sm.omega * dt;
              sm.grounded = false;
              if (sm.y - rBot - 100 > height + 60) {
                removedSnowmen.add(sm);
              }
              continue;
            }

            // Smooth upright spring for free/root snowmen
            const windLean = sm.grounded ? clamp(wind * 0.0007, -0.028, 0.028) : 0;
            const tiltAcc = -28 * (sm.tilt - windLean) - 6.8 * sm.tiltVel;
            sm.tiltVel += tiltAcc * dt;
            sm.tilt = clamp(sm.tilt + sm.tiltVel * dt, -0.45, 0.45);
            sm.grounded = false;

            // 3a-0. Check settling into a 2-snowman Castle Pyramid Saddle (ONLY when Ctrl/Alt held!)
            if (bridgeModifierHeld && sm.vy >= -20 && Math.hypot(sm.vx, sm.vy) < 380) {
              const saddle = findBestCastleBridge(sm, 16);
              if (saddle && prevY <= saddle.y + 12) {
                mountSnowmanOnBridge(sm, saddle);
                continue;
              }
            }

            // 3a. Check landing onto a single snowman's head ("雪人叠罗汉")
            let stacked = false;
            for (let j = 0; j < snowmen.length; j += 1) {
              const other = snowmen[j];
              if (other === sm || other.toppled || (drag && drag.entity === other)) continue;
              if (hasRider(other) || isAncestorOf(sm, other)) continue;
              if (!other.grounded && Math.abs(other.vy) > 45) continue;

              const otherGeom = getSnowmanGeometry(other);
              const align = Math.abs(sm.x - otherGeom.crownX);
              const hitRadius = otherGeom.head.r + rBot * 1.05;
              if (
                align <= hitRadius &&
                prevY + rBot <= otherGeom.crownY + 24 &&
                sm.y + rBot >= otherGeom.crownY - 8 &&
                sm.vy >= -20
              ) {
                mountSnowmanOnSnowman(sm, other);
                stacked = true;
                break;
              }
            }
            if (stacked) continue;

            // 3b. Check landing a 2-tier snowman onto a bigger base snowball -> 3-tier snowman!
            if (sm.tiers.length === 2 && !hasRider(sm)) {
              let upgraded = false;
              for (let bIdx = 0; bIdx < balls.length; bIdx += 1) {
                const base = balls[bIdx];
                if (drag && drag.entity === base) continue;
                if (!base.grounded && Math.abs(base.vy) > 45) continue;
                const d = Math.hypot(sm.x - base.x, sm.y - base.y);
                if (
                  sm.y < base.y - base.r * 0.25 &&
                  Math.abs(sm.x - base.x) <= base.r * 1.0 &&
                  d <= rBot + base.r + 8 &&
                  isSnowmanRatioValid(rBot, base.r)
                ) {
                  upgradeSnowmanWithBaseBall(sm, base);
                  balls.splice(bIdx, 1);
                  upgraded = true;
                  break;
                }
              }
              if (upgraded) continue;
            }

            // 3c. Composer card landing
            if (card) {
              const [tl, tr] = card.radii;
              const supportLeft = card.left + tl * 0.45;
              const supportRight = card.right - tr * 0.45;
              if (sm.x >= supportLeft && sm.x <= supportRight) {
                const baseTopY = getCardTopYAt(card, sm.x);
                const snowH = getSnowHeightAt(card, sm.x);
                const floorY = baseTopY - snowH * 0.50;
                if (prevY + rBot <= floorY + 16 && sm.y + rBot >= floorY && sm.vy >= -20) {
                  const impactVy = sm.vy;
                  sm.y = floorY - rBot;
                  sm.vy = 0;
                  sm.vx *= Math.pow(0.015, dt);
                  if (Math.abs(sm.vx) < 3) sm.vx = 0;
                  sm.grounded = true;
                  if (impactVy > 110) {
                    sm.squishVel = -clamp(impactVy * 0.008, 0.5, 2.2);
                  }
                }
              }
            }

            if (sm.y - rBot - 100 > height + 60) {
              detachRidersOf(sm);
              removedSnowmen.add(sm);
            }
          }

          if (removedSnowmen.size > 0) {
            snowmen = snowmen.filter((s) => !removedSnowmen.has(s));
          }

          // 3d. Snowman-to-Snowman Sphere Collision Volumes ("堆城堡"不穿模、并排紧靠与滑落!)
          for (let iter = 0; iter < 2; iter += 1) {
            for (let i = 0; i < snowmen.length; i += 1) {
              const a = snowmen[i];
              if (a.toppled || (drag && drag.entity === a)) continue;
              const aGeom = getSnowmanGeometry(a);
              const aFree = !a.ridingOn && !a.bridge;

              for (let j = i + 1; j < snowmen.length; j += 1) {
                const b = snowmen[j];
                if (b.toppled || (drag && drag.entity === b)) continue;
                if (isSupportedBy(a, b) || isSupportedBy(b, a)) continue;
                const bGeom = getSnowmanGeometry(b);
                const bFree = !b.ridingOn && !b.bridge;

                // Quick broadphase X check
                const maxSpan = a.tiers[0] + b.tiers[0] + 18;
                if (Math.abs(a.x - b.x) > maxSpan * 1.6) continue;

                // Find deepest sphere-vs-sphere penetration between all tiers of A and B
                let bestOverlap = 0;
                let bestNx = 0;
                let bestNy = 0;
                for (let sa = 0; sa < aGeom.spheres.length; sa += 1) {
                  const pA = aGeom.spheres[sa];
                  for (let sb = 0; sb < bGeom.spheres.length; sb += 1) {
                    const pB = bGeom.spheres[sb];
                    const dx = pB.x - pA.x;
                    const dy = pB.y - pA.y;
                    // 96% soft-snow contact envelope so castle snowmen stand snugly shoulder-to-shoulder
                    const minDist = (pA.r + pB.r) * 0.96;
                    const distSq = dx * dx + dy * dy;
                    if (distSq < minDist * minDist) {
                      const dist = Math.sqrt(distSq) || 0.001;
                      const overlap = minDist - dist;
                      if (overlap > bestOverlap) {
                        bestOverlap = overlap;
                        bestNx = dx / dist;
                        bestNy = dy / dist;
                      }
                    }
                  }
                }

                if (bestOverlap <= 0.08) continue;

                const massA = getSnowmanMass(a);
                const massB = getSnowmanMass(b);
                const totalMass = massA + massB;

                if (aFree && bFree && a.grounded && b.grounded) {
                  // Both standing side-by-side on the composer: clean horizontal separation (castle base!)
                  const dirX = Math.abs(b.x - a.x) > 0.2 ? Math.sign(b.x - a.x) : (a.id < b.id ? 1 : -1);
                  const push = bestOverlap * 0.72;
                  a.x -= dirX * push * (massB / totalMass);
                  b.x += dirX * push * (massA / totalMass);
                  const relVx = (b.vx - a.vx) * dirX;
                  if (relVx < 0) {
                    const imp = (-(1 + 0.14) * relVx) / (1 / massA + 1 / massB);
                    a.vx -= (imp / massA) * dirX;
                    b.vx += (imp / massB) * dirX;
                    a.tiltVel -= dirX * clamp(-relVx * 0.0018, 0.02, 0.28);
                    b.tiltVel += dirX * clamp(-relVx * 0.0018, 0.02, 0.28);
                  }
                } else if (aFree && !a.grounded && (!bFree || b.grounded)) {
                  // Falling snowman A collides with standing/castle snowman B -> realistic slide-off!
                  a.x -= bestNx * bestOverlap;
                  a.y -= bestNy * bestOverlap;
                  const vn = a.vx * bestNx + a.vy * bestNy;
                  if (vn > 0) {
                    a.vx -= 1.16 * vn * bestNx;
                    a.vy -= 1.16 * vn * bestNy;
                    // Slight sideways snow friction
                    a.vx *= 0.94;
                    b.tiltVel += clamp(bestNx * vn * 0.0015, -0.35, 0.35);
                    if (bFree && b.grounded) {
                      b.vx += bestNx * vn * 0.14 * (massA / totalMass);
                    }
                  }
                } else if (bFree && !b.grounded && (!aFree || a.grounded)) {
                  // Falling snowman B collides with standing/castle snowman A -> realistic slide-off!
                  b.x += bestNx * bestOverlap;
                  b.y += bestNy * bestOverlap;
                  const vn = b.vx * bestNx + b.vy * bestNy;
                  if (vn < 0) {
                    b.vx -= 1.16 * vn * bestNx;
                    b.vy -= 1.16 * vn * bestNy;
                    b.vx *= 0.94;
                    a.tiltVel -= clamp(bestNx * (-vn) * 0.0015, -0.35, 0.35);
                    if (aFree && a.grounded) {
                      a.vx -= bestNx * (-vn) * 0.14 * (massB / totalMass);
                    }
                  }
                } else if (aFree && bFree) {
                  // Both falling mid-air: soft rigid-body bounce
                  a.x -= bestNx * bestOverlap * (massB / totalMass);
                  a.y -= bestNy * bestOverlap * (massB / totalMass);
                  b.x += bestNx * bestOverlap * (massA / totalMass);
                  b.y += bestNy * bestOverlap * (massA / totalMass);
                  const rvx = b.vx - a.vx;
                  const rvy = b.vy - a.vy;
                  const vn = rvx * bestNx + rvy * bestNy;
                  if (vn < 0) {
                    const imp = (-(1 + 0.18) * vn) / (1 / massA + 1 / massB);
                    a.vx -= (imp / massA) * bestNx;
                    a.vy -= (imp / massA) * bestNy;
                    b.vx += (imp / massB) * bestNx;
                    b.vy += (imp / massB) * bestNy;
                  }
                } else {
                  // Neighboring stacked towers / castle turrets bumping shoulders: gentle tilt bounce
                  const dirX = bestNx >= 0 ? 1 : -1;
                  a.tiltVel -= dirX * clamp(bestOverlap * 0.12, 0.04, 0.45);
                  b.tiltVel += dirX * clamp(bestOverlap * 0.12, 0.04, 0.45);
                }
              }
            }
          }

          // 4a. Synchronize Castle Pyramid Bridge snowmen ("堆城堡") in bottom-to-top topological order!
          const bridged = snowmen.filter((s) => s.bridge && !s.toppled && (!drag || drag.entity !== s));
          bridged.sort((a, b) => getTowerDepth(a) - getTowerDepth(b));
          for (let i = 0; i < bridged.length; i += 1) {
            const sm = bridged[i];
            const { left: smL, right: smR } = sm.bridge;
            const validSupports =
              smL && smR &&
              !smL.toppled && !smR.toppled &&
              snowmen.indexOf(smL) !== -1 && snowmen.indexOf(smR) !== -1 &&
              (!drag || (drag.entity !== smL && drag.entity !== smR));

            const saddle = validSupports ? computeCastleSaddle(sm.tiers[0], smL, smR) : null;
            if (!saddle) {
              // Pillars moved too far apart or one collapsed -> bridge snowman drops realistically!
              sm.bridge = null;
              sm.grounded = false;
              continue;
            }
            sm.x = saddle.x;
            sm.y = saddle.y;
            sm.vx = 0;
            sm.vy = 0;
            sm.grounded = smL.grounded || smR.grounded;
            // Castle pyramid snowmen are super sturdy: gentle damped tilt aligned to roofline
            const bridgeTargetTilt = saddle.tilt + clamp(wind * 0.0005, -0.018, 0.018);
            sm.tiltVel += (-32 * (sm.tilt - bridgeTargetTilt) - 7.5 * sm.tiltVel) * dt;
            sm.tilt = clamp(sm.tilt + sm.tiltVel * dt, -0.35, 0.35);
            sm.localTilt = 0;
          }

          // 4b. Synchronize single-column riding spires ("叠罗汉") — works from composer OR castle turrets!
          const roots = snowmen.filter((s) => !s.ridingOn && !s.toppled && (!drag || drag.entity !== s));

          for (let rIdx = 0; rIdx < roots.length; rIdx += 1) {
            const root = roots[rIdx];
            const chain = getTowerChain(root);
            const count = chain.length;
            if (count <= 1) continue;

            // Slow, graceful, silky tower oscillation wave (frequency slows as tower grows taller)
            const waveFreq = Math.max(0.72, 1.38 - count * 0.055);
            const primaryWave = Math.sin(elapsed * waveFreq + root.id * 1.7);
            const gustWave = Math.sin(elapsed * 0.43 + root.id * 0.9) * 0.55 +
              Math.sin(elapsed * 0.89 + root.id * 2.3) * 0.45;
            // Gust envelope slowly breathes up & down so high towers visibly build dramatic swings
            const surge = 0.72 + 0.52 * (0.5 + 0.5 * gustWave);
            const windFactor = clamp(wind / 24, -1, 1);

            // Root gets a tiny smooth sympathetic base sway when supporting a tall tower
            if (root.grounded && !root.bridge) {
              const baseSwayTarget = primaryWave * Math.min(0.055, (count - 1) * 0.007) * surge;
              root.tiltVel += (-26 * (root.tilt - baseSwayTarget) - 6.2 * root.tiltVel) * dt;
              root.tilt = clamp(root.tilt + root.tiltVel * dt, -0.14, 0.14);
            }

            for (let depth = 1; depth < count; depth += 1) {
              const sm = chain[depth];
              const parent = chain[depth - 1];
              const pGeom = getSnowmanGeometry(parent);
              const rBot = sm.tiers[0];

              // Target per-joint bend grows smoothly with tower count & height so:
              //   count=2 -> ~2.5 deg total, count=3 -> ~5.5 deg, count=4 -> ~10 deg,
              //   count=5 -> ~15.5 deg, count=6 -> ~22-30 deg, count=7..10 -> ~28-46 deg!
              const heightRatio = depth / (count - 1);
              const perJointAmp =
                (0.016 + Math.pow(Math.max(0, count - 1), 1.28) * 0.0072) *
                (0.55 + 0.65 * heightRatio);
              const jointTarget =
                (primaryWave * surge + windFactor * 0.22) * perJointAmp +
                sm.riderOffsetX * 0.0022;

              // Smooth underdamped elastic spring (keeps motion fluid & expressive, never jittery)
              const springK = Math.max(7.5, 20.0 - count * 1.05);
              const dampRatio = count >= MIN_TOPPLE_TOWER_COUNT ? 0.24 : 0.38;
              const damping = 2.0 * Math.sqrt(springK) * dampRatio;

              // Extra height amplification on big swings when tower is 6+ snowmen tall
              const tallAmplify = count >= MIN_TOPPLE_TOWER_COUNT
                ? (count - MIN_TOPPLE_TOWER_COUNT + 1) * 0.42 * Math.sin(sm.tilt)
                : 0;

              const angAcc =
                -springK * (sm.localTilt - jointTarget) -
                damping * sm.tiltVel +
                tallAmplify;

              sm.tiltVel += angAcc * dt;
              sm.localTilt = clamp(sm.localTilt + sm.tiltVel * dt, -0.45, 0.45);
              sm.tilt = parent.tilt + sm.localTilt;

              // Exact Forward Kinematics: weld rider's foot strictly to parent's rotated crown!
              const cosP = Math.cos(parent.tilt);
              const sinP = Math.sin(parent.tilt);
              const attachFootX = pGeom.crownX + sm.riderOffsetX * cosP;
              const attachFootY = pGeom.crownY + sm.riderOffsetX * sinP + rBot * 0.12;
              sm.x = attachFootX;
              sm.y = attachFootY - rBot;
              sm.vx = 0;
              sm.vy = 0;
              sm.grounded = parent.grounded;
            }

            // Cascade topple: when a tall tower (6+ snowmen) swings past TOPPLE_ANGLE,
            // snap off the upper 2..5 snowmen TOGETHER so several tumble down at once!
            const topSm = chain[count - 1];
            if (count >= MIN_TOPPLE_TOWER_COUNT && Math.abs(topSm.tilt) > TOPPLE_ANGLE) {
              const dropCount = clamp(
                Math.round(count * 0.36) + (Math.random() < 0.5 ? 1 : 0),
                2,
                Math.max(2, count - 3)
              );
              const breakIdx = clamp(count - dropCount, 2, count - 1);
              toppleSubtower(chain[breakIdx], Math.sign(topSm.tilt) || 1);
            }
          }
        }

        // ---- pointer interaction -------------------------------------------
        function hitTestPointer(px, py) {
          for (let i = balls.length - 1; i >= 0; i -= 1) {
            const b = balls[i];
            if (Math.hypot(px - b.x, py - b.y) <= b.r + 7) {
              return { kind: 'ball', entity: b, x: b.x, y: b.y, r: b.r };
            }
          }
          const orderedSnowmen = snowmen.slice().sort((a, b) => getTowerDepth(b) - getTowerDepth(a));
          for (let i = 0; i < orderedSnowmen.length; i += 1) {
            const sm = orderedSnowmen[i];
            const geom = getSnowmanGeometry(sm);
            for (let ti = geom.spheres.length - 1; ti >= 0; ti -= 1) {
              const sp = geom.spheres[ti];
              if (Math.hypot(px - sp.x, py - sp.y) <= sp.r + 6) {
                return { kind: 'snowman', entity: sm, x: sm.x, y: sm.y, r: sm.tiers[0] };
              }
            }
          }
          if (trackedCard && prefsRef.current.frost && getActiveMode() !== 'off') {
            const c = trackedCard;
            if (px >= c.left + 6 && px <= c.right - 6) {
              const localH = getLocalSnowAround(c, px, 2);
              const baseTop = getCardTopYAt(c, px);
              if (localH >= 0.8 && py >= baseTop - localH - 12 && py <= baseTop + 3) {
                return { kind: 'snow', x: px, y: baseTop - localH * 0.5, r: 7 };
              }
            }
          }
          return null;
        }

        function onPointerDown(ev) {
          bridgeModifierHeld = Boolean(ev.ctrlKey || ev.altKey);
          if (ev.button !== 0) return;
          if (getActiveMode() === 'off' || !prefsRef.current.frost) return;
          const hit = hitTestPointer(ev.clientX, ev.clientY);
          if (!hit) return;

          ev.preventDefault();

          if (hit.kind === 'ball') {
            const b = hit.entity;
            b.vx = 0;
            b.vy = 0;
            b.omega = 0;
            b.grounded = false;
            drag = {
              kind: 'ball',
              entity: b,
              pointerId: ev.pointerId,
              lastX: ev.clientX,
              lastY: ev.clientY,
              vx: 0,
              vy: 0,
              lastMoveMs: Date.now(),
              scoopedDist: 0,
            };
          } else if (hit.kind === 'snowman') {
            const sm = hit.entity;
            sm.ridingOn = null;
            sm.bridge = null;
            detachRidersOf(sm);
            sm.toppled = false;
            sm.tilt = 0;
            sm.localTilt = 0;
            sm.tiltVel = 0;
            sm.omega = 0;
            sm.vx = 0;
            sm.vy = 0;
            sm.grounded = false;
            drag = {
              kind: 'snowman',
              entity: sm,
              pointerId: ev.pointerId,
              lastX: ev.clientX,
              lastY: ev.clientY,
              vx: 0,
              vy: 0,
              lastMoveMs: Date.now(),
              scoopedDist: 0,
            };
          } else if (hit.kind === 'snow' && trackedCard) {
            const taken = scoopSnow(trackedCard, ev.clientX, 0.55, 2);
            const startR = clamp(BALL_MIN_R + Math.sqrt(taken) * 0.35, BALL_MIN_R, 5.2);
            const b = createSnowball(ev.clientX, ev.clientY - startR * 0.4, startR);
            for (let k = 0; k < 3; k += 1) {
              spawnPopSpeck(
                ev.clientX + (Math.random() - 0.5) * 8,
                ev.clientY,
                (Math.random() - 0.5) * 42,
                -(18 + Math.random() * 34),
                0.85 + Math.random() * 0.9,
                0.32 + Math.random() * 0.22
              );
            }
            drag = {
              kind: 'rolling',
              entity: b,
              pointerId: ev.pointerId,
              lastX: ev.clientX,
              lastY: ev.clientY,
              vx: 0,
              vy: 0,
              lastMoveMs: Date.now(),
              scoopedDist: 0,
            };
          }
        }

        function onPointerMove(ev) {
          bridgeModifierHeld = Boolean(ev.ctrlKey || ev.altKey);
          const px = ev.clientX;
          const py = ev.clientY;

          if (!drag) {
            hoverState = hitTestPointer(px, py);
            return;
          }

          const nowMs = Date.now();
          const dtMove = Math.max(0.008, (nowMs - drag.lastMoveMs) / 1000);
          const dx = px - drag.lastX;
          const dy = py - drag.lastY;
          const instVx = clamp(dx / dtMove, -900, 900);
          const instVy = clamp(dy / dtMove, -900, 900);
          drag.vx = drag.vx * 0.45 + instVx * 0.55;
          drag.vy = drag.vy * 0.45 + instVy * 0.55;
          drag.lastX = px;
          drag.lastY = py;
          drag.lastMoveMs = nowMs;

          const ent = drag.entity;
          const distMoved = Math.hypot(dx, dy);

          if (drag.kind === 'rolling' || drag.kind === 'ball') {
            ent.x = px;
            ent.y = py;
            ent.angle += (dx / Math.max(4, ent.r)) * 0.85;

            if (trackedCard && ent.r < BALL_MAX_R) {
              const c = trackedCard;
              const baseTop = getCardTopYAt(c, px);
              const snowH = getLocalSnowAround(c, px, 2);
              const nearSnowBand =
                px >= c.left + 4 &&
                px <= c.right - 4 &&
                py >= baseTop - snowH - ent.r - 16 &&
                py <= baseTop + ent.r + 12;

              if (nearSnowBand && snowH > 0.25 && distMoved > 1.2) {
                const desired = clamp(distMoved * 0.028, 0.04, 0.45);
                const taken = scoopSnow(c, px, desired, 2);
                if (taken > 0) {
                  ent.r = Math.min(BALL_MAX_R, Math.sqrt(ent.r * ent.r + taken * 2.1));
                  drag.scoopedDist += distMoved;
                  if (drag.scoopedDist > 13) {
                    drag.scoopedDist = 0;
                    spawnPopSpeck(
                      px + (Math.random() - 0.5) * ent.r,
                      baseTop - snowH * 0.5,
                      -dx * 1.2 + (Math.random() - 0.5) * 40,
                      -(18 + Math.random() * 38),
                      0.8 + Math.random() * 1.0,
                      0.32 + Math.random() * 0.24
                    );
                  }
                }
              }
            }
          } else if (drag.kind === 'snowman') {
            ent.x = px;
            ent.y = py;
            // Subtle inertia lean while carrying a snowman in hand
            ent.tilt = clamp(drag.vx * 0.00035, -0.22, 0.22);
          }
        }

        function onPointerUp(ev) {
          bridgeModifierHeld = Boolean(ev.ctrlKey || ev.altKey);
          if (!drag) return;
          const ent = drag.entity;
          const staleMs = Date.now() - drag.lastMoveMs;
          const decay = staleMs > 90 ? 0.15 : 0.78;
          ent.vx = clamp(drag.vx * decay, -680, 680);
          ent.vy = clamp(drag.vy * decay, -680, 680);

          const gentleRelease = Math.hypot(ent.vx, ent.vy) < 260;

          if (drag.kind === 'rolling' || drag.kind === 'ball') {
            ent.omega = ent.vx / Math.max(4, ent.r);

            if (gentleRelease) {
              let merged = false;
              for (let s = 0; s < snowmen.length; s += 1) {
                const sm = snowmen[s];
                if (sm.toppled || sm.tiers.length !== 2 || hasRider(sm)) continue;
                const geom = getSnowmanGeometry(sm);
                const head = geom.head;
                const d = Math.hypot(ent.x - head.x, ent.y - head.y);
                if (
                  d <= ent.r + head.r + 16 &&
                  ent.y < head.y - head.r * 0.15 &&
                  Math.abs(ent.x - head.x) <= head.r * 1.15 &&
                  isSnowmanRatioValid(ent.r, head.r)
                ) {
                  upgradeSnowmanWithTopBall(sm, ent);
                  balls = balls.filter((b) => b !== ent);
                  merged = true;
                  break;
                }
              }
              if (!merged) {
                for (let i = 0; i < balls.length; i += 1) {
                  const other = balls[i];
                  if (other === ent) continue;
                  const d = Math.hypot(ent.x - other.x, ent.y - other.y);
                  if (
                    d <= ent.r + other.r + 14 &&
                    ent.y < other.y - other.r * 0.25 &&
                    Math.abs(ent.x - other.x) <= other.r * 1.05 &&
                    isSnowmanRatioValid(ent.r, other.r)
                  ) {
                    createSnowmanFromBalls(other, ent);
                    balls = balls.filter((b) => b !== ent && b !== other);
                    break;
                  }
                }
              }
            }
          } else if (drag.kind === 'snowman' && gentleRelease) {
            const rBot = ent.tiers[0];
            let placed = false;

            // 1. Friendly snap: Castle Pyramid Bridge between TWO neighboring snowmen (ONLY when Ctrl or Alt is held!)
            if (bridgeModifierHeld) {
              const bridgeSaddle = findBestCastleBridge(ent, 30);
              if (bridgeSaddle) {
                mountSnowmanOnBridge(ent, bridgeSaddle);
                placed = true;
              }
            }

            // 2. Friendly snap: Single-column stack on top of ONE snowman ("叠罗汉")
            if (!placed) {
              for (let j = 0; j < snowmen.length; j += 1) {
                const other = snowmen[j];
                if (other === ent || other.toppled || hasRider(other) || isAncestorOf(ent, other)) continue;
                const otherGeom = getSnowmanGeometry(other);
                const align = Math.abs(ent.x - otherGeom.crownX);
                const dy = (ent.y + rBot) - otherGeom.crownY;
                if (align <= otherGeom.head.r + rBot * 1.15 && dy >= -32 && dy <= 32) {
                  mountSnowmanOnSnowman(ent, other);
                  placed = true;
                  break;
                }
              }
            }

            // 3. Friendly snap: set a 2-tier snowman onto a bigger base snowball -> 3-tier snowman!
            if (!placed && ent.tiers.length === 2) {
              for (let i = 0; i < balls.length; i += 1) {
                const base = balls[i];
                const d = Math.hypot(ent.x - base.x, ent.y - base.y);
                if (
                  ent.y < base.y - base.r * 0.15 &&
                  Math.abs(ent.x - base.x) <= base.r * 1.1 &&
                  d <= rBot + base.r + 14 &&
                  isSnowmanRatioValid(rBot, base.r)
                ) {
                  upgradeSnowmanWithBaseBall(ent, base);
                  balls.splice(i, 1);
                  break;
                }
              }
            }
          }

          drag = null;
          hoverState = hitTestPointer(ev.clientX, ev.clientY);
        }

        function onDoubleClick(ev) {
          const hit = hitTestPointer(ev.clientX, ev.clientY);
          if (!hit || hit.kind !== 'snowman') return;
          const sm = hit.entity;
          detachRidersOf(sm);
          snowmen = snowmen.filter((s) => s !== sm);
          const geom = getSnowmanGeometry(sm);
          for (let k = 0; k < 24; k += 1) {
            const spPick = geom.spheres[k % geom.spheres.length];
            const a = Math.random() * Math.PI * 2;
            const speed = 25 + Math.random() * 85;
            spawnPopSpeck(
              spPick.x + (Math.random() - 0.5) * spPick.r,
              spPick.y + (Math.random() - 0.5) * spPick.r,
              Math.cos(a) * speed,
              Math.sin(a) * speed - 35,
              1.0 + Math.random() * 1.5,
              0.45 + Math.random() * 0.40
            );
          }
        }

        function resize() {
          dpr = Math.min(window.devicePixelRatio || 1, 2);
          width = window.innerWidth;
          height = window.innerHeight;
          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);
          canvas.style.width = width + 'px';
          canvas.style.height = height + 'px';
          c2d.setTransform(dpr, 0, 0, dpr, 0, 0);

          const mode = getActiveMode();
          if (flakes.length === 0 && mode !== 'off') {
            const count = targetFlakeCount(mode);
            for (let i = 0; i < count; i += 1) {
              flakes.push(spawnFlake(mode, true));
            }
          }
        }

        // ---- gentler typing-driven melt + popping snow specks --------------
        function triggerTypingThaw(isEnterBurst) {
          if (!trackedCard) return;
          if (!prefsRef.current.frost || getActiveMode() === 'off') return;

          const nowMs = Date.now();
          if (!isEnterBurst && nowMs - lastBurstWallMs < 40) return;
          lastBurstWallMs = nowMs;
          lastTypeTs = elapsed;

          const snowyCols = [];
          for (let i = 1; i < buckets - 1; i += 1) {
            if (profile[i] > 0.25) snowyCols.push(i);
          }

          const frostDrop = isEnterBurst ? 0.095 : 0.032;
          const pileKeep = isEnterBurst ? 0.86 : 0.935;
          const pileFlatMelt = isEnterBurst ? 0.14 : 0.055;
          frostLevel = Math.max(0, frostLevel - frostDrop);
          for (let i = 0; i < buckets; i += 1) {
            if (profile[i] > 0) {
              profile[i] = Math.max(0, profile[i] * pileKeep - pileFlatMelt);
            }
          }

          if (snowyCols.length === 0) return;

          const rect = trackedCard;
          const count = Math.min(
            isEnterBurst ? 14 : 5,
            Math.max(2, Math.ceil(snowyCols.length / 10))
          );

          for (let k = 0; k < count; k += 1) {
            const col = snowyCols[Math.floor(Math.random() * snowyCols.length)];
            const px = rect.left + col * DRIFT_BUCKET + (Math.random() - 0.5) * DRIFT_BUCKET;
            const localH = Math.max(1, profile[col]);
            const py = rect.top - Math.random() * localH;
            spawnPopSpeck(
              px,
              py,
              (Math.random() - 0.5) * 92,
              -(38 + Math.random() * 76),
              0.9 + Math.random() * 1.4,
              0.44 + Math.random() * 0.42
            );
          }
        }

        function onKeyDown(ev) {
          if (ev.ctrlKey || ev.altKey || ev.key === 'Control' || ev.key === 'Alt') {
            bridgeModifierHeld = true;
          }
          if (!trackedCard || !trackedCard.el.contains(ev.target)) return;
          if (IGNORED_KEYS.has(ev.key)) return;
          if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
          const isEnterSend = ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing;
          triggerTypingThaw(isEnterSend);
        }

        function onKeyUp(ev) {
          bridgeModifierHeld = Boolean(ev.ctrlKey || ev.altKey);
        }

        function onWindowBlur() {
          bridgeModifierHeld = false;
        }

        function onInput(ev) {
          if (!trackedCard || !trackedCard.el.contains(ev.target)) return;
          triggerTypingThaw(false);
        }

        // ---- rendering: hoarfrost, snow pile, snowballs, silky snowmen -----
        function drawCornerFrost(card, frost) {
          const { left, top, width: w, height: h, radii } = card;
          const f = clamp(frost, 0, 1);
          if (f <= 0.01) return;

          const rimAlpha = smoothstep(0.03, 0.54, f);
          const bloomAlpha = smoothstep(0.24, 0.94, f);
          const fitX = Math.min(1, w / 460);
          const fitY = Math.min(1, h / 96);
          const fit = Math.max(0.55, Math.min(fitX, fitY));

          c2d.save();
          traceRoundRect(c2d, left, top, w, h, radii);
          c2d.clip();

          const topSheen = c2d.createLinearGradient(0, top, 0, top + Math.min(h * 0.28, 18));
          if (dark) {
            topSheen.addColorStop(0, `rgba(224, 236, 248, ${(0.08 * f).toFixed(3)})`);
            topSheen.addColorStop(1, 'rgba(224, 236, 248, 0)');
          } else {
            topSheen.addColorStop(0, `rgba(148, 186, 224, ${(0.14 * f).toFixed(3)})`);
            topSheen.addColorStop(1, 'rgba(148, 186, 224, 0)');
          }
          c2d.fillStyle = topSheen;
          c2d.fillRect(left, top, w, Math.min(h * 0.28, 18));

          function paintCorner(tex, ox, oy, sx, sy, mult) {
            const dw = tex.w * fit;
            const dh = tex.h * fit;
            if (rimAlpha > 0.01) {
              c2d.save();
              c2d.globalAlpha = clamp(rimAlpha * mult, 0, 1);
              c2d.translate(ox, oy);
              c2d.scale(sx, sy);
              c2d.drawImage(tex.rim, 0, 0, dw, dh);
              c2d.restore();
            }
            if (bloomAlpha > 0.01) {
              c2d.save();
              c2d.globalAlpha = clamp(bloomAlpha * mult, 0, 1);
              c2d.translate(ox, oy);
              c2d.scale(sx, sy);
              c2d.drawImage(tex.bloom, 0, 0, dw, dh);
              c2d.restore();
            }
          }

          paintCorner(assets.corners.tr, left + w, top, -1, 1, 1.0);
          paintCorner(assets.corners.bl, left, top + h, 1, -1, 0.94);
          paintCorner(assets.corners.tl, left, top, 1, 1, 0.72);
          paintCorner(assets.corners.br, left + w, top + h, -1, -1, 0.76);

          c2d.restore();

          c2d.save();
          const rimGrad = c2d.createLinearGradient(0, top, 0, top + h);
          if (dark) {
            rimGrad.addColorStop(0, `rgba(224, 238, 252, ${(0.42 * f).toFixed(3)})`);
            rimGrad.addColorStop(0.5, `rgba(182, 204, 226, ${(0.18 * f).toFixed(3)})`);
            rimGrad.addColorStop(1, `rgba(205, 224, 242, ${(0.30 * f).toFixed(3)})`);
          } else {
            rimGrad.addColorStop(0, `rgba(126, 170, 214, ${(0.56 * f).toFixed(3)})`);
            rimGrad.addColorStop(0.5, `rgba(148, 186, 222, ${(0.28 * f).toFixed(3)})`);
            rimGrad.addColorStop(1, `rgba(130, 174, 218, ${(0.40 * f).toFixed(3)})`);
          }
          traceRoundRect(c2d, left + 0.5, top + 0.5, w - 1, h - 1, radii.map((r) => Math.max(0, r - 0.5)));
          c2d.strokeStyle = rimGrad;
          c2d.lineWidth = 1.05;
          c2d.stroke();
          c2d.restore();
        }

        function drawPhysicalSnowPile(card) {
          if (buckets < 4) return;
          const { left, top, width: w, radii } = card;
          const [tl, tr] = radii;

          let peak = 0;
          const ptsX = new Float32Array(buckets);
          const ptsTopY = new Float32Array(buckets);
          const ptsBaseY = new Float32Array(buckets);

          for (let i = 0; i < buckets; i += 1) {
            const localX = Math.min(w, i * DRIFT_BUCKET);
            ptsX[i] = left + localX;

            let baseY = top + 0.6;
            if (localX < tl) {
              const dx = tl - localX;
              baseY = top + tl - Math.sqrt(Math.max(0, tl * tl - dx * dx)) + 0.6;
            } else if (localX > w - tr) {
              const dx = localX - (w - tr);
              baseY = top + tr - Math.sqrt(Math.max(0, tr * tr - dx * dx)) + 0.6;
            }
            ptsBaseY[i] = baseY;

            const hVal = profile[i];
            if (hVal > peak) peak = hVal;
            ptsTopY[i] = baseY - hVal;
          }

          if (peak < 0.22) return;

          c2d.save();
          c2d.globalAlpha = 1;

          c2d.beginPath();
          c2d.moveTo(ptsX[0], ptsBaseY[0]);
          for (let i = 0; i < buckets - 1; i += 1) {
            const mx = (ptsX[i] + ptsX[i + 1]) * 0.5;
            const my = (ptsTopY[i] + ptsTopY[i + 1]) * 0.5;
            c2d.quadraticCurveTo(ptsX[i], ptsTopY[i], mx, my);
          }
          c2d.lineTo(ptsX[buckets - 1], ptsBaseY[buckets - 1]);
          for (let i = buckets - 1; i >= 0; i -= 1) {
            c2d.lineTo(ptsX[i], ptsBaseY[i]);
          }
          c2d.closePath();

          const snowGrad = c2d.createLinearGradient(0, top - peak, 0, top + 1);
          if (dark) {
            snowGrad.addColorStop(0, '#ffffff');
            snowGrad.addColorStop(0.60, '#f5f9fe');
            snowGrad.addColorStop(0.88, '#e2eef9');
            snowGrad.addColorStop(1, '#cde0f2');
          } else {
            snowGrad.addColorStop(0, '#ffffff');
            snowGrad.addColorStop(0.55, '#f2f8fe');
            snowGrad.addColorStop(0.86, '#d6e7f7');
            snowGrad.addColorStop(1, '#bad4ee');
          }
          c2d.fillStyle = snowGrad;
          c2d.fill();

          c2d.beginPath();
          let drawing = false;
          for (let i = 0; i < buckets - 1; i += 1) {
            if (profile[i] > 0.25 || profile[i + 1] > 0.25) {
              const mx = (ptsX[i] + ptsX[i + 1]) * 0.5;
              const my = (ptsTopY[i] + ptsTopY[i + 1]) * 0.5;
              if (!drawing) {
                c2d.moveTo(ptsX[i], ptsTopY[i]);
                drawing = true;
              }
              c2d.quadraticCurveTo(ptsX[i], ptsTopY[i], mx, my);
            } else {
              drawing = false;
            }
          }
          c2d.strokeStyle = dark ? '#ffffff' : 'rgba(156, 194, 228, 0.80)';
          c2d.lineWidth = 0.8;
          c2d.stroke();

          c2d.restore();
        }

        function drawCrownCue(x, y) {
          c2d.save();
          c2d.strokeStyle = dark ? 'rgba(220, 242, 255, 0.82)' : 'rgba(82, 152, 224, 0.80)';
          c2d.lineWidth = 1.4;
          c2d.beginPath();
          c2d.arc(x, y, 4.5 + Math.sin(elapsed * 7) * 1.1, 0, Math.PI * 2);
          c2d.stroke();
          c2d.restore();
        }

        function drawSnowSphere(x, y, r, angle, specks, highlightCrown) {
          c2d.save();
          c2d.shadowColor = dark ? 'rgba(6, 14, 26, 0.42)' : 'rgba(72, 118, 168, 0.25)';
          c2d.shadowBlur = 5;
          c2d.shadowOffsetY = 2;

          const grad = c2d.createRadialGradient(
            x - r * 0.30,
            y - r * 0.32,
            r * 0.12,
            x,
            y,
            r
          );
          if (dark) {
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.58, '#eef5fc');
            grad.addColorStop(0.88, '#d4e5f5');
            grad.addColorStop(1, '#bdd4ec');
          } else {
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.55, '#edf5fd');
            grad.addColorStop(0.86, '#cde0f3');
            grad.addColorStop(1, '#b1cde8');
          }
          c2d.fillStyle = grad;
          c2d.beginPath();
          c2d.arc(x, y, r, 0, Math.PI * 2);
          c2d.fill();

          c2d.shadowColor = 'transparent';
          c2d.shadowBlur = 0;
          c2d.shadowOffsetY = 0;

          if (specks && r >= 5.5) {
            c2d.fillStyle = dark ? 'rgba(162, 194, 224, 0.38)' : 'rgba(128, 168, 206, 0.42)';
            for (let i = 0; i < specks.length; i += 1) {
              const sp = specks[i];
              const a = sp.a + angle;
              const sx = x + Math.cos(a) * r * sp.d;
              const sy = y + Math.sin(a) * r * sp.d;
              c2d.beginPath();
              c2d.arc(sx, sy, sp.s, 0, Math.PI * 2);
              c2d.fill();
            }
          }

          c2d.strokeStyle = dark ? 'rgba(255, 255, 255, 0.72)' : 'rgba(146, 188, 226, 0.78)';
          c2d.lineWidth = 0.8;
          c2d.beginPath();
          c2d.arc(x, y, r, 0, Math.PI * 2);
          c2d.stroke();

          if (highlightCrown) {
            drawCrownCue(x, y - r);
          }

          c2d.restore();
        }

        function drawSnowman(sm, highlightCrown) {
          const geom = getSnowmanGeometry(sm);
          const { footX, footY, spheres, hasHat, hatHeight, crownX, crownY } = geom;
          const isThreeTier = spheres.length >= 3;

          // Draw entirely in sm's local upright frame rotated smoothly around (footX, footY)!
          // Because footX/footY/tilt match getSnowmanGeometry() identically, joints are 100% locked.
          c2d.save();
          const scaleY = 1 + sm.squish;
          const scaleX = 1 / Math.sqrt(Math.max(0.6, scaleY));
          c2d.translate(footX, footY);
          c2d.rotate(sm.tilt);
          c2d.scale(scaleX, scaleY);

          const localSpheres = spheres.map((sp) => ({ x: 0, y: sp.ly, r: sp.r }));
          const torsoSp = isThreeTier ? localSpheres[1] : localSpheres[0];
          const headSp = localSpheres[localSpheres.length - 1];
          const neckY = torsoSp.y - torsoSp.r * 0.84;

          // 1. Twig arms
          c2d.strokeStyle = dark ? '#8a684d' : '#73533b';
          c2d.lineWidth = Math.max(1.15, torsoSp.r * 0.11);
          c2d.lineCap = 'round';
          const armLen = torsoSp.r * 0.96;
          c2d.beginPath();
          c2d.moveTo(-torsoSp.r * 0.82, torsoSp.y - torsoSp.r * 0.12);
          c2d.lineTo(-torsoSp.r * 0.82 - armLen * 0.85, torsoSp.y - torsoSp.r * 0.54);
          c2d.moveTo(-torsoSp.r * 0.82 - armLen * 0.52, torsoSp.y - torsoSp.r * 0.38);
          c2d.lineTo(-torsoSp.r * 0.82 - armLen * 0.70, torsoSp.y - torsoSp.r * 0.70);

          c2d.moveTo(torsoSp.r * 0.82, torsoSp.y - torsoSp.r * 0.12);
          c2d.lineTo(torsoSp.r * 0.82 + armLen * 0.85, torsoSp.y - torsoSp.r * 0.54);
          c2d.moveTo(torsoSp.r * 0.82 + armLen * 0.52, torsoSp.y - torsoSp.r * 0.38);
          c2d.lineTo(torsoSp.r * 0.82 + armLen * 0.70, torsoSp.y - torsoSp.r * 0.70);
          c2d.stroke();

          // 2. Lower snow spheres + coal buttons
          for (let i = 0; i < localSpheres.length - 1; i += 1) {
            const sp = localSpheres[i];
            drawSnowSphere(0, sp.y, sp.r, 0, null, false);
            c2d.fillStyle = '#242b38';
            const btnR = clamp(sp.r * 0.11, 0.95, 2.0);
            c2d.beginPath();
            if (isThreeTier && i === 0) {
              c2d.arc(0, sp.y - sp.r * 0.08, btnR, 0, Math.PI * 2);
            } else {
              c2d.arc(0, sp.y - sp.r * 0.22, btnR, 0, Math.PI * 2);
              c2d.arc(0, sp.y + sp.r * 0.22, btnR, 0, Math.PI * 2);
            }
            c2d.fill();
          }

          // 3. Hanging knitted scarf tail
          const scarfW = Math.max(headSp.r * 1.48, torsoSp.r * 0.94);
          const scarfH = clamp(headSp.r * 0.44, 2.4, 4.8);
          const tailFlutter = Math.sin(sm.scarfPhase) * 1.8;
          c2d.fillStyle = sm.scarf.main;
          c2d.beginPath();
          c2d.moveTo(sm.facing * scarfW * 0.24, neckY);
          c2d.quadraticCurveTo(
            sm.facing * (scarfW * 0.42 + tailFlutter * 0.4),
            neckY + torsoSp.r * 0.48,
            sm.facing * (scarfW * 0.36 + tailFlutter),
            neckY + torsoSp.r * 0.92
          );
          c2d.lineTo(sm.facing * (scarfW * 0.12 + tailFlutter * 0.8), neckY + torsoSp.r * 0.86);
          c2d.quadraticCurveTo(
            sm.facing * (scarfW * 0.20 + tailFlutter * 0.3),
            neckY + torsoSp.r * 0.44,
            sm.facing * scarfW * 0.04,
            neckY
          );
          c2d.closePath();
          c2d.fill();

          // 4. Head sphere
          drawSnowSphere(0, headSp.y, headSp.r, 0, null, false);

          // Scarf collar band
          c2d.fillStyle = sm.scarf.main;
          traceRoundRect(c2d, -scarfW * 0.5, neckY - scarfH * 0.45, scarfW, scarfH, [
            scarfH * 0.45, scarfH * 0.45, scarfH * 0.45, scarfH * 0.45,
          ]);
          c2d.fill();
          c2d.fillStyle = sm.scarf.stripe;
          c2d.fillRect(-scarfW * 0.26, neckY - scarfH * 0.45, scarfW * 0.10, scarfH);
          c2d.fillRect(scarfW * 0.12, neckY - scarfH * 0.45, scarfW * 0.10, scarfH);

          // 5. Crisp coal eyes
          const eyeOffX = headSp.r * 0.32;
          const eyeY = headSp.y - headSp.r * 0.16;
          const eyeR = clamp(headSp.r * 0.135, 0.9, 1.9);
          c2d.fillStyle = '#1b2230';
          c2d.beginPath();
          c2d.arc(-eyeOffX, eyeY, eyeR, 0, Math.PI * 2);
          c2d.arc(eyeOffX, eyeY, eyeR, 0, Math.PI * 2);
          c2d.fill();
          c2d.fillStyle = '#ffffff';
          c2d.beginPath();
          c2d.arc(-eyeOffX - eyeR * 0.25, eyeY - eyeR * 0.25, eyeR * 0.32, 0, Math.PI * 2);
          c2d.arc(eyeOffX - eyeR * 0.25, eyeY - eyeR * 0.25, eyeR * 0.32, 0, Math.PI * 2);
          c2d.fill();

          // 6. Tapered carrot nose
          const noseLen = clamp(headSp.r * 0.68, 3.4, 8.2);
          const noseHalf = clamp(headSp.r * 0.16, 0.95, 2.0);
          const noseY = headSp.y + headSp.r * 0.06;
          c2d.fillStyle = '#ef7e2a';
          c2d.beginPath();
          c2d.moveTo(0, noseY - noseHalf);
          c2d.lineTo(sm.facing * noseLen, noseY + noseHalf * 0.25);
          c2d.lineTo(0, noseY + noseHalf);
          c2d.closePath();
          c2d.fill();

          // 7. Signature winter top hat for classic 3-tier snowmen
          if (hasHat) {
            const brimW = headSp.r * 2.05;
            const brimH = clamp(headSp.r * 0.24, 1.8, 3.0);
            const crownW = headSp.r * 1.28;
            const hatBaseY = headSp.y - headSp.r * 0.84;

            c2d.fillStyle = dark ? '#2a303c' : '#2c3340';
            traceRoundRect(
              c2d,
              -crownW * 0.5,
              hatBaseY - hatHeight,
              crownW,
              hatHeight + 1,
              [2.2, 2.2, 0.5, 0.5]
            );
            c2d.fill();

            const bandH = clamp(hatHeight * 0.24, 1.5, 2.6);
            c2d.fillStyle = sm.scarf.main;
            c2d.fillRect(-crownW * 0.5, hatBaseY - bandH - 0.5, crownW, bandH);

            c2d.fillStyle = dark ? '#202530' : '#222833';
            traceRoundRect(
              c2d,
              -brimW * 0.5,
              hatBaseY - brimH * 0.45,
              brimW,
              brimH,
              [brimH * 0.5, brimH * 0.5, brimH * 0.5, brimH * 0.5]
            );
            c2d.fill();

            c2d.strokeStyle = 'rgba(255, 255, 255, 0.25)';
            c2d.lineWidth = 0.7;
            c2d.beginPath();
            c2d.moveTo(-crownW * 0.44, hatBaseY - hatHeight + 0.8);
            c2d.lineTo(crownW * 0.44, hatBaseY - hatHeight + 0.8);
            c2d.stroke();
          }

          c2d.restore();

          if (highlightCrown) {
            drawCrownCue(crownX, crownY);
          }
        }

        // ---- main animation loop -------------------------------------------
        function step(now) {
          if (!running) return;
          const dt = lastTs ? Math.min((now - lastTs) / 1000, 0.05) : 0.016;
          lastTs = now;
          elapsed += dt;

          const nowDark = isDarkTheme();
          if (nowDark !== dark) {
            dark = nowDark;
            assets = buildAssetPack(dark);
          }

          if (prefsRef.current.resetSeq !== lastResetSeqRef.current) {
            lastResetSeqRef.current = prefsRef.current.resetSeq;
            frostLevel = 0;
            frostVisual = 0;
            lastTypeTs = -100;
            profile.fill(0);
            balls = [];
            snowmen = [];
            drag = null;
          }

          const mode = getActiveMode();
          const skyCfg = mode === 'heavy' ? SKY_CFG.heavy : SKY_CFG.light;
          const frostEnabled = mode !== 'off' && prefsRef.current.frost;
          const isWarmFromTyping = (elapsed - lastTypeTs) < IDLE_BEFORE_REFREEZE_SEC;

          const wantedCount = targetFlakeCount(mode);
          if (flakes.length < wantedCount) {
            const add = Math.min(6, wantedCount - flakes.length);
            for (let i = 0; i < add; i += 1) {
              flakes.push(spawnFlake(mode, false));
            }
          }

          const card = findComposerCard();
          trackedCard = card;
          if (card) {
            ensurePile(card.width);
          }

          const wind = mode === 'off'
            ? 0
            : skyCfg.windBase +
              Math.sin(elapsed * 0.35) * skyCfg.windGust * 0.65 +
              Math.sin(elapsed * 0.87 + 1.3) * skyCfg.windGust * 0.35;

          const meanSnowDepth = card
            ? stepSnowpilePhysics(dt, card, frostEnabled, isWarmFromTyping)
            : 0;

          if (frostEnabled && card) {
            if (!isWarmFromTyping) {
              const snowCoverage = clamp(meanSnowDepth / 5.2, 0, 1);
              const conductRate = 0.012 + snowCoverage * 0.052;
              if (frostLevel < snowCoverage) {
                frostLevel = Math.min(snowCoverage, frostLevel + conductRate * dt);
              }
            }
          } else {
            frostLevel = Math.max(0, frostLevel - 0.25 * dt);
          }

          const easeSpeed = frostLevel < frostVisual ? 8.5 : 4.2;
          frostVisual += (frostLevel - frostVisual) * Math.min(1, dt * easeSpeed);

          stepRigidBodies(dt, card, wind);

          c2d.clearRect(0, 0, width, height);

          if (card) {
            if (frostVisual > 0.005) {
              drawCornerFrost(card, frostVisual);
            }
            drawPhysicalSnowPile(card);
          }

          if (!drag && hoverState && hoverState.kind === 'snow') {
            c2d.save();
            c2d.strokeStyle = dark ? 'rgba(235, 246, 255, 0.55)' : 'rgba(92, 152, 214, 0.55)';
            c2d.lineWidth = 1.1;
            c2d.beginPath();
            c2d.arc(hoverState.x, hoverState.y, 6 + Math.sin(elapsed * 5) * 0.8, 0, Math.PI * 2);
            c2d.stroke();
            c2d.restore();
          }

          const draggedBall = (drag && (drag.kind === 'rolling' || drag.kind === 'ball')) ? drag.entity : null;
          const draggedSnowman = (drag && drag.kind === 'snowman') ? drag.entity : null;
          const previewBridge = (draggedSnowman && bridgeModifierHeld)
            ? findBestCastleBridge(draggedSnowman, 46)
            : null;

          const drawOrderSnowmen = snowmen.slice().sort((a, b) => getTowerDepth(a) - getTowerDepth(b));
          for (let i = 0; i < drawOrderSnowmen.length; i += 1) {
            const sm = drawOrderSnowmen[i];
            if (sm.toppled) {
              drawSnowman(sm, false);
              continue;
            }
            const geom = getSnowmanGeometry(sm);
            let showCrown = false;
            if (draggedBall && sm.tiers.length === 2 && !hasRider(sm)) {
              showCrown =
                isSnowmanRatioValid(draggedBall.r, geom.head.r) &&
                Math.hypot(draggedBall.x - geom.head.x, draggedBall.y - geom.head.y) < (draggedBall.r + geom.head.r) * 3.0;
            } else if (!previewBridge && draggedSnowman && draggedSnowman !== sm && !hasRider(sm) && !isAncestorOf(draggedSnowman, sm)) {
              const d = Math.hypot(draggedSnowman.x - geom.crownX, draggedSnowman.y + draggedSnowman.tiers[0] - geom.crownY);
              showCrown = d < 64;
            }
            drawSnowman(sm, showCrown);
          }

          // Subtle frosty arch shimmer when dragging a snowman into a 2-snowman Castle Pyramid saddle!
          if (previewBridge) {
            c2d.save();
            c2d.strokeStyle = dark ? 'rgba(220, 242, 255, 0.85)' : 'rgba(82, 152, 224, 0.82)';
            c2d.lineWidth = 1.5;
            c2d.beginPath();
            c2d.arc(
              previewBridge.x,
              previewBridge.y + draggedSnowman.tiers[0] * 0.25,
              5.5 + Math.sin(elapsed * 7) * 1.2,
              0,
              Math.PI * 2
            );
            c2d.stroke();
            c2d.restore();
          }

          for (let i = 0; i < balls.length; i += 1) {
            const b = balls[i];
            let showCrown = false;
            if (draggedBall && draggedBall !== b && b.grounded) {
              showCrown =
                isSnowmanRatioValid(draggedBall.r, b.r) &&
                Math.hypot(draggedBall.x - b.x, draggedBall.y - b.y) < (draggedBall.r + b.r) * 2.8;
            } else if (draggedSnowman && draggedSnowman.tiers.length === 2 && b.grounded) {
              showCrown =
                isSnowmanRatioValid(draggedSnowman.tiers[0], b.r) &&
                Math.hypot(draggedSnowman.x - b.x, draggedSnowman.y - b.y) < (draggedSnowman.tiers[0] + b.r) * 2.8;
            }
            drawSnowSphere(b.x, b.y, b.r, b.angle, b.specks, showCrown);
          }

          // Update & draw falling snowflakes
          for (let i = flakes.length - 1; i >= 0; i -= 1) {
            const f = flakes[i];
            const prevY = f.y;

            if (!still) {
              f.phase += dt * f.phaseSpeed;
              f.y += f.vy * dt;
              f.x += (Math.sin(f.phase) * f.sway + wind * f.windScale) * dt;
              f.rot += f.rotSpeed * dt;
            }

            let landed = false;
            if (frostEnabled && card && buckets > 2 && f.x >= card.left + 4 && f.x <= card.right - 4) {
              const bi = clamp(Math.floor((f.x - card.left) / DRIFT_BUCKET), 0, buckets - 1);
              const surfaceY = card.top - profile[bi] * 0.85;
              if (prevY <= surfaceY + 4 && f.y >= surfaceY) {
                landed = true;
                if (!isWarmFromTyping) {
                  depositFlake(card, f.x, f.r);
                  frostLevel = Math.min(1.0, frostLevel + 0.0055);
                }
              }
            }

            const offBottom = f.y - f.r * 2 > height + 12;
            if (landed || offBottom) {
              if (flakes.length > wantedCount) {
                flakes.splice(i, 1);
                continue;
              }
              Object.assign(f, spawnFlake(mode, false));
              continue;
            }

            if (f.x < -f.r * 4) f.x = width + f.r * 3;
            else if (f.x > width + f.r * 4) f.x = -f.r * 3;

            const topFade = smoothstep(-4, 38, f.y);
            const botFade = 1 - smoothstep(height - 30, height + 8, f.y);
            const drawAlpha = f.alpha * topFade * botFade;
            if (drawAlpha <= 0.01) continue;

            c2d.globalAlpha = drawAlpha;
            if (!f.isCrystal) {
              const d = f.r * 2.8;
              c2d.drawImage(assets.flake, f.x - d * 0.5, f.y - d * 0.5, d, d);
            } else {
              const d = f.r * 3.4;
              c2d.save();
              c2d.translate(f.x, f.y);
              c2d.rotate(f.rot);
              c2d.drawImage(assets.crystal, -d * 0.5, -d * 0.5, d, d);
              c2d.restore();
            }
          }

          for (let i = pops.length - 1; i >= 0; i -= 1) {
            const p = pops[i];
            p.age += dt;
            if (p.age >= p.life) {
              pops.splice(i, 1);
              continue;
            }
            const progress = p.age / p.life;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= Math.max(0, 1 - dt * 1.8);
            p.vy += 195 * dt;
            const a = Math.pow(1 - progress, 1.35) * (dark ? 0.96 : 0.90);
            const shrink = 1 - progress * 0.35;
            c2d.globalAlpha = a;
            const d = p.r * 2.9 * shrink;
            c2d.drawImage(assets.flake, p.x - d * 0.5, p.y - d * 0.5, d, d);
          }

          c2d.globalAlpha = 1;
          frameId = window.requestAnimationFrame(step);
        }

        function onVisibility() {
          if (document.hidden) {
            running = false;
            window.cancelAnimationFrame(frameId);
          } else {
            running = true;
            lastTs = 0;
            frameId = window.requestAnimationFrame(step);
          }
        }

        resize();
        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('keyup', onKeyUp, true);
        window.addEventListener('blur', onWindowBlur);
        window.addEventListener('input', onInput, true);
        window.addEventListener('pointerdown', onPointerDown, true);
        window.addEventListener('pointermove', onPointerMove, true);
        window.addEventListener('pointerup', onPointerUp, true);
        window.addEventListener('pointercancel', onPointerUp, true);
        window.addEventListener('dblclick', onDoubleClick, true);
        frameId = window.requestAnimationFrame(step);

        return () => {
          running = false;
          window.cancelAnimationFrame(frameId);
          window.removeEventListener('resize', resize);
          document.removeEventListener('visibilitychange', onVisibility);
          window.removeEventListener('keydown', onKeyDown, true);
          window.removeEventListener('keyup', onKeyUp, true);
          window.removeEventListener('blur', onWindowBlur);
          window.removeEventListener('input', onInput, true);
          window.removeEventListener('pointerdown', onPointerDown, true);
          window.removeEventListener('pointermove', onPointerMove, true);
          window.removeEventListener('pointerup', onPointerUp, true);
          window.removeEventListener('pointercancel', onPointerUp, true);
          window.removeEventListener('dblclick', onDoubleClick, true);
        };
      }, [store]);

      return h('canvas', {
        'aria-hidden': true,
        'data-dsh-xixue-dongjian': '',
        ref: canvasRef,
        style: {
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 5,
        },
      });
    }

    // ---- native-styled DSH UI controls -------------------------------------
    function SnowflakeGlyph({ size, heavy }) {
      return h(
        'svg',
        {
          viewBox: '0 0 16 16',
          width: size || 14,
          height: size || 14,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: heavy ? 1.55 : 1.3,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', { d: 'M8 1.5V14.5M2.37 4.75L13.63 11.25M13.63 4.75L2.37 11.25' }),
        h('path', { d: 'M6.2 3.1L8 4.6L9.8 3.1M6.2 12.9L8 11.4L9.8 12.9' }),
        heavy
          ? h('circle', { cx: 8, cy: 8, r: 1.5, fill: 'currentColor', stroke: 'none' })
          : null
      );
    }

    function ComposerSnowToggle({ store, t }) {
      const tr = t || ((key) => STRINGS.zh[key] || key);
      const prefs = useStore(store);
      const isHeavy = prefs.mode === 'heavy';
      const isOff = prefs.mode === 'off';

      const label = isOff ? tr('toggle.off') : isHeavy ? tr('toggle.heavy') : tr('toggle.light');
      const title = isOff
        ? tr('toggle.title.off')
        : isHeavy
          ? tr('toggle.title.heavy')
          : tr('toggle.title.light');

      return h(
        'button',
        {
          type: 'button',
          className: 'xxdj-pill' + (isHeavy ? ' is-heavy' : isOff ? ' is-off' : ''),
          title,
          'aria-label': title,
          'aria-pressed': isHeavy,
          onMouseDown: (e) => { e.preventDefault(); },
          onClick: () => { store.toggleSnowMode(); },
          onContextMenu: (e) => {
            e.preventDefault();
            store.togglePower();
          },
        },
        h(SnowflakeGlyph, { size: 13, heavy: isHeavy }),
        h('span', null, label)
      );
    }

    function SnowSettingsCard({ store, compact, t }) {
      const tr = t || ((key) => STRINGS.zh[key] || key);
      const prefs = useStore(store);

      const modes = [
        { id: 'off', label: tr('mode.off') },
        { id: 'light', label: tr('mode.light') },
        { id: 'heavy', label: tr('mode.heavy') },
      ];

      return h(
        'div',
        { className: compact ? 'xxdj-detail-card' : 'xxdj-settings-row' },
        h(
          'div',
          { className: 'xxdj-settings-head' },
          h(
            'div',
            { className: 'xxdj-settings-text' },
            h('div', { className: 'xxdj-settings-title' }, tr('settings.title')),
            h(
              'div',
              { className: 'xxdj-settings-desc' },
              tr('settings.desc')
            )
          ),
          h(
            'div',
            { className: 'xxdj-seg', role: 'radiogroup', 'aria-label': tr('settings.intensity') },
            modes.map((m) =>
              h(
                'button',
                {
                  key: m.id,
                  type: 'button',
                  role: 'radio',
                  'aria-checked': prefs.mode === m.id,
                  className: 'xxdj-seg-btn' + (prefs.mode === m.id ? ' is-active' : ''),
                  onClick: () => { store.setMode(m.id); },
                },
                m.label
              )
            )
          )
        ),
        h(
          'div',
          { className: 'xxdj-subrow' },
          h(
            'button',
            {
              type: 'button',
              className: 'xxdj-chip-btn' + (prefs.frost ? ' is-on' : ''),
              'aria-pressed': prefs.frost,
              onClick: () => { store.setFrost(!prefs.frost); },
            },
            tr(prefs.frost ? 'frost.on' : 'frost.off')
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'xxdj-chip-btn' + (prefs.seasonalOnly ? ' is-on' : ''),
              'aria-pressed': prefs.seasonalOnly,
              onClick: () => { store.setSeasonalOnly(!prefs.seasonalOnly); },
            },
            tr(prefs.seasonalOnly ? 'season.on' : 'season.off')
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'xxdj-chip-btn',
              onClick: () => { store.resetFrost(); },
            },
            tr('reset')
          )
        )
      );
    }

    function PluginDetailControls({ store, subject, t }) {
      if (!subject || subject.kind !== 'bundle' || !subject.pkg || subject.pkg.name !== PLUGIN_ID) {
        return null;
      }
      return h(SnowSettingsCard, { store, compact: true, t });
    }

    // ---- scoped styles using native --dsw-* tokens -------------------------
    const STYLE_CSS = `
.xxdj-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 8px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}
.xxdj-pill:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-primary, inherit);
}
.xxdj-pill.is-heavy {
  background: rgba(140, 186, 232, 0.14);
  border-color: rgba(164, 206, 246, 0.34);
  color: #3d7ec2;
}
body[data-ds-dark-theme] .xxdj-pill.is-heavy {
  background: rgba(206, 228, 250, 0.14);
  border-color: rgba(216, 234, 252, 0.32);
  color: #d8ebfc;
}
.xxdj-pill.is-off {
  opacity: 0.52;
}

.xxdj-settings-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 0;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.2));
}
.xxdj-detail-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;
  padding: 14px 16px;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.2));
  border-radius: var(--dsw-radius-lg, 12px);
  background: var(--dsw-alias-bg-module-platform, transparent);
}
.xxdj-settings-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.xxdj-settings-text {
  flex: 1 1 240px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.xxdj-settings-title {
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  color: var(--dsw-alias-label-primary, inherit);
}
.xxdj-settings-desc {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary, #888);
}
.xxdj-seg {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--dsw-radius-md, 10px);
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
}
.xxdj-seg-btn {
  height: 28px;
  padding: 0 10px;
  border: none;
  border-radius: var(--dsw-radius-sm, 7px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, inherit);
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.xxdj-seg-btn:hover {
  color: var(--dsw-alias-label-primary, inherit);
}
.xxdj-seg-btn.is-active {
  background: var(--dsw-specific-input-major, #fff);
  color: var(--dsw-alias-label-primary, inherit);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}
body[data-ds-dark-theme] .xxdj-seg-btn.is-active {
  background: rgba(206, 228, 250, 0.18);
  color: #ecf5ff;
}
.xxdj-subrow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.xxdj-chip-btn {
  height: 28px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.22));
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, inherit);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
}
.xxdj-chip-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1));
  color: var(--dsw-alias-label-primary, inherit);
}
.xxdj-chip-btn.is-on {
  border-color: rgba(132, 180, 228, 0.45);
  background: rgba(132, 180, 228, 0.12);
  color: #3576bc;
}
body[data-ds-dark-theme] .xxdj-chip-btn.is-on {
  border-color: rgba(206, 228, 250, 0.36);
  background: rgba(206, 228, 250, 0.13);
  color: #d6eafc;
}
`;

    function installStyles(ctx) {
      if (typeof document === 'undefined') return;
      ctx.effect(() => {
        const tag = document.createElement('style');
        tag.dataset.plugin = PLUGIN_ID;
        tag.dataset.pluginCss = PLUGIN_ID + '/styles.css';
        tag.textContent = STYLE_CSS;
        document.head.appendChild(tag);
        return () => {
          tag.remove();
        };
      });
    }

    return {
      name: PLUGIN_ID,
      inject: ['slots', 'locale'],
      apply(ctx) {
        const store = createStore();
        ctx.effect(() => ctx.locale.register(LOCALE_NS, STRINGS), 'dsh-frost-snow: dictionaries');
        installStyles(ctx);

        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register(
            {
              name: 'shell.overlay',
              id: 'xixue-dongjian-overlay',
              order: 5,
              locale: LOCALE_NS,
              inject: () => ({ store }),
            },
            SnowFrostOverlay
          )
        );

        ctx.slots.inject('conversation.input.right', () =>
          ctx.slots.register(
            {
              name: 'conversation.input.right',
              id: 'xixue-dongjian-toggle',
              order: 15,
              locale: LOCALE_NS,
              inject: () => ({ store }),
            },
            ComposerSnowToggle
          )
        );

        ctx.slots.inject('settings.general.item', () =>
          ctx.slots.register(
            {
              name: 'settings.general.item',
              id: 'xixue-dongjian-settings',
              order: 85,
              locale: LOCALE_NS,
              inject: () => ({ store }),
            },
            SnowSettingsCard
          )
        );

        ctx.slots.inject('plugins.detail.section', () =>
          ctx.slots.register(
            {
              name: 'plugins.detail.section',
              id: 'xixue-dongjian-detail',
              order: 20,
              locale: LOCALE_NS,
              inject: () => ({ store }),
            },
            PluginDetailControls
          )
        );
      },
    };
  },
});
