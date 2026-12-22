---
title: "ps top htop 进程观察速查"
abstract: "ps 看某一刻的进程，top 和 htop 看实时变化；结束进程先 TERM，KILL 只用于无响应。"
tags: [ps, top, htop]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
ps aux                                                                  # 查看全部进程常用格式
ps -ef                                                                  # SysV 风格查看全部进程
ps -fp 1234                                                             # 查看指定 PID 详细信息
ps -u ank                                                               # 查看指定用户的进程
ps aux | rg nginx                                                       # 搜索目标进程
ps -eo pid,ppid,user,%cpu,%mem,stat,start,time,cmd --sort=-%cpu | head  # 按 CPU 降序查看热点进程
ps -eo pid,ppid,user,%mem,%cpu,cmd --sort=-%mem | head                  # 按内存降序查看热点进程

pstree -p                                                               # 进程树查看父子关系
pstree -ap                                                              # 进程树并显示命令参数

top                                                                    # 实时查看系统资源和进程
top -p 1234                                                            # 只盯一个 PID
top -u ank                                                              # 只看指定用户进程
htop                                                                     # 交互式查看进程；需已安装
htop -u ank                                                              # htop 只看指定用户

kill -TERM 1234                                                         # 优雅结束进程
kill -KILL 1234                                                         # 强制结束进程
renice +5 -p 1234                                                       # 降低进程优先级
nice -n 10 long-task                                                    # 以较低优先级启动命令
```

### 常用交互
```text
top：
  P    按 CPU 排序
  M    按内存排序
  1    展开各 CPU 核心
  k    杀进程
  H    显示线程

htop：
  F3   搜索
  F4   过滤
  F5   树形视图
  F6   选择排序字段
  F9   杀进程
```

### 流程图
```text
系统卡顿：
   top / htop ──> 看 CPU/内存热点 ──> ps 查看完整命令 ──> 决定优化/限速/结束

查父子进程：
   ps 定位 PID ──> pstree -p 看链路 ──> 找出是谁拉起了目标进程

单进程排障：
   ps -fp <PID> ──> top -p <PID> ──> lsof / strace 等继续下钻
```

### 注意
```text
`ps` 适合静态快照，`top/htop` 适合实时观察，组合使用效率最高。
结束进程优先 `TERM`，给程序清理机会；`KILL` 只在无响应时使用。
高 CPU 不等于异常，先确认是否是预期任务，如编译、备份、压缩。
线程多的程序可在 `top` 里按 `H` 看线程，避免误判总进程数。
`htop` 不一定预装；没有时直接用 `top + ps` 即可。
```

