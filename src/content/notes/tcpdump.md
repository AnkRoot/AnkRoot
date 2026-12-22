---
title: "tcpdump 抓包速查"
abstract: "按主机和端口抓包；几乎总要 -n，用 -c 或 -w 限量，pcap 里可能有凭证。"
tags: [tcpdump]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
sudo tcpdump -ni any port 22                                             # 看 22 端口，不解析域名和端口名
sudo tcpdump -ni any host 1.1.1.1 and tcp                                # 只看与该主机的 TCP
ip -br link                                                              # 先确认网卡名；-i any 看不到时再指定网卡

set -e
umask 077
trace_file="$(mktemp --tmpdir="${TMPDIR:-/tmp}" trace.XXXXXX.pcap)" # mktemp 先创建当前用户拥有的 0600 文件
trap 'rm -f -- "$trace_file"' EXIT
sudo tcpdump -c 100 -nn -w "$trace_file" port 443                         # 以 root 写入已创建的私有文件，最多 100 个包
tcpdump -nn -r "$trace_file"                                             # 读回 pcap；读文件不需要 root
```

### 流程图
```text
临时看流量：
   ip -br link 确认网卡 ──> tcpdump -ni <网卡> <过滤> ──> Ctrl+C 停止

留档分析：
   mktemp 创建 0600 临时文件 ──> tcpdump -w "$trace_file" <过滤> ──> tcpdump -nn -r "$trace_file" 复查 ──> trap 删除 pcap
```

### 高风险规则
```text
需要 root，或者 CAP_NET_RAW。普通用户直接跑会权限失败。
-n 关掉反向解析。不加它时，DNS 慢会让抓包看起来像卡住。
-i any 不是所有方向、所有网卡都能看见。先用 ip link 确认名字，再指定网卡。
先用 `mktemp` 创建权限为 0600 的临时文件，再传给 `-w`；不要固定写入共享 `/tmp` 路径。
-w 写出去的文件里有载荷，可能含 Cookie、Token 和密码。不要提交到仓库，查完就删，也不要无期限地全量抓。
```

相关：[ip 与 ss 网络排查速查](/notes/ip-ss/)。
