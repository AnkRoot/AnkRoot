---
title: "Nginx 服务器部署手册（010314.xyz）"
abstract: "010314.xyz 的配置在 Configs 仓库的 Nginx/server，不在本站；override 必须显式 include。"
tags: [nginx]
date: 2026-06-26
updated: 2026-09-22
category: kb
draft: false
---
> 配置不在本站仓库。事实来源是 `/home/ank/Projects/Personal/Configs/Nginx/server/`；本文只保留部署顺序和约束。
>
> 以下命令默认在 root shell 中执行。在服务器上把 `NGINX_SRC` 改成 Configs 仓库的实际绝对路径；root shell 中不要用 `~` 指向其他用户的检出目录。

### 参数速查
```bash
apt update && apt upgrade -y                                    # Debian 更新系统
apt install -y nginx ufw rsync                                  # 安装 Nginx/UFW/rsync；用 rsync 一次同步整棵 server 配置树
nginx -v                                                        # server 配置使用 http2 on，要求 Nginx >= 1.25.1
ufw allow 22/tcp && ufw allow 80/tcp && ufw allow 443/tcp      # 一行放行 SSH/HTTP/HTTPS
ufw enable                                                      # 启用防火墙

NGINX_SRC=/home/ank/Projects/Personal/Configs/Nginx/server   # 本机检出位置；服务器上改成实际绝对路径
rsync -a --exclude '*.md' "$NGINX_SRC"/ /etc/nginx/            # 同步 server 配置树，排除文档

mkdir -p /var/www/010314.xyz/{site,blog,work}                   # 创建站点目录
chown -R root:root /var/www/010314.xyz                          # root 管理站点目录；Nginx worker 用 www-data，只需读权限
nginx -t                                                        # 检查配置
systemctl reload nginx                                          # 配置无误后重载
systemctl enable --now nginx                                    # 设置开机自启并立即启动
journalctl -u nginx -f                                          # 实时查看服务日志
tail -f /var/log/nginx/010314.xyz.access.log                    # 查看站点访问日志，格式含 $host
```

Debian 12 的默认 nginx 包为 1.22.1，不支持配置中的 `http2 on`；同步配置前先确认版本达到 1.25.1，否则 `nginx -t` 会因未知指令失败。

### Cloudflare 要点
```text
DNS：@ 和 * 指向服务器 IP，并保持橙色云朵代理。
SSL/TLS：模式设为 Full (Strict)。

运行时证书：
  /etc/nginx/ssl/cloudflare_origin.pem    # Nginx 作为服务端出示的 Origin Cert
  /etc/nginx/ssl/cloudflare_origin.key    # 上面证书对应的私钥；不要提交到仓库，权限保持 600

仓库参考根证书：
  /home/ank/Projects/Personal/Configs/Nginx/cloudflare/origin_ca_rsa_root.pem
  /home/ank/Projects/Personal/Configs/Nginx/cloudflare/origin_ca_ecc_root.pem
  这两个是 Cloudflare Origin CA 根证书，用于本地校验 / 留档，不是 Nginx 运行必需项。
```

### 流程图
```text
首次部署：
   Cloudflare DNS/证书/AOP ──> apt 安装 nginx/ufw/rsync ──> 同步仓库配置 ──> 创建 /var/www ──> nginx -t ──> reload

请求入口：
   用户 ──> Cloudflare ──mTLS/AOP──> Nginx ──map $host──> 静态站点 / PHP / 反代 / override location

静态站点：
   host 子域名 ──map $host $site_root──> /var/www/010314.xyz/<subdomain>；根域名落到 site

反代 API：
   map $host $backend_target 添加 api.010314.xyz 127.0.0.1:8080 ──> 命中后统一 proxy_pass

Override 扩展：
   新建 /etc/nginx/sites-overrides/<host>.conf ──> map 添加 guard ──> 主配置显式 include ──> nginx -t/reload
```

### 约束
```text
部署 / 同步 / 检查 / 重载可以直接使用 root；但 Nginx worker 保持 www-data，不要改成 root。
010314.xyz.conf 禁止 include *.conf 通配；override 必须显式 include。
override 中禁止写 listen/server，只允许追加 location。
特殊 location 用 guard 变量保护，例如 $work_override_guard，未命中直接 return 444。
任何配置变更先提交仓库，再同步到服务器；禁止直接在线编辑 /etc/nginx 后遗忘。
直连服务器 IP 应触发 mTLS/AOP 错误；经 Cloudflare 访问应正常。
```

