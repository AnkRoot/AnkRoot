---
title: "APT 软件包管理速查"
abstract: "Debian 系索引、安装、升级与卸载；第三方源只用 keyring 和 signed-by，不要用 apt-key。"
tags: [apt]
date: 2026-06-26
updated: 2026-10-23
category: kb
draft: false
---
### 参数速查
```bash
apt update                                                            # 更新软件包索引；改源后先执行
apt upgrade -y                                                        # 升级已安装软件包，不主动删包
apt full-upgrade -y                                                   # 允许安装/删除依赖完成大版本升级
apt install -y curl git                                               # 安装软件包
apt reinstall -y openssh-client                                       # 重装指定软件包
apt remove -y nginx                                                   # 删除软件包，保留配置文件
apt purge -y nginx                                                    # 删除软件包及其配置文件
apt autoremove -y                                                     # 清理不再需要的依赖
apt clean                                                             # 清空 /var/cache/apt/archives 缓存
apt autoclean                                                         # 只清理不可再下载的旧缓存

apt search nginx                                                      # 搜索软件包
apt show nginx                                                        # 查看软件包说明、依赖、来源
apt policy nginx                                                      # 查看候选版本、已装版本、仓库优先级
apt list --installed                                                  # 列出已安装软件包
apt list --upgradable                                                 # 列出可升级软件包

apt-mark hold nginx                                                   # 锁定版本，阻止升级
apt-mark unhold nginx                                                 # 取消锁定
apt-mark showhold                                                     # 查看全部 hold 软件包

apt-cache depends nginx                                               # 查看依赖关系
apt-cache madison nginx                                               # 查看仓库中可用版本
apt download nginx                                                    # 只下载 .deb，不安装

dpkg -L nginx                                                         # 查看软件包安装了哪些文件
dpkg -S /usr/sbin/nginx                                               # 反查文件属于哪个软件包

echo 'deb [signed-by=/usr/share/keyrings/vendor.gpg] https://example.com/debian trixie main' | tee /etc/apt/sources.list.d/vendor.list # 添加第三方源
apt update                                                            # 新增/修改源后刷新索引
```

### nala
```bash
apt install -y nala                                                   # 安装 nala；APT 的交互式前端
nala upgrade -y                                                       # 系统升级
nala install -y curl wget htop ncdu nginx openjdk-17-jdk              # 官方源软件直接安装
nala update                                                           # 更新软件包索引
```

### 流程图
```text
常规安装：
   apt update ──> apt search/show/policy ──> apt install ──> apt list --installed / dpkg -L 验证

常规升级：
   apt update ──> apt list --upgradable ──> apt upgrade / full-upgrade ──> apt autoremove

卸载清理：
   apt remove ──保留配置──> apt purge ──删除配置──> apt autoremove / clean

版本控制：
   apt policy / apt-cache madison ──> 确认候选版本 ──> apt-mark hold ──> apt-mark showhold

第三方源：
   导入 GPG keyring ──> sources.list.d/*.list 使用 signed-by= ──> apt update ──> apt install
```

### 高风险规则
```text
不要使用 apt-key；第三方源统一使用 /usr/share/keyrings/*.gpg + signed-by=。
full-upgrade 可能安装/删除依赖；生产机先看变更再执行。
purge 会删除软件配置；确认不再需要配置文件再执行。
修改软件源后必须先 apt update；索引过期时不要直接 install。
锁定 hold 的包不会自动升级；排障时先检查 apt-mark showhold。
```

