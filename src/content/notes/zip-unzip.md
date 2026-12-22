---
title: "zip 与 unzip 压缩速查"
abstract: "用 zip 做跨平台打包；-e 只是弱加密，解压到已有目录前先决定覆盖还是跳过。"
tags: [zip, unzip]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
apt install -y zip unzip                                                 # Debian/Ubuntu 安装 zip/unzip
zip archive.zip file.txt                                                # 压缩单个文件
zip -r archive.zip dir/                                                 # 递归压缩目录
zip -r archive.zip dir/ -x 'dir/node_modules/*'                         # 压缩时排除目录
zip -9 -r archive.zip dir/                                              # 最大压缩率；更慢
zip -e secret.zip file.txt                                              # 加密 zip；会交互输入密码

unzip archive.zip                                                       # 解压到当前目录
unzip archive.zip -d /target/path                                       # 解压到指定目录
unzip -l archive.zip                                                    # 查看压缩包内容列表
unzip -o archive.zip                                                    # 覆盖已有文件，不再提示
unzip -n archive.zip                                                    # 不覆盖已有文件
unzip archive.zip one/file.txt                                          # 只解压指定文件

zipinfo archive.zip                                                     # 查看 zip 详细信息
7z l archive.zip                                                        # 用 7z 查看 zip；环境已安装时可用
```

### 流程图
```text
打包目录：
   确认源目录 ──> zip -r 打包 ──> unzip -l 检查内容 ──> 传输/归档

按需解压：
   unzip -l 看结构 ──> 选择全部解压或单文件解压 ──> 校验目录层级

覆盖策略：
   目标目录已有文件 ──> 选 -o 覆盖 或 -n 保留 ──> 再执行解压
```

### 注意
```text
`zip -r` 会把目录层级一起打进去；传输前先用 `unzip -l` 看结构是否符合预期。
`zip -e` 是基础加密，适合轻量保护，不适合作为高强度安全方案。
解压到现有目录时要明确覆盖策略；批量脚本里常配 `-o` 或 `-n`。
大目录或大量小文件场景，`tar.gz` 往往更常见；`zip` 更偏跨平台交换。
排除规则里的通配符要加引号，避免被 shell 提前展开。
```

