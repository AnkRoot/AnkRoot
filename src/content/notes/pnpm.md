---
title: "pnpm 配置与包管理速查"
abstract: "pnpm 现在是原生可执行文件，装好运行不依赖 Node；runtime 管 Node/deno/bun，普通配置写在 pnpm-workspace.yaml。"
tags: [pnpm]
date: 2026-06-26
updated: 2026-10-23
category: kb
draft: false
---
### 参数速查
```bash
pnpm --version                                                         # 查看当前 pnpm 版本

curl -fsSL https://get.pnpm.io/install.sh | sh -                       # POSIX standalone 安装；装完运行不需要 Node.js
pnpm self-update                                                       # 升级 pnpm 自身；项目里只会更新 packageManager pin
npx get-pnpm                                                           # 用 npm 安装；安装器需要 Node.js 22.13+，装完不需要
curl -fsSL https://get.pnpm.io/install.sh | env PNPM_VERSION=<version> sh - # 安装指定版本

pnpm setup                                                             # standalone 脚本内部用；配置 PNPM_HOME/PATH；从旧版升级后重新执行
pnpm runtime set node lts -g                                           # 安装并切换全局 Node.js LTS
pnpm runtime set node 22 -g                                            # 安装并切换全局 Node.js 22
pnpm rt set node lts -g                                                # rt 是 runtime 简写
pnpm runtime set deno 2 -g                                             # 安装 deno
pnpm runtime set bun latest -g                                         # 安装 bun
pnpm runtime set node 22                                               # 不带 -g：把 Node 记录到项目的 devEngines.runtime

pnpm add -g npm                                                        # runtime 安装的 Node.js 不自带 npm/npx/corepack，需要时单独装
```

```powershell
Invoke-WebRequest https://get.pnpm.io/install.ps1 -UseBasicParsing | Invoke-Expression # Windows standalone 安装；官方更推荐用 npm 安装
```

### 包管理
```bash
pnpm init                                                              # 初始化 package.json，并写入 packageManager / devEngines 版本 pin
pnpm install                                                           # 安装项目依赖
pnpm add <pkg>                                                         # 添加生产依赖
pnpm add -D <pkg>                                                      # 添加开发依赖
pnpm add -g <pkg>                                                      # 全局安装包
pnpm remove <pkg>                                                      # 移除项目依赖
pnpm remove -g <pkg>                                                   # 移除全局包
pnpm update <pkg>                                                      # 更新指定依赖
pnpm up <pkg>                                                          # update 简写
pnpm outdated                                                          # 查看过时依赖
pnpm list                                                              # 查看项目依赖
pnpm list -g                                                           # 查看全局依赖
pnpm info <pkg>                                                        # 查看包信息
pnpm dlx <pkg>                                                         # 临时运行包；别名 pnpx / pnx
pnpm approve-builds                                                    # 审查依赖的构建脚本；strictDepBuilds 默认 true，未批准会安装失败
pnpm run <script>                                                      # 执行 package.json 脚本
pnpm test                                                              # 运行 test 脚本
pnpm start                                                             # 运行 start 脚本
pnpm build                                                             # 运行 build 脚本
pnpm store prune                                                       # 清理未使用的全局 store 缓存
```

### 配置规则
```text
.npmrc 只保留认证和仓库证书；普通配置写在 pnpm-workspace.yaml（项目）或全局 config.yaml（Linux：~/.config/pnpm/）。
pnpm config get/set 读写项目与全局配置；node_modules 结构类设置（nodeLinker、hoistPattern 等）只能写 pnpm-workspace.yaml。
allowBuilds 是构建脚本开关，替代已删除的 onlyBuiltDependencies / neverBuiltDependencies。
minimumReleaseAge 默认 1440 分钟：刚发布的版本默认装不到，需要时再设为 0。
全局可执行文件放在 PNPM_HOME/bin；从旧版升级后重新执行 pnpm setup。
pnpm 12 是原生可执行文件，standalone 安装后运行不依赖 Node；没有预编译二进制的平台把 pnpm 换成 11。
```

### 流程图
```text
安装/升级：
   standalone 脚本 ──> pnpm setup 配置 PATH；已有 pnpm v11.10+ ──> pnpm self-update

Runtime：
   pnpm runtime / rt ──> node / deno / bun；旧命令 pnpm env 已废弃

项目包管理：
   pnpm init/install/add ──> pnpm run/test/build ──> pnpm update/outdated ──> pnpm store prune

项目固定 pnpm：
   packageManager 字段 ──> pnpm 识别并切换到 pin 的版本运行；pnpm init 会写入版本 pin

构建脚本：
   安装提示 Ignored build scripts ──> pnpm approve-builds ──> allowBuilds 写入 pnpm-workspace.yaml
```
