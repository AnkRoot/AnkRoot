---
title: "Bash 严格模式速查"
abstract: "脚本用 set -euo pipefail；它在 if 条件里不生效，参数用引号包住的 $@。"
tags: [bash]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
#!/usr/bin/env bash
set -euo pipefail                                                        # 失败即停、禁未定义变量、管道任一段失败都算失败

tmp=$(mktemp)                                                            # 先创建成功
trap 'rm -f "$tmp"' EXIT                                                 # 再登记退出时删除

name=${1:?缺少参数}                                                      # 没有第一个参数就退出
printf '%s\n' "$@"                                                       # 每个参数一行，不拆词

command -v git >/dev/null                                                # 判断命令是否存在
base=$(basename -- "$path")
dir=$(dirname -- "$path")
real=$(realpath -- "$path")

bash -n script.sh                                                        # 只做语法检查，不执行
```

### 模板
```bash
if ! command -v fd >/dev/null; then
  printf '%s\n' '缺少 fd' >&2
  exit 1
fi
```

### 流程图
```text
写脚本：
   shebang ──> set -euo pipefail ──> mktemp 之后再 trap ──> 变量和 $@ 加引号 ──> bash -n ──> 再真的跑

排查提前退出：
   bash -x script.sh ──> 看停在哪一条 ──> 确认是不是 if/&& 里故意允许失败
```

### 注意
```text
set -e 不管 if、while、&&、|| 里面的失败。那是条件，不是漏网。
没有 pipefail 时，管道只看最后一段的退出码。前面的失败会被吞掉。
$* 和没加引号的 $@ 会按空格拆开。要保留每个参数，用 "$@"。
不要 for f in $(ls)。文件名交给 find -print0、fd 或数组。
[[ ]] 是 bash。shebang 写成 /bin/sh 时不要用。
cd 失败后如果还执行 rm，会删到别的目录。set -e 能挡住 cd 失败，但不要写成 cd dir; rm -rf -- *
未定义变量在 set -u 下会退出。可选值写成 ${name:-}。
```
