---
title: "awk 文本列处理速查"
abstract: "按列过滤和统计；要在 Debian 上跑的脚本别用 gawk 专有函数。"
tags: [awk]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
awk -F: '{print $1}' /etc/passwd                                     # 按冒号分列，打印第一列
awk '{print NR, $1, $NF}' file.txt                                   # 行号、第一列、最后一列
awk 'NF' file.txt                                                    # 丢掉空行
awk '/error/ {print}' app.log                                        # 打印匹配行
awk 'BEGIN {FS=","; OFS="\t"} {print $1, $3}' data.csv               # 读 CSV，用 Tab 输出
awk '{sum += $1} END {print sum}' numbers.txt                        # 第一列求和
awk '!seen[$0]++' file.txt                                           # 按整行去重，保留首次出现顺序
awk -v key=ank '$1 == key {print}' file.txt                          # 用 -v 传入变量，避免拼进脚本
```

### 模板
```bash
awk -F'<分隔符>' '<条件> {<动作>}' <文件>
```

### 流程图
```text
切列：
   确认分隔符 ──> -F 或 BEGIN{FS=...} ──> 打印 $1/$NF 抽样 ──> 再写条件和 END

统计：
   逐行累加 ──> END 里输出 ──> 用原文件抽两行心算核对
```

### 注意
```text
$0 是整行，NF 是本行字段数，NR 是行号。字段从 1 开始，$NF 才是最后一列。
脚本用单引号包起来，让 shell 不要先展开 $1。
Debian/Ubuntu 的 awk 经常是 mawk，本机是 gawk。gensub、IGNORECASE 这类 gawk 专有功能不要写进两边都要跑的脚本。
JSON 用 jq，整行替换用 sed。
```

相关：[jq JSON 处理速查](/notes/jq/)、[sed 文本替换速查](/notes/sed/)。
