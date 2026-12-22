---
title: "systemctl 常用命令"
abstract: "start 管现在，enable 管开机；改过 unit 要 daemon-reload，用户服务走 systemctl --user。"
tags: [systemctl]
date: 2026-06-26
updated: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
systemctl status <服务名>                       # 查看当前状态
systemctl start <服务名>                        # 立即启动
systemctl stop <服务名>                         # 立即停止
systemctl restart <服务名>                      # 重启服务
systemctl reload <服务名>                       # 仅刷新配置，服务需支持 reload

systemctl enable <服务名>                       # 设置开机自启
systemctl disable <服务名>                      # 取消开机自启
systemctl is-active <服务名>                    # 查看是否正在运行
systemctl is-enabled <服务名>                   # 查看是否开机自启

systemctl --user status <服务名>                # 用户服务，不需要 root
systemctl --user enable --now <服务名>          # 启用并启动用户服务；SSH 隧道示例在 /notes/ssh/

systemctl list-units --type=service             # 列出当前加载的服务
systemctl daemon-reload                         # 修改 unit 文件后必须执行
journalctl -u <服务名> -e                       # 查看服务最近日志
journalctl -u <服务名> -f                       # 实时跟踪服务日志
```

### 流程图
```text
控制当前状态：
   start/stop/restart/reload ──> status ──> journalctl -u <服务名> -e

控制开机行为：
   enable/disable ──> is-enabled

修改 unit 文件：
   编辑 *.service ──> daemon-reload ──> restart <服务名> ──> status <服务名>

记忆：
   start 是现在运行；enable 是下次开机自动运行。
```

