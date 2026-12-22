---
title: "openssl 证书与哈希速查"
abstract: "查看证书、计算哈希、生成私钥和 CSR；s_client 要带 SNI，pkcs12 -nodes 会输出私钥。"
tags: [openssl]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
openssl version                                                         # 查看 OpenSSL 版本
openssl rand -hex 32                                                    # 生成 32 字节随机十六进制串
openssl passwd -6 'your-password'                                       # 生成 SHA-512 crypt 密码哈希

openssl dgst -sha256 file.tar.gz                                        # 计算 SHA-256
openssl dgst -md5 file.iso                                              # 计算 MD5；仅用于兼容校验
sha256sum file.tar.gz                                                   # 常见替代；更简洁

openssl genrsa -out server.key 2048                                     # 生成 RSA 私钥
openssl rsa -in server.key -check                                       # 检查 RSA 私钥
openssl req -new -key server.key -out server.csr                        # 基于私钥生成 CSR
openssl req -new -x509 -key server.key -out server.crt -days 365        # 生成自签名证书
openssl x509 -in server.crt -text -noout                                # 查看证书详情
openssl x509 -in server.crt -noout -dates                               # 查看证书有效期
openssl x509 -in server.crt -noout -subject -issuer                     # 查看主题和签发者
openssl x509 -in server.crt -noout -fingerprint -sha256                 # 查看证书指纹

openssl pkey -in server.key -pubout -out pubkey.pem                     # 导出公钥
openssl s_client -connect example.com:443                               # 连接 TLS 服务看握手信息
openssl s_client -connect example.com:443 -servername example.com       # 指定 SNI；排障 HTTPS 常用
openssl s_client -connect example.com:443 -showcerts                    # 输出服务端证书链

openssl pkcs12 -export -out bundle.p12 -inkey server.key -in server.crt # 打包为 p12/pfx
openssl pkcs12 -in bundle.p12 -nodes                                    # 查看 p12 内容；会输出私钥
openssl verify -CAfile ca.pem server.crt                                # 用指定 CA 校验证书
```

### 模板
```bash
openssl s_client -connect <host>:443 -servername <host>
openssl x509 -in <cert>.crt -text -noout
```

### 流程图
```text
查 HTTPS 证书：
   openssl s_client -connect host:443 -servername host ──> 看证书链/握手 ──> openssl x509 解析细节

生成证书请求：
   生成私钥 ──> openssl req -new 生成 CSR ──> 提交 CA 签发 ──> verify 校验

校验文件：
   下载文件 ──> openssl dgst -sha256 / sha256sum ──> 对比官方哈希
```

### 注意
```text
私钥文件如 `server.key` 必须妥善保护，避免放进公开仓库或聊天记录。
`openssl s_client` 排障 HTTPS 时常要加 `-servername`，否则多域名站点可能返回错误证书。
`pkcs12 -in ... -nodes` 会直接输出未加密私钥，只能在可信环境里临时使用。
MD5/SHA1 不适合安全场景；这里只能用于兼容性校验，优先 SHA-256。
自签名证书适合内网测试，不适合公网生产信任链。
```

