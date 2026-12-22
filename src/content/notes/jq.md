---
title: "jq JSON 处理速查"
abstract: "用过滤器提取和改写 JSON；脚本加 -r 才是纯文本，表达式默认不改原文件。"
tags: [jq]
date: 2026-06-29
updated: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
apt install -y jq                                                        # Debian/Ubuntu 安装 jq
jq . data.json                                                           # 格式化输出 JSON
cat data.json | jq .                                                     # 从标准输入读取 JSON
jq -r '.name' data.json                                                  # 提取字段并输出原始字符串
jq '.items[0]' data.json                                                 # 取数组第 1 项
jq '.items[]' data.json                                                  # 遍历数组
jq '.items[] | .name' data.json                                          # 取每项里的 name
jq 'keys' data.json                                                      # 查看顶层键
jq 'length' data.json                                                    # 数组长度或对象键数量

jq '.enabled = true' config.json                                         # 修改字段值后输出到 stdout
jq '.items += [{"id":3}]' data.json                                     # 追加数组项
jq 'del(.password)' user.json                                            # 删除字段
jq '{name, email}' user.json                                             # 只保留指定字段
jq '.items[] | select(.status == "ok")' data.json                       # 按条件过滤
jq '[.items[] | select(.age > 18)] | length' data.json                   # 统计过滤后的数量
jq -r '.items[] | [.id, .name] | @tsv' data.json                         # 转成 TSV
jq -r '.[] | @base64' data.json                                          # 逐项 base64 输出；脚本处理时常见

curl -s https://api.github.com/repos/jqlang/jq | jq -r '.full_name'       # 配合 curl 处理 API JSON
```

### 模板
```bash
jq '<过滤器>' <文件>
cat <文件> | jq '<过滤器>'
```

### 流程图
```text
看接口返回：
   curl -s API ──> jq . 美化 ──> 再写 .field / .items[] / select(...) 提取

做脚本字段提取：
   jq -r 输出纯文本 ──> shell 接收变量 ──> 继续判断/循环

清洗 JSON：
   删除无关字段 ──> 重组对象 ──> 转 TSV/CSV 风格输出
```

### 注意
```text
默认输出是 JSON 字符串格式；脚本里取纯文本常要加 `-r`。
修改类表达式默认只输出结果，不会原地改文件；要保存需重定向到新文件再替换。
复杂过滤器建议先从小表达式开始逐步拼，避免一次写太长难排错。
字段不存在时可能得到 `null`；脚本里要考虑空值分支。
`jq` 适合 JSON，不适合 YAML/XML；结构化数据优先用对应专用工具。
```

