---
title: "lsof 文件与端口占用速查"
abstract: "查谁打开了文件或端口；查端口加 -nP，空间不释放时搜索仍被持有的 deleted 文件。"
tags: [lsof]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
lsof                                                                    # 列出当前系统打开的文件
lsof /var/log/syslog                                                    # 查看谁打开了指定文件
lsof -p 1234                                                            # 查看指定 PID 打开的文件
lsof -p 1234 -a -i                                                      # 查看该进程关联的网络连接
lsof -u ank                                                             # 查看指定用户打开的文件

lsof -i                                                                 # 查看全部网络相关文件描述符
lsof -iTCP                                                              # 只看 TCP
lsof -iUDP                                                              # 只看 UDP
lsof -i :80                                                             # 查看谁占用了 80 端口
lsof -iTCP:22 -sTCP:LISTEN                                              # 查看监听 22 端口的进程
lsof -nP -iTCP -sTCP:LISTEN                                             # 不做 DNS/端口名解析，直接看监听端口

lsof +D /var/www                                                        # 查看目录下被打开的文件；目录大时较慢
lsof | rg '(deleted)'                                                   # 查找已删除但仍被进程持有的文件
lsof /dev/sdb                                                           # 查看谁在使用设备文件
lsof -t -i :3000                                                        # 只输出 PID，便于脚本使用
kill -TERM $(lsof -t -i :3000)                                          # 结束占用 3000 端口的进程
```

### 流程图
```text
端口被占用：
   lsof -nP -i :端口 ──> 定位 PID/进程名 ──> 决定 kill/stop/restart/改端口

磁盘空间不释放：
   rm 删除文件 ──> df 仍未下降 ──> lsof | rg '(deleted)' ──> 重启或结束持有进程

查谁占用目录：
   lsof +D <目录> ──> 定位进程 ──> 停服务/卸载/迁移前处理
```

### 注意
```text
`lsof +D` 会递归扫描目录，目录很大时可能明显变慢。
查端口时优先加 `-nP`，避免 DNS 和服务名解析拖慢输出。
`(deleted)` 文件仍被进程持有时，`df` 空间不会立刻释放；通常要结束或重启进程。
`kill $(lsof -t ...)` 前先单独跑一次 `lsof` 确认目标，避免误杀。
容器环境里要注意命名空间差异；宿主机和容器内看到的结果可能不同。
```

