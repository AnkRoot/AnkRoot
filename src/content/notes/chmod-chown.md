---
title: "chmod 与 chown 权限速查"
abstract: "分开看权限位和属主；递归改之前先确认路径，私钥用 600，目录没有 x 就进不去。"
tags: [chmod, chown]
date: 2026-06-29
category: kb
draft: false
---
### 参数速查
```bash
ls -l file.txt                                                           # 查看权限、属主、属组
stat file.txt                                                            # 查看更详细元数据

chmod 644 file.txt                                                       # rw-r--r--
chmod 600 ~/.ssh/id_ed25519                                              # 私钥常用权限
chmod 755 script.sh                                                      # rwxr-xr-x
chmod +x script.sh                                                       # 给文件增加可执行位
chmod -R 755 dir/                                                        # 递归改目录及文件权限；要谨慎
chmod u=rw,go=r file.txt                                                 # 符号模式设置权限
chmod g+w shared.txt                                                     # 给属组增加写权限

chown ank file.txt                                                       # 修改属主
chown ank:ank file.txt                                                   # 同时修改属主和属组
chown -R www-data:www-data /var/www/site                                 # 递归修改目录属主属组
chgrp developers project.txt                                             # 只修改属组

find . -type d -exec chmod 755 {} \;                                    # 目录设为 755
find . -type f -exec chmod 644 {} \;                                    # 文件设为 644
install -Dm644 app.conf /etc/myapp/app.conf                              # 复制并一次性设置权限
```

### 常见权限
```text
644   普通文本/配置文件常用
600   私钥、敏感凭据文件常用
755   可执行脚本、目录常用
700   仅属主可访问的目录
```

### 流程图
```text
权限不对：
   ls -l / stat ──> 确认是权限位还是属主属组问题 ──> 用 chmod / chown 修正 ──> 再验证访问

目录部署：
   拷贝文件 ──> chown 服务用户 ──> 目录/文件分别设权限 ──> 服务读取验证

批量修复：
   find 区分目录和文件 ──> 分别 chmod ──> 抽样检查关键路径
```

### 注意
```text
`chmod -R` 和 `chown -R` 影响范围很大，执行前先确认路径，避免扫错到系统目录。
目录需要执行位 `x` 才能进入；文件的 `x` 则表示可执行，二者含义不同。
私钥权限过宽常会导致 SSH 拒绝使用，常见修复是 `chmod 600`。
很多 Web/服务问题本质是属主不对，不一定是权限位数字不对。
批量部署文件时，`install -Dm644` 往往比 `cp` 后再 `chmod/chown` 更稳更省步骤。
```

