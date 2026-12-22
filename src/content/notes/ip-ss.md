---
title: "ip 与 ss 网络排查速查"
abstract: "ip 看地址和路由，ss 看端口和连接；ip 的修改大多重启就丢，改默认路由前先留退路。"
tags: [ip, ss]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
ip addr                                                                 # 查看全部网卡和 IP
ip addr show eth0                                                       # 查看指定网卡
ip link                                                                 # 查看链路状态
ip route                                                                # 查看路由表
ip route get 1.1.1.1                                                    # 查看到目标地址的出路由
ip neigh                                                                # 查看邻居表 / ARP 缓存

ip link set eth0 up                                                     # 启用网卡
ip link set eth0 down                                                   # 禁用网卡
ip addr add 192.168.1.10/24 dev eth0                                    # 临时添加 IP
ip addr del 192.168.1.10/24 dev eth0                                    # 删除临时 IP
ip route add default via 192.168.1.1                                    # 临时添加默认路由
ip route del default                                                    # 删除默认路由

ss -ltn                                                                 # 查看监听中的 TCP 端口
ss -lun                                                                 # 查看监听中的 UDP 端口
ss -tunp                                                                # 查看 TCP/UDP 连接及进程
ss -ltnp 'sport = :22'                                                  # 查看 22 端口监听进程
ss -tn state established                                                # 查看已建立 TCP 连接
ss -s                                                                    # 连接统计摘要

ping -c 4 1.1.1.1                                                       # 连通性测试
curl -I http://127.0.0.1:8080                                           # 测本机 HTTP 服务
nc -vz 127.0.0.1 22                                                     # 测试目标端口能否连通
```

### 流程图
```text
服务端口不通：
   ss -ltnp ──> 确认是否监听 ──> ip addr / ip route 看地址与路由 ──> 再查防火墙或上游代理

机器没网：
   ip link ──> ip addr ──> ip route ──> ping 网关/公网 ──> 再定位 DNS/防火墙/上游问题

端口被谁占用：
   ss -ltnp 'sport = :端口' ──> 看 PID/进程名 ──> 决定 stop/restart/改端口
```

### 注意
```text
`ip` 的地址和路由修改默认多是临时的，重启后是否保留取决于网络配置系统。
`ss` 基本可以替代大多数 `netstat` 场景，输出更现代也更常见。
看端口问题时先区分“没监听”还是“监听了但外部不通”，后者通常是防火墙、路由或代理层问题。
生产环境临时改 `ip route` / `ip addr` 前先确认回滚方法，避免把远程连接改断。
容器、命名空间、反向代理会影响看到的监听地址，必要时结合 Docker/Nginx 一起看。
```

