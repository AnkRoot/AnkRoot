---
title: "systemd timer 定时任务速查"
abstract: "用 timer 跑定时任务；只 enable .timer，表达式先用 systemd-analyze 验。"
tags: [systemd-timer]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
systemd-analyze calendar 'daily'                                         # 每天本地时间 00:00:00
systemd-analyze calendar 'Mon *-*-* 03:00:00'                            # 每周一 03:00，先验再写进 unit

sudo systemctl daemon-reload                                             # 改完 unit 必须执行
sudo systemctl enable --now backup.timer                                 # 只启用 timer，不要 enable 那个 service
systemctl list-timers                                                    # 下次触发时间
systemctl status backup.timer
sudo systemctl start backup.service                                      # 不等定时器，立刻跑一次
journalctl -u backup.service -e                                          # 看这次跑的结果

systemctl --user daemon-reload                                           # 用户级 timer，unit 放在 ~/.config/systemd/user/
systemctl --user enable --now backup.timer
systemctl --user list-timers
loginctl show-user "$USER" -p Linger                                     # Linger=no 时，退出登录后用户 timer 不跑
```

### 模板
```ini
# /etc/systemd/system/backup.service
[Unit]
Description=每日备份

[Service]
Type=oneshot
ExecStart=/usr/local/bin/backup.sh
```

```ini
# /etc/systemd/system/backup.timer
[Unit]
Description=每天跑备份

[Timer]
OnCalendar=daily
Persistent=true
RandomizedDelaySec=15min

[Install]
WantedBy=timers.target
```

### 流程图
```text
新建定时任务：
   systemd-analyze calendar 验证表达式 ──> 写同名的 .service 和 .timer ──> daemon-reload ──> enable --now .timer ──> list-timers

补跑与排查：
   关机错过了 ──> Persistent=true 会在下次开机补跑 ──> journalctl -u <服务> 确认 Result
```

### 注意
```text
service 不要写 [Install]，也不要 enable。enable 的是 .timer，由它拉起 oneshot。
oneshot 跑完是 inactive (dead)。看 journal 里的 Result=success，不要把退出后的 inactive 当成没执行。
OnCalendar 用本地时区。改时区前先看 timedatectl，再对一下 cron 和这里的触发点。
用户级 timer 在退出登录后是否继续，取决于 Linger。系统级任务放 /etc/systemd/system/，用 sudo。
复杂到要依赖上次结果或错过补跑时，用 timer，不要再堆一条很难读的 crontab。
```

相关：[cron / crontab](/notes/cron/)、[timedatectl 时区与对时速查](/notes/timedatectl/)、[journalctl 日志查询速查](/notes/journalctl/)。
