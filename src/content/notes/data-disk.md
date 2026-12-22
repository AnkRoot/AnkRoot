---
title: "Linux 数据盘挂载速查"
abstract: "把已有数据分区格式化并按 UUID 写入 fstab；先 lsblk 确认设备，条目加上 nofail。"
tags: [data-disk]
date: 2026-06-26
updated: 2026-09-22
category: kb
draft: false
---
### 参数速查
```bash
lsblk -f                                                              # 确认数据盘设备名，别猜
findmnt /                                                             # 看系统根挂在哪块盘上，避免误格式化系统盘
DATA_PART=/dev/sdb1                                                   # 设置目标数据分区；仅示例，实际以 lsblk 为准
blkid "$DATA_PART"                                                    # 查看现有文件系统/UUID；有旧数据就停止
wipefs -n "$DATA_PART"                                                # 只读预览磁盘签名；确认无误再格式化
mkfs.ext4 "$DATA_PART"                                                # 格式化数据分区，危险：清空数据
mkdir -p /data                                                        # 创建挂载点
UUID=$(blkid -s UUID -o value "$DATA_PART")                           # 获取分区 UUID
cp /etc/fstab /etc/fstab.bak.$(date +%F-%H%M)                         # 修改 fstab 前备份
echo "UUID=$UUID /data ext4 defaults,nofail 0 2" | tee -a /etc/fstab   # 持久挂载；盘缺失时不要卡进急救模式
mount -a                                                              # 验证 fstab 并挂载
findmnt /data                                                         # 确认 /data 挂载
df -h /data                                                           # 查看容量
lsblk -f "$DATA_PART"                                                # 再次核对文件系统类型与挂载状态
```

### 流程图
```text
确认设备：
   lsblk -f / findmnt / ──> 确认目标分区不是系统盘 ──> blkid / wipefs -n 复核 ──> 不确定就停止

格式化挂载：
   mkfs.ext4 ──> mkdir -p /data ──> blkid 取 UUID ──> 写入 /etc/fstab ──> mount -a

验证：
   findmnt /data ──> df -h /data ──> 重启后再次确认
```

### 高风险规则
```text
以下命令需要 root。/dev/sdb1 只是示例；云主机可能是 /dev/vdb1、/dev/nvme1n1p1 等，必须先 lsblk -f。
以下假设分区已经存在。整盘还没分区时，先用 parted 或 fdisk 建分区，不要对整块 /dev/sdb 直接 mkfs。
mkfs.ext4 会清空目标分区；先用 `findmnt /`、`blkid`、`wipefs -n` 确认不是系统盘、不是已有数据盘后再执行。
写 /etc/fstab 前先备份，并加上 nofail；错误条目或盘符没出现，都可能让开机进入急救模式。
优先用 UUID 挂载，不要依赖 /dev/sdX 这类可能变化的设备名。
```

