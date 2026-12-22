---
title: "sed 文本替换速查"
abstract: "做行级替换和简单删改；先在标准输出预览，GNU 和 macOS 的 -i 不能照搬。"
tags: [sed]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
sed 's/foo/bar/' file.txt                                               # 每行只替换第一个 foo
sed 's/foo/bar/g' file.txt                                             # 每行替换全部 foo
sed -n '1,5p' file.txt                                                 # 只打印 1 到 5 行
sed -n '/error/p' app.log                                              # 只打印匹配 error 的行
sed '/^#/d' config.conf                                                # 删除注释行后输出
sed '/^$/d' file.txt                                                   # 删除空行后输出

sed -i 's/old/new/g' file.txt                                          # 直接修改文件；GNU sed 常用
sed -i.bak 's/old/new/g' file.txt                                      # 先备份再原地修改
sed -i '/debug/d' app.conf                                             # 原地删除匹配行
sed -i '1i header' file.txt                                            # 在第 1 行前插入内容
sed -i '$a footer' file.txt                                            # 在最后一行后追加内容

sed -n '10,20p' file.txt                                               # 打印 10 到 20 行
sed -n '5p' file.txt                                                   # 打印第 5 行
sed -n '/start/,/end/p' file.txt                                       # 打印 start 到 end 区间
sed 's#http://old#https://new#g' urls.txt                              # 用 # 作为分隔符，避免转义 /
sed -E 's/(foo|bar)/baz/g' file.txt                                    # 启用扩展正则
sed -E 's/^([^:]+):.*/\1/' /etc/passwd                                 # 捕获组提取字段

sed 's/[[:space:]]\+$//' file.txt                                      # 去掉每行末尾空白
sed 's/^/[INFO] /' app.log                                             # 每行前加前缀
sed 's/$/ ;/' items.txt                                                # 每行末尾追加内容
sed -n '/BEGIN/,/END/{/BEGIN/b;/END/b;p}' file.txt                     # 打印区间内部，不含边界行
```

### 模板
```bash
sed '<地址><动作>' <文件>
sed -i '<地址>s/旧/新/g' <文件>
```

### 流程图
```text
查看替换效果：
   先不用 -i ──> stdout 预览结果 ──> 确认匹配范围 ──> 再加 -i 原地修改

按范围处理：
   定位 行号/正则区间 ──> p/d/s/i/a ──> 抽样验证结果

批量替换：
   确认分隔符和正则 ──> 先备份 -i.bak ──> 执行替换 ──> diff 验证
```

### 注意
```text
`-i` 会直接改文件；重要配置先用 `-i.bak` 或先不带 `-i` 预览。
路径或 URL 含 `/` 时可改用 `#`、`|` 之类分隔符，减少转义噪音。
GNU sed 和 BSD/macOS sed 的 `-i` 行为不同；跨平台脚本要单独验证。
默认正则不是扩展正则；要用分组/`|` 时通常加 `-E`。
复杂结构化文本优先用专用工具；`sed` 更适合行级替换和简单区间处理。
```

