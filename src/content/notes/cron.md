---
title: "cron / crontab"
abstract: "用户 crontab 跑在很小的环境里；% 要转义，日和周同时写是 OR，长任务用 flock。"
tags: [cron]
date: 2026-06-26
category: kb
draft: false
---
### 参数速查
```bash
command -v crontab                                  # 检查是否有 crontab
paru -Q cronie                                      # Arch/CachyOS 检查 cronie
sudo systemctl enable --now cronie.service          # 启用并立即启动 cronie
systemctl status cronie.service                     # 查看 cron 服务状态，服务名也可能是 cron/crond

crontab -e                                          # 编辑当前用户任务
crontab -l                                          # 查看当前用户任务
crontab -r                                          # 删除当前用户全部任务，危险
sudo crontab -u <user> -e                           # 编辑指定用户任务
sudo crontab -u <user> -l                           # 查看指定用户任务

journalctl -u cronie.service --since '1 hour ago'   # 查看 systemd cron 日志
journalctl -u cron.service                          # Debian/Ubuntu 可能使用 cron.service
grep CRON /var/log/syslog                           # Debian/Ubuntu 常见日志
sudo tail -f /var/log/cron                          # RHEL/CentOS 常见日志
```

### 时间速记
```text
* * * * * command                                   # 分 时 日 月 周；周 0/7 都是周日
0 3 * * * /home/user/backup.sh                      # 每天 03:00
30 14 * * 1,3,5 /home/user/update.sh                # 每周一/三/五 14:30
0 9 1,15 * * /home/user/report.sh                   # 每月 1 日和 15 日 09:00
*/5 * * * * /home/user/monitor.sh                   # 每 5 分钟
30 * * * * /home/user/cleanup.sh                    # 每小时第 30 分钟
@yearly /path/to/job                                # 每年一次，等同 0 0 1 1 *
@monthly /path/to/job                               # 每月一次，等同 0 0 1 * *
@weekly /path/to/job                                # 每周一次，等同 0 0 * * 0
@daily /path/to/job                                 # 每天一次，等同 0 0 * * *
@hourly /path/to/job                                # 每小时一次，等同 0 * * * *
@reboot /path/to/job                                # cron daemon 启动时执行
```

### 模板
```text
SHELL=/bin/bash                                      # cron 环境很小，显式指定 shell
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin # 显式指定 PATH
HOME=/home/user                                      # 显式指定 HOME
# 先由任务所属用户在 shell 中执行：install -d -m 700 /home/user/.local/state
0 3 * * * /home/user/backup.sh >>/home/user/.local/state/backup.log 2>&1 # 追加日志
*/5 * * * * flock -n /home/user/.local/state/monitor.lock /home/user/monitor.sh >>/home/user/.local/state/monitor.log 2>&1 # 防重叠
```

### 流程图
```text
创建任务：
   确认 cron 服务运行 ──> crontab -e ──> crontab -l 校验 ──> 看日志确认执行

用户 vs 系统：
   crontab -e 不写 user 字段 ──> /etc/crontab 和 /etc/cron.d/* 需要 user 字段

调试流程：
   systemctl status ──> crontab -l ──> env -i 模拟最小环境执行脚本 ──> journalctl/系统日志

长任务：
   cron 定时触发 ──> flock 抢锁 ──> 抢到才执行，抢不到跳过，避免重叠
```

### 坑点
```text
命令不会继承完整交互式 shell 环境；用绝对路径，显式写 PATH/HOME。
脚本当前目录不可靠；脚本内先 cd 到固定目录。
crontab 命令里的 % 有特殊含义；字面量要写成 \%。
日期和星期同时限制时，很多 cron 是 OR 语义，不是 AND。
日志和锁文件放在任务用户可写且权限为 0700 的目录；不要把用户任务的锁文件放进共享 `/tmp`。
复杂依赖、错过补跑、精确日志需求强时，优先考虑 systemd timer。
```

