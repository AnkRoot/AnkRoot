---
title: "sshd_config 常用项"
abstract: "改端口、公钥登录和登录限制；先 sshd -t，再用新终端验证，服务名可能是 ssh 或 sshd。"
tags: [sshd]
date: 2026-06-26
updated: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
/etc/ssh/sshd_config                              # OpenSSH 服务端主配置
sudo sshd -t                                      # 修改后先做语法校验
sudo systemctl reload sshd                        # 重新加载配置；部分发行版服务名可能是 ssh
sudo systemctl restart sshd                       # reload 不生效或改动较大时重启
sudo systemctl status sshd                        # 查看服务状态与报错
sudo journalctl -u sshd -e                        # 查看最近日志

sudo ufw allow 2222/tcp                           # 改端口时先放通新端口
ssh -p 2222 user@host                             # 新终端验证新端口是否可登录
```

### 流程图
```text
修改 sshd_config：
   编辑 /etc/ssh/sshd_config ──> sshd -t ──> 放通端口/检查安全组 ──> reload/restart sshd ──> 新终端验证 ──> 再关闭旧会话

加固登录：
   开启 PubkeyAuthentication ──> 新终端验证公钥可用 ──> 再关闭 PasswordAuthentication

限制访问：
   AllowUsers/AllowGroups ──> Match 精细化规则 ──> reload ──> 用目标账号实测
```

### 配置片段示例
```text
# 这是常见配置项示例，不是可盲贴的完整安全基线；实际使用前先确认发行版路径、服务名，以及 Include 目录是否会覆盖这里
Include /etc/ssh/sshd_config.d/*.conf            # 额外加载 /etc/ssh/sshd_config.d 下的配置片段

#Port 22                                         # SSH 监听端口；默认 22，改端口前先放通防火墙/安全组
#AddressFamily any                               # 同时监听 IPv4 和 IPv6
#ListenAddress 0.0.0.0                           # 监听全部 IPv4 地址
#ListenAddress ::                                # 监听全部 IPv6 地址

#HostKey /etc/ssh/ssh_host_rsa_key               # RSA 主机密钥路径
#HostKey /etc/ssh/ssh_host_ecdsa_key             # ECDSA 主机密钥路径
#HostKey /etc/ssh/ssh_host_ed25519_key           # ED25519 主机密钥路径
#RekeyLimit default none                         # 会话重协商阈值；默认即可

#SyslogFacility AUTH                             # 日志 facility
#LogLevel INFO                                   # 日志级别

#LoginGraceTime 2m                               # 登录认证超时时间
PermitRootLogin prohibit-password                # 允许 root 用密钥登录；更稳妥的加固可改为 no
#StrictModes yes                                 # 严格检查用户目录和文件权限
#MaxAuthTries 6                                  # 单连接最大认证尝试次数
#MaxSessions 10                                  # 单网络连接最大会话数

PubkeyAuthentication yes                         # 启用公钥认证
#AuthorizedKeysFile .ssh/authorized_keys .ssh/authorized_keys2 # 公钥文件位置
#AuthorizedPrincipalsFile none                   # 证书 principal 文件
#AuthorizedKeysCommand none                      # 动态获取公钥的命令
#AuthorizedKeysCommandUser nobody                # 执行取公钥命令的用户

#HostbasedAuthentication no                      # 是否启用基于主机的认证
#IgnoreUserKnownHosts no                         # Hostbased 认证时是否忽略用户 known_hosts
#IgnoreRhosts yes                                # 忽略 ~/.rhosts 和 ~/.shosts

#PasswordAuthentication yes                      # 发行版默认常为 yes；下面一行显式关闭
PasswordAuthentication no                        # 禁用密码登录
#PermitEmptyPasswords no                         # 禁止空密码
KbdInteractiveAuthentication no                  # 关闭键盘交互认证

#KerberosAuthentication no                       # 是否启用 Kerberos 认证
#KerberosOrLocalPasswd yes                       # Kerberos 失败时允许本地密码
#KerberosTicketCleanup yes                       # 退出时清理 Kerberos ticket
#KerberosGetAFSToken no                          # 是否获取 AFS token

#GSSAPIAuthentication no                         # 是否启用 GSSAPI 认证
#GSSAPICleanupCredentials yes                    # 退出时清理 GSSAPI 凭据
#GSSAPIStrictAcceptorCheck yes                   # 严格检查服务主体
#GSSAPIKeyExchange no                            # 是否启用 GSSAPI 密钥交换

UsePAM yes                                       # 启用 PAM；账户、会话及部分认证流程依赖它

#AllowAgentForwarding yes                        # 允许 ssh-agent 转发
#AllowTcpForwarding yes                          # 允许 TCP 端口转发
#GatewayPorts no                                 # 远程转发默认只绑定回环地址
X11Forwarding no                                 # 无明确需求时建议关闭 X11 转发
#X11DisplayOffset 10                             # X11 显示编号偏移
#X11UseLocalhost yes                             # X11 转发默认绑定本地回环
#PermitTTY yes                                   # 允许分配伪终端
PrintMotd no                                     # 登录时不显示 motd
#PrintLastLog yes                                # 显示上次登录信息
#TCPKeepAlive yes                                # 启用 TCP keepalive
#PermitUserEnvironment no                        # 不允许用户自定义环境变量文件
#Compression delayed                             # 认证后再启用压缩
#ClientAliveInterval 0                           # 服务端保活探测间隔；0 表示关闭
#ClientAliveCountMax 3                           # 保活无响应次数上限
#UseDNS no                                       # 是否反向解析客户端地址
#PidFile /run/sshd.pid                           # sshd PID 文件路径
#MaxStartups 10:30:100                           # 未认证连接过多时的限流策略
#PermitTunnel no                                 # 是否允许 tun/tap 隧道
#ChrootDirectory none                            # chroot 目录
#VersionAddendum none                            # 额外版本标识
#Banner none                                     # 登录前 banner 文件路径

AcceptEnv LANG LC_* COLORTERM NO_COLOR           # 允许客户端传入这些环境变量
Subsystem sftp /usr/lib/openssh/sftp-server      # Debian/Ubuntu；Arch/CachyOS 用 /usr/lib/ssh/sftp-server

#Match User anoncvs                              # 对指定用户单独应用以下规则
#    X11Forwarding no                            # 该用户禁用 X11 转发
#    AllowTcpForwarding no                       # 该用户禁用 TCP 转发
#    PermitTTY no                                # 该用户禁用 TTY
#    ForceCommand cvs server                     # 该用户强制执行指定命令
```

### Match 示例
```text
Match User deploy
    PasswordAuthentication no                     # deploy 仅允许公钥
    X11Forwarding no

Match Address 192.168.1.*
    PermitRootLogin no                            # 对指定来源网段单独约束
```

### 注意
```text
保留当前 SSH 会话，避免改错后把自己锁在门外。
先用新终端验证，再关闭旧终端；不要只依赖当前连接是否还活着。
改 Port 时先改防火墙/安全组，再 reload/restart 服务。
禁用 PasswordAuthentication 前，先确认公钥登录已成功。
PermitRootLogin no 比 prohibit-password 更严；改成 no 之前，普通用户公钥必须已经能登录。
SFTP 路径随发行版变化：Debian/Ubuntu 是 /usr/lib/openssh/sftp-server，Arch/CachyOS 是 /usr/lib/ssh/sftp-server。
不同发行版服务名可能是 sshd 或 ssh；命令报错时先 systemctl status ssh / sshd 确认。
```
