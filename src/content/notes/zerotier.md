---
title: "ZeroTier 组网速查"
abstract: "安装客户端、加入网络并看对等节点；控制台授权之后才通，network-id 只写占位符。"
tags: [zerotier]
date: 2026-06-26
updated: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
curl -s https://install.zerotier.com | sudo bash                         # 官方安装脚本；安装后改用系统包管理器更新 zerotier-one
systemctl enable --now zerotier-one                                     # 启动并设置开机自启
zerotier-cli info                                                        # 查看节点状态
zerotier-cli listnetworks                                                # 查看已加入网络
zerotier-cli join <network-id>                                           # 加入指定网络
zerotier-cli leave <network-id>                                          # 离开指定网络
zerotier-cli peers                                                       # 查看对等节点
```

### 流程图
```text
首次加入网络：
   安装 zerotier-one ──> 启动服务 ──> zerotier-cli join <network-id> ──> 控制台授权节点 ──> listnetworks 验证

排查连通性：
   zerotier-cli info ──> zerotier-cli peers ──> listnetworks ──> 再测 ping/ssh
```

### 注意
```text
`<network-id>` 属于私有网络标识；通用笔记里只写占位符，不要提交真实 ID。
加入网络后通常还要在 ZeroTier 控制台手动授权节点，否则可能显示已加入但不通。
安装脚本方便但偏黑盒；生产机更稳妥的做法是按官方仓库方式安装并用系统包管理器更新。
```

