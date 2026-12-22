---
title: "SSH 常用选项"
abstract: "本地转发、跳板、公钥登录，以及用 systemd --user 守护 SSH 隧道。"
tags: [ssh]
date: 2026-06-26
updated: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
ssh user@host                                      # 标准登录
ssh -p [端口] -i [密钥路径] user@host              # -p 指定端口，-i 指定密钥
ssh -v user@host                                   # -v 调试连接过程；更详细用 -vvv
ssh -t user@host 'top'                             # -t 分配 TTY，适合 top/htop 等交互命令
ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=999999 user@host # -o 保活：尽量不断开，长时间无响应才放弃

# -f 后台，-N 不执行远程命令，-o ExitOnForwardFailure=yes 配合 `-fN` 转发失败立即退出，避免后台假成功
ssh -fNL 8888:10.0.0.1:3306 user@跳板机            # -L 本机开 8888，访问远程内网 10.0.0.1:3306
ssh -fNR 9999:localhost:8000 user@远程服务器       # -R 远程开 9999，转回本机 localhost:8000
ssh -fND 1080 user@代理服务器                      # -D 本机开 1080 SOCKS5，代理服务器出网
ssh -J user@jumphost user@target                   # -J 通过跳板机转发到目标主机

ssh -MNf -o ControlMaster=yes -o ControlPath=~/.ssh/cm-%r@%h:%p user@host # -MNf 建立后台主连接，用于连接复用

ssh-keygen -t ed25519 -C "your_email@example.com"  # 本地生成 SSH 密钥
ssh-copy-id -i ~/.ssh/id_ed25519.pub -p 22 root@你的服务器IP地址 # 本地部署公钥到远程 root
ssh -i ~/.ssh/id_ed25519 -o IdentitiesOnly=yes -o PreferredAuthentications=publickey -p 22 root@你的服务器IP地址 # 新终端强制 publickey 验证
ssh-keygen -R host                                 # 删除 known_hosts 里的旧主机指纹
ssh-copy-id -i ~/.ssh/id_ed25519.pub user@host     # 把公钥安装到远程服务器
scp -J user@jumphost file user@target:/tmp/        # scp 通过跳板机复制文件
```

### 流程图
```text
首次接入服务器：
   本地 ssh-keygen ──> ssh-copy-id 给会保留的用户 ──> 新终端强制 publickey 验证
   要禁 root 登录时，先确认普通用户能进，再改 sshd 的 PermitRootLogin

-L 本机访问远程内网：
   入口 本机:8888 ──SSH──> 跳板机 ──TCP──> 目标 10.0.0.1:3306

-R 远程访问本机服务：
   入口 远程:9999 ──SSH──> 你的电脑 ──TCP──> 目标 localhost:8000

-D 应用走代理出网：
   应用 ──SOCKS5──> 入口 本机:1080 ──SSH──> 代理服务器 ──> Internet

-J 通过跳板机登录目标主机：
   本机 ──SSH──> 跳板机 ──SSH──> 目标主机
```

### 长连接实践

#### `systemd --user`：用用户服务守护 SSH 隧道
创建 `~/.config/systemd/user/ssh-db-tunnel.service`：
```ini
[Unit]
Description=SSH DB tunnel

[Service]
ExecStart=/usr/bin/ssh -NT \
  -o ExitOnForwardFailure=yes \
  -o ServerAliveInterval=30 \
  -o ServerAliveCountMax=3 \
  -L 8888:db.internal:3306 user@jumphost
Restart=always
RestartSec=5

[Install]
WantedBy=default.target
```
启用和查看：
```bash
mkdir -p ~/.config/systemd/user
systemctl --user daemon-reload
systemctl --user enable --now ssh-db-tunnel.service
systemctl --user status ssh-db-tunnel.service
journalctl --user -u ssh-db-tunnel.service -f
```
无 root/sudo 时不要假设能启用 linger；只检查当前用户是否已开启：
```bash
loginctl show-user "$USER" -p Linger
```
如果输出 `Linger=yes`，用户服务可在退出登录后继续运行；否则通常只保证当前用户会话期间运行。

### 轻量 SSH 服务示例
```bash
dropbearkey -t ed25519 -f ~/.dropbear/dropbear_ed25519_host_key        # 生成 Dropbear host key；不要拿用户公钥充当 host key
dropbear -r ~/.dropbear/dropbear_ed25519_host_key -p 0.0.0.0:2222      # 在 2222 端口启动 Dropbear
ssh -fNR 22022:127.0.0.1:2222 user@relay-host                          # 反向暴露本机 2222 到中转机 22022
ssh -J user@relay-host -p 22022 user@localhost                         # 通过中转机跳回这台机器
```
