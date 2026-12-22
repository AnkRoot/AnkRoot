---
title: "Linux / Windows 链接"
abstract: "软链接、硬链接和 Windows 连接点怎么选；目录重定向用 mklink /J，/D 需要提权。"
tags: [ln, mklink]
date: 2026-06-26
updated: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
ln <源文件> <硬链接>                             # Linux 硬链接：同一个文件数据的另一个名字
ln -s <目标路径> <软链接>                        # Linux 软链接：指向目标路径的快捷方式
readlink <软链接>                                # 查看软链接指向
ls -li                                           # 查看 inode；硬链接 inode 相同

mklink <链接> <目标文件>                         # Windows 文件符号链接
mklink /D <链接目录> <目标目录>                  # Windows 目录符号链接
mklink /H <链接文件> <目标文件>                  # Windows 文件硬链接
mklink /J <链接目录> <目标目录>                  # Windows 目录连接点 junction
```

### 流程图
```text
Linux 硬链接：
   文件名 A ──> 同一份 inode/data <── 文件名 B
   删除 A 或 B 任意一个都不影响数据；所有硬链接都删掉，数据才消失。

Linux 软链接 / Windows 符号链接：
   链接 ──保存路径──> 目标
   目标被删或路径变了，链接变成死链接。

Windows 目录连接点 /J：
   C:\Games ──junction──> D:\Games
   常用于目录迁移；更像 Windows 目录级重定向。
```

### 选择规则
```text
Linux 平时用 ln -s。硬链接只用于同一文件系统上的文件，不能链目录，也不能跨文件系统。
Windows 目录重定向用 mklink /J，不需要管理员。mklink /D 是符号链接，要管理员或开发人员模式。
想让删掉一个名字后数据还在，并且只是文件、同一文件系统：用硬链接。
```

