---
title: "MySQL 速查"
abstract: "库表、索引、事务和账号；更新或删除前用同一 WHERE 先 SELECT，金额用 DECIMAL。"
tags: [mysql]
date: 2026-06-26
updated: 2026-10-23
category: kb
draft: false
---
### 参数速查
```powershell
net start mysql80                                      # Windows 启动服务；服务名可能是 mysql / mysql57 / mysql80
net stop mysql80                                       # Windows 停止 MySQL 服务
services.msc                                           # Windows 图形化查看服务
```

```bash
mysql -u root -p                                       # 本地登录，回车后输入密码
mysql -h 192.168.1.100 -P 3306 -u username -p          # 远程登录：-h 主机，-P 端口，-u 用户
mysqldump -u username -p db_name > backup.sql          # 备份单个数据库
mysqldump -u username -p --all-databases > all.sql     # 备份所有数据库
mysql -u username -p db_name < backup.sql              # 直接恢复到指定数据库
```

```sql
exit;                                                  -- 退出 MySQL；也可用 quit 或 \q
CREATE DATABASE db_name CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; -- 创建数据库，统一 utf8mb4
SHOW DATABASES;                                        -- 查看数据库
SHOW CREATE DATABASE db_name;                          -- 查看建库语句
ALTER DATABASE db_name CHARACTER SET utf8mb4;          -- 修改数据库字符集
DROP DATABASE IF EXISTS db_name;                       -- 删除数据库，危险
USE db_name;                                           -- 切换数据库

CREATE TABLE user_orders (id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '订单ID', user_id INT UNSIGNED NOT NULL COMMENT '用户ID', order_no VARCHAR(50) NOT NULL COMMENT '订单号', amount DECIMAL(10,2) NOT NULL COMMENT '金额', status TINYINT NOT NULL DEFAULT 0 COMMENT '状态', created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间', updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间', PRIMARY KEY (id), UNIQUE KEY uk_order_no (order_no), KEY idx_user_id (user_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户订单表'; -- 建表模板
ALTER TABLE t_name ADD COLUMN new_col INT NOT NULL DEFAULT 0 AFTER existing_col; -- 加字段，大表谨慎
ALTER TABLE t_name DROP COLUMN col_name;                -- 删字段，危险
ALTER TABLE t_name MODIFY col_name VARCHAR(200);        -- 改类型，大表谨慎
ALTER TABLE t_name CHANGE old_name new_name BIGINT;     -- 改名并改类型
ALTER TABLE t_name ADD INDEX idx_name (col);            -- 添加索引
DROP INDEX idx_name ON t_name;                          -- 删除索引
DROP TABLE IF EXISTS t_name;                            -- 删除表，危险
TRUNCATE TABLE t_name;                                  -- 清空表，无法按行回滚

INSERT INTO t_name (col1, col2) VALUES (val1, val2);    -- 插入一行
INSERT INTO t_name (col1, col2) VALUES (v1, v2), (v3, v4); -- 批量插入
INSERT INTO t_name (id, col) VALUES (1, 'val') ON DUPLICATE KEY UPDATE col = 'val'; -- 存在则更新
SELECT * FROM t_name WHERE id = 1;                      -- UPDATE/DELETE 前用同一 WHERE 先确认范围
UPDATE t_name SET col1 = val1 WHERE id = 1;             -- 更新，必须带 WHERE
DELETE FROM t_name WHERE created_at < '2020-01-01';     -- 删除，必须先 SELECT 确认范围
UPDATE users SET is_deleted = 1 WHERE id = 1;           -- 软删除，核心业务数据优先

SELECT col, COUNT(*) FROM t_name WHERE status = 1 GROUP BY col HAVING COUNT(*) > 1 ORDER BY col LIMIT 10; -- 查询模板
EXPLAIN SELECT * FROM t_name WHERE user_id = 1;         -- 分析执行计划
SELECT * FROM a INNER JOIN b ON a.id = b.a_id;          -- INNER JOIN 交集
SELECT * FROM a LEFT JOIN b ON a.id = b.a_id;           -- LEFT JOIN 左表全部 + 交集
WITH cte AS (SELECT * FROM t_name) SELECT * FROM cte;   -- MySQL 8 CTE，提升复杂查询可读性
SELECT ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at) AS rn FROM t_name; -- MySQL 8 窗口函数

START TRANSACTION;                                     -- 开启事务
COMMIT;                                                -- 提交事务
ROLLBACK;                                              -- 回滚事务
CREATE USER 'username'@'host' IDENTIFIED BY 'password'; -- 创建用户，host 可为 IP 或 %
ALTER USER 'username'@'host' IDENTIFIED BY 'new_password'; -- 修改密码
DROP USER 'username'@'host';                           -- 删除用户
GRANT SELECT, INSERT ON db_name.t_name TO 'user'@'host'; -- 授权，遵守最小权限
REVOKE INSERT ON db_name.t_name FROM 'user'@'host';     -- 撤销权限
SHOW GRANTS FOR 'user'@'host';                         -- 查看权限
```

### 流程图
```text
备份恢复：
   mysqldump 导出 ──> 新库恢复演练 ──> 验证数据可用；没恢复演练的备份等于没有备份

写入安全：
   SELECT 同一 WHERE 确认范围 ──> START TRANSACTION ──> UPDATE/DELETE ──> 验证结果 ──> COMMIT 或 ROLLBACK

SQL 执行顺序：
   FROM ──> JOIN ──> WHERE ──> GROUP BY ──> HAVING ──> SELECT ──> DISTINCT ──> ORDER BY ──> LIMIT

索引优化：
   慢查询 ──> EXPLAIN ──> WHERE/JOIN/ORDER BY 高频列 ──> 建索引 ──> 再 EXPLAIN 验证

权限治理：
   CREATE USER ──> GRANT 最小权限 ──> SHOW GRANTS 校验；应用用户不要用 root
```

### 类型速记
```text
TINYINT：状态/标志/类型；几种状态别用 INT 浪费空间。
INT：普通 ID 和计数；够用优先，不要无脑 BIGINT。
BIGINT：海量表 ID/流水号；索引更大，占更多内存。
VARCHAR(M)：常规字符串；M 是上限，设置要合理。
TEXT：长文本；复杂 ORDER BY/GROUP BY 容易拖慢。
DATETIME：按字面存储；也支持 DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP。
TIMESTAMP：按 UTC 存储，显示随会话时区变化；上限是 2038-01-19，不要因为它能自动更新就优先选用。
DECIMAL(M,D)：金额；不要用 FLOAT/DOUBLE 存钱。
```

### 铁律
```text
命名只用小写字母_下划线；默认 NOT NULL；字段写 COMMENT；字符集统一 utf8mb4。
大表 ALTER 可能锁表；百万级以上先考虑 pt-online-schema-change / gh-ost 或低峰操作。
FOREIGN KEY 的 ON DELETE CASCADE 是双刃剑；核心业务删除优先软删除。
```

