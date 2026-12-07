<div align="center">

# ❄️ 细雪冻渐 · Western Frost Eastern Drift

**DSH Plugin** · 给 DeepSeek Harness 输入框的一场冬日微迁徙

<sub><a href="README.en.md">English</a> · 中文</sub>

[![License: MIT](https://img.shields.io/badge/license-MIT-4c8fd0.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-plugin-9db8d2.svg)](https://github.com/hamster4477/western-frost-eastern-drift)
[![Version](https://img.shields.io/badge/version-0.2.0-b9cfe4.svg)](CHANGELOG.md)

> 「中学为体，西学为霜」—— 一场发生在 Prompt 输入框上的赛博时代“西学东渐”。

</div>

<p align="center">
  <img src="docs/preview.svg" alt="细雪落在输入框上方，上沿积起雪堆，一只戴围巾与礼帽的两层雪人站在雪上" width="640">
</p>

<p align="center"><sub>效果示意（<code>docs/preview.svg</code>）。</sub></p>

**一行安装：**

```bash
dsh plugin --profile desktop add https://github.com/hamster4477/western-frost-eastern-drift/releases/download/v0.2.0/dsh-frost-snow-0.2.0.tgz
```

不想敲命令：DSH → **Settings → Plugins → Add plugin** → 选择本仓库目录，或粘贴包名 `dsh-frost-snow`。要求 DSH **0.2.2-rc.5+**。

<p align="center">
  <a href="#install">🚀 安装</a> ·
  <a href="#about">📜 何谓</a> ·
  <a href="#features">✨ 特性</a> ·
  <a href="#config">⚙️ 配置</a> ·
  <a href="#limits">📊 性能</a> ·
  <a href="#faq">❓ 常见问题</a> ·
  <a href="#credits">🙏 致谢</a> ·
  <a href="#version">🗂 版本</a>
</p>

细雪、大雪两档任选；雪会真的落在输入框上沿堆起来，随打字融化；按住积雪能搓雪球，堆出两层 / 三层礼帽雪人，甚至雪人叠罗汉。全部渲染在本地 Canvas，不联网、不读会话内容。

<a id="about"></a>

## 📜 何谓「细雪冻渐」？

这不仅是一个谐音梗，更是一份严谨的技术规格说明书：

- **西学（取经）**：拆解 Google 前端在微交互与氛围感上的克制美学——雪要落得慢，霜要结得薄，拒绝全屏暴雪式“网页挂件”污染。
- **东渐（落地）**：无侵入式嫁接进 DSH 工作台，不改核心配置、不抢推理资源，只在 `shell.overlay` 的一层 `<canvas>` 里营造季节感。
- **细雪（Snow Dust）**：独立 Canvas 渲染的多景深雪尘，每颗雪粒有自己的粒径、透明度、相位与横向正弦漂移；细雪模式按视口面积维持约 **68–155 颗**。
- **冻渐（Frost Gradient）**：落在输入框上沿的雪不是贴图，而是**逐像素累积的积雪**——按休止角坍塌成型、随打字缓慢消融，四角各自凝结霜花。

<a id="install"></a>

## 🚀 安装方式

### 命令行（推荐）

```bash
dsh plugin --profile desktop add https://github.com/hamster4477/western-frost-eastern-drift/releases/download/v0.2.0/dsh-frost-snow-0.2.0.tgz
```

把 `desktop` 换成你在用的 profile（Web 版通常是 `web`）。命令会装包并选中 bundle；装完在 **Plugins** 里应能看到 **Western Frost Eastern Drift / 细雪冻渐**。

### 本地目录（改代码时用）

1. `git clone https://github.com/hamster4477/western-frost-eastern-drift.git`，或下载仓库压缩包解压。
2. 打开 DSH → **Settings → Plugins → Add plugin**，选择仓库根目录。
3. 启用 **细雪冻渐**。无需重启，回到主对话界面即可看到输入框旁的雪花按钮。

本地目录是链接（link）挂载：改完 `client.js` 刷新页面就生效。

### 离线包

从 [Releases](https://github.com/hamster4477/western-frost-eastern-drift/releases) 下载 `dsh-frost-snow-0.2.0.tgz`，然后：

```bash
dsh plugin --profile desktop add "file:/绝对路径/dsh-frost-snow-0.2.0.tgz"
```

Windows 路径示例：`"file:F:\Downloads\dsh-frost-snow-0.2.0.tgz"`。

<a id="features"></a>

## ✨ 特性与交互

### 两种降雪模式

| 模式 | 同屏雪粒 | 景深 | 适合 |
| --- | --- | --- | --- |
| **细雪**（默认） | 约 68–155 颗，按视口面积自适应 | 2 层（远景细雪 + 中景柔光雪） | 日常写代码、读 diff |
| **大雪** | 约 210–430 颗 | 3 层（+ 近景六角晶雪，带旋转） | 想认真看一场雪，或快速把输入框堆满 |
| **关闭** | 0 | — | 专注模式 |

### 真实的积雪

- 雪粒与 `[data-composer-card]` 碰撞后按质量守恒沉积，以 **4px 分桶 + 休止角（0.42）** 坍塌，积雪厚度上限 16.5px。
- 输入框移动、缩放时积雪跟着轮廓走；圆角逐像素贴合，不是矩形遮罩。
- 在输入框打字会让积雪与霜花缓慢消融并蹦出雪点；回车发送给一次更大的“消融脉冲”。
- 四角各自独立生成霜晶：多层霜雾 + 冰针裂纹网 + 羽状霜花，不做镜像复制。

### 可以玩的雪

| 操作 | 效果 |
| --- | --- |
| 在输入框顶部积雪上按住并左右揉搓 | 滚起雪球，越滚越大（最大半径 20.5px） |
| 松开 | 轻抛；雪球受重力与滚动摩擦影响，可能滚出屏幕 |
| 小雪球叠到大雪球上（半径比 0.42–0.88） | 合成 **两层雪人** |
| 再叠一颗更小的，或把两层雪人放到更大的雪球上 | 升级为戴礼帽、围巾（4 色随机）的 **三层雪人** |
| 把雪人拖到另一只雪人头顶 | **雪人叠罗汉**，关节联动 + 阻尼弹簧摇曳 |
| 按住 Ctrl / Alt 把雪人拖到两只雪人之间 | 架成 **雪堡桥**，可以继续往上叠出多排雪堡 |
| 雪人彼此靠近 / 从上方落下 | 有**碰撞体积**：并排会互相让位，落下的雪人顺着头顶滑开 |
| 叠得太高或头重脚轻 | 不会凭空消失：先歪斜，再旋转翻滚着倒下去 |
| 双击任意雪人 | 化雪消散 |

### 克制与隐私

- 整层 Canvas `pointer-events: none`，不拦截点击、选中与拖拽；雪人互动只在你真的碰到雪时响应。
- `visibilitychange` 切后台自动停 `requestAnimationFrame`；尊重 `prefers-reduced-motion`（雪花静止）。
- 无网络请求、无遥测，不读取会话内容；唯一持久化是 `localStorage` 里的外观偏好。

<a id="config"></a>

<details>
<summary>展开完整配置项与目录结构</summary>

### 配置项

| 配置项 | 在哪里 | 可选值 / 说明 |
| --- | --- | --- |
| 降雪模式 | 输入框右侧雪花按钮 / 设置卡片 | 关闭 · 小雪（细雪）· 大雪（漫雪） |
| 对话框冰冻 | Settings → General → 细雪冻渐 / 插件详情页 | 开 / 关 |
| 仅冬季生效 | 同上 | 只在 12–2 月降雪，其余月份视为关闭 |
| 清空积雪与雪人 | 同上 | 立刻清掉积起来的雪与雪人 |
| 外观偏好 | 浏览器 `localStorage` | 键 `dsh.xixue-dongjian.v1`，格式见下 |

```json
{ "mode": "light", "lastActive": "light", "frost": true, "seasonalOnly": false }
```

### 目录结构

```text
western-frost-eastern-drift/
├─ client.js            # 浏览器端全部实现（Canvas、物理、交互、设置卡片）
├─ index.js             # Host 入口，仅用于挂载一个插件行
├─ cordis.patch.yml     # Bundle 补丁：插入 dsh-frost-snow 行
├─ package.json         # 包清单与 dsh.bundle / dsh.client 声明
├─ icon.svg             # 插件图标
├─ locale/              # 插件列表与详情页的标题 / 描述 / 详情文档路径
├─ docs/                # DETAIL.md（详情图）与 preview.svg（手绘示意图）
└─ scripts/validate.mjs # npm test：清单、资源、语法、id 与字典一致性
```

### 开发与自检

**没有构建步骤。** `client.js` 就是浏览器模块：通过 `window.__ModuleLoader__.load({ id, factory })` 注册惰性工厂，`require('react')` 由宿主模块表提供。改完刷新页面即可（开启 HMR 则保存即重载）。

界面文案在 `client.js` 顶部的 `STRINGS.zh` / `STRINGS.en` 两套字典里；`npm test` 会校验两份字典键一致，且组件引用的键都存在。

```bash
npm test
```

### 代码地图

| 分区 | 内容 |
| --- | --- |
| persistent reactive state | 偏好读写、store、`useStore` |
| math & noise helpers | 季节窗口、主题检测、阻尼与噪声 |
| offscreen snow sprites | 三类雪粒的离屏预渲染 |
| hoarfrost generator | 四角霜晶与冰针裂纹 |
| composer card geometry tracking | `[data-composer-card]` 圆角轮廓追踪 |
| physical constants | 积雪与刚体参数 |
| Forward-Kinematics snowman geometry | 雪人关节与世界坐标 |
| snowball / snowman / toppling | 合成、堆叠、倾倒 |
| pointer interaction | 揉搓、抛掷、命中测试 |
| typing-driven melt | 打字消融与雪点 |
| rendering | 霜、雪堆、雪球、雪人 |
| main animation loop | 物理步进与绘制 |
| DSH UI controls / styles | 原生风格控件与 `--dsw-*` 样式 |
| apply | 插槽注册、字典注册与清理 |

</details>

<a id="limits"></a>

<details>
<summary>📊 性能参数与已知边界</summary>

| 项目 | 数值 |
| --- | --- |
| 细雪粒子 | 68–155（随视口面积） |
| 大雪粒子 | 210–430 |
| 积雪厚度上限 | 16.5 CSS px |
| 雪球数量上限 | 20 |
| 设备像素比 | ≤ 2 |
| 绘制层 | 1 个全屏 Canvas + 若干离屏 sprite |
| 后台行为 | `visibilitychange` 暂停 rAF |

它**不会**：修改你的输入内容、读取会话文本、发起网络请求、改动 DSH 配置或会话数据。

**已知限制**

- 界面文案提供中文与英文两套，跟随 DSH 的 Language 设置；其他语言回退英文。
- 只在 Chromium 内核的 DSH Desktop / Web 上验证过；Firefox / Safari 理论可用，但未做回归。
- 大雪模式在低端集成显卡上可能掉帧，建议切回细雪或关闭。

</details>

<a id="faq"></a>

<details>
<summary>❓ 常见问题</summary>

**看不到雪？**
确认插件已启用；检查按钮是否显示为「停雪」；检查是否开启了「仅冬季生效」而当前不在 12–2 月；如果系统开了「减少动态效果」，雪花会静止不动（预期行为）。

**输入框上沿一直没有积雪？**
积雪需要雪粒真的落到输入框顶部。切到「大雪」会快很多；另外确认「对话框冰冻」没有被关掉。

**会影响输入法吗？**
不会。插件不拦截键盘事件，只监听输入框内的 `input` / `keydown` 来触发消融，不做 `preventDefault`，也不碰输入值。

**怎么彻底卸载？**
在 Plugins 里停用或移除插件，然后清除 `localStorage` 中的 `dsh.xixue-dongjian.v1`。

</details>

<a id="version"></a>

<details>
<summary>🗂 版本</summary>

- 当前版本 **0.2.0**，首个公开版本；变更见 [CHANGELOG.md](CHANGELOG.md)。

</details>

<a id="credits"></a>

## 🙏 致谢

- 灵感来自 Google Antigravity 输入框上方的 **Frost & Snow Dust**，以及那份“氛围感可以很克制”的产品直觉。
- 感谢 **DeepSeek Harness** 提供 `shell.overlay`、`conversation.input.right`、`settings.general.item` 与 `plugins.detail.section` 这些不侵入的扩展点。
- 感谢每一位在深夜等 Agent 跑完、顺手抬头看雪的人。

## 📄 许可证

[MIT](LICENSE) © 2026 Western Frost Eastern Drift contributors

> Google Antigravity 与 DeepSeek / DeepSeek Harness 是各自所有者的商标。本项目为社区作品，与 Google、DeepSeek 官方无隶属关系。
