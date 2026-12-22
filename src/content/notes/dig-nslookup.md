---
title: "dig 与 nslookup DNS 速查"
abstract: "用 dig 查记录、换 DNS 和追踪委派；程序实际解析结果要再看 getent hosts。"
tags: [dig, nslookup]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
apt install -y dnsutils                                                 # Debian/Ubuntu 安装 dig/nslookup

dig example.com                                                         # 查询域名默认记录
dig example.com A                                                       # 查 A 记录
dig example.com AAAA                                                    # 查 IPv6 记录
dig example.com MX                                                      # 查 MX 记录
dig example.com NS                                                      # 查 NS 记录
dig example.com TXT                                                     # 查 TXT 记录
dig +short example.com                                                  # 简洁输出结果
dig @1.1.1.1 example.com A                                              # 指定 DNS 服务器查询
dig +trace example.com                                                  # 从根开始追踪解析链

dig -x 8.8.8.8                                                          # 反向解析 IP
nslookup example.com                                                    # 基础查询
nslookup -type=TXT example.com                                          # 指定记录类型
nslookup example.com 8.8.8.8                                            # 指定 DNS 服务器

resolvectl status                                                       # 查看 systemd-resolved 状态；环境支持时可用
getent hosts example.com                                                # 看系统实际解析结果
```

### 流程图
```text
查解析结果：
   dig +short 域名 类型 ──> 看返回 IP/记录值 ──> 必要时换 @DNS 服务器交叉验证

查传播问题：
   dig @1.1.1.1 ──> dig @8.8.8.8 ──> dig +trace ──> 判断是权威、缓存还是本机 DNS 问题

查本机生效：
   dig / nslookup 是显式查询 ──> getent hosts 看系统实际解析 ──> 对比差异
```

### 注意
```text
`dig +short` 适合脚本和快速确认；详细排障再看完整输出。
换不同公共 DNS 查询可快速判断问题是在本机缓存、运营商 DNS 还是权威记录。
`dig +trace` 能看委派链路，但某些网络环境里可能被限制或变慢。
`nslookup` 够用但输出较旧；复杂排障通常优先 `dig`。
本机程序实际用到的解析结果，最终还要看 `getent hosts` 或系统 resolver 配置。
```

