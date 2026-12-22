---
title: "grep 与 rg 搜索速查"
abstract: "文本搜索优先 rg；它默认跳过 gitignore 和隐藏文件，查不到再加 -uu。"
tags: [grep, rg]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
grep 'error' app.log                                                    # 搜索包含 error 的行
grep -n 'error' app.log                                                 # 显示行号
grep -i 'error' app.log                                                 # 忽略大小写
grep -v '^#' config.conf                                                # 反向匹配；排除注释行
grep -E 'warn|error' app.log                                            # 扩展正则 OR
grep -r 'TODO' .                                                        # 递归搜索当前目录
grep -rn 'listen 80' /etc/nginx                                         # 递归搜索并显示行号

grep -C 2 'panic' app.log                                               # 上下文各 2 行
grep -A 3 'BEGIN' file.txt                                              # 向后多看 3 行
grep -B 3 'END' file.txt                                                # 向前多看 3 行
grep -l 'pattern' *.txt                                                 # 只输出匹配文件名
grep -c 'pattern' file.txt                                              # 统计匹配行数

rg 'TODO'                                                               # 基础全文搜索
rg 'error'                                                              # 当前目录快速全文搜索
rg -n 'error' src/                                                      # 显示行号
rg -i 'error' src/                                                      # 忽略大小写
rg -uu 'node_modules' .                                                 # 不忽略隐藏文件和 ignore 规则
rg -g '!dist' 'import' .                                                # 排除 dist 目录
rg -t md 'docker' kb/                                                   # 只搜索 Markdown
rg -t js 'fetch\(' src/                                                 # 只搜索 JS
rg --files                                                              # 列出可搜索文件
rg --files | rg '\.md$'                                                # 列出所有 md 文件
rg -l 'TODO' .                                                          # 只输出匹配文件名
rg -C 2 'panic' app.log                                                 # 输出上下文
```

### 流程图
```text
查文本：
   先定目录范围 ──> rg 关键字 ──> 补 -n/-i/-C ──> 再按文件类型过滤

查配置项：
   rg '关键配置' /etc/<服务> ──> 定位文件和行号 ──> read/编辑验证

大目录排查：
   rg 默认遵守 .gitignore ──> 必要时加 -uu ──> 再用 -g/-t 缩小范围
```

### 注意
```text
优先用 `rg` 做代码/文本搜索，速度通常明显快于 `grep -r`。
`rg` 默认会忽略 `.gitignore`、隐藏目录和二进制文件；查不到时考虑 `-uu`。
`grep -r` 在大目录里可能很慢，也可能扫进二进制或依赖目录。
正则里有 shell 特殊字符时记得加单引号，避免被 shell 预处理。
只想知道哪些文件命中时，用 `-l` 比看整段输出更干净。
```

