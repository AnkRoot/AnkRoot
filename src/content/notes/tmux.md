---
title: "tmux 与 screen 会话管理速查"
abstract: "用 tmux 或 screen 留住远程会话；tmux 适合分屏，screen 适合老环境，结束会话前先确认归属。"
tags: [tmux, screen]
date: 2026-06-29
updated: 2026-12-03
category: kb
draft: false
---
### 怎么选
```text
tmux：
   功能更完整，分屏和窗口操作更顺手，适合长期使用和远程开发。

screen：
   环境更老或更精简时更常见；只需要保留 SSH 会话和多个窗口时足够。

共同用途：
   ssh 登录 ──> 创建会话 ──> 跑命令 ──> 分离 ──> 断线后重新连接恢复现场
```

### tmux 参数速查
```bash
apt install -y tmux                                                     # Debian/Ubuntu 安装 tmux
tmux                                                                    # 直接启动一个新会话
tmux new -s work                                                        # 创建名为 work 的会话
tmux ls                                                                 # 列出全部会话
tmux attach -t work                                                     # 重新连接到 work 会话
tmux detach                                                             # 从当前会话分离；通常快捷键更常用
tmux kill-session -t work                                               # 删除指定会话
tmux kill-server                                                        # 危险：关闭所有 tmux 会话

tmux rename-session -t work dev                                         # 重命名会话
tmux new-window -t work -n shell                                        # 在会话里新建窗口
tmux split-window -h                                                    # 左右分屏
tmux split-window -v                                                    # 上下分屏
tmux select-pane -L                                                     # 切到左侧 pane
tmux select-pane -R                                                     # 切到右侧 pane
tmux resize-pane -L 10                                                  # pane 向左收缩 10 格

tmux send-keys -t work 'htop' C-m                                       # 向目标 pane 发送命令并回车
tmux capture-pane -p                                                    # 输出当前 pane 内容
tmux source-file ~/.tmux.conf                                           # 重新加载配置
```

### tmux 常用快捷键
```text
前缀键默认是 Ctrl+b
Ctrl+b d        分离当前会话
Ctrl+b c        新建窗口
Ctrl+b ,        重命名当前窗口
Ctrl+b %        左右分屏
Ctrl+b "        上下分屏
Ctrl+b o        切换到下一个 pane
Ctrl+b x        关闭当前 pane
Ctrl+b [        进入复制模式
```

### screen 参数速查
```bash
apt install -y screen                                                   # Debian/Ubuntu 安装 screen
screen                                                                  # 启动一个默认会话
screen -S work                                                          # 创建名为 work 的会话
screen -ls                                                               # 列出全部会话
screen -r work                                                           # 恢复指定会话
screen -r <pid>.work                                                     # 按完整会话名恢复
screen -d -r work                                                        # 强制抢占并恢复会话
screen -S work -X quit                                                   # 结束指定会话

screen -S work -X screen tail -f /var/log/syslog                         # 在现有会话中新建窗口执行命令
screen -X -S work title logs                                             # 设置当前窗口标题
screen -S work -p 0 -X stuff 'htop\n'                                    # 向指定窗口发送命令
```

### screen 常用快捷键
```text
前缀键默认是 Ctrl+a
Ctrl+a d        分离当前会话
Ctrl+a c        新建窗口
Ctrl+a n        下一个窗口
Ctrl+a p        上一个窗口
Ctrl+a "        列出窗口
Ctrl+a A        重命名当前窗口
Ctrl+a k        关闭当前窗口
Ctrl+a [        进入复制模式
```

### 流程图
```text
tmux 远程长期任务：
   ssh 登录 ──> tmux new -s work ──> 跑命令/编辑 ──> Ctrl+b d 分离 ──> 断线后 tmux attach 恢复

screen 远程长任务：
   ssh 登录 ──> screen -S work ──> 跑命令 ──> Ctrl+a d 分离 ──> 断线后 screen -r 恢复

多任务并行：
   新会话 ──> 新窗口/分屏 ──> 不同 pane 或窗口跑日志/命令 ──> 需要时恢复现场

screen 会话抢占：
   screen -ls ──> 看到 Attached ──> 用 screen -d -r 抢占恢复
```

### 注意
```text
tmux 和 screen 都能让远程会话在 SSH 断开后继续运行。
tmux 适合远程长任务、日志跟踪和多窗口协作；screen 在老环境或极简系统中更容易找到。
结束共享机器上的会话前先确认是否只有自己在用，避免中断他人任务。
tmux kill-server 会结束所有 tmux 会话；screen -S <会话> -X quit 会结束指定 screen 会话。
如果改过 tmux 或 screen 的前缀键，快捷键要按自定义配置理解。
tmux 复制模式和系统剪贴板联动依赖终端或插件配置；screen 也可能需要额外配置。
排障时可以在一个 pane 或窗口看 journalctl -f，在另一个重启服务并观察结果。
```
