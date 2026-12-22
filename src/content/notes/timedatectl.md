---
title: "timedatectl 时区与对时速查"
abstract: "设置时区和 NTP；NTP 开着就不要手改时间，改时区后核对 cron 和 OnCalendar。"
tags: [timedatectl]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
timedatectl                                                              # 时区、本地时间、NTP 是否开启
timedatectl show -p Timezone --value                                     # 只打印时区名
timedatectl list-timezones                                               # 全部时区；可再交给 rg 过滤
sudo timedatectl set-timezone Asia/Shanghai                              # 设置时区
sudo timedatectl set-ntp true                                            # 交给 systemd-timesyncd 或其它 NTP 服务对时
timedatectl timesync-status                                              # 最近一次同步；没在用 timesyncd 时会失败

date                                                                     # 当前本地时间
date -u                                                                  # UTC
date +%F-%H%M                                                            # 2026-09-22-1530 这种文件名时间
date -d 'tomorrow 03:00'                                                 # GNU date：推算时间
date -d @1700000000                                                      # 从 Unix 时间戳还原
```

### 流程图
```text
改时区：
   timedatectl 看现状 ──> list-timezones 确认名字 ──> set-timezone ──> 核对 cron 和 systemd timer

恢复对时：
   set-ntp true ──> timesync-status 或 timedatectl 看 NTP 是否同步
```

### 注意
```text
NTP 开着时，手改的时间会被下一轮同步盖掉。只有确定要脱离对时，才 set-ntp false。
OnCalendar 和 crontab 都按本地时区解释。改完时区，把 cron 和 systemd timer 的触发点对一遍。
date -d 是 GNU date。macOS 的 date 不接受这个写法。
RTC 保持 UTC。不要为了双系统随手把硬件时钟改成本地时间，除非 Windows 那一侧已经按 UTC 设置。
```

相关：[cron / crontab](/notes/cron/)、[systemd timer 定时任务速查](/notes/systemd-timer/)。
