---
title: "rsync 常用命令"
abstract: "增量同步目录；尾部斜杠决定同步内容还是目录本身，--delete 前先 --dry-run。"
tags: [rsync]
date: 2026-06-26
updated: 2026-06-29
category: kb
draft: false
---
> 同步到系统目录时通常需要 root；远程同步场景按实际用户调整。

### 参数速查
```bash
apt install -y rsync                                     # Debian 安装 rsync
rsync -a <源路径> <目标路径>                             # 归档模式复制；保留权限/时间/软链等
rsync -av <源路径> <目标路径>                            # 归档 + 显示过程
rsync -avz <源路径> user@host:<目标路径>                 # 远程同步；-z 传输时压缩
rsync -avP <源路径> <目标路径>                           # 显示进度并支持断点续传
rsync -av --delete <源路径>/ <目标路径>/                 # 让目标与源保持一致；危险：删除目标多余文件
rsync -av --dry-run --delete <源路径>/ <目标路径>/       # 先预演，不实际改动
rsync -a --exclude '.git/' <源路径>/ <目标路径>/         # 排除指定目录
rsync -a ./dir/ /etc/nginx/dir/                          # 复制目录内容；尾部 / 表示复制“内容”
rsync -a ./dir /etc/nginx/                               # 复制整个 dir 目录本身
rsync -av -e ssh <源路径> user@host:<目标路径>           # 指定通过 SSH 传输
```

### 它是什么
```text
rsync 是增量同步工具。
只传变化部分，适合同步目录、配置树、静态文件、备份数据。
发布配置目录、静态站目录、备份目录时很常用。
单文件更适合用 install；整目录更适合用 rsync。
```

### 常用场景
```bash
rsync -a ./conf.d/ /etc/nginx/conf.d/                          # 同步配置目录
rsync -av --dry-run ./conf.d/ /etc/nginx/conf.d/              # 先预演
rsync -av --delete ./dist/ /var/www/site/                     # 发布静态站；目标多余文件会被删除
rsync -avP ./backup/ user@host:/srv/backup/                   # 远程备份并显示进度
```

### 流程图
```text
同步目录：
   源目录 ──> rsync --dry-run 预演 ──> rsync 正式同步 ──> 验证目标目录

发布静态站：
   本地产物 ──> rsync -a/--delete ──> 目标站点目录 ──> nginx reload

远程传输：
   本机目录 ──SSH──> rsync ──> 远程目录
```

### 注意
```text
尾部 / 很重要：dir/ 表示同步目录内容；dir 表示同步整个目录。
--delete 会删除目标里源目录没有的文件，正式执行前先用 --dry-run。
rsync 适合目录；单文件且要顺手定权限时，install -Dm644 更直接。
同步到 /etc、/var/www 等系统目录时，通常直接进入 root shell 后执行。
```

