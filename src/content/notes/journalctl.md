---
title: "journalctl 日志查询速查"
abstract: "按服务、时间和级别查 systemd 日志；--vacuum 会删旧日志，先看 --disk-usage。"
tags: [journalctl]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
journalctl                                                               # 查看全部 systemd journal 日志
journalctl -e                                                            # 跳到日志尾部附近
journalctl -f                                                            # 实时跟踪日志
journalctl -n 100                                                        # 只看最近 100 行

journalctl -u nginx                                                      # 查看指定服务日志
journalctl -u nginx -e                                                   # 查看指定服务最近日志
journalctl -u nginx -f                                                   # 实时跟踪指定服务日志
journalctl -u nginx --since today                                        # 查看今天以来的服务日志

journalctl --since '2026-06-01 00:00:00'                                # 指定起始时间
journalctl --until '2026-06-01 23:59:59'                                # 指定结束时间
journalctl --since '1 hour ago'                                          # 最近 1 小时
journalctl --since yesterday                                             # 从昨天开始

journalctl -p err                                                        # 只看错误及更严重级别
journalctl -p warning..alert                                             # 查看 warning 到 alert 范围
journalctl -k                                                            # 查看内核日志
journalctl -b                                                            # 当前这次启动的日志
journalctl -b -1                                                         # 上一次启动的日志

journalctl _PID=1234                                                     # 按进程 PID 过滤
journalctl _SYSTEMD_UNIT=ssh.service                                     # 按 unit 过滤
journalctl --grep 'failed'                                               # 按关键字过滤
journalctl -o short-iso                                                  # 用 ISO 时间格式输出
journalctl --disk-usage                                                  # 查看 journal 占用空间
journalctl --vacuum-time=7d                                              # 清理 7 天前旧日志
journalctl --vacuum-size=500M                                            # 把日志压缩到指定大小以内
```

### 流程图
```text
排障服务：
   systemctl status <服务> ──> journalctl -u <服务> -e ──> 再用 -f 实时观察重试过程

按时间回放：
   确认故障时间段 ──> journalctl --since/--until ──> 补 -p 或 --grep 缩小范围

查重启问题：
   journalctl -b ──> 对比 journalctl -b -1 ──> 看启动前后错误
```

### 注意
```text
`journalctl -u` 通常是查 systemd 服务日志的首选，比全量扫日志更快。
时间过滤支持自然语言，如 `1 hour ago`、`today`、`yesterday`。
`--vacuum-*` 会删除旧日志；先用 `--disk-usage` 看体积再清理。
容器内未必有完整 journal；轻量环境或非 systemd 系统可能查不到预期日志。
实时跟踪常配合 `systemctl restart <服务>` 使用，方便观察重启后的第一时间报错。
```

