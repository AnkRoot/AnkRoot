---
title: "dmesg 内核日志速查"
abstract: "看内核报错；-T 的人类时间可能不准，级别用 -l，受限时改看 journalctl -k。"
tags: [dmesg]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
dmesg -T                                                                 # 人类可读时间；系统睡眠后可能不准
dmesg -T -l err,warn                                                     # 只看错误和警告
dmesg -T --since '1 hour ago'                                            # 最近一小时
dmesg -Tw                                                                # 继续等新的内核消息
sudo dmesg -T -l err,warn                                                # dmesg_restrict=1 时普通用户会被拒绝
```

### 流程图
```text
硬件或驱动异常：
   dmesg -T -l err,warn ──> 权限不够就加 sudo ──> 仍要按服务时间对日志时改看 journalctl -k

持续观察：
   复现动作 ──> 另一个终端 dmesg -Tw ──> 看插拔、OOM、磁盘错误是否同时出现
```

### 注意
```text
-T 把内核时间换成墙上时钟，帮助里写明睡眠之后可能不准。要对齐服务时间就改看 journalctl -k。
--since 接受 1 hour ago 这种写法，也接受具体时间。
内核日志里会有设备名、序列号和偶尔的固件信息。向外贴之前先扫一眼。
OOM、I/O error、网卡复位先在这里看一行，再决定要不要抓包或查文件系统。
```

相关：[journalctl 日志查询速查](/notes/journalctl/)。
