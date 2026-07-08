# InkOS 文件格式权威速查(源码已删,手写/修文件时以本文件为准)

> 背景:引擎源码(`packages/core/src`)已从本工作区删除。本文件是从源码(architect.ts / models/book.ts / state/manager.ts / utils/outline-paths.ts)提炼的格式规格,供必须手写或修复 InkOS 文件时照此办理,**不要再去找源码**。
> **第一原则:能让引擎生成就别手写。** 手写仅用于灾难恢复或 LLM 不可用时的兜底。手写后**必须**让引擎复核(`inkos book list` 触发 bootstrap、`inkos audit` 审计),以工具结果为准。

---

## 0. 三条兜底取材顺序(不确定格式时)
1. **让引擎生成**:`inkos book create` / `inkos write next` 产出的就是标准格式。
2. **照抄现成文件**:`books/suwanglu/story/` 下已有的文件就是可用模板,复制其结构改内容。
3. **查本文件**:仍不确定时按下面的规格写。

## 1. 哪些能手写、哪些绝对别手写

| 文件 | 性质 | 手写? |
|---|---|---|
| `story/author_intent.md` | 控制文档(自由散文) | ✅ 可直接编辑 |
| `story/current_focus.md` | 控制文档(自由散文) | ✅ 可直接编辑 |
| 章节正文 `chapters/NNNN_*.md` | 正文 | ✅ 可手工润色(剧情改动慎重) |
| `story/book_rules.md`·`outline/*.md`·`roles/*.md`·`pending_hooks.md` | 地基/结构化 markdown | ⚠️ 尽量走引擎;手写须严格按下方格式 |
| `story/state/*.json` | 引擎权威结构化状态(Zod 校验) | ❌ **绝不手写**。删掉它会从 markdown 重新派生 |
| `story/current_state.md`·`character_matrix.md`·`emotional_arcs.md`·`chapter_summaries.md` | 运行时投影 | ⚠️ 由引擎追加;手改只用于恢复 |
| `chapters/index.json` | 章节索引 | ⚠️ 引擎维护;手改只用于恢复 |

**派生关系**:`pending_hooks.md` / `current_state.md` / `chapter_summaries.md` → 引擎 bootstrap 出 `state/*.json`(hooks/current_state/chapter_summaries/manifest)。所以修复时:**改 markdown → 删 `state/*.json` → 跑 `inkos book list` 重新派生**,别手搓 JSON。

## 2. `book.json`(Zod schema,字段不能缺/不能错类型)
```json
{
  "id": "<目录名,即 book-id>",
  "title": "书名",
  "platform": "tomato",            // 枚举: tomato | feilu | qidian | other
  "genre": "xuanhuan",             // 字符串,对应题材 profile
  "status": "active",              // 枚举: incubating|outlining|active|paused|completed|dropped
  "targetChapters": 90,            // 整数 ≥1
  "chapterWordCount": 3000,        // 整数 ≥1000
  "language": "zh",                // zh | en
  "createdAt": "2026-06-15T00:00:00.000Z",  // ISO datetime(带 Z)
  "updatedAt": "2026-06-15T00:00:00.000Z"
}
```
书被引擎识别的条件:`books/<id>/book.json` 存在(`listBooks` 扫描它)。book-id = 目录名。

## 3. `outline/story_frame.md`(故事框架,4 段散文)
4 个 `## ` 段,每段散文(禁表格/bullet),**主角弧线不写这里**(只写一句指针指向 roles):
- `## 段 1：主题与基调`
- `## 段 2：核心冲突、对手定性、前台/后台双层故事`
- `## 段 3：世界观底色（铁律 + 质感 + 本书专属规则）`
- `## 段 4：终局方向 + 全书 Objective`

## 4. `outline/volume_map.md`(分卷地图,5 段 + 节奏原则尾段)
- `## 段 1：各卷主题与情绪曲线`
- `## 段 2：卷间钩子与回收承诺（前台+后台双层）`
- `## 段 3：各卷 OKR`
- `## 段 4：各卷卷尾必须发生的改变`
- `## 段 5：节奏原则`(节奏原则并入此处,不另立文件)

## 5. `story/roles/{主要角色,次要角色}/<角色名>.md`(一人一卡)
一个角色一个 `.md` 文件,放对应 tier 目录。**主角卡是角色弧线的唯一权威。**
- **主要角色**小标题(全要):`## 核心标签` / `## 反差细节` / `## 人物小传（过往经历）` / `## 主角弧线（起点 → 终点 → 代价）`(仅主角必写,其他可略) / `## 当前现状（第 0 章初始状态）` / `## 关系网络` / `## 内在驱动` / `## 成长弧光`
- **次要角色**只需 4 个:`## 核心标签` / `## 反差细节` / `## 当前现状` / `## 与主角关系`
- 兼容指针 `story/character_matrix.md` 由引擎维护,列出 `- roles/主要角色/<名>.md`,别在它里面写正文。

## 6. `story/book_rules.md`(规则卡,普通 Markdown,禁 YAML/JSON/代码块)
小节:`## 主角`(名字/性格锁/行为约束) · `## 题材锁`(主类型/背景与文风/叙事引擎/禁止混入) · `## 叙事人称`(没指定就写"无") · `## 数值/资源规则`(核心资源/硬上限/衰减/代价/触发/结算) · `## 禁止事项`。

## 7. `story/pending_hooks.md`(伏笔台账,13 列表)
表头**必须**是这 13 列(顺序固定):
```
| hook_id | 起始章节 | 类型 | 状态 | 最近推进 | 预期回收 | 回收节奏 | 上游依赖 | 回收卷 | 核心 | 半衰期 | 升级 | 备注 |
```
列规则:
- **起始章节**(第2列):伏笔种下的章号;初始世界设定用 `0`(种子行)。
- **状态**:`暂缓`/`活跃`(→引擎 deferred/active)。建书阶段普通伏笔写 `暂缓`。
- **最近推进**(第5列):纯数字章号,建书阶段一律 `0`。
- **回收节奏**:必须是 `立即`/`近期`/`中程`/`慢烧`/`终局` 之一。
- **上游依赖**:`[H003, H007]` 或 `无`。
- **核心**:`是`/`否`(主线承重伏笔一本最多 3–7 条)。
- **半衰期**:整数章数(可空,自动推导)。
- **升级**:留空即可(引擎用)。
- 初始线索写进**备注**列,不写进第5列。

## 8. `story/current_state.md`(建书种子占位)
建书时只放占位,运行时由 consolidator 每章追加:
```
# 当前状态

> 建书时占位。运行时每章之后由 consolidator 追加最新状态。每个角色的初始状态详见 roles/*.当前现状；承重的初始世界设定见 pending_hooks 里 startChapter=0 的行。
```
(运行时它会变成「| 字段 | 值 |」表,记录当前章节/位置/主角状态/目标/限制/敌我/冲突。)

## 9. `story/emotional_arcs.md`(空表头)
```
# 情感弧线

| 角色 | 章节 | 情绪状态 | 触发事件 | 强度(1-10) | 弧线方向 |
|------|------|----------|----------|------------|----------|
```

## 10. 一本"完整书"必备文件(缺一引擎判为不完整)
`book.json` · `chapters/index.json` · `story/book_rules.md` · `story/current_state.md` · `story/pending_hooks.md` · `story/outline/story_frame.md` · `story/outline/volume_map.md` · `story/roles/` 下至少一张角色卡。控制文档 `author_intent.md`/`current_focus.md` 由引擎在首次加载时自动补默认值。
