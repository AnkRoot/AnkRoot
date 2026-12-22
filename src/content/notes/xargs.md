---
title: "xargs 参数拼接速查"
abstract: "把列表喂给命令；空输入加 -r，文件名用 -0，-I 不要再加 -n。"
tags: [xargs]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
printf '%s\n' a b c | xargs -r -n 2 echo                             # 每次最多两个参数；没有输入就不执行
find . -name '*.log' -print0 | xargs -0 -r -n 8 gzip                 # 文件名含空格也安全
find . -name '*.txt' -print0 | xargs -0 -r -I {} cp {} /tmp/out/     # 每个路径替换一次 {}
find . -name '*.jpg' -print0 | xargs -0 -r -P 4 -n 1 echo            # 最多 4 个进程并行；先 echo 看命令
printf '%s\n' a b | xargs -r -t echo                                 # -t 先打印将执行的命令
```

### 流程图
```text
批量执行：
   find -print0 ──> xargs -0 -r ──> 先 -t 或 echo 预览 ──> 再换成真正的命令

空列表：
   没有匹配 ──> 不加 -r 会用空参数跑一次命令 ──> 脚本里默认加 -r
```

### 注意
```text
GNU xargs 才有 -r。macOS 的 xargs 空输入时行为不同，跨平台脚本要单独验证。
-0 必须配 find -print0 或 printf 的 \0。只加一边，空格和换行仍会被拆开。
-I 会让每条输入单独执行一次，不要再加 -n。
-P 会打乱输出顺序，也别拿它并行写同一个文件。
删除类命令先把真正的命令换成 echo，看清参数后再换回去。
```
