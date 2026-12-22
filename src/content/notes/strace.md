---
title: "strace 系统调用排障速查"
abstract: "看进程卡在文件、网络还是锁上；生产环境缩短时间并加上 -e，多进程要带 -f。"
tags: [strace]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
strace -p 1234                                                           # 附加到运行中的进程
strace -f -p 1234                                                        # 跟踪进程及其子进程
strace -o trace.log -p 1234                                              # 输出到文件
strace -tt -p 1234                                                       # 显示时间戳
strace -T -p 1234                                                        # 显示每次系统调用耗时

strace -f -o trace.log command arg1 arg2                                 # 从启动开始跟踪命令
strace -e trace=open,openat,read command                                 # 只跟踪指定系统调用
strace -e trace=network curl https://example.com                         # 只看网络相关调用
strace -e trace=file nginx -t                                            # 只看文件相关调用
strace -s 200 -p 1234                                                    # 扩大字符串输出长度
strace -yy -p 1234                                                       # 更详细显示 fd 对应路径/套接字信息

strace -c command                                                        # 统计各系统调用次数和耗时
strace -f -e trace=file -o trace.log myapp                               # 查程序访问了哪些文件
strace -f -e inject=connect:error=ECONNREFUSED command                   # 高级用法：注入错误；仅实验环境
```

### 流程图
```text
程序卡住：
   strace -p <PID> ──> 看是在 futex/read/connect 等哪类调用卡住 ──> 再定向到锁/IO/网络问题

启动失败：
   strace -f command ──> 看 open/openat 找不到哪些文件 ──> 修配置/权限/路径

网络异常：
   strace -e trace=network command ──> 看 connect/sendto/recvfrom ──> 结合 ss/curl 继续排查
```

### 注意
```text
`strace` 会增加运行开销；生产环境优先短时间、定向、带过滤地使用。
附加跟踪通常需要足够权限；跟踪他人进程时常需要 root 或放宽 ptrace 限制。
大量输出很快淹没终端，实际排障常配 `-o trace.log`、`-e trace=...`、`-s`。
看到 `ENOENT`、`EACCES`、`ECONNREFUSED` 这类错误码时，通常最有排障价值。
多进程程序记得加 `-f`，否则只看到主进程而漏掉子进程行为。
```

