---
title: "chsrc 命令速查"
abstract: "用同一套命令切换语言、系统和软件的镜像源；先 ls，系统级换源才需要 sudo。"
tags: [chsrc]
date: 2026-06-26
updated: 2026-10-23
category: kb
draft: false
---
[chsrc](https://github.com/RubyMetric/chsrc)：统一管理软件、语言生态、操作系统的软件源。

### 参数速查
```bash
chsrc help                                      # 帮助；别名：h / -h / --help
chsrc -v                                        # 查看版本；别名：ver / version / --version
chsrc issue                                     # 查看 issue；别名：i
chsrc list                                      # 列出镜像站和 target；别名：ls / l
chsrc list mirror                               # 只列镜像站
chsrc list target                               # 只列 target
chsrc list os                                   # 只列操作系统 target
chsrc list lang                                 # 只列语言生态 target
chsrc list ware                                 # 只列软件 target
chsrc ls ruby                                   # 查看 ruby 支持的源、功能、scope

chsrc measure ruby                              # 测速；别名：m / cesu
chsrc get ruby                                  # 查看当前源；别名：g
chsrc set ruby                                  # 自动测速并切换最快源；别名：s
chsrc set ruby first                            # 使用维护团队测速第一的源
chsrc set ruby rubychina                        # 指定 mirror code 换源
chsrc set ruby https://gems.ruby-china.com/     # 使用自定义 URL
chsrc reset ruby                                # 重置为上游默认源

chsrc set -dry pnpm npmmirror                   # Dry Run，只打印将执行的命令
chsrc set -scope=project bundler                # 项目级换源，仅部分 target 支持
chsrc set -scope=user pip tuna                  # 用户级换源
sudo chsrc set -scope=system arch tuna          # 系统级换源，通常需要 sudo
chsrc set archlinuxcn                           # Arch Linux CN Repository 换源
```

### 流程图
```text
常规换源：
   chsrc ls <target> ──> chsrc measure <target> ──> chsrc set <target> [mirror] ──> chsrc get <target>

安全换源：
   chsrc set -dry <target> <mirror> ──确认将修改什么──> chsrc set <target> <mirror>

scope：
   project 当前项目 ──> user 当前用户 ──> system 全系统，需要 sudo
```

### Target 速记
```text
语言：ruby/gem/bundler | python/pip/poetry/pdm/uv | node/npm/yarn/pnpm/nvm | go/goproxy | rust/cargo/rustup | java/maven/gradle
系统：debian/ubuntu/kali | arch/archlinuxcn/manjaro | fedora/rocky/alma | alpine/openwrt | freebsd/openbsd/netbsd
软件：docker/dockerhub | brew/winget/flatpak | conda/nix/guix | emacs/elpa | latex/ctan/texlive

scope 指定作用范围；不确定支持什么时先执行 chsrc ls <target>。
```

