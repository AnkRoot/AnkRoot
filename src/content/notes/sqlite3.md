---
title: "sqlite3 本地数据库速查"
abstract: "查询和备份本地 sqlite 文件；写入放进事务，并发写会 SQLITE_BUSY，别对大库 .dump。"
tags: [sqlite3]
date: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
sqlite3 app.db                                                           # 打开库；文件不存在会新建
sqlite3 app.db 'SELECT COUNT(*) FROM sqlite_schema;'                    # 执行一条 SQL 后退出
sqlite3 -header -column app.db 'SELECT 1 AS n;'                         # 带表头的对齐输出
sqlite3 app.db '.tables'                                                 # 列出表
sqlite3 app.db '.schema'                                                 # 打印建表语句
sqlite3 app.db ".backup 'app.bak.db'"                                   # 做一致性备份
```

### 模板
```text
.headers on
.mode box
.tables
.schema <表名>

BEGIN;
UPDATE <表> SET <列> = <值> WHERE id = 1;
ROLLBACK;

.backup app.bak.db
.quit
```

### 流程图
```text
查数据：
   sqlite3 打开 ──> .tables / .schema ──> 带 WHERE 的 SELECT ──> .quit

改数据：
   .backup ──> BEGIN ──> UPDATE/DELETE ──> SELECT 核对 ──> COMMIT 或 ROLLBACK
```

### 注意
```text
库就是一个文件。有进程正在写时，直接 cp 可能拷到半截；用 .backup。
多个写连接会报 SQLITE_BUSY。它适合本地工具和单写多读，不代替服务器数据库。
.import 跟当前 .mode 的分隔符走，版本之间对「表还不存在」的行为不一样。先建表，拿小文件试。
.dump 会把整库打成 SQL。大库又慢又占空间，备份用 .backup。
```
