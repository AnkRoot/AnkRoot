---
title: "wget 下载速查"
abstract: "下载文件和做有限镜像；-m 等于 -r -N -l inf --no-remove-listing，递归前先限制范围。"
tags: [wget]
date: 2026-06-29
updated: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
wget https://example.com/file.tar.gz                                    # 下载文件到当前目录
wget -O app.tar.gz https://example.com/download                         # 指定输出文件名
wget -c https://example.com/file.iso                                    # 断点续传下载
wget -q https://example.com/file.tar.gz                                 # 静默下载
wget --show-progress https://example.com/file.tar.gz                    # 显示进度条

wget --timeout=15 --tries=3 https://example.com/file.tar.gz             # 超时和重试控制
wget --limit-rate=1m https://example.com/file.tar.gz                    # 限速下载
wget --no-check-certificate https://example.com/file.tar.gz             # 跳过 TLS 校验；仅临时排障
wget --user=user --ask-password https://example.com/private/file       # Basic Auth；交互输入密码，不写入命令行
wget --header='Authorization: Bearer <token>' https://example.com/api   # 自定义请求头

wget -r -np -k https://example.com/docs/                                # 递归抓取站点目录，不回到父目录，转换本地链接
wget -m https://example.com/docs/                                       # 镜像模式；等价于 -r -N -l inf --no-remove-listing
wget -r -A '*.pdf' https://example.com/docs/                            # 递归下载指定后缀
wget -r --reject 'index.html*' https://example.com/dir/                 # 递归下载时排除索引文件

wget -e use_proxy=yes -e http_proxy=http://127.0.0.1:7890 https://example.com # 临时通过 HTTP 代理下载
wget --spider https://example.com/file.tar.gz                           # 只探测资源是否可访问，不真正下载
```

### 模板
```bash
wget -c -O <本地文件名> '<URL>'
```

### 流程图
```text
普通下载：
   wget URL ──> 校验大小/哈希 ──> 失败时用 -c 续传或加 --tries 重试

批量抓取：
   确认范围 ──> wget -r / -m ──> 用 -A / --reject 控制文件类型 ──> 检查本地链接

接口/私有资源：
   准备鉴权头/账号 ──> wget --header / --user --ask-password ──> 下载验证
```

### 注意
```text
`wget -r`/`-m` 递归抓取前先确认范围，避免把整站或大目录意外拉到本地。
`--no-check-certificate` 会跳过 TLS 校验，只适合临时排障，不适合正式脚本。
Basic Auth 使用 `--ask-password` 交互输入；不要把密码或 token 写进命令行、shell 历史或公开日志。共享环境中尤其要避免把凭据放在进程参数里。
复杂 API 调试通常还是 `curl` 更灵活；`wget` 更偏文件下载和镜像抓取。
断点续传依赖服务端支持 Range；`-c` 不是对所有 URL 都有效。
```

