<div align="center">

# ❄️ 细雪冻渐 · Western Frost Eastern Drift

**给 DeepSeek Harness 输入框的一场冬日微迁徙**

[![License: MIT](https://img.shields.io/badge/license-MIT-4c8fd0.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-plugin-9db8d2.svg)](https://github.com/hamster4477/western-frost-eastern-drift)
[![Version](https://img.shields.io/badge/version-1.0.0-b9cfe4.svg)](CHANGELOG.md)

> 「中学为体，西学为霜」—— 一场发生在 Prompt 输入框上的赛博时代“西学东渐”。

> 英文名 **Western Frost Eastern Drift**（「西霜东渐」） · npm 包名 **`dsh-frost-snow`**

</div>

大洋彼岸的 Google Antigravity 悄悄在输入框上方撒了一把冬季限定的「霜雪尘埃（Frost & Snow Dust）」。为了不让深夜盯终端、等 Agent 跑任务的 **DeepSeek Harness (DSH)** 用户错过这份冬日浪漫，我们秉持着开源极客 **“师夷长技以暖人心”** 的精神，完成了这次跨生态的 UI 迁徙——**细雪冻渐**。

<p align="center">
  <img src="docs/preview.svg" alt="细雪落在输入框上方，上沿积起雪堆，一只戴围巾与礼帽的两层雪人站在雪上" width="640">
</p>

<p align="center"><sub>手绘示意图（<code>docs/preview.svg</code>），不是截图；真实效果请启用插件后查看。</sub></p>

<p align="center">
  <a href="#install"><b>🚀 安装</b></a> ·
  <a href="#about">📜 简介</a> ·
  <a href="#features">✨ 特性</a> ·
  <a href="#usage">🕹️ 使用</a> ·
  <a href="#limits">📊 性能</a> ·
  <a href="#faq">❓ 常见问题</a> ·
  <a href="#development">🛠️ 开发</a> ·
  <a href="#credits">🙏 致谢</a> ·
  <a href="#license">📄 许可证</a>
</p>

---

<a id="about"></a>

## 📜 何谓「细雪冻渐」？

这不仅是一个谐音梗，更是一份严谨的技术规格说明书：

- **西学（取经）**：拆解硅谷前端在微交互与氛围感上的克制美学——雪要落得慢，霜要结得薄，拒绝全屏暴雪式“网页挂件”污染。
- **东渐（落地）**：无侵入式嫁接进 DSH 工作台，不改核心配置、不抢推理资源，只在 `shell.overlay` 的一层 `<canvas>` 里营造季节感。
- **细雪（Snow Dust）**：独立 Canvas 渲染的多景深雪尘，每颗雪粒有自己的粒径、透明度、相位与横向正弦漂移；细雪模式按视口面积维持约 **68–155 颗**，安静陪伴每一次思考。
- **冻渐（Frost Gradient）**：落在输入框上沿的雪不是贴图，而是**逐像素累积的积雪**——按休止角坍塌成型、随打字缓慢消融，四角各自凝结霜花。

<a id="features"></a>

## ✨ 特性

### 两种降雪模式

| 模式 | 同屏雪粒 | 景深 | 适合 |
| --- | --- | --- | --- |
| **细雪**（默认） | 约 68–155 颗，按视口面积自适应 | 2 层（远景细雪 + 中景柔光雪） | 日常写代码、读 diff，存在感克制 |
| **大雪** | 约 210–430 颗 | 3 层（+ 近景六角晶雪，带旋转） | 想认真看一场雪，或快速把输入框堆满 |
| **关闭** | 0 | — | 专注模式 |

### 真实的积雪，而不是贴图

- 雪粒与 `[data-composer-card]` 碰撞后按质量守恒沉积，以 **4px 分桶 + 休止角（0.42）** 做松弛坍塌，积雪厚度上限 16.5px。
- 输入框移动、缩放（新会话首页 ↔ 对话中切换）时，积雪跟着轮廓走；圆角是逐像素贴合，不是矩形遮罩。
- 在输入框里打字会让积雪与霜花缓慢消融并蹦出白色雪点；按回车发送时给一次更大的“消融脉冲”。
- 四个角各自独立生成超细霜晶：多层霜雾 + 高分冰针裂纹网 + 羽状霜花 + 细密霜粒，不做镜像复制。

### 可以玩的雪

| 操作 | 效果 |
| --- | --- |
| 在输入框顶部积雪上按住并左右揉搓 | 滚起雪球，滚动距离越长越大（最大半径 20.5px） |
| 松开 | 轻抛；雪球受重力、旋转与滚动摩擦影响，可能从输入框边缘滚落出屏幕 |
| 小雪球叠到大雪球上（半径比 0.42–0.88） | 合成 **两层雪人** |
| 再叠一颗更小的，或把两层雪人放到更大的雪球上 | 升级为戴礼帽、围巾（4 色随机）的 **三层雪人** |
| 把雪人拖到另一只雪人头顶 | **雪人叠罗汉**，关节联动 + 阻尼弹簧摇曳 |
| 叠得太高或头重脚轻 | 不会凭空消失：先歪斜，再旋转翻滚着倒下去 |
| 双击任意雪人 | 化雪消散 |

### 克制与性能

- 整层 Canvas 声明 `pointer-events: none`，不拦截任何点击、选中与拖拽；雪人互动靠 `window` 上的指针事件做命中测试，只在你真的碰到雪时才响应。
- `visibilitychange` 切到后台自动停掉 `requestAnimationFrame`；切回来重新计时，不会“时间跳跃”。
- 尊重 `prefers-reduced-motion: reduce`：雪花停止漂移，只保留静态画面。
- 设备像素比上限 2、雪粒走离屏预渲染 sprite、同屏雪球上限 20 颗——把每一份算力留给模型推理。

### 原生观感

- 输入框右侧的雪花按钮沿用 DSH 的尺寸、字号与圆角，配色取自 `--dsw-*` 设计令牌。
- 深色 / 浅色主题自动适配：深色下是冷白微粒与淡冰蓝霜边，浅色下换成低饱和冰晶，避免白底“隐身雪”。

### 隐私

插件不做任何网络请求，不读取、不上传会话内容，也不写入会话数据。唯一的持久化是浏览器 `localStorage` 里的外观偏好：

```json
{ "mode": "light", "lastActive": "light", "frost": true, "seasonalOnly": false }
```

键名 `dsh.xixue-dongjian.v1`。

<a id="install"></a>

## 🚀 安装

**前提**：可运行 `shell.overlay`、`conversation.input.right`、`settings.general.item`、`plugins.detail.section` 插槽的 DSH（在 **0.2.2-rc.5** 的 Web / Desktop 界面上验证）。

### 方式一：从本地目录安装（推荐自用与开发）

1. `git clone https://github.com/hamster4477/western-frost-eastern-drift.git`，或直接下载仓库压缩包解压。
2. 打开 DSH → **Settings → Plugins → Add plugin**，选择仓库根目录。
3. 在 Plugins 列表里启用 **细雪冻渐**，无需重启，回到主对话界面即可看到输入框旁边的雪花按钮。

本地目录安装是以链接（link）方式挂载的：之后修改 `client.js`，刷新页面就能看到改动。

### 方式二：npm（发布后）

在 **Add plugin** 中填入包名：

```text
dsh-frost-snow
```

<a id="usage"></a>

## 🕹️ 使用

- **输入框右侧的雪花按钮**：左键在「细雪 ↔ 大雪」之间切换；右键暂停 / 恢复。按钮文案会显示当前状态（细雪 / 大雪 / 停雪）。
- **Settings → General → 细雪冻渐**：完整控制卡片，包含关闭 / 小雪 / 大雪、对话框冰冻开关、仅冬季生效（12–2 月）、清空积雪与雪人。
- **Plugins → 细雪冻渐详情页**：同一张控制卡片，改完即时生效并持久化。

> 小提示：想快点堆雪人，切到「大雪」并让输入框在屏幕下方停留十几秒；积雪攒起来之后再去揉搓。

<a id="limits"></a>

## 📊 性能与边界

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

<a id="faq"></a>

## ❓ 常见问题

**看不到雪？**
确认插件已启用；检查按钮是否显示为「停雪」；检查是否开启了「仅冬季生效」而当前不在 12–2 月；如果系统开了「减少动态效果」，雪花会静止不动（这是预期行为）。

**输入框上沿一直没有积雪？**
积雪需要雪粒真的落到输入框顶部。切到「大雪」会快很多；另外确认「对话框冰冻」没有被关掉。

**会影响输入法吗？**
不会。插件不拦截键盘事件，只监听输入框内的 `input` / `keydown` 来触发消融，不做 `preventDefault`，也不碰输入值。

**怎么彻底卸载？**
在 Plugins 里停用或移除插件，然后清除 `localStorage` 中的 `dsh.xixue-dongjian.v1`。

<a id="development"></a>

## 🛠️ 开发

```text
western-frost-eastern-drift/
├─ client.js            # 浏览器端全部实现（Canvas 渲染、物理、交互、设置卡片）
├─ index.js             # Host 入口，仅用于挂载一个插件行
├─ cordis.patch.yml     # Bundle 补丁：插入 dsh-frost-snow 行
├─ package.json         # 包清单与 dsh.bundle / dsh.client 声明
├─ icon.svg             # 插件图标
├─ locale/              # 插件列表与详情页的标题 / 描述 / 详情文档路径
├─ docs/                # DETAIL.md（详情图）与 preview.svg（手绘示意图）
└─ scripts/validate.mjs # npm test：校验清单、资源、语法与 id 一致性
```

**没有构建步骤。** `client.js` 直接就是浏览器模块：它通过 `window.__ModuleLoader__.load({ id, factory })` 注册一个惰性工厂，`require('react')` 由宿主模块表提供。改完 `client.js` 刷新页面即可（若开启 HMR 则保存即重载）。

界面文案在 `client.js` 顶部的 `STRINGS.zh` / `STRINGS.en` 两套字典里；`npm test` 会校验两份字典键一致，且组件引用的键都存在。

**自检：**

```bash
npm test
```

会检查 `package.json`、`cordis.patch.yml`、`client.js` 三处的包名是否一致，locale 与详情文档是否存在、图标与图片是否在体积限制内，并对 `index.js` / `client.js` 做语法检查。

**代码地图（按文件内的分区注释）：**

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
| apply | 插槽注册与清理 |

本地联调：用 Plugins → Add plugin 选择本仓库目录安装（会以 link 挂载），改动后刷新页面验证；提交前跑一次 `npm test`。

<a id="credits"></a>

## 🙏 致谢

- 灵感来自 Google Antigravity 输入框上方的 **Frost & Snow Dust**，以及那份“氛围感可以很克制”的产品直觉。
- 感谢 **DeepSeek Harness** 提供 `shell.overlay`、`conversation.input.right`、`settings.general.item` 与 `plugins.detail.section` 这些不侵入的扩展点。
- 感谢每一位在深夜等 Agent 跑完、顺手抬头看雪的人。

<a id="license"></a>

## 📄 许可证

[MIT](LICENSE) © 2026 Western Frost Eastern Drift contributors

> Google Antigravity 与 DeepSeek / DeepSeek Harness 是各自所有者的商标。本项目为社区作品，与 Google、DeepSeek 官方无隶属关系。

---

<p align="center"><a href="README.en.md">English</a> · 中文</p>
