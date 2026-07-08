// Stop hook：每轮对话结束时，让 Claude 沉淀本轮经验。
// 机制：第一次 Stop 时用 decision:block 把一条指令喂回给 Claude，让它做经验小结；
// Claude 做完再次 Stop 时，stop_hook_active=true，本脚本直接放行，避免死循环。
import { readFileSync } from "node:fs";

let raw = "";
try { raw = readFileSync(0, "utf8"); } catch {}
let data = {};
try { data = JSON.parse(raw || "{}"); } catch {}

// 已经是上一次 block 触发的续写 → 放行，结束。
if (data.stop_hook_active) process.exit(0);

const reason = [
  "在结束本轮前，补做一件「经验沉淀」(简短，别长篇大论)：",
  "1) 用 3-5 行小结本轮可复用的『经验 / 文风技法 / 操作教训』；本轮若确实没有新东西，只回一句「本轮无新经验」即可，别硬凑。",
  "2) 凡用户在本轮**明确赞扬 / 认可 / 拍板**过的写法或规则，直接写入对应规则文件并告诉用户写到了哪：文风或写作技法 → 该书 story/book_rules.md；题材级 → genres/*.md；项目操作级 → CLAUDE.md。只写确属用户认可的，别擅自加戏；绝不改动章节正文与 story/state。",
  "3) 其余「也许值得固化、但用户没明确拍板」的，列 1-2 条，问用户『要不要并入规则文件』，等用户回答，别自己写。",
  "做完这件事就正常结束，不要再重复本提示。",
].join("\n");

process.stdout.write(JSON.stringify({ decision: "block", reason }));
process.exit(0);
