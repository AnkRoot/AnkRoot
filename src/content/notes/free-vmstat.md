---
title: "free 与 vmstat 速查"
abstract: "看负载和可用内存；以 available 为准，vmstat 第一行是开机至今的均值。"
tags: [free, vmstat]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
uptime                                                                   # 负载、运行时间、登录人数
nproc                                                                    # 逻辑 CPU 个数，用来读负载
w                                                                        # 谁登录着，以及各自的负载来源
free -h                                                                  # 看 available，不要只看 free
vmstat 1 5                                                               # 每秒一行，共 5 行；第一行是开机至今
vmstat -y 1 5                                                            # 跳过那行开机均值，只看当前采样
```

### 流程图
```text
机器变慢：
   uptime 和 nproc ──> 负载是否超过核数 ──> free -h 看 available ──> vmstat -y 1 5 看 si/so 和 wa

内存判断：
   available 还宽裕 ──> 先别杀进程 ──> wa 高再查磁盘 ──> si/so 持续不为 0 再看 swap
```

### 注意
```text
free 列是还没被用做缓存的内存，available 才是还能拿来开程序的量。缓存高不等于内存不够。
load average 是 1、5、15 分钟的排队任务数，不是百分比。先除以 nproc 再判断高不高。
vmstat 不加 -y 时，第一行是开机以来的平均，不能拿来代表刚才这一秒。
si/so 是换入换出。偶尔出现可以观察，持续非零再对照 swap 和 ps。
wa 高表示进程在等磁盘。下一步用 dmesg 看有没有 I/O error，而不是先重启。
```

相关：[Linux Swap 文件速查](/notes/swap/)、[ps top htop 进程观察速查](/notes/ps-top-htop/)、[dmesg 内核日志速查](/notes/dmesg/)。
