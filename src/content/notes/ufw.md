---
title: "UFW 防火墙速查"
abstract: "在 Debian 系上用 UFW 管理入站；启用前先放行当前 SSH 端口，不要再手改底层规则。"
tags: [ufw]
date: 2026-06-26
category: kb
draft: false
---
### 参数速查
```bash
apt update && apt install -y ufw                                     # 安装 UFW；Debian/Ubuntu 常用防火墙前端
ufw version                                                          # 查看 UFW 版本

ufw default deny incoming                                            # 默认拒绝所有入站
ufw default allow outgoing                                           # 默认允许所有出站
# 选择下面三种 SSH 策略之一，并只执行其中一条：
ufw limit 22/tcp comment 'SSH rate limit'                            # SSH 对公网开放时限速；不限制来源
# ufw allow from 192.168.1.10 to any port 22 proto tcp comment 'SSH from admin' # 只允许指定来源，不限速
# ufw limit from 192.168.1.10 to any port 22 proto tcp comment 'SSH from admin rate limit' # 指定来源并限速
ufw allow 80/tcp comment 'HTTP'                                      # 放行 HTTP
ufw allow 443/tcp comment 'HTTPS'                                    # 放行 HTTPS
ufw deny 3306/tcp                                                    # 显式拒绝指定端口
ufw reject 8080/tcp                                                  # 显式拒绝并返回拒绝响应

ufw enable                                                           # 启用防火墙
ufw disable                                                          # 临时关闭防火墙
ufw reload                                                           # 重新加载规则
ufw status                                                           # 查看当前状态
ufw status verbose                                                   # 查看默认策略和详细规则
ufw status numbered                                                  # 用编号显示规则，便于删除
ufw delete 3                                                         # 删除第 3 条规则；先用 numbered 确认编号
ufw delete allow 80/tcp                                              # 按规则内容删除

ufw app list                                                         # 查看应用配置模板
ufw app info OpenSSH                                                 # 查看 OpenSSH 模板内容
ufw allow OpenSSH                                                    # 按应用模板放行
ufw logging on                                                       # 开启日志
ufw logging medium                                                   # 设置日志级别
ufw show added                                                       # 查看手工添加的规则
ufw reset                                                            # 危险：重置并清空全部规则
```

### 流程图
```text
首次启用：
   apt install ufw ──> 选择并添加一条 SSH 规则 ──> ufw default deny incoming ──> ufw default allow outgoing ──> ufw enable ──> ufw status verbose

新增服务：
   确认端口/协议 ──> ufw allow <port>/<proto> ──> ufw reload ──> 外部连接验证

删除规则：
   ufw status numbered ──> 确认编号/规则 ──> ufw delete <num|rule> ──> ufw status 验证

应用模板：
   ufw app list ──> ufw app info <profile> ──> ufw allow <profile>
```

### 高风险规则
```text
UFW 是 iptables/nftables/netfilter 的前端；日常用 UFW 管理即可，不要混着手改底层规则。
启用 UFW 前，必须先放行当前 SSH 端口；否则可能把自己锁在服务器外。
SSH 的泛化 `allow`、泛化 `limit`、来源限定 `allow/limit` 按场景只保留一条；前面的泛化规则已经允许所有来源，后面的来源规则不能把它收窄。
远程机器改防火墙时保留当前连接，并用新终端验证成功后再断开旧连接。
删除规则前先看 ufw status numbered；编号会随规则变化，不要凭记忆删。
ufw reset 会清空全部规则并关闭防火墙；生产机执行前先确认回滚方案。
```

