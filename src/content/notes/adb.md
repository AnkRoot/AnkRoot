---
title: "ADB 常用命令"
abstract: "设备连接、安装卸载、端口转发和 logcat；多设备用 -s，root 相关命令取决于设备是否开放。"
tags: [adb]
date: 2026-06-26
category: kb
draft: false
---
### 参数速查
```bash
adb devices                                      # 列出设备/模拟器
adb devices -l                                   # 列出详细设备信息
adb start-server                                 # 启动 ADB server
adb kill-server                                  # 关闭 ADB server
adb get-state                                    # 查看连接状态：device/offline/unauthorized
adb get-serialno                                 # 查看设备序列号
adb wait-for-device                              # 脚本中等待设备就绪
adb -s <serial> <command>                        # 多设备时指定目标设备

adb tcpip 5555                                   # USB 下开启 Wi-Fi 调试端口
adb connect <ip>:5555                            # 通过 Wi-Fi 连接设备
adb disconnect <ip>:5555                         # 断开指定 Wi-Fi 设备
adb forward tcp:8080 tcp:80                      # PC:8080 -> 设备:80
adb forward --remove tcp:8080                    # 删除指定端口转发
adb forward --remove-all                         # 删除所有端口转发

adb install app.apk                              # 安装 APK
adb install -r app.apk                           # 覆盖安装并保留数据
adb install -g app.apk                           # 安装并授予运行时权限
adb uninstall <package>                          # 卸载应用
adb shell pm list packages                       # 列出包名
adb shell pm list packages -3                    # 只列第三方应用
adb shell pm path <package>                      # 查看 APK 路径
adb shell pm clear <package>                     # 清除应用数据和缓存

adb push <local> <remote>                        # 电脑 -> 设备
adb pull <remote> <local>                        # 设备 -> 电脑
adb shell                                        # 进入设备 shell
adb shell screencap -p /sdcard/screen.png        # 截图
adb shell screenrecord /sdcard/video.mp4         # 录屏，Ctrl+C 停止
adb shell input tap <x> <y>                      # 模拟点击
adb shell input swipe <x1> <y1> <x2> <y2> 500    # 模拟滑动
adb shell input text hello_world                 # 输入文本
adb shell input keyevent 3                       # HOME；4 BACK；26 POWER；66 ENTER

adb logcat                                       # 查看实时日志
adb logcat -c                                    # 清空日志缓冲区
adb logcat -d                                    # 导出日志并退出
adb logcat -s <tag>                              # 只看指定 tag
adb logcat '*:E'                                 # 只看错误日志
adb logcat -v time | grep <keyword>              # Linux/macOS 过滤日志
adb logcat -v time | findstr <keyword>           # Windows 过滤日志

adb shell dumpsys activity top                   # 当前前台 Activity
adb shell dumpsys battery                        # 电池状态
adb shell dumpsys meminfo <package>              # 应用内存
adb shell dumpsys cpuinfo                        # CPU 使用
adb shell dumpsys package <package>              # 包详情/权限/组件
adb shell dumpsys gfxinfo <package>              # UI 渲染性能
adb shell getprop ro.build.version.sdk           # Android SDK 版本
adb shell getprop ro.product.model               # 设备型号
adb shell settings get global <name>             # 读取系统设置
adb shell settings put global <name> <value>     # 修改系统设置

adb shell am start -n <package>/<activity>       # 启动 Activity
adb shell am force-stop <package>                # 强制停止应用
adb shell am broadcast -a <action>               # 发送广播
adb reboot                                       # 正常重启
adb reboot bootloader                            # 重启到 Bootloader
adb reboot recovery                              # 重启到 Recovery
adb root                                         # 以 root 重启 adbd，设备需支持
adb remount                                      # 重新挂载 system 为可写，设备需 root
```

### 流程图
```text
连接排查：
   adb devices ──> unauthorized 去手机授权 ──> offline 重启 server/拔插 ──> device 可操作

Wi-Fi 调试：
   USB 连接 ──> adb tcpip 5555 ──> adb connect <ip>:5555 ──> adb devices

端口转发：
   PC:8080 ──adb forward──> Android 设备:80

调试定位：
   logcat 看日志 ──> dumpsys 看系统服务 ──> getprop/settings 看系统属性和设置

root 文件导出：
   私有目录文件 ──su/cp 到 /sdcard──> adb pull 到电脑 ──> 删除 /sdcard 临时文件
```

