---
title: "logrotate 日志轮转速查"
abstract: "按周期或大小轮转日志；服务能重新打开日志就用 postrotate，否则才用 copytruncate。"
tags: [logrotate]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
apt install -y logrotate                                                # Debian/Ubuntu 安装 logrotate
logrotate --version                                                     # 查看版本
logrotate -d /etc/logrotate.conf                                        # 调试模式，不实际轮转
logrotate -f /etc/logrotate.conf                                        # 强制轮转一次
logrotate -v /etc/logrotate.conf                                        # 显示详细过程

ls /etc/logrotate.d/                                                    # 查看各服务独立轮转规则
cat /var/lib/logrotate/status                                           # 查看上次轮转状态记录

cat >/etc/logrotate.d/myapp <<'EOF'
/var/log/myapp/*.log {
    daily
    rotate 7
    compress
    missingok
    notifempty
    create 0640 app app
    sharedscripts
    postrotate
        systemctl reload myapp >/dev/null 2>&1 || true
    endscript
}
EOF                                                                     # 新建 myapp 轮转规则
```

### 常用指令
```text
daily           每天轮转
weekly          每周轮转
monthly         每月轮转
rotate 7        保留 7 份旧日志
compress        压缩旧日志
delaycompress   延迟一轮后再压缩
missingok       日志不存在也不报错
notifempty      空日志不轮转
copytruncate    复制后截断；适合无法重开文件句柄的程序
create 0640 u g 轮转后创建新文件并设置权限
maxsize 100M    超过大小就轮转
```

### 流程图
```text
新增应用日志轮转：
   确认日志路径 ──> 写 /etc/logrotate.d/<app> ──> logrotate -d 验证 ──> logrotate -f 测试 ──> 观察新旧日志

日志暴涨排障：
   du 看大日志 ──> 查是否已有轮转规则 ──> 调整周期/保留数/大小阈值 ──> 强制轮转验证

服务配合轮转：
   轮转旧日志 ──> postrotate reload 服务 ──> 服务继续写入新日志
```

### 注意
```text
能 `reload`/重新打开日志文件的服务，优先用 `postrotate` 通知服务，而不是 `copytruncate`。
`copytruncate` 有短暂竞态，极端情况下可能丢少量日志，只在应用不支持重开日志时使用。
修改规则后先用 `logrotate -d` 看计划，再决定是否 `-f` 强制执行。
轮转状态记录通常在 `/var/lib/logrotate/status`；排障时记得一起看。
日志清理策略要和磁盘容量、审计要求、故障排查需求一起权衡。
```

