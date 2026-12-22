---
title: "腾讯云 / Cloud Studio 保活与转发速查"
abstract: "工作区保活和 SSH 转发的占位模板；先确认平台允许，不要写入真实主机名。"
tags: [tencent-cloud]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
ssh -CfNL 8000:127.0.0.1:80 -o ServerAliveInterval=300 <user>@<jump-host>  # 本地 8000 转发到远端 127.0.0.1:80
ssh -J <user>@<jump-host> <user>@<target-host>                              # 通过跳板机进入目标机器
ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=3 <user>@<host>        # 保活连接，减少空闲断开
```

### 模板
```bash
#!/usr/bin/env bash
while true; do
    curl -fsS https://<workspace-host>/heartbeat || true
    sleep 60
done
# chmod +x heartbeat.sh
# nohup ./heartbeat.sh > heartbeat.log 2>&1 &
# pkill -f './heartbeat.sh'
```

### 流程图
```text
保活工作区：
   确认平台允许保活 ──> 写 heartbeat 脚本 ──> nohup 后台运行 ──> 查看日志确认

端口转发：
   本地端口 ──SSH -L──> 跳板机/工作区 ──> 目标服务
```

### 注意
```text
工作区保活要先确认平台条款；不要用高频无意义请求滥用资源。
命令中的主机名、用户名、URL 都应使用占位符；不要把私有实例地址直接写进通用 KB。
需要长期稳定转发时，优先配合 `systemd --user`、`autossh` 或平台自带守护能力。
```

