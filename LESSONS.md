# LESSONS.md — InkOS 写作工作区 · 实操教训库（踩坑实测 · 可复用经验）

> 本文件是 [CLAUDE.md](CLAUDE.md) 的配套教训库：记录踩坑实测得到的可复用经验，避免 CLAUDE.md 膨胀。
> 编号与 CLAUDE.md「六、实操教训」索引、及全文 `教训#N` 交叉引用**一致**。
> **维护规矩**：新教训追加到末尾、沿用递增编号；**别改既有编号**（有交叉引用）；条目写成「现象 → 根因 → 对策」，能落地。
> **非琐碎任务动手前先扫一遍相关条目。**

---

## 1. LLM 用 DeepSeek，不要 Anthropic 直连
本环境（中国大陆）直连 `api.anthropic.com` 返回 **403 `forbidden`**（地区封锁，与 key 是否有效无关；401=key 错，403=地区/账户拒绝）。配置：`inkos.json`(studio configSource) + `.inkos/secrets.json` 的 `services.deepseek.apiKey`，模型 `deepseek-v4-flash`、温度 1.5。换 Anthropic 须配代理(`INKOS_LLM_PROXY_URL`)或国内聚合器(kkaiapi/OpenRouter)。改完 `inkos doctor` 实测；model 必须属于该服务端点已知列表，否则报错。
- **`doctor` 报 500 多半是 baseUrl 填成了网页地址**：实测换火花聚合器时把 `INKOS_LLM_BASE_URL` 填成了网页控制台 `https://huohuaapi.com/console/models` → 服务器回 500。正确端点是 `https://api.huohuaapi.cn/v1`（`api.` 子域 + `/v1`，OpenAI 兼容；海外/不通换 `.com`）。口诀：**500=端点/服务器错（常是 baseUrl 指到网页），401=key 错，403=地区拒**。
- **全局 `~/.inkos/.env` 会盖过项目 `inkos.json`**；`doctor` 输出的 `LLM Config: provider/model/baseUrl` 是**实际生效值**，先看它再排查。用 `curl <base>/v1/models` 和 `/v1/chat/completions`（带 key）直接探端点+模型名最快。

## 2. 纯文风润色禁用 `inkos revise --mode anti-detect`（及 `auto`）
实测即便 `--brief` 写明"只改文风"，planner 仍会把"低压章"重写成"高压章"、**整章换场景**，并污染 `pending_hooks`/`current_state`/`state/*.json`/`snapshots`/`index.json`。去机械感（删「不是…而是…」、散短段、清重复转折）应**手工外科式编辑正文**，再 `inkos audit` 复核。要用引擎修订选 `polish`（最轻），且改完必须 diff 复核正文与真相库，别信"Fixed"口头声明。

## 3. `books/` 等数据无版本控制，危险操作前先确认有副本
本目录已无 `.git`。引擎 revise 会用新结果覆盖 `story/snapshots/<章号>/`，污染前快照未必可靠。做 revise/rewrite/delete 前，先确认有可还原副本（会话内副本或自行备份到 `.backup/`）。
- **污染的表现**：真相库与正文/场景对不上（如正文是 A 场景、`pending_hooks`/`current_state` 却记着 B 场景）、`state/*.json` 与 markdown 投影不同步、章节内容/场景突变、伏笔台账丢钩/多钩。
- **恢复套路（实测有效）**：① 用副本覆盖章节正文；② 把被污染的 markdown 投影（`pending_hooks.md`/`current_state.md`/`chapter_summaries.md` 等）改回正确内容；③ 删 `story/state/*.json`（被污染的那些）+ 受污染的 `story/snapshots/<章号>/`；④ 跑 `inkos book list` 让引擎从干净 markdown 重新派生 JSON；⑤ `inkos audit` 复核。**绝不手搓 `state/*.json` 里的复杂 Zod 结构**（manifest.json 那种简单登记账除外，见教训#8）。

## 4. 本项目跑 Node 24.9.0（≥22），别用 Node 20——否则前后章不连贯、会重复上一章
引擎的「自动记忆/连贯」靠 `memory.db`（用 Node 自带 `node:sqlite`，**需 Node 22+**）；Node 20 下 `doctor` 报 `[!!] SQLite memory index ... Unavailable`，连贯退回「只看摘要」，writer 读不到前章正文，会把上一章已揭的爆点再揭一遍。正文/真相文件是纯 Markdown+JSON，与 Node 版本无关，只有这个记忆加速层挑版本。
**操作（本机已用 nvm-windows 完成）**：`nvm use 24.9.0` → **重装全局包**（nvm-windows 全局包按版本隔离，旧版本装的 `inkos` 切版本后不在了）`npm i -g @actalk/inkos` → `inkos doctor` 应显示 `[OK] SQLite memory index ... Available`（运行时还会打印 `ExperimentalWarning: SQLite is an experimental feature`，Node 20 下没有这句）。`memory.db` 会在后续写作/审计时自动建、逐章累积。
即便记忆开启，「该不该重揭」仍受 planner 备忘影响，故写新章仍**双保险**（见教训#5）。

## 5. 写新章必须把前章已揭爆点喂进 context、标「禁止复述」
引擎逐章写作默认只喂**压缩摘要 + 钩子**、**不读前章正文**，会把上一章的爆点再揭一遍（实测：第 2 章重写了第 1 章的旧画/认出自己）。对策：`inkos write next/rewrite` 的 `--context`/`--brief` 里列一句「前情·第 N 章已写 X/Y/Z，本章**禁止复述/重演**」。开了 memory.db（教训#4）能缓解但不彻底，仍双保险。

## 6. planner 爱埋钩 + 自动生成的近端文档未必尊重 volume_map
实测开篇第 1 章把本该是**卷一钩尾**（`volume_map.md` 写明约第 30 章）的「旧画一击」提前抖完。**根因不是没看见宏观**（`chapter-0001.plan.md` 里确实抄了 volume_map），而是：① 近端文档（`current_focus` 把旧画排进前 3 章钩尾、`pending_hooks` 把 H005 起始设为 1）与宏观打架，**引擎逐章贴近端走、近端赢宏观**；② planner 自我合理化"只展示不解读、不算那一击"，低估爆点冲击；③ 审计（33 维）查不出"提前点了排在后面的钩"。
**对策**：建完书 / 改方向后，**拿 `volume_map` 宏观对一遍 `current_focus`+`pending_hooks` 近端，两者打架以宏观为准修近端**；并在 `book_rules.md` 立硬规则压 planner 的「埋 1 埋 2」惯性（本书已立 ★叙事节奏：不必每章抛钩）。

## 7. 改写作节奏 = 三件套联动，改完重新派生
改节奏要**同时**改：`volume_map`（分卷细分）+ `current_focus`（当前批逐章地图）+ `pending_hooks`（钩子起始章节重新计时），三者口径一致。改完删 `story/state/hooks.json` 跑 `inkos book list` 重新派生，核对 `startChapter`/`status`。注：`book_rules.md`/`current_focus.md`/`author_intent.md` 是引擎**直读**的控制文档、非派生投影，手改即生效、无需重新派生 JSON。

## 8. 重置到 0 章的正确套路 + inkos 必须在项目根跑
`inkos write rewrite 1` 会报 **「missing snapshot for chapter 0」**（建书没存第 0 章快照，无法回滚到第 1 章之前）。手工重置：`chapters/index.json` → `[]`；删 章节正文 / `story/snapshots/*` / `story/runtime/chapter-*` / `story/state/` 下的派生 JSON（hooks/current_state/chapter_summaries），**但保留 `story/state/manifest.json` 并把 `lastAppliedChapter` 改 0**（删了它会"No books found"）；把 `current_state.md`/`chapter_summaries.md` 重置为初始态；`inkos book list` 重新 bootstrap（应显示 `chapters: 0`）。
**cwd 陷阱**：命令里 `cd 进书子目录`（如 `cd books/suwanglu`）会**持久漂移**工作目录，导致后续 `inkos` 从子目录跑、报 **「No books found」**。inkos 必须从项目根 `D:\mds\inkos` 跑，命令前别留 `cd`（或设 `INKOS_PROJECT_ROOT`）。

## 9. 每写一章必核 `hooks.json` 防回写污染 + 核连续性
引擎每章「回写真相文件」（日志「阶段 2b」）用 **LLM 重写整张伏笔台账**，会：丢未来钩（实测 H003/H005 整条消失）、造重复钩（实测新造 H006 与 H001 重复）、篡改钩义（实测 H004「青冥宗灭门」被改成「女尸身份」）、砍表列（13 列砍成 8 列）。**根因＝拿模型做确定性记账**（违准则 5）。
**对策**：写完每章必核 `story/state/hooks.json`——钩子总数、有无凭空多钩、`startChapter`/`status`/钩义对不对；污染就按教训#3 复原 markdown → 删 json → `book list` 重新派生。同时核**人名/设定连续性**（实测仵作"刘"被串成"赵四"、"干二十年"串成"三年多"），正文 + 摘要一起改。
- **沙盒证实这是引擎 bug（非自有数据坏）**：全新 `inkos book create` 项目里，**手改过 `pending_hooks.md` 后、下一次 `inkos write` 几乎必把整张台账抹掉/写成「(伏笔池未更新)」**；而 write→write 不手改时多能保留。根因＝回写不以磁盘 markdown 为准、用引擎内部累积状态（疑 `memory.db`）重写，手改不被它认。
- **连写多章的台账策略（实测最省）**：中途**别每章手改台账**（会触发下一章再抹）；**连续写到这一批/这一段的最后一章，再一次性手工复原**成干净 13 列全钩，并**剔除引擎乱开的"规则类伪钩"**（把"同质衰减""沾煞"这种设定当悬念钩的）。详见 bug 报告 `桌面/InkOS-伏笔池回写抹除-BUG报告.md`。
- **致命升级版：`[new]` 重复钩导致整章写不进去（实测 ch30）**。回写给本章新钩分配 ID 失败、几条都填成占位串 `[new]`，落盘时撞 Zod 唯一性校验 → 报 `Invalid persisted runtime state: duplicate_hook_id@hooks.[new]` → **整章被拒、不落盘，`lastAppliedChapter` 停在上一章**（草稿白写）。污染从"删钩"升级到"阻断写入"。**解法**：① 先把 `pending_hooks.md` 还原成干净有效全钩、删 `state/hooks.json`、`inkos book list` 重新派生确认无畸形（给回写一个干净底子）；② 重跑 `write next` 时在 `--context` 加一句「本章只推进既有伏笔、别一次新开一堆钩」压低回写新建钩冲动。实测重试即过。**大爆点章**（要新开 1 条核心钩时）尤其易触发，写前就把这句加上。

## 10. 段落别切太碎 + 超字归一化会裁字
引擎爱把叙述/心理切成「一句一段」（实测某章 66/97 段不足 35 字、连续 11 个短段）。对策：在 `current_focus`/`book_rules` 写明「段落 **3-6 句连写**、禁一句一段，关键一击处偶用独立短段 ≤1-2 处/章」；手工合并最碎的簇。另：`inkos write next` 写**超**目标字数会在「审计前归一化」裁掉（实测 4192 → 2673 字），读时确认裁剪没伤连贯。

## 11. 引擎做不了"纯文风润色"——只能手工
实测 `inkos revise --mode polish --brief "只改文风"`：① **几乎不改文风**（晦涩比喻原封不动）；② **却自作主张加剧情**（给吊死汉子凶手安断指、编"连环杀手"暗线）；③ 照样污染台账。结论：**纯文风返修＝手工 `Write` 整章重写**（保剧情/设定/数值一字不动），比 `revise` 可靠得多。`revise` 的设计是"改进/推进章节"，天然会动故事，不适合"只改文字不动剧情"。

## 12. 引擎补的新章必核清单（除 #9 台账外）
逐章硬扫，按危险度排：
- **失忆主角突然"记起"被设定为后期才揭的往事**（实测 ch18 让失忆的沈砚记起"我在青冥宗绰号小石头"）——一句话同时破人设 + 提前泄远端身世钩，**最危险**。
- **内部 canon 名泄进正文**（实测无名女尸被写成"苏蘅"、温蘅被打成"温蘂"）——该保密/无名的别露。
- **死亡时间/设定数值跨章漂移**（焦三"一年半前"被后章写成"三年前"）。
- **标题三类毛病**（长书后段尤甚，实测段五几乎章章中招）：① **畸形/重复章号**（「第41章 四十一 夜逼」「# 第60章 第60章 深水」、或落盘两行 `#`）；② **与前面章撞名**（实测 ch57「夜袭」撞 ch28、ch60「收网」撞 ch48）——长书改标题前 `grep "^# "` 比一遍历史标题。疲劳词（猛地/突然/忽然/竟然/仿佛/冷笑）、禁句「不是…而是」、段落糊成大墙。
- **元指称泄漏**：正文里冒出「第46章」「这一章/上一章」等（角色不知道自己在第几章），引擎偶发、会判 audit-failed。`grep -nE "第[0-9]+章|四十[一二三…]章|这一章|上一章|本章"` 兜底（注意排除第 1 行标题）。多数会被「审计前归一化」清掉、但 audit-failed 标记仍要手工清。
对策：每章写完一条 `grep` 扫这些（名字/而是/疲劳词/标题/旧画青冥泄底），发现就手工外科式改正文。
- **深水区（谜越铺越深）引擎越爱把终局幕后当真相抖出来**（实测 ch36 让失忆的沈砚在心里直接推理出「沈崇岳把他从青冥宗带走」「那幅画是沈崇岳放的、他说过你总会看见它」＝把养鼎终局幕后提前抖光；ch37 把「疑影/怀疑」写成「是同一个」的铁板结论）。**真相文件越积越多、暗示越浓，planner 越想「一次说清」**。对策：**深水区章节必逐字核「有没有提前揭幕后、有没有让主角下了不该下的结论」**，把怀疑降回怀疑、幕后名字（沈崇岳/养鼎）一个字都不许进正文；写前在 `--context` 写死「不揭 X、主角只疑不结论」。
- **改过来路/设定的东西，引擎会顽固漂回旧版**（实测 ch37 两处把旧画写成「从苏蘅遗物里/在停尸房翻出」，违背已改的「旧画在清河镇老宅柜子夹层翻到」；女尸名「苏蘅」也跟着漏进正文）。**根因＝引擎记忆里还压着旧设定**。对策：`--context` 写死正确来路 + 每章 `grep` 旧来路关键词（如 `遗物|停尸房|苏蘅`）兜底。
- **阶段2b 回写撞 400 多因草稿过长**（实测 ch37 草稿 6090 字 → 阶段2b 回写 prompt 太大 → 400、整章不落盘）。对策：`--words` 设低一点（如 2600）压草稿长度；引擎本就爱超字、归一化在 2b 之后。

## 13. 长弧线（几十章超上下文）：先把大纲钉进真相文档
要写一条跨几十章的弧线时，**先把整条剧情大纲写进独立真相文件**（如 `story/outline/arc_<名>.md`），`current_focus` 只指向"当前段"的逐章地图——引擎读真相文件就不跑偏，**我（Claude）上下文被冲掉也丢不了骨架**。分段写（每 4-10 章一段）、每段写完回头对大纲、清一次台账。
- **重排慢节奏会切断旧伏笔的物理来路**：把女尸改成"无名、一无所有"后，原计划"旧画出自她遗物"的路径就断了——必须给旧画**改个来路**（已改为"在后续案子里浮出"），并在大纲里写死。改设定时要回头查"这条设定原来还撑着哪些伏笔"。

## 14. 火花素材搜索（外部技法库 huohuaapi）接入与桥接
用法权威在 `CLAUDE.md` 九。要点：① 中文 `filters` 必须走 **UTF-8 文件 `curl --data-binary @req.json`**（命令行直传中文会乱码，`桥段→�Ŷ�`）；② 端点 `api.huohuaapi.cn/v1`（大陆直连）；③ 六类 `material_type`，`桥段/人物`给结构骨架、`原文片段`给真实成品文字（**只作标尺、绝不照抄**）；④ 引擎闭源、自己不能调外部 API——只能**我当桥**：查火花 → 提炼骨架 → 进 `--context`；⑤ 用户拍板"多参考·透明化"：写每章先查、把「火花骨架→本章节拍」对照写给用户看。

## 15. 长书写章撞 LLM 400（输入超窗口）→ `inkos consolidate` 压缩（用户拍板"爆了就压缩"）
**现象**：书到 30+ 章后，`inkos write` 在最开头（无「阶段1」日志）即报 `API 返回 400（请求参数错误）`；`inkos doctor` 的连通探测却 OK（小请求过、大请求挂）＝**不是端点坏，是单次写章的 prompt 太大、输入+待生成输出超了模型上下文窗口**（本项目 deepseek-v4-flash 经 huohuaapi）。
**喂进单章 prompt 的体积（实测 ch34，中文≈1字1token）**：编译件 `runtime/chapter-XXXX.context.json` ≈ 42KB，其中最大头是 **`chapter_summaries.md`（逐章摘要，每写一章 +约1KB，33章已 32KB）**——这是越写越肥的元凶；其余 roles≈10KB、character_matrix/book_rules 各≈8KB、pending_hooks≈6KB、volume_map/current_focus 各≈5KB、story_frame/arc 各≈4KB，再加前一章全文≈4-5KB + 我的 `--context` + 系统提示。合计 ≈4-6万 token。`memory.db`(128KB) 是检索索引、不整包进 prompt。
**对策（实测后修正）**：① `inkos consolidate [book]` **只压「已完结的卷」**——卷进行中时报 `No completed volumes found to consolidate`＝**空操作、救不了急**，别指望它。② **手工把 `chapter_summaries.md` 做成「滚动窗口」（用户拍板·首选）**：没必要逐章几万字写摘要——**最近约 10 章记清楚、更早的全压成一小段「大概」**，整个文件控在 **3-4K 字**（作者写到后面本也只记得近处细节）。注意回写每章会往摘要表 append 新行、过几章又会肥起来，**所以每写若干章要手工重修一次**（把滑出窗口的老章并进那段"大概"）。③ 砍短自己的 `--context`（小补，prompt 大头不在这）。**判别口诀不变：400 在「阶段1」前 + doctor 连通 OK ＝ 上下文超窗口。**
- **回写不仅抹台账，也会重建 `chapter_summaries.md`**：实测它会把手工写的「卷一概要」散文 digest 删掉、把全表重排成 8 列逐章格式、并给新章塞一行 1000+ 字巨型摘要。所以**每次摘要维护要连 digest 一起补回**（卷一概要 + 近段逐章简记），不是只压新行。另：回写撞 400 时整章不落盘，但回写成功时它对摘要/台账的「重建」照样发生——每段收尾固定重修一次摘要 + 复原台账。
