---
title: "tar 打包解包速查"
abstract: "打包、列出和解压 tar 与常见压缩格式；-f 紧跟归档名，压缩包不能用 -r 追加。"
tags: [tar]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
tar -cvf archive.tar dir/                                              # 打包为 tar；-c 创建，-v 显示过程，-f 指定文件
tar -xvf archive.tar                                                   # 解包 tar 到当前目录
tar -tvf archive.tar                                                   # 查看包内文件列表

tar -czvf archive.tar.gz dir/                                          # 打包并 gzip 压缩
tar -xzvf archive.tar.gz                                               # 解压 tar.gz
tar -cjvf archive.tar.bz2 dir/                                         # 打包并 bzip2 压缩
tar -xjvf archive.tar.bz2                                              # 解压 tar.bz2
tar -cJvf archive.tar.xz dir/                                          # 打包并 xz 压缩
tar -xJvf archive.tar.xz                                               # 解压 tar.xz

tar -czvf backup.tar.gz dir1/ file2                                    # 同时打包多个文件/目录
tar -czvf backup.tar.gz --exclude='node_modules' project/              # 排除目录或文件
tar -xzvf archive.tar.gz -C /target/path                               # 解压到指定目录
tar -xvf archive.tar one/file.txt                                      # 只解出指定文件
tar -rvf archive.tar new.txt                                           # 追加文件到未压缩 tar 包

tar -czf archive.tar.gz dir/                                           # 安静打包；去掉 -v 减少输出
tar -czvf archive.tar.gz --mtime='UTC 2024-01-01' dir/                 # 固定时间戳，便于可复现打包
tar --strip-components=1 -xzvf archive.tar.gz                          # 解压时去掉最外层目录
```

### 流程图
```text
目录备份：
   确认源目录 ──> tar -czvf backup.tar.gz <目录> ──> ls -lh 验证包大小 ──> 传输/保存

恢复文件：
   tar -tvf 看结构 ──> tar -xzvf -C <目标目录> ──> 校验权限/内容

按需提取：
   tar -tvf ──> 定位目标路径 ──> tar -xvf <包> <包内路径>
```

### 注意
```text
-f 后面紧跟归档文件名；写错顺序时容易把参数当文件名。
先用 tar -tvf 看包内路径，避免解压后目录层级和预期不一致。
--strip-components=1 常用于去掉顶层目录；层级数写错会导致文件丢失到意外位置。
-r 只能追加到未压缩 tar；tar.gz / tar.xz 不能直接追加。
解压不可信归档前先看列表，避免覆盖当前目录重要文件。
```

