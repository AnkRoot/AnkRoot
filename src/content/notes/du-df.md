---
title: "du 与 df 磁盘占用速查"
abstract: "df 看文件系统还剩多少，du 看目录占了多少；跨盘统计加 -x，删了仍占空间就查 lsof。"
tags: [du, df]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
df -h                                                                   # 查看各挂载点总容量、已用、可用
df -Th                                                                  # 同时显示文件系统类型
df -i                                                                   # 查看 inode 使用情况
df -h /                                                                 # 只看指定路径所在分区

du -sh .                                                                # 查看当前目录总大小
du -sh *                                                                # 查看当前目录下每项大小
du -h --max-depth=1 /var                                                # 查看 /var 下一级目录大小
du -ah .                                                                # 文件和目录都显示
du -sh --exclude=node_modules project/                                  # 排除指定目录
du -xhd 1 /                                                             # 只统计当前文件系统，避免跨挂载点

du -sh /var/* | sort -h                                                 # 按大小排序看热点目录
find /var/log -type f -size +100M                                       # 找大文件配合 du 清理
ncdu /                                                                   # 交互式查看占用；需先安装 ncdu
lsblk                                                                    # 查看块设备与挂载关系
mount | column -t                                                       # 查看当前挂载信息
```

### 流程图
```text
磁盘满了：
   df -h ──> 确认是哪个挂载点满 ──> du -xhd 1 <挂载点> ──> 逐层下钻大目录 ──> 清理/迁移

inode 满了：
   df -i ──> 定位分区 ──> find 小文件密集目录 ──> 合并/删除无用小文件

排查日志暴涨：
   du -sh /var/log/* | sort -h ──> 找到大日志 ──> 看 logrotate / journalctl 清理策略
```

### 注意
```text
`df` 看的是文件系统整体；`du` 看的是目录/文件实际占用，两者用途不同。
已删除但仍被进程持有的文件会让 `df` 已用空间不降；必要时配合 `lsof` 排查。
跨挂载点统计时，`du` 可能把子挂载一并算进去；需要时加 `-x`。
清理前先确认是缓存、日志还是业务数据，避免误删持久化内容。
`ncdu` 很适合交互排查，但如果环境没有安装，不要为了这点临时引入复杂依赖。
```

