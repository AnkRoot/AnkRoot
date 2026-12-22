---
title: "pgrep 和 pkill"
abstract: "先按名字或完整命令行核对 PID，再发信号；pkill 加 -e，-9 留到确认杀不掉之后。"
tags: [pgrep, pkill]
date: 2026-06-26
category: kb
draft: false
---
### 参数速查
```bash
pgrep sshd                                             # 按进程名查 PID
pgrep -l sshd                                          # 显示 PID + 进程名
pgrep -a java                                          # 显示 PID + 完整命令行
pgrep -f 'user-service.jar'                            # 按完整命令行匹配，包含参数
pgrep -x node                                          # 精确匹配进程名，避免匹配 node-exporter
pgrep -u nginx                                         # 按有效 UID 匹配
pgrep -U nginx                                         # 按真实 UID 匹配
pgrep -o nginx                                         # 只匹配最早启动的进程
pgrep -n -f 'script.py'                                # 只匹配最新启动的进程
pgrep -c nginx                                         # 统计匹配数量
pgrep -A -a pattern                                    # 排除当前 shell 的祖先进程

pkill nginx                                            # 默认发送 TERM，请求正常退出
pkill -e nginx                                         # 显示实际命中的进程，降低误杀风险
pkill -TERM nginx                                      # 发送 TERM，默认信号
pkill -HUP nginx                                       # 发送 HUP，常用于 reload 配置
pkill -9 -f 'bad-app'                                  # 发送 KILL，强杀，进程无法清理资源
pkill -o -HUP nginx                                    # 给最早启动的 nginx 发 HUP，常用于 master 进程
pkill -n -f 'my_buggy_script.py'                       # 杀掉最新启动的脚本实例
pkill -TERM -u testuser                                # 终止某用户进程，高风险，先 pgrep 确认
```

### 流程图
```text
安全杀进程：
   pgrep -a -f 'pattern' 确认目标 ──> pkill -e -TERM -f 'pattern' ──> pgrep 复查 ──> 仍存在才 pkill -e -9 -f 'pattern'

匹配选择：
   默认匹配进程名 ──> 需要匹配参数时加 -f ──> 需要防止误匹配时加 -x

替代旧写法：
   ps aux | grep pattern | grep -v grep ──替换为──> pgrep -a -f 'pattern'
   kill $(ps aux | grep pattern | awk '{print $2}') ──替换为──> pkill -e -TERM -f 'pattern'
```

### 记忆
```text
pgrep 只查 PID；pkill 发送信号。
-a 看完整命令行；-f 用完整命令行参与匹配；-e 显示 pkill 命中目标。
-o oldest 最早；-n newest 最新；-9 是最后手段。
```

