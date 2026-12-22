---
title: "find 与 fd 文件查找速查"
abstract: "按文件名快速查找用 fd，需要时间、大小、权限和复杂条件用 find；删除和批处理先预览。"
tags: [find, fd]
date: 2026-06-29
updated: 2026-12-03
category: kb
draft: false
---
### 怎么选
```text
按文件名快速找：
   fd 关键字 ──> 用 -e/-t/-E 缩小范围 ──> 需要时用 -x/-X 批处理

按条件精确找：
   find 起点 ──> 用 -type/-name/-mtime/-size/-perm 筛选 ──> 先 print 验证 ──> 再 exec/delete

选择规则：
   fd 默认遵守 .gitignore，适合日常查文件名。
   find 可按时间、大小、权限和复杂条件筛选，也更适合系统目录。
```

### fd 参数速查
```bash
fd                                                                       # 列出当前目录，跳过 gitignore 和隐藏文件
fd nginx                                                                 # 名字包含 nginx
fd -e md                                                                 # 扩展名 md，不要写成 .md
fd -t d conf                                                             # 只找目录
fd -t f -e ts src                                                        # 只找 src 下的 ts 文件
fd -H secret                                                             # 包含隐藏文件
fd -I -e log                                                             # 连 gitignore 里的文件也找
fd -E node_modules -e ts                                                 # 排除目录
fd -e log -x echo                                                        # 每个结果执行一次，先 echo
fd -e log -X echo                                                        # 一批结果执行一次

command -v fd || command -v fdfind                                       # Debian/Ubuntu 的包是 fd-find，命令名是 fdfind
```

### find 参数速查
```bash
find .                                                                  # 从当前目录递归列出全部文件和目录
find . -name '*.log'                                                    # 按名称查找；区分大小写
find . -iname '*.jpg'                                                   # 按名称查找；不区分大小写
find /var/log -type f                                                   # 只找普通文件
find /etc -type d -name 'nginx*'                                        # 只找目录

find . -maxdepth 2 -type f                                              # 限制最大递归深度
find . -mindepth 2 -type d                                              # 限制最小递归深度
find . -size +100M                                                      # 查找大于 100MB 的文件
find . -size -10k                                                       # 查找小于 10KB 的文件
find . -mtime -7                                                        # 7 天内修改过
find . -mtime +30                                                       # 30 天前修改过
find . -empty                                                           # 查找空文件或空目录
find . -perm 600                                                        # 精确权限匹配
find . -perm -4000                                                      # 查找 SUID 文件

find . -name '*.tmp' -delete                                            # 危险：直接删除匹配文件
find . -name '*.log' -exec ls -lh {} \;                                 # 对每个结果执行命令
find . -name '*.jpg' -exec mv {} ./images/ \;                           # 逐个移动匹配文件
find . -type f -print0 | xargs -0 du -h                                 # 与 xargs 配合处理带空格文件名
find . -type f | wc -l                                                  # 统计文件数量
find . -path '*/node_modules/*' -prune -o -name '*.ts' -print          # 跳过指定目录再查找
find . -type f -name '*.md' | sort                                      # 结果排序；排序交给 sort 做
```

### 模板
```bash
fd [选项] <关键字> <目录>
find <起点目录> <筛选条件> <动作>
```

### 流程图
```text
用 fd 找文件：
   fd 关键字 ──> 不够再加 -e/-t/-E ──> 仍要按时间和大小筛时改用 find

用 find 找文件：
   先定起点目录 ──> 加 type/name/mtime/size 条件 ──> 先 print 验证 ──> 再 exec/delete

批量处理：
   fd 先列出结果 ──> -x echo 预览 ──> 确认后再换成真正的命令
   find 匹配结果 ──> -print0 / xargs -0 ──> 目标命令

排除目录：
   find 用 -path '*/目录/*' -prune ──> -o 其它条件 -print
```

### 注意
```text
fd 默认遵守 .gitignore，也会跳过隐藏文件。查不到时先加 -H，还不行再加 -I。
fd 的 -e 不要带点；-x 是逐个执行，-X 是一批执行。
Arch/CachyOS 的包名是 fd。Debian/Ubuntu 要安装 fd-find，二进制叫 fdfind，需要时再做成 fd 的别名。
按修改时间、大小、权限筛选继续用 find，不要勉强用 fd 拼复杂谓词。
危险操作先打印再删除；把 find 的 -delete 放到最后，确认匹配范围正确后再执行。
find 的 -name 使用 shell 通配符时要加引号，避免被当前 shell 提前展开。
-exec ... \; 是逐个执行；批量性能敏感时可考虑 xargs，但要处理空格和换行。
-prune 常和 -o 连用；条件顺序写错会导致排除失效。
系统全盘查找时可能遇到权限不足；必要时缩小目录范围或加 sudo。
```
