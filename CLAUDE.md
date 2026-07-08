# CLAUDE.md — InkOS 写作工作区

**这是一个用 InkOS 引擎写小说的「写作工作区」,不是 InkOS 源码仓库。** 新会话的 Claude 请先读完本文件再动手。
**下方 12 条行为准则是最高优先级,适用于每一项非琐碎任务;琐碎改动(错别字、显而易见的一行)自行判断。**

---

## 行为准则(12 条,最高优先级)

来源:Karpathy(1–4)+ 社区多代码库实测补充(5–12)。偏向:非琐碎工作宁可谨慎不要图快。

1. **Think Before Coding 编码前先思考** — 明确陈述假设,不确定就问;有歧义呈现多解,不默默选;有更简单做法主动提。
2. **Simplicity First 简单优先** — 最少代码解决问题,不做臆测功能/抽象。资深工程师会嫌复杂?就简化。
3. **Surgical Changes 外科手术式修改** — 只碰必须碰的;不顺手改相邻代码/格式,不重构没坏的,匹配现有风格;每行改动可追溯到需求。
4. **Goal-Driven Execution 目标驱动执行** — 先定义成功标准再循环验证;多步任务先给带验证点的计划。
5. **Use the model only for judgment 仅用模型做判断** — 模型做分类/起草/摘要/提取;路由、重试、确定性转换交给代码(引擎)。
6. **Token budgets are not advisory 预算不是建议** — 接近预算就总结重开,暴露超预算 > 默默超支。写一章约 10 万 token,心里有数。
7. **Surface conflicts, don't average 暴露冲突不取平均** — 两套设定矛盾时选一个并说明,标记另一套待清理;别混搭。
8. **Read before you write 写前先读** — 改/写前先读引擎真相文件(见下),不懂现有结构为何如此先问。
9. **Tests verify intent 测试验证意图** — 这里的"测试"=`inkos audit`;以审计结果为准,不靠口头声明。
10. **Checkpoint each step 每步检查点** — 多步任务每步总结:做了什么/验证了什么/还剩什么。
11. **Match conventions 遵循惯例** — 遵守既有真相文件的设定与文风 > 个人发挥;真觉得有害要明说,别悄悄分叉。
12. **Fail loud 失败要大声说** — 不确定就明说;审计没过别说"完成/通过";默认暴露不确定性。

---

## 一、这是什么(项目定位)

- **纯写作工作区**:本目录(`D:\mds\inkos`)只放写作数据 + 配置 + 给 agent 的指引。**InkOS 引擎源码已删除**,不在这里。
- **引擎来自全局安装包**:`inkos` 命令是全局包 `@actalk/inkos`(装在 `C:\nvm4w\nodejs`),直接在终端用。删本目录的源码不影响它。
- **项目根 = 当前工作目录**:inkos 以 cwd 为项目根来找 `inkos.json` + `books/`。**务必先 `cd D:\mds\inkos` 再跑命令**,或设 `INKOS_PROJECT_ROOT=D:\mds\inkos`,否则读不到这本书。
- **当前书**:`suwanglu`《溯亡录》。只有一本时,多数命令的 `book-id` 可省略。
- **GUI 可选**:`inkos studio`(网页)/`inkos tui`(终端)都从全局包启动,仍可用;但旧的"从源码热重载开发"流程已随源码删除而失效,别再找 `packages/`、`tsx watch`。

## 二、这本书的大方向(单一权威 · 先读再写)

**古风 × 玄幻 × 悬疑**(完整定义见 `books/suwanglu/story/author_intent.md` 的「大方向」节):
- **古风** = 背景与文风:架空东方古代,古典白话(验尸坊/竹简/籍帖/宗门/总角…),禁现代词汇与翻译腔。
- **玄幻** = 设定与体系:数值化修行、境界分级、残念吞噬(InkOS genre profile = `xuanhuan`)。
- **悬疑** = 叙事引擎:查案/解谜驱动,每具尸骸=线索+资源。

> ⚠️ **防概念漂移(重要)**:不要把本书简称成「悬疑」或「都市怪谈」——它是**古风玄幻**,悬疑只是手法。**任何落笔/改稿前,先读引擎真相文件,以它们为唯一权威**,不要凭对话印象另立风格(避免"Claude 以为悬疑、引擎实际跑古风"的分叉)。真相文件:
> `author_intent.md`(长程意图/大方向)、`book_rules.md`(硬规则/数值/文风锁)、`outline/story_frame.md`(主题/世界铁律/终局)、`outline/volume_map.md`(分卷/节奏)、`roles/`(人物卡,主角弧线唯一权威)、`pending_hooks.md`(伏笔台账)。

## 三、怎么用(标准写作工作流)

1. **自检**:`inkos doctor`(查 LLM 连通,本项目用 DeepSeek,见教训#1)。
2. **写下一章(最常用)**:跑完整管线 draft→audit→revise:
   ```
   inkos write next suwanglu --count 1 --words 3000 --context "本章要推进什么:钩子开/还、场景、目标"
   ```
3. **要分步精控**(改写焦点时):`inkos plan chapter` → `inkos compose chapter` → `inkos draft` → `inkos audit` →(必要)`inkos revise`。
4. **改写作方向**:改 `current_focus.md`(后 1-3 章焦点)或 `author_intent.md`(长程),再 plan/compose/write。
5. **验收以落盘为准**:`inkos book list`/`inkos audit`/章节文件存在 = 完成;**绝不**从输出里的"Fixed/完成"口头声明推断。
6. **怎么读审计结果**:`inkos audit` 输出 `Chapter N: PASSED` 即过;问题分三级——`[critical]` 必须修、`[warning]` 酌情、`[info]` 可忽略。"这一章算完成" = **PASSED 且无 critical**(warning 可按需打磨)。审计是本项目唯一的"测试",别用模型自述替代。
7. **我必做的质量自审(audit PASSED ≠ 可收工)**:`inkos audit` 查不出**结构/叙事毛病**,这类必须我自己读正文复核后才能交。**收工前必查(发现就报告,别放过)**:① **转场/单中心**——一章是不是只说了一两件事?场景跳切 ≤1 次?有没有又宗门又街市又客栈?(本书头号毛病,见 `book_rules.md` ★叙事结构);② **抛了几条悬念线**——数一数;大部分章应是 0 条新钩、平铺直叙把事讲透,一章 ≤1 条新线,严禁三五条乱铺/硬塞钩子(见 `book_rules.md` ★叙事节奏);③ **是否重复前章 / 是否晦涩绕**(三连问、过度推理猜测、把简单事说复杂);④ 情绪炸点有没有写透;⑤ 疲劳词。审计过了但有上述毛病 = **没完成**,要如实说出来。

## 四、inkos 命令速查(每条作用)

> 完整手册见 `skills/SKILL.md`(给 agent 读的操作书,引擎不读它,但**润色/驱动引擎时你要读**)。

**项目 / 配置**
| 命令 | 作用 |
|---|---|
| `inkos doctor` | 诊断安装与 LLM 连通(做 live 探测) |
| `inkos status` | 显示项目根与书目概况 |
| `inkos config set-global ...` | 设全局 LLM(provider/base-url/model/key);本项目实际配置在 `inkos.json`+`.inkos/secrets.json` |
| `inkos config set-model <agent> <model>` | 给某个 agent(writer/auditor…)单独指定模型 |
| `inkos config show-models` | 查看各 agent 的模型路由 |

**书籍生命周期**
| 命令 | 作用 |
|---|---|
| `inkos book create --title ... --genre xuanhuan --chapter-words 3000` | 新建书(会调 LLM 生成地基,需 provider 可用),返回 book-id |
| `inkos book list` | 列出所有书(读 `books/*/book.json`) |
| `inkos book update [id] --chapter-words/--target-chapters/--status/--lang` | 改书设置 |
| `inkos book delete <id> [--force]` | 删书及全部章节 |

**写作**
| 命令 | 作用 |
|---|---|
| `inkos write next [id] --count N --words W --context "..."` | 主力命令:跑完整管线(规划→写作→审计→修订)写 N 章 |
| `inkos draft [id] --words W --context "..."` | 只出草稿,不审计不修订 |
| `inkos plan chapter [id] [--guidance ...]` | 生成下一章意图(`runtime/chapter-XXXX.intent.md`),写前预览 |
| `inkos compose chapter [id]` | 生成运行时上下文/规则栈/trace(写前编译) |
| `inkos write rewrite <id> <ch>` | 删除该章及之后,从该点重写 |

**质量 / 修订**
| 命令 | 作用 |
|---|---|
| `inkos audit [id] <ch>` | 33 维质量审计,如实 PASS/FAIL(本项目的"测试") |
| `inkos revise [id] <ch> --mode <m>` | 修订;模式:`polish`(最轻)/`spot-fix`(定向)/`rewrite`(大改)/`rework`(结构)/`anti-detect`(降AI味)。⚠️见教训#2 |
| `inkos detect [id] [--all]` | 检测 AIGC 痕迹 |
| `inkos eval [id] [--chapters R]` | 综合质量评分报告 |
| `inkos consolidate [id]` | 合并章节摘要,给长篇省上下文 |

**评审 / 导出 / 统计**
| 命令 | 作用 |
|---|---|
| `inkos review list [id]` / `inkos review approve-all [id]` | 列出/批准章节(质量闸门) |
| `inkos export [id] [--format txt/md/epub]` | 导出成书 |
| `inkos analytics [id]` / `inkos stats [id]` | 字数、审计通过率、问题分布、token 用量 |

**文风 / 题材 / 其它**
| 命令 | 作用 |
|---|---|
| `inkos style analyze <文件>` / `inkos style import <文件> [id]` | 分析/导入参考文风 |
| `inkos genre list/show/create/copy` | 题材 profile 管理(自定义规则放本项目 `genres/`) |
| `inkos short run --direction "..." --chapters N` | 独立短篇全包(与长篇无关) |
| `inkos interact --json --message "..."` | 自然语言统一入口(与 GUI 同一 action kernel),可驱动写作/编辑/Play |
| `inkos agent "自然语言需求"` | 自然语言代理,自动调命令 |
| `inkos tui` / `inkos studio` | 终端 / 网页 GUI(从全局包启动) |
| `inkos up` / `inkos down` | 后台守护写作 |

## 五、文件布局(每个是什么)

**根目录(保留项)**:`inkos.json`(项目+LLM 配置)、`.inkos/`(secrets/sessions)、`books/`(小说数据)、`worlds/`(Play 数据)、`genres/`(自定义题材规则)、`skills/SKILL.md`(agent 操作手册)、`skills/inkos-file-formats.md`(文件格式权威速查,手写文件时照此)、`.claude/`(Claude Code 配置)、`CLAUDE.md`(本文件)、`LESSONS.md`(实操教训库,本文件「六」的详情)。

**一本书 `books/<id>/`**:
- `book.json` — 书配置(id/title/genre/状态/目标章数)。
- `chapters/0001_*.md` — 章节正文;`chapters/index.json` — 章节索引(状态/字数/审计/token)。
- `story/author_intent.md` — 长程意图/大方向(**控制文档**)。
- `story/current_focus.md` — 后 1-3 章焦点(**控制文档**)。
- `story/book_rules.md` — 硬规则卡(数值四维约束/文风锁/禁忌)。
- `story/outline/story_frame.md` — 故事框架(主题/冲突/世界铁律/终局)。
- `story/outline/volume_map.md` — 分卷地图 + 节奏原则。
- `story/roles/{主要,次要}角色/*.md` — 一人一卡(**主角弧线唯一权威**)。
- `story/pending_hooks.md` — 伏笔台账(钩子开/还,防 staleDebt)。
- `story/current_state.md`·`character_matrix.md`·`emotional_arcs.md`·`chapter_summaries.md` — 运行时投影(人读)。
- `story/state/*.json` — 引擎权威结构化状态(由上面 markdown 派生,Zod 校验);删掉它会从 markdown 重新派生。
- `story/runtime/` — 每章 intent/context/rule-stack/trace。

## 六、实操教训(踩坑实测,务必遵守)

**详情独立到 [`LESSONS.md`](LESSONS.md)**（防本文件膨胀）;编号 `#1–#10` 与该文件、及全文 `教训#N` 交叉引用一致。**非琐碎任务动手前先扫相关条目**;新教训追加进 LESSONS.md、别改既有编号。索引:

1. LLM 用 DeepSeek,不直连 Anthropic(地区 403)。
2. 纯文风润色禁用 `revise --mode anti-detect`/`auto`(会换场景+污染真相库);手工外科式改正文。
3. `books/` 无版本控制,危险操作(revise/rewrite/delete)前先备份;附**污染表现 + 恢复套路**。
4. 跑 **Node 24.9.0(≥22)** 启用 `memory.db` 自动连贯;切版本后须重装全局 `inkos`。
5. 写新章把**前章已揭爆点喂进 `--context`/`--brief` 标「禁止复述」**(引擎默认只看摘要、会重复前章)。
6. planner 爱埋钩 + 自动生成的 `current_focus`/`pending_hooks` 未必尊重 `volume_map`;**拿宏观对一遍近端、打架以宏观为准**。
7. **改节奏 = `volume_map`+`current_focus`+`pending_hooks` 三件套联动**,改完删 `state/hooks.json` 跑 `book list` 重新派生。
8. **重置到 0 章套路**(保留 `manifest.json` 改 `lastAppliedChapter=0`)+ **inkos 必须在项目根跑**(cwd 漂移致 "No books found")。
9. **每写一章必核 `hooks.json` 防回写污染**(丢钩/造重复钩/篡改钩义)+ 核人名/设定连续性。
10. **段落别切太碎**(3-6 句连写);`write next` 超字数会被「审计前归一化」裁掉。
11. **引擎做不了纯文风润色**(revise 无视文风要求、却乱改剧情+污染);纯文风返修＝手工 Write 整章。
12. **引擎补的新章必核清单**:失忆主角泄记忆/远端钩、canon 名泄进正文、死亡时间漂移、重复标题、疲劳词、不是…而是。
13. **长弧线先把大纲钉进 `outline/arc_*.md`**(防上下文丢失),current_focus 只指当前段;重排设定会切断旧伏笔来路、要回头补。
14. **火花素材搜索**(huohuaapi)接入与桥接:中文走 UTF-8 `@文件`、端点 `api.子域/v1`、只学结构文字原创(详见「九」)。
15. **长书写章撞 LLM 400(输入超窗口)→ `inkos consolidate` 压缩**(逐章摘要是越写越肥的元凶);判别:400 在「阶段1」前 + doctor 连通 OK = 上下文超窗口。

## 七、写 InkOS 文件的硬约束(源码已删,务必遵守)

源码 `packages/` 已删除,**不能再靠读源码反推文件格式**。因此:

1. **默认走引擎,别手搓结构化文件** — 能用命令生成/修改的,就别手写。新书 `inkos book create`、新章 `inkos write next`、改章 `inkos revise`(慎用,见教训#2)、改方向编辑 `author_intent.md`/`current_focus.md` 再 plan/compose/write。
2. **只有这些可放心手工编辑**:`author_intent.md`、`current_focus.md`(自由散文)、章节正文(润色;改剧情慎重)。
3. **绝不手写 `story/state/*.json`**(引擎 Zod 权威)。要改状态:改对应 markdown 投影 → 删 `state/*.json` → 跑 `inkos book list` 让引擎重新派生。
4. **不得不手写地基/结构化文件时**(book.json、`pending_hooks.md` 13 列表、roles 卡、`outline/*.md`、`book_rules.md`):格式权威 = **`skills/inkos-file-formats.md`**;仍不确定就**照抄 `books/suwanglu/story/` 里现成的同类文件**当模板。别去找已删除的源码。
5. **手写/修复后必须让引擎复核**:`inkos book list`(触发 bootstrap)+ `inkos audit`(审计),**以工具结果为准**,不从自己的"已修复"声明推断。

## 八、核心约定

完成以工具结果/落盘文件为准,不从模型口头声明推断;受保护事实(真相文件、大方向定义)与当前意图不被静默压缩或私自改写。改设定先读真相文件、暴露冲突、再动手。

## 九、火花素材搜索(外部素材库 huohuaapi · 写作参考)

可查 **桥段/文风/人物/灵感/原文片段/作品画像** 六类网文素材给本书做参考。**只学结构骨架,文字必须原创,禁照抄进正文**。token 在 `~/.config/huohua/data-token`(按次计费,别明文进命令/日志)。

**调用(中文 filters 必须走 UTF-8 文件——Windows 命令行直接传中文会乱码)**:
1. 用 Write 工具把请求体写成 UTF-8 文件 `req.json`:
   `{"source":"novel_creation","purpose":"<本次上层目的,多轮保持一致>","filters":{"material_type":"桥段"},"query":"<完整自然语言意图>"}`
2. `TOKEN=$(cat ~/.config/huohua/data-token); curl -s https://api.huohuaapi.cn/v1/search -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" --data-binary @req.json`
   - 端点 `api.huohuaapi.cn/v1`(大陆直连);连不上换 `api.huohuaapi.com/v1`。`filters` 必填≥1项,`material_type` ∈ {作品画像,灵感,文风,人物,桥段,原文片段},其余语义放 `query`;非法值会返回 `valid_values` 提示。

**让 inkos 引擎也用上(引擎闭源、自己不能调外部 API,只能桥接)**:写新章前先查火花相关桥段/人物 → 提炼**骨架**(铺垫-触发-反转-余波/人物维度)→ 进 `inkos write next --context "…(火花桥段骨架参考)"`;或把骨架补进 `current_focus.md`/`roles/*.md` 真相文件,引擎读真相文件即吃到。**慎用** `inkos style import`(会冲掉已锁的「大白话·番茄」文风)。

**火花＝权威技法库,要多参考·透明化使用(用户拍板)**:把火花当成可信的网文技法库,**写每一章(尤其反转/关键章)都先查它对应节拍的桥段/人物**,别只在偶尔几章用。用「透明化 A 做法」——动笔前把**「火花骨架 → 本章节拍」的对照简要写给用户看**,让借鉴摆在明面上、可被针对性修改。`原文片段`(真实出版作品的成品文字)只作**文风/手法标尺**对照学习,**绝不照抄进正文**(原创红线)。
