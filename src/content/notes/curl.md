---
title: "curl HTTP 请求速查"
abstract: "调试 HTTP 和下载；-d 会变成 POST，脚本用 -sS，SOCKS 代理解析域名用 --socks5-hostname。"
tags: [curl]
date: 2026-06-29
updated: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
curl https://example.com                                               # 发起 GET 请求并输出响应体
curl -I https://example.com                                            # 只看响应头
curl -i https://example.com                                            # 同时输出响应头和响应体
curl -L https://example.com                                            # 跟随 3xx 跳转
curl -o page.html https://example.com                                  # 保存到指定文件
curl -O https://example.com/file.tar.gz                                # 按远程文件名保存
curl -# -O https://example.com/file.tar.gz                             # 显示进度条下载

curl -X POST https://example.com/api                                   # 显式指定请求方法
curl -H 'Content-Type: application/json' https://example.com/api       # 添加请求头
curl -d 'a=1&b=2' https://example.com/api                              # application/x-www-form-urlencoded POST
curl -H 'Content-Type: application/json' -d '{"name":"ank"}' https://example.com/api # 发送 JSON 请求体
curl -F 'file=@./test.txt' https://example.com/upload                  # multipart/form-data 上传文件
curl -u user:pass https://example.com/private                          # Basic Auth
curl -H 'Authorization: Bearer <token>' https://example.com/api        # Bearer Token

curl --connect-timeout 5 --max-time 15 https://example.com             # 连接超时 5 秒，总超时 15 秒
curl --retry 3 --retry-delay 2 https://example.com                     # 失败重试 3 次
curl -v https://example.com                                            # 查看请求/响应调试信息
curl -s https://example.com                                            # 静默模式；脚本里常用
curl -sS https://example.com                                           # 静默但保留错误输出
curl -k https://example.com                                            # 跳过 TLS 证书校验；仅排障临时用

curl -x http://127.0.0.1:7890 https://example.com                      # 通过 HTTP 代理请求
curl --socks5 127.0.0.1:1080 https://example.com                       # SOCKS5，DNS 在本机解析
curl --socks5-hostname 127.0.0.1:1080 https://example.com              # SOCKS5，DNS 由代理解析
curl -C - -O https://example.com/file.tar.gz                           # 断点续传下载
curl -w '\nHTTP %{http_code} time=%{time_total}s\n' -o /dev/null -s https://example.com # 输出状态码和耗时
```

### 模板
```bash
curl -X POST 'https://example.com/api' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{"key":"value"}'
```

### 流程图
```text
调接口：
   curl -v / -i ──> 看状态码/响应头 ──> 补请求头/鉴权 ──> 调整 -d/-F ──> 重试验证

下载文件：
   curl -L -O ──> 校验文件大小/哈希 ──> 失败时用 --retry 或 -C - 续传

脚本调用：
   curl -sS ──> -w 输出状态码 ──> shell 判断退出/重试
```

### 注意
```text
默认是 GET；带 -d 时通常会变成 POST，显式写 -X 可读性更好。
调试优先用 -v / -i；脚本优先用 -sS，避免把进度条混进输出。
-k 会跳过 TLS 校验，只适合临时排障，不要长期用于生产脚本。
--socks5 在本机解析域名；要让代理解析、避免 DNS 泄漏，用 --socks5-hostname。
下载 URL 若会跳转，记得加 -L；否则可能只拿到 301/302 响应。
命令里直接写 token/password 有泄漏风险；共享终端或历史记录环境要谨慎。
```

