---
title: "fzf 交互筛选速查"
abstract: "交互筛选历史和文件；eval \"$(fzf --bash)\" 加载快捷键，预览命令只用本机一定有的程序。"
tags: [fzf]
date: 2026-09-22
updated: 2026-10-23
category: kb
draft: false
---
### 参数速查
```bash
fzf                                                                      # 从标准输入或当前目录文件里筛选
history | fzf                                                            # 从历史命令里挑一条，复制出去自己执行
fd -t f | fzf --height=40% --reverse --preview 'head -n 40 {}'           # 右侧预览，不依赖额外程序
eval "$(fzf --bash)"                                                     # 当前 bash 启用快捷键（Ctrl-R / Ctrl-T / Alt-C）
```

### 流程图
```text
挑一条命令或文件：
   产生列表 ──> fzf 筛选 ──> 回车输出到标准输出 ──> 由外层命令决定要不要执行

启用快捷键：
   eval "$(fzf --bash)" ──> Ctrl-R 搜历史 / Ctrl-T 插文件名 / Alt-C 进目录
```

### 注意
```text
加载集成之后，Ctrl-R 搜历史，Ctrl-T 插入文件名，Alt-C 进入选中的目录。没加载时这些键不是 fzf。
预览命令用本机一定有的 head。有 bat 再换成 bat，不要把笔记写成必须先装 bat。
fzf 只负责挑选并打印结果。history | fzf 回车后命令出现在终端里，不会自动执行。
和 fd 连用时，fd 负责列文件，fzf 负责挑一个。
```

相关：[find 与 fd 文件查找速查](/notes/find/)。
