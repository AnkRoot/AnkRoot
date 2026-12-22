---
title: "diff 与 patch 速查"
abstract: "比较文件或目录并套用补丁；patch 先 --dry-run，仓库里的差异用 git diff。"
tags: [diff, patch]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
diff -u old.txt new.txt                                                  # 统一格式比较两个文件
diff -q dir-a dir-b                                                      # 只报告哪些文件不同
diff -ruN dir-a dir-b                                                    # 递归比较；一边缺少的文件视为空文件
diff -u <(sort a.txt) <(sort b.txt)                                      # bash 进程替换，比较两条命令的输出

patch --dry-run -p1 < change.patch                                       # 预演，不改文件
patch -p1 < change.patch                                                 # 去掉路径里的第一层目录后套用
patch -R -p1 < change.patch                                              # 反向撤回刚才的补丁
```

### 流程图
```text
看差异：
   diff -u 或 diff -q ──> 确认比较的是文件内容而不是仓库状态

套用补丁：
   进入补丁期望的目录 ──> patch --dry-run -p1 ──> 没有拒绝文件再正式 patch ──> 不对就 patch -R
```

### 注意
```text
-p1 是在剥掉 a/ 和 b/ 这一层。层数错了，补丁会去找不存在的路径。
-N 把缺失文件当成空文件，适合做目录快照对比；不要把它理解成「创建那个文件」。
进程替换 <(...) 是 bash。/bin/sh 下没有。
Git 仓库里看未提交的差异用 git diff，不要再用 diff 扫一遍工作区。
```

相关：[Git 常用操作速查](/notes/git/)。
