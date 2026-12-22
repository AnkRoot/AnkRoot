---
title: "用户、组与 sudo 速查"
abstract: "建账号和附加组；usermod 必须带 -a，Arch 用 wheel，Debian 用 sudo，passwd -l 锁不住公钥。"
tags: [useradd, sudo]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
id                                                                       # 当前 uid、gid 和附加组
whoami
groups <用户>                                                            # 该用户所在的组
getent passwd <用户>                                                     # 查账号，不直接读 shadow
getent group sudo wheel                                                  # 看这台机器有哪个管理员组

sudo useradd -m -s /bin/bash <用户>                                      # 创建家目录和登录 shell
sudo usermod -aG wheel <用户>                                            # Arch/CachyOS：加入 wheel
sudo usermod -aG sudo <用户>                                             # Debian/Ubuntu：加入 sudo 组
sudo passwd <用户>                                                       # 设置密码
sudo passwd -l <用户>                                                    # 锁定密码；SSH 公钥仍然有效
sudo passwd -u <用户>                                                    # 解锁密码

sudo groupadd <组>
sudo gpasswd -a <用户> <组>                                              # 把用户加入组
sudo gpasswd -d <用户> <组>                                              # 把用户移出组

sudo -l                                                                  # 看当前用户能用 sudo 做什么
sudo -u <用户> -i                                                        # 以该用户登录 shell
sudo visudo -f /etc/sudoers.d/<名称>                                     # 只这样编辑 sudo 规则

sudo userdel <用户>                                                      # 删除账号，保留家目录
sudo userdel -r <用户>                                                   # 危险：连家目录一起删
```

### 模板
```text
<用户> ALL=(root) /usr/bin/systemctl reload nginx
```

### 流程图
```text
给一个人登录权限：
   getent group sudo wheel ──> useradd -m ──> usermod -aG 对应管理员组 ──> 新终端 sudo -l 验证

收紧 sudo：
   sudo -l 看现状 ──> visudo -f /etc/sudoers.d/<名称> ──> 再开一个终端验证 ──> 旧终端先别关
```

### 高风险规则
```text
usermod -G 不带 -a 会换成只剩列出的那些附加组，原来的组都掉。
passwd -l 只锁密码。authorized_keys 还在就能用公钥登录。
userdel -r 会删家目录。先确认里面没有唯一的一份数据。
/etc/sudoers.d 里的文件名不要带句点，也不要以 ~ 结尾，否则 sudo 直接忽略。
只通过 visudo -f 修改。NOPASSWD 最多给一条具体命令，不要写 NOPASSWD: ALL。
改 sudo 时保留一个已经提权的终端，新终端验证成功再关。
```

相关：[SSH 常用选项](/notes/ssh/)、[sshd_config 常用项](/notes/sshd-config/)。
