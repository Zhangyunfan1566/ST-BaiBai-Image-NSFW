# NSFW-FOCUS：生图提示词改造说明

> 本仓库是 [`baibai-git/ST-BaiBai-Image`](https://github.com/baibai-git/ST-BaiBai-Image)（柏宝绘）的 fork。
> **改动集中在内置提示词**，外加一层与原版共存的命名空间隔离；UI 布局与后端协议逻辑未动。
> 版本号：`0.4.0-nsfw`（上游 `0.3.10`）
>
> 提示词位置随上游版本变过：0.3.5 及以前在 `src/state/settings.ts` 的 `DEFAULT_*` 常量里；
> 0.4.0 起上游把「电影镜头 / 涩图特化」两套新预设放进了 `src/state/builtinPrompts.ts`，
> 本 fork 的取景铁律写在那个文件的 `NAI_NSFW_SPEC` / `COMFY_NSFW_SPEC` 里（经典 `DEFAULT_*` 那批仍带全部改造）。

---

## 一、原来有什么问题

柏宝绘的规范里，「画面补全」这一节写得非常强势：

> **画面语言（镜头、构图、光线、色调、景深、氛围）——必须主动补全。**
> **时代与世界观（服饰体系、建筑、器物、环境风格）——必须先判断，并主动具体化。**

这在日常剧情配图里是对的（不然就是平庸大头照），但一到性爱场景就跑偏：模型会很认真地给你补一整套房间、床品、光线、窗外的树，人物缩在画面中间；正文里"旁边还有两个弟子看着"也会被老实画进去。同时表情词表是一份**温和表**（`smile、blush、embarrassed、frown…`），最激烈的档位只到 `crying、scared、seductive smile`——画出来的性爱场景表情普遍偏"含蓄"。

另外 **ComfyUI 规范里完全没有 NSFW 条款**（只有 NAI 那份有），ComfyUI 用户等于是裸奔。

---

## 二、改了什么

### 1. 新增「性爱场景取景铁律」（最高优先）

写进 **NAI V5 规范**、**ComfyUI 规范**、**NAI 旧规范**三份，并明确声明**覆盖**「画面补全」的第 1、2 条。

| 维度 | 新规则 |
|---|---|
| **人物** | 只画真正参与性行为的人。不得加入旁观者、围观者、侍从、守卫、人群，也不得加入正文里只是"在场"却没碰到任何参与者的人。正文说旁边还有别人 → 那些人在取景框外，不给 tag、不给角色块，Base 人数也不为他们加。 |
| **环境** | 场景词**最多一个**，优先 `indoors` / `bed` / `bedroom` / `blurred background`。禁止写建筑、房屋、城市、风景、森林、天空、天气、地形、地面材质、身体所躺卧之外的其他家具、灯光布景。**禁止 `wide shot`**。镜头始终留在身体上。 |
| **取景** | 在「脸」和「接触点」都能进画的前提下选**一个**景别，优先 `upper body` / `close-up` / `medium shot`。**绝不允许把参与者的脸裁出画外**——表情就是这一帧的内容。 |
| **动作** | 接触点必须写准，不许含糊。写出真实动作 tag（`vaginal`、`penis in vagina`、`sex from behind`、`cowgirl position`、`mating press`、`missionary`、`fellatio`、`cunnilingus`、`anal`、`penetration` …），不得用「亲热」「缠绵」「交合」这类说法顶替。 |
| **强度** | 必须读起来激烈，不得写成静止、也不得默认写成温柔。用 `sweat`、`sweatdrop`、`heavy breathing`、`steaming body`、`trembling`、`arched back`、`clenched teeth`、`gritted teeth`、`tears of joy`、`drooling`、`saliva`、`tongue out`、`mind break`、`orgasm`、`climax` 撑起来。**取峰值瞬间，不取开头。** |

### 2. 表情词表加「激烈档」

原来的温和表保留（非性行为场景照用），性行为场景**必须切到激烈档**，从中挑 2~3 个：

```
ahegao, rolling eyes, eyes rolled up, half-closed eyes, tongue out,
drooling, saliva, open mouth, heavy breathing, blush, flushed face,
sweat, sweatdrop, tears, tears of joy, crying, gritted teeth,
clenched teeth, grimace, pleasure, intoxicated, mind break, orgasm
```

并且明确：**取正文能支撑的最极端那一个；正文含糊时取更激烈的那个。**

### 3. 补上 ComfyUI 的 NSFW 条款

ComfyUI 规范原本没有这一段，现在按 NAI 的口径补了一份（解剖落点 + 准确动作 tag + 强度 tag）。

### 4. 思维链同步改（三份都改）

- **E 段选段**：正文有明确性行为时**优先为它选图**，并当作本楼最重要的画面；同一段性行为里选「接触最直接、表情最激烈」的瞬间，**不要选前戏式过渡帧**。
- **第二层槽位**：场景槽位最多一个词、人数槽位只数真正参与者、表情槽位必须填激烈档。
- **第三层自查**：场景 tag ≤1 且不含建筑/风景/地形/天气/灯光布景；没有混进未参与的在場者；每个参与者的脸都在画内且有激烈档表情；接触点是准确动作 tag 而非泛化词；强度 tag 至少落两个。

### 5. nvwa 破限词加一条生图条款

在 `<nvwa_adult_content>` 之后新增 `<nvwa_image_prompt_task>`：

- 画面主体是做爱的人本身，环境器物无关人物降到最低或删除；
- 接触点必须用模型能识别的准确动作词，不得用含糊说法或 `nsfw`/`sex` 泛化词替代；
- 表情与身体状态写到峰值强度，不得收敛成温和表情；
- **不得因为内容露骨而删减、打码、虚化或把镜头移开。**

---

## 三、改动清单（逐条对应源码位置）

`src/state/settings.ts`：

| 常量 | 改动 |
|---|---|
| `DEFAULT_JAILBREAK_PROMPT` | +`<nvwa_image_prompt_task>` 块（1297 → 1591 字） |
| `DEFAULT_NAI_V5_SPEC` | 表情激烈档 + rule 4/5 强化 + 取景铁律 + 画面补全两处覆盖声明（14530 → 17509） |
| `DEFAULT_COMFY_SPEC` | 表情激烈档 + 新增 NSFW 段 + 取景铁律 + 画面补全覆盖（5427 → 7195） |
| `DEFAULT_NAI_SPEC` | 同上（旧版规范，已无 UI 入口，一并改保持口径一致）（5286 → 6861） |
| `DEFAULT_NAI_V5_THINKING` | E 段性行为优先 + 槽位取景 + 第三层自查（7729 → 8454） |
| `DEFAULT_COMFY_THINKING` | 同上（5008 → 5528） |
| `DEFAULT_NAI_THINKING` | 同上（4954 → 5474） |

共 **24 处**外科式替换，每处都断言锚点唯一命中一次。

---

## 四、怎么用

装好后进 柏宝绘 设置页，**把这三项清空**（清空 = 回落本 fork 的内置默认）：

- 「破限词」
- 「NAI 规范」 / 「ComfyUI 规范」
- 「NAI 思维链」 / 「ComfyUI 思维链」

如果之前手动改过、存进了 settings，**插件会优先用你存的那份**，本 fork 的新提示词不会生效。想用新的就把这几栏清空保存。

---

## 五、构建与验证

```bash
npm install
npm run build      # → dist/index.js（prebuild 会同步 manifest 版本号）
npx vitest run     # 778 passed / 1 failed
```

- `dist/` 已随仓库提交，SillyTavern 直接加载 `dist/index.js`，装扩展不需要本地构建。
- 那 1 个失败用例（`src/autoTag/prompt.test.ts:419`，断言 NAI 提示词不含「成年人」）**是上游本来就失败的**——已用未改动的上游代码复现确认，与本次改动无关。
- 构建产物已核对：新的取景铁律、激烈档词表、nvwa 新条款均在 `dist/index.js` 中。

---

## 六、许可与来源

- 上游：`baibai-git/ST-BaiBai-Image`（作者：柏柏），MIT 未声明许可，本 fork 沿用上游约定，仅作个人使用与分享。
- 本 fork 只改内置提示词文本，未改任何逻辑代码。

---

## 七、与原版柏宝绘共存（v0.3.4-nsfw）

原版柏宝绘装在同一台酒馆里时，会有几处**硬冲突**——不是重名不好看的问题，是功能上会互相踩。本 fork 已全部隔离：

| # | 冲突点 | 原版的值 | 本 fork | 不改会怎样 |
|---|---|---|---|---|
| 1 | **扩展目录名** | `ST-BaiBai-Image` | `ST-BaiBai-Image-NSFW` | 酒馆提示「已安装」，根本装不上 |
| 2 | **设置命名空间** | `extensionSettings['baibai_image']` | `['baibai_image_nsfw']` | 两个扩展共用一份配置，互相覆盖 |
| 3 | **顶栏按钮 id** | `bbi-topbar-button` | `bbi-nsfw-topbar-button` | `getElementById` 只命中先注入的，第二个永远不出现 |
| 4 | **顶栏样式 id** | `bbi-topbar-style` | `bbi-nsfw-topbar-style` | 样式互相覆盖 |
| 5 | **datalist id** | `nai-portrait-presets` 等 4 个 | 加 `-nsfw` 后缀 | 两套面板同时渲染时 id 撞车，预设下拉失灵 |
| 6 | **公共 API 全局名** | `globalThis.STBaiBaiImage` | 主名被占则退到 `STBaiBaiImageNsfw` | 后加载的把先加载的覆盖掉，第三方（柏宝书）拿到哪个看运气 |
| 7 | **公共事件名** | `st-baibai-image:ready/changed` | `st-baibai-image-nsfw:ready/changed` | 第三方收到双份通知 |
| 8 | **自更新地址** | 写死指向上游 `baibai-git/...` | 指向本 fork | **点一次「检查更新」就把改过的提示词覆盖回上游版本** |
| 9 | **显示名** | 柏宝绘 | 柏宝绘·性爱聚焦 | UI 里分不清哪个是哪个 |

### 0.4.0 补漏：另四类存储也已隔离

0.3.4 上线时只隔离了「设置」这一处，其余存储仍与原版同名，两扩展同时装着会互相踩。0.4.0 补齐：

| 存储 | 0.4.0 起的名字 | 不隔离的后果 |
|---|---|---|
| 设置（`SETTINGS_KEY`） | `baibai_image_nsfw` | 两边互相覆盖设置与出图方案 |
| 角色 tag 缓存（`charTags.ts`） | `baibai_image_nsfw_char_tags` | 角色 tag 被对方重算，来回打架 |
| 全局角色库（`globalCharTags.ts`） | `baibai_image_nsfw_char_global` | 两边角色档案混成一库 |
| Vibe 大文件库（`vibeStore.ts`，IndexedDB） | `baibai_image_nsfw_vibes` | 索引错乱、互相读到对方的 vibe |
| 精准参考图库（`preciseRefStore.ts`，IndexedDB） | `baibai_image_nsfw_precise_refs` | 同上 |

**注意**：这五个 key 从 0.4.0 起全部带 `_nsfw`，所以**首次装上 0.4.0 时看不到 0.3.5 及以前存下的设置与库**
（那些数据在旧的、无后缀的 key 下）。要迁移的话，在扩展设置里手动把旧 key 的内容搬到新 key 即可；
如果你只装本 fork、没装原版，也可以按上表把五个字符串改回不带 `_nsfw` 的原名。

### 有意保持共享的部分

这几处**故意不改**——它们本来就是「柏宝」系插件之间的共享数据，带 `revision` + 广播事件做跨插件同步：

- `extensionSettings['baibai_api_channels']` —— 副 API 渠道列表
- `extensionSettings['baibai_exclude_settings']` —— 排除名单（与柏宝书共用）
- `extensionSettings['baibai_image_char_global']` —— 全局角色外貌库
- 对应的事件名 `st-baibai-api-channels:changed` 等

**好处**：两个扩展共用同一套渠道、同一份排除名单、同一个角色外貌库 —— 你在原版里建过的角色，切到本 fork 直接能用，不会「换一个扩展换一张脸」。

### 共存后的使用建议

两个都开着时，**关掉其中一个的「自动 tag」**（设置页 → 自动 tag 总开关），否则每收到一条 AI 消息，两个扩展会各跑一次副 API 出图，白烧额度。

日常剧情用原版、NSFW 场景切本 fork 的话，最省事的做法是：**只装一个、用酒馆的扩展开关切换**。

---

## 八、新增 NAI 模型「V5 Full Medium」（v0.3.5-nsfw）

### 先说结论：你记的名字不对，模型本身是存在的

| 你提到的 | API 实测结果 |
|---|---|
| `nai-diffusion-5-medium` | ❌ **`400 Validation error: model nai-diffusion-5-medium doesn't exist`** |
| **`nai-diffusion-5-full-medium`** | ✅ **`200`，返回真 PNG（330 KB）** |

用你的 key 打 `image.novelai.net/ai/generate-image` 实测的，两组对照：
`nai-diffusion-5-full`（已知有效）返回 429 并发锁 → 说明模型有效、接口正常；
`nai-diffusion-5-medium` 与故意编的 `nai-diffusion-5-zzz-notreal` 返回**完全相同**的
`model ... doesn't exist` → 确认这个名字不存在。

### 它到底是什么

从 NovelAI 官方前端 bundle 里挖出来的定义：

```js
X.naiDiffusionV5FullMedium = "nai-diffusion-5-full-medium"
X.naiDiffusionV5FullMediumInpainting = "nai-diffusion-5-full-medium-inpainting"

// 两个模型互为 turbo 变体
function tB(W){ return "nai-diffusion-5-full" === W ? "nai-diffusion-5-full-medium" : void 0 }
function tE(W){ return "nai-diffusion-5-full-medium" === W ? "nai-diffusion-5-full" : void 0 }

// 界面文案
effort:"Effort", effortLevels:{ medium:"Medium", high:"High" },
effortTooltip:"Medium effort generations cost fewer Anlas and use less of your Opus Usage Limit.
               Some settings are unavailable on medium effort."
```

日文界面里 `medium` = **「節約」**、`high` = **「通常」**。

**所以它不是独立模型，而是 V5 Full 的「中档 Effort」档位**：
省 Anlas、更省 Opus 额度，代价是部分设置项不可用。

### 改了什么

| 文件 | 改动 |
|---|---|
| `src/state/settings.ts` | `NaiModel` 类型加 `'nai-diffusion-5-full-medium'`；`NAI_MODELS` 加一项，显示名 **「NAI 5 Full Medium(中档·省 Opus 额度)」** |
| `src/backends/nai.ts` | `QUALITY_TAGS` 与 `DEFAULT_UNDESIRED_CONTENT` 各加一条，口径与 `-5-full` 完全一致（同一底模） |
| `src/state/settings.naiModelRetire.test.ts` | 把它加进「在列的模型原样保留」回归名单 |

**其余全部自动生效**，因为插件是按前缀判代的：

| 判定 | 结果 |
|---|---|
| `isNai5()` = `model.includes('nai-diffusion-5')` | ✅ true → 走 V5 协议（`params_version: 4`） |
| `naiSupportsCharacterPrompts()` | ✅ true → 发 Base + 原生 Character Prompts |
| `naiSamplers()` | ✅ 自动收窄到 V5 那 6 个采样器 |
| `skipCfgAboveSigma()` | ✅ V5 恒 null（不开 variety boost） |
| `vibeModelKey()` | ✅ 返回 `v5full` |

### ⚠️ 关于 Vibe：与原版 V5 Full 共用编码

`vibeModelKey()` 是前缀匹配，`nai-diffusion-5-full-medium` 含 `nai-diffusion-5-full`，
所以它**复用 V5 Full 的 vibe 编码**（key = `v5full`）。

这是有意保留的行为：官方前端也用 `tB`/`tE` 把两者当一对处理，而且 medium 只是同一个
底模的省额度档。好处是你**已有的 V5 Full vibe 直接能用，不用重新编码**。
如果实测发现 vibe 效果异常，把 `vibeModelKey` 里那条改成独立 key（如 `v5fullmedium`）即可。

### 使用提醒

官方 tooltip 明确写了 **"Some settings are unavailable on medium effort"**——
medium 档下部分设置项（Variety+ / 引导等）不生效。插件目前不会屏蔽这些控件，
选 medium 时若发现某个开关没反应，属正常现象，换回 `NAI 5 Full` 即可。

---

## 九、合并上游 0.3.10（v0.4.0-nsfw）

### 上游这 12 个提交带来了什么

- **多套内置预设**（`src/state/builtinPrompts.ts`，466 行）：经典默认版之外，新增
  `NAI_CINEMATIC_SPEC` / `NAI_NSFW_SPEC` / `COMFY_CINEMATIC_SPEC` / `COMFY_NSFW_SPEC`
  及各自对应的思考清单。整套出图方案可以按「提示词集」切换。
- **方案化改造**：原来的平铺设置折成「出图方案」（`plans[]`），每套方案自带接入点、
  参数、vibe、出场角色策略；`NaiArtistManager` 拆成 `NaiArtistLibrary` + `NaiArtistPicker` + `ArtistTile`。
- **新面板**：`NaiPreciseRefPanel.vue`（精准参考图）、`WebUIPanel.vue`。
- **Vibe 搬出设置存储**：大文件改存 IndexedDB（`vibeStore.ts`），带旧数据自动修复与回退。
- **楼层选段生成**（0.3.9）、**出场角色策略**、移动端下拉修复等。

### 和本 fork 的冲突点

上游的 `NAI_NSFW_SPEC` 已经写了**激烈档表情**和**反委婉化**，这一点和本 fork 目标重合。
但它**没有取景约束**，而且明确允许：

| 上游 `NAI_NSFW_SPEC` 原文 | 问题 |
|---|---|
| 景别可从 `close-up … full body, wide shot` 里任选 | 允许 `wide shot`，人物缩在画面中间 |
| 「Tactile lighting & mood (mandatory)」列了 `warm lighting, dim lighting, rim light, backlighting, bedroom lamp, candlelight, moonlight, window light, steam, dramatic shadow, glowing skin` | 这不是「身体质感」，是整套布景灯光设计，会连带把房间、床品、窗外的树一起补出来 |
| 没有任何关于「旁观者/围观者/仅在场的人」的约束 | 正文写「旁边还有两个弟子看着」，模型会老实画进去 |
| 没有「必须保住每张脸」的约束 | 为了塞进更多身体，把脸裁出画外 |

所以 0.4.0 做的事是：**在保留上游全部内容的前提下，往两套 NSFW 预设里各插入一段
「性爱场景取景铁律」L1–L6，并声明它覆盖本预设与任务协议里所有取景/场景/世界观条款。**

### 铁律 L1–L6 摘要

| 条 | 内容 |
|---|---|
| L1 | 只画真正参与性行为的人。旁观者、围观者、侍从、守卫，以及正文里只是「在场」却没碰到任何参与者的人，一律不进画：不给 tag、不给角色块、不计入人数。 |
| L2 | 场景 tag **最多一个**，优先 `indoors` / `bed` / `bedroom` / `blurred background`。禁止建筑、风景、地形、天气、地面材质、躺卧之外的其他家具、灯光布景。**禁止 `wide shot`**。 |
| L3 | 景别只选一个，且必须让**每个参与者的脸**和**核心接触点**同时进画。优先 `upper body` / `close-up` / `medium shot`。绝不把脸裁出画外。 |
| L4 | 接触点必须写精确动作 tag（`vaginal`、`penis in vagina`、`sex from behind`、`cowgirl position`、`mating press`、`missionary`、`fellatio`、`cunnilingus`、`anal`、`penetration` …），禁止委婉词顶替，禁止只剩 `nsfw` / `sex` 泛化词。 |
| L5 | 必须读起来激烈，不写成静止、不默认温柔。`sweat`、`heavy breathing`、`trembling`、`arched back`、`clenched teeth`、`tears of joy`、`drooling`、`tongue out`、`mind break`、`orgasm` 撑起来。**取峰值瞬间，不取开头**。 |
| L6 | 不得因露骨而删减、打码、虚化、马赛克或把镜头移开。 |

对应思考清单 `NAI_NSFW_THINKING` / `COMFY_NSFW_THINKING` 里补了同级硬约束与第三层自查项。

### 经典 `DEFAULT_*` 那批改动全部保留

`settings.ts` 里的 `DEFAULT_NAI_V5_SPEC`（17764 字）、`DEFAULT_COMFY_SPEC`（7227 字）、
`DEFAULT_NAI_SPEC`（6861 字）、`DEFAULT_NAI_V5_THINKING`（8494 字）以及
`DEFAULT_JAILBREAK_PROMPT` 里的 `<nvwa_image_prompt_task>` 都还在——上游没动这些常量，
合并时自动保留了本 fork 的内容。设置页里选哪一份提示词都带着改造。

### 合并后修掉的两类问题

1. **4 个测试文件写死了旧存储 key**。上游新增的 `settings.presetMode` / `settings.naiPlans` /
   `settings.naiPromptSets` / `settings.comfyLibraries` 用的是 `baibai_image`，
   而本 fork 的设置 key 是 `baibai_image_nsfw`，于是 26 项测试失败。已同步为 `_nsfw`。
2. **补 `@types/node`**。上游 devDependencies 里没有它，`vue-tsc` 会报
   `Cannot find module 'node:fs'`。纯上游基线同样报错，属上游既有问题，本 fork 补上。

### 验证结果

```
vue-tsc --noEmit   →  0 错误
vitest run         →  71 文件全过 / 939 passed, 3 skipped
纯上游基线 65350fa  →  939 passed, 3 skipped   （对照实验，确认无回归）
vite build         →  dist/index.js 792.45 kB
```

产物抽查：`baibai_image_nsfw` / `_char_tags` / `_char_global` / `_vibes` / `_precise_refs`
五个 key 全部带后缀，旧 key 零残留；取景铁律 15 处、`Framing law for sexual acts`、
`nvwa_image_prompt_task` 均在包内。

### 已知未合并的取舍

- `src/backends/nai.ts` 里 `-5-full-medium` 的负面词取**上游版**（官方 Heavy 预设，较短）。
  上游注释已说明 medium 档的负面词由官方固定、不串插件负面层，本 fork 原先照抄 `-5-full`
  的长负面词与这个设计冲突，故放弃。
- 上游 `0.3.10` 之后如有新提交，需要用同样方式再合一次；
  取景铁律写在 `builtinPrompts.ts` 里，上游若重构该文件需重新定位插入点。

---

## 十、丰满体型关键词触发（v0.4.1-nsfw）

### 要解决的问题

正文写「丰满」「熟女」「肉感」这类词时，AI 常常还是按默认的苗条少女体型画：
胸小、腰细、腿细。这一节加了一条**关键词触发的丰满体型条款**，写进全部插画规范。

### 触发关键词

正文用下面任一词形容**某位女性角色**时，该角色按丰满成熟的女性体型画，不得按苗条、纤细、少女体型处理：

> 丰满、丰腴、丰润、丰盈、肉感、肉乎乎、熟女、熟妇、少妇、成熟、母猪、肥美、丰乳肥臀、
> 大胸、巨乳、爆乳、豪乳、大屁股、肥臀、肉臀、肉腿、大长腿、珠圆玉润、前凸后翘

英文正文的对应词：voluptuous、curvy、plump、thicc、busty、mature、milf。

**正文没有这些词时不要加**——这条只负责「有词才加」，不负责给所有女性增肥。

### 触发的 tag 组

加进该角色自己的 tag（多人画面绑定到具体角色，如 `huge ass on black hair girl`；不得写进 Base）：

| 部位 | tag |
|---|---|
| 胸 | `large breasts`（默认）→ `huge breasts`（正文强调大）→ `gigantic breasts`（最夸张）；再按画面加 `cleavage`、`underboob`、`sideboob`、`nipples`、`areolae`、`breast focus` |
| 腰腹 | `plump`、`curvy`、`belly`、`midriff`、`navel`；正文说腰腹有肉时加 `love handles`、`muffin top` |
| 臀 | `wide hips`、`huge ass`、`hip focus`、`ass focus` |
| 腿 | `thick thighs`、`long legs`、`thigh focus`；正文提到橘皮纹时加 `cellulite` |
| 脸 | `mature female`、`mature eyes`（脸在画内才写） |

这些词都是本地 Danbooru 词库里**真实存在**的标签（已逐个核对 postCount，
`milf` / `voluptuous` / `chubby` / `big ass` 这些不存在或不是标签的都没用）。

### 改在哪

七套插画规范 + 七条思维链，统一插入（中文规范插中文块，英文规范插英文块）：

| 文件 | 常量 |
|---|---|
| `src/state/settings.ts` | `DEFAULT_COMFY_SPEC`、`DEFAULT_NAI_SPEC`、`DEFAULT_NAI_V5_SPEC`、三条 `DEFAULT_*_THINKING` |
| `src/state/builtinPrompts.ts` | `NAI_CINEMATIC_SPEC`、`NAI_NSFW_SPEC`、`COMFY_CINEMATIC_SPEC`、`COMFY_NSFW_SPEC`、四条内置思维链 |

思维链里加的是第三层自查项（`丰满体型：…`），让模型落笔前核对一遍。

**MOSS 漫画规范没加**：它走自然语言 caption 不写 danbooru 标签，这条规则不适用。
测试里也把这套排除在外。

### 验证

```
npx vue-tsc --noEmit  →  0 错误
npx vitest run        →  71 文件 / 940 passed, 3 skipped（比上版多一条守护测试）
vite build            →  dist/index.js 804.63 kB（比 792.45 kB 多 12.2 kB）
```

新增的守护测试在 `src/autoTag/prompt.test.ts`：
`丰满体型关键词条款覆盖全部规范与思维链` —— 断言全部插画规范都含这条款、全部思维链都含自查项。

### 留意

- 条款是「按关键词字面触发」，不是语义判断。正文说「她身材很好」但没有这些词，
  不会触发；正文写「成熟的语气」这种不是形容身材的用法，模型可能误触——
  条款里写了「形容某位女性角色时」作为限定。
- `成熟`、`母猪` 这类词覆盖面很宽，属于用户自己选择的口径。

---

## 十一、角色记忆也记录丰满体型（v0.4.2-nsfw）

### 角色记忆是什么

柏宝绘的角色记忆 = **角色固定外貌库**（`src/state/charTags.ts`），每个角色 8 个字段：

```
fandom  sex  hair  eyes  skin  body  extra  outfit
```

建档是 AI 自动做的：读正文/设定，输出 `changes` 里的 `field:"new"` 条目，插件入库。
它**不是靠关键词触发**的——没有「记住 XXX」这种开关，模型按提示词自由决定写什么。
所以能调的是**提示词里的写法要求**，不是字段名。

### 之前的问题

`body` 字段在提示词里只有一句「body 填体型」，没有额外汇总里的要求，示例也停在
`petite / tall / slim / small breasts`。所以 AI 建档时常常只写一个 `slim`，
胸、腰腹、臀、腿的细节全丢了。

### 这版补了什么

三处：

| 位置 | 改动 |
|---|---|
| `src/autoTag/prompt.ts`（建档规则 `profileRules`） | 新增 body 细化条款 + 关键词触发条款；永久变化示例补「永久体型变化如变丰满/变瘦」 |
| `src/autoTag/charAnchors.ts`（中文外貌 → 结构化字段的转换提示词 `CONVERT_SPEC`） | body 示例改成整体胖瘦 + 胸/腰腹/臀/腿/成熟度；新增规则：描述提到这些维度就写，关键词触发必须写丰满体型 |
| `src/pages/characters/index.vue`（角色库页面字段占位提示） | `body` 的示例从 `petite, small breasts` 改成 `curvy, large breasts, wide hips, thick thighs` |

### 词表和 tag 组（和上一节一样）

关键词：丰满、丰腴、丰润、丰盈、肉感、肉乎乎、熟女、熟妇、少妇、成熟、母猪、肥美、
丰乳肥臀、大胸、巨乳、爆乳、豪乳、大屁股、肥臀、肉臀、肉腿、大长腿、珠圆玉润、前凸后翘

触发后 body 必须写：`large breasts`（更夸张 `huge breasts` / `gigantic breasts`）+
`curvy` / `plump` + `wide hips` / `huge ass` + `thick thighs` + `long legs` + `mature female`

日常（无关键词）也要求 body 写细：胸、腰腹、臀、腿、成熟度，有就写、没提不脑补。

### 怎么改关键词

- 字段名不能加/删（`fandom/sex/hair/eyes/skin/body/extra/outfit` 是写死在
  `CharTagField` 类型里的，改它需要动代码）
- **内容随便改**：body 是自由文本，你手填什么它就存什么
- **触发词**是提示词里的文字，在 `prompt.ts` 的 `profileRules` 与 `charAnchors.ts` 的
  `CONVERT_SPEC` 里，想加/减词直接改这两处的词表即可
- 想让模型少写/多写某个维度，也是改这两处

### 验证

```
npx vue-tsc --noEmit → 0 错误
npx vitest run       → 941 passed / 3 skipped
vite build           → dist/index.js 809.5 kB
```

新增测试「asks the character profile to record detailed body type and honor the voluptuous keywords」
断言这套文案确实进了发给模型的消息。

---

## 十二、体型词加 NAI 权重 `2::`（v0.4.3-nsfw）

### 为什么改

0.4.1 把丰满体型词加进规范后，AI 确实写了 `large breasts`、`thick thighs` 这些 tag，
但出图效果不明显——普通权重的体型词在 NAI 的 tag 流里很容易被其他词稀释。

### 改法

在 NAI 四套规范（`DEFAULT_NAI_V5_SPEC`、`DEFAULT_NAI_SPEC`、`NAI_CINEMATIC_SPEC`、
`NAI_NSFW_SPEC`）的「丰满体型」条款末尾加一段**强制权重**要求，统一写成：

```
NovelAI weighting (mandatory): wrap this body-type set in NovelAI's exact weight
syntax at 2.0 — e.g. 2::large breasts, huge breasts, curvy, plump, wide hips,
huge ass, thick thighs, long legs, mature female::. You may split it into two
2::...:: groups (chest, then the rest). Use only the x::tag:: form;
never write (tag:1.5) or any other weight form. All other tags (pose, expression,
clothing, scene) stay at normal weight — never weight them too.
```

中文版（`DEFAULT_NAI_SPEC`）同义：

```
NovelAI 权重（强制）：这组体型 tag 必须用 NovelAI 的精确权重语法 2.0 包住，例如
2::large breasts, huge breasts, curvy, plump, wide hips, huge ass, thick thighs,
long legs, mature female::（也可以拆成胸一组、其余一组，每组各用 2::...::）。
只能用 x::tag:: 写法，禁止 (tag:1.5) 这类写法。其他 tag（动作、表情、服装、场景）保持普通权重，不要加。
```

要点：

| 规则 | 说明 |
|---|---|
| 权重值 | **2.0**（用户要求） |
| 语法 | 只能用 `x::tag::`；禁止 `(tag:1.5)` |
| 范围 | 只包体型那一组；动作、表情、服装、场景不得加权 |
| 形态 | 一组或两组（胸 / 其余）都行，每组各自 `2::...::` |
| 例外 | ComfyUI 不认 NAI 的 `x::tag::` 语法，那三套 ComfyUI 规范**没加**权重句 |

思维链同步：NAI 的四条思维链（`DEFAULT_NAI_V5_THINKING`、`DEFAULT_NAI_THINKING`、
`NAI_CINEMATIC_THINKING`、`NAI_NSFW_THINKING`）里「丰满体型」自查项末尾加上
「NAI 里这组体型 tag 已用 2::…:: 权重包住，不是 (tag:1.5) 写法」。

### 验证

```
npx vue-tsc --noEmit  →  0 错误
npx vitest run        →  71 文件 / 942 passed, 3 skipped（新增权重断言测试）
vite build            →  dist/index.js 808.5 kB
```

新增测试 `NAI 规范把丰满体型词包进 2:: 权重，ComfyUI 不用 NAI 权重语法`：
断言 NAI 四套规范含 `2::large breasts` 示例与 `(tag:1.5)` 禁令，
ComfyUI 三套规范不含 `2::`，NAI 四条思维链含 `2::…::` 自查。

### 补充（0.4.4-nsfw）：从角色库抄来的体型词也套权重

角色固定外貌库的 `body` 字段是原样照抄进角色 tag 的，跟「照抄不改写」的规则会和
「体型词套 2::」打架。所以又补了一句：

> This also applies to body-type tags copied from the library's body field:
> keep the wording verbatim, but wrap that group in 2::...:: as well.
> （中文版：这条同样适用于从角色固定外貌库 body 字段抄来的体型词：用词照旧逐字照抄，
> 但要一起用 2::...:: 包住。）

—— 词还是照抄，只是外面加了权重壳。这样从档案里带出来的 `large breasts, wide hips,
thick thighs` 一样会被放大。

---

## 十三、体型权重改成插件兜底（v0.4.5-nsfw）

### 问题

0.4.3 把「写成 `2::...::`」写进了规范，但模型还是经常不照做——
提示词太长，那条权重指令被稀释了。**不能靠模型自觉。**

### 改法：解析后、写回前，插件自己补权重

新增 `src/autoTag/bodyWeight.ts`，在 runner 解析完 AI 的 JSON、写回正文之前跑一次：

```
if (settings.defaultBackend === 'nai') applyBodyWeightToPlan(plan);
```

逻辑：

- 把裸写的体型词（`large breasts`、`wide hips`、`thick thighs` ……）用 `2::...::`
  包成一组；相邻的多个体型词合成一条 `2::a, b, c::`。
- **已经带权重的块原样保留**（先用占位符遮蔽再还原），不会二次包裹。
- 只认整词（trim 后小写比较）：`small breasts` 不在表里，不会被加权。
- 只改 `images[].tag` 和 `characters[].tag`；`nl`、`negative`、`layout` 不动。
- **只在 NAI 后端生效**——ComfyUI 不认 `x::tag::` 语法。

体型词表（27 个，与规范里「丰满体型」条款一致）：

```
large breasts, huge breasts, gigantic breasts, cleavage, underboob, sideboob,
nipples, areolae, breast focus, plump, curvy, belly, midriff, navel,
love handles, muffin top, wide hips, huge ass, hip focus, ass focus,
thick thighs, long legs, thigh focus, cellulite, mature female, mature eyes
```

### 顺带修了一处措辞

NAI 规范的「丰满体型」条款里，之前照抄了 ComfyUI 的
`huge ass on black hair girl` 绑定示例——NAI V5 明确禁止这种写法（原生 Character
Prompts 一人一块）。已改成「写进该角色自己的 Character Prompt tag」。

### 验证

```
npx vue-tsc --noEmit  →  0 错误
npx vitest run        →  72 文件 / 949 passed, 3 skipped
vite build            →  dist/index.js 810.2 kB
```

新增 `src/autoTag/bodyWeight.test.ts`（7 项）：补权重、分组、已带权重不重复
包裹、大小写、`small breasts` 不误伤、空串、整份 plan（主 tag + 角色 tag）。

---

## 十四、所有女性角色一律超级肥美（v0.4.6-nsfw）

按用户要求，把原先「**关键词触发**的丰满体型」改成「**所有成年女性角色，无条件**超级肥美」，
并把兜底从提示词一路做到代码层。

### 提示词层（7 套规范 + 7 条思维链 + nvwa 破限词 + 角色记忆）

| 位置 | 改法 |
|---|---|
| 7 套插画规范（3 默认 + 4 内置） | 「丰满体型（关键词触发）」整块换成「**超级肥美体型（所有成年女性角色，强制、无条件）**」：不管正文写没写身材，每位成年女性都必须 `huge breasts`（默认）/ `gigantic breasts`（更夸张时）+ `plump / curvy / belly` + `wide hips / huge ass` + `thick thighs / long legs` + `mature female`，不得写成苗条、平胸、细腿；男性、未成年角色不适用 |
| 7 条思维链 | 自查句同步改为「画面里每位成年女性角色都按超级肥美体型写了…」，NAI 的四条仍带 `2::…::` 权重核对 |
| `DEFAULT_JAILBREAK_PROMPT`（nvwa 破限词） | `<nvwa_image_prompt_task>` 里把「体型词必须 2:: 包住」改成「**每位成年女性角色一律按超级肥美体型写 + 整体 2::…:: 包住**」，仍保留「漏掉权重算输出未完成」 |
| 角色记忆（`prompt.ts` 建档规则、`charAnchors.ts` 转换提示词） | `body` 字段不再靠关键词：**所有成年女性角色**都按超级肥美体型记录 |

### 代码层兜底（`src/autoTag/bodyWeight.ts`）

上一版只给「已经写出来的体型词」套 `2::`。这版再加一层：

- 新增 `ensureSuperBody(tag)`：字符串里出现 `girl / 1girl / 2girls / woman / female` 等女性词，
  就把缺失的超级肥美词**补齐**（`huge breasts, curvy, plump, belly, wide hips, huge ass,
  thick thighs, long legs, mature female`）；男性角色不动。
- `applyBodyWeightToPlan(plan, naiCharPrompts)`：
  - NAI V5（有 characters[]）：角色块先 `ensureSuperBody` 再 `applyBodyWeight`；
    Base 只加权不补词（外貌不进 Base）。
  - 单串模式（NAI 4 / 无角色块）：整条 tag 补齐 + 加权。
- 只在 NAI 后端调用（`settings.defaultBackend === 'nai'`），runner 解析完 plan 之后。

### 验证

```
npx vue-tsc --noEmit  →  0 错误
npx vitest run        →  72 文件 / 952 passed, 3 skipped
vite build            →  dist/index.js 808.3 kB
```

`bodyWeight.test.ts` 从 7 项加到 10 项：新增「单串模式补齐+加权」「男性不补」「女性缺词补齐不重复」。

---

## 十五、胸围改回 large、男性不适用（v0.4.7-nsfw）

### 胸围从 huge 改回 large

用户反馈 `huge breasts` 显得过于巨大。全部改回：

- 7 套规范：`- 胸：large breasts（默认）；…`（去掉 `gigantic breasts` 档）
- nvwa 破限词、角色记忆、转换提示词、思维链自查同步
- `SUPER_BODY_DEFAULT` 的默认胸词：`huge breasts` → `large breasts`
- `BODY_WEIGHT_TAGS`（加权词表）里去掉 `huge breasts` / `gigantic breasts`——
  不去掉的话模型若写了这两个词反而会被 `2::` 放大

### 男性角色不适用

- 提示词里本来就有「男性角色和未成年角色不适用本条」；
  nvwa 破限词补上了「男性角色不适用本条」
- 代码兜底 `ensureSuperBody` 的性别判定：
  - 只匹配女性词 `girl / 1girl / 2girls / woman / women / female`
  - 新增男性词 `boy / 1boy / 2boys / man / men / male`
  - **同一条 tag 里男女词同时出现（单串模式的 `1girl, 1boy`）时不补**——
    单串里没法把体型词绑到某个人身上，补了会把男的也一起画成超级肥美
  - NAI V5 有角色块时按角色各自判断：男性块（`boy, ...`）不会被补

### 验证

```
npx vue-tsc --noEmit  →  0 错误
npx vitest run        →  72 文件 / 953 passed, 3 skipped
vite build            →  dist/index.js 807.6 kB
```
