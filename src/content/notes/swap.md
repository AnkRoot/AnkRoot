---
title: "Linux Swap 文件速查"
abstract: "用文件补 swap；权限先设 600，Btrfs 上 fallocate 可能失败，创建前先看有没有现成 swap。"
tags: [swap]
date: 2026-06-26
updated: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
fallocate -l 2G /swapfile                                             # 创建 2GB swap 文件
# fallocate 不适用时可改用：dd if=/dev/zero of=/swapfile bs=1M count=2048 status=progress
chmod 600 /swapfile                                                   # 限制 swap 文件权限
mkswap /swapfile                                                      # 格式化 swap
swapon /swapfile                                                      # 启用 swap
grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' | tee -a /etc/fstab # 持久化 swap
echo 'vm.swappiness=10' | tee /etc/sysctl.d/99-swap.conf              # 降低 swap 使用倾向
sysctl --system                                                       # 应用 sysctl 配置
swapon --show                                                         # 验证 swap
free -h                                                               # 查看内存和 swap 使用情况
sysctl vm.swappiness                                                  # 查看当前 swappiness
```

### 流程图
```text
创建 swapfile：
   fallocate ──> chmod 600 ──> mkswap ──> swapon

持久化：
   /etc/fstab 写入 /swapfile ──> sysctl.d 写入 swappiness ──> sysctl --system

验证：
   swapon --show ──> free -h ──> sysctl vm.swappiness
```

### 高风险规则
```text
swap 文件权限必须先设为 600；权限过宽时 mkswap/swapon 可能拒绝使用。
某些文件系统（如 Btrfs）对 swapfile 有额外限制；`fallocate` 不适用时改用 `dd`，并先查发行版文档。
修改 /etc/fstab 前确认条目唯一；重复写入会影响重启后的挂载行为。
sysctl --system 会重载全部 sysctl 配置；生产机注意联动影响。
已有云镜像可能已自带 swap；重复创建前先用 swapon --show 检查。
```

