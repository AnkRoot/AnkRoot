---
title: "本地 Nginx 开发手册（Ank）"
abstract: "本机 Nginx 以 Configs 仓库的 Nginx/local 为准，不在本站；ank.local 转到 5173。"
tags: [nginx]
date: 2026-06-26
updated: 2026-09-22
category: kb
draft: false
---
> 配置不在本站仓库。事实来源是 `/home/ank/Projects/Personal/Configs/Nginx/local/`；本文只保留可复现步骤。
>
> 本机按普通桌面/开发机使用：命令临时提权即可，不按 server 那套 root 常驻运维处理。

### 参数速查
```bash
sudo pacman -Syu nginx mkcert nss                              # CachyOS/Arch 安装依赖
nginx -v                                                       # local 配置使用 http2 on，要求 Nginx >= 1.25.1
sudoedit /etc/hosts                                             # 添加 ank.local/api.ank.local 到 127.0.0.1
mkcert -install                                                 # 安装本地 CA，让系统信任 mkcert 根证书

sudo rsync -a --exclude '*.md' "$HOME/Projects/Personal/Configs/Nginx/local/" /etc/nginx/ # 从 Configs 仓库同步；不要在本站仓库里找这个目录
# 可选：确认 /etc/nginx 里没有其它配置再 include snippets 后，清掉旧 snippets 目录
# sudo rm -rf /etc/nginx/snippets

cd /etc/nginx/ssl/local                                         # 进入本地证书目录
mkcert -key-file key.pem -cert-file cert.pem "ank.local" "*.ank.local" "work.online-domain.com" "localhost" 127.0.0.1 ::1 # 重新生成证书
sudo nginx -t                                                   # 检查配置
sudo systemctl reload nginx                                     # 配置无误后重载
sudo systemctl enable --now nginx                               # 设置开机自启并立即启动
journalctl -u nginx -f                                          # 实时查看 Nginx 日志
tail -f /var/log/nginx/access.log                               # 查看站点访问日志，格式含 $host
```

### hosts 模板
```text
127.0.0.1 ank.local                                             # 本地前端
127.0.0.1 api.ank.local                                         # 本地后端 API
# 127.0.0.1 work.online-domain.com                              # 需要混合调试线上域名时再启用
```

### 流程图
```text
首次初始化：
   pacman 安装 nginx/mkcert/nss ──> /etc/hosts 绑定域名 ──> mkcert -install ──> 同步仓库配置 ──> nginx -t ──> reload

本地前后端：
   https://ank.local ──> 127.0.0.1:5173
   https://api.ank.local ──> 127.0.0.1:3000

混合场景：
   场景 B：线上域名 ──> 本地前端
   场景 C：线上域名 /api ──> 本地 API，其余路径 ──> 线上站点
   场景 B/C 只能二选一，切换时恢复另一段注释。

调试工具：
   gateway.conf:7888 ──> /proxy/{http|https}/{host}/{path} ──> 简化跨域代理
   proxy.conf:7889 ──> 动态 proxy_pass + Referer/Origin/Cookie/HTML 重写 ──> 完整镜像外站
```

### 约束
```text
local-dev.conf 是主要站点规则；gateway.conf/proxy.conf 是调试工具。
本地配置走固定域名 + 固定端口，不引入 server 侧那套动态路由架构。
ank.local 固定到 127.0.0.1:5173；api.ank.local 固定到 127.0.0.1:3000。
local 不再依赖 snippets；简单站点直接在 server/location 内联代理头。
Nginx worker 用系统包默认用户（例如 Arch/CachyOS 的 http），不要绑个人用户名 ank。
只启用部分配置时，可把 .conf 改成 .conf.disabled；Nginx 只加载 .conf。
新增域名后重新 mkcert，并把证书同步回仓库。
端口 443 被占用时，先停止其它 Nginx/代理。
一次性实验放 gateway.conf/proxy.conf，用白名单控制访问，不要污染主 server block。
```

