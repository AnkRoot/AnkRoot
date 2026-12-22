---
title: "Rust 安装与配置"
abstract: "统一使用 stable、mold 和 sccache；共享编译缓存，各项目保留独立 target。"
tags: [rust, rustup, cargo, sccache, mold]
date: 2026-12-14
category: kb
draft: false
---

## 安装与更新

```bash
sudo pacman -S --needed rustup clang mold sccache
rustup set profile minimal
rustup toolchain install stable --component rustfmt --component clippy --component rust-src
rustup default stable
```

更新：`rustup update stable`。工具链需主动更新；更新后会生成新的 sccache 缓存键。[rustup](https://rust-lang.github.io/rustup/basics.html) · [缓存键实现](https://github.com/mozilla/sccache/blob/v0.18.0/src/compiler/rust.rs)

项目工具链文件、目录 override 和 `RUSTUP_TOOLCHAIN` 均可覆盖全局默认。[优先级](https://rust-lang.github.io/rustup/overrides.html)

## 全局配置

创建目录：`mkdir -p ~/.cargo`。完整的 `~/.cargo/config.toml`：

```toml
[build]
rustc-wrapper = "sccache" # RUSTC_WRAPPER 可覆盖

[target.x86_64-unknown-linux-gnu]
linker = "clang"
rustflags = ["-C", "link-arg=-fuse-ld=mold"] # RUSTFLAGS 可覆盖

[profile.dev]
# opt-level = 1 # 可选：提高运行速度但延长编译；按项目基准测试后启用

debug = "line-tables-only" # 保留文件名/行号，便于回溯；不含变量信息

[profile.release]
# lto = "thin" # 可选：接近 fat LTO 但构建更快；按项目基准测试后启用
# codegen-units = 1 # 可选：可能改善代码但降低并行度；按项目基准测试后启用
# panic = "abort" # 错误处理策略；仅项目必须让 panic 终止进程时启用
debug = "line-tables-only" # 同上，用于发布版崩溃定位

[env]
SCCACHE_CACHE_SIZE = "100G" # 本机约 437 GiB 可用；默认上限 10G 且不预分配
```

`incremental` 未固定，跟随 Cargo 默认策略（当前 dev 开启、release 关闭）；release 的 `strip` 也未在全局固定，跟随 Cargo 默认值或项目 profile。sccache 不缓存 Rust 增量编译调用，但可复用普通依赖的非增量结果。注释项需在具体项目基准测试后写入该项目 profile；全局 profile 影响所有项目并覆盖 `Cargo.toml`，`panic = "abort"` 不应全局启用。

缓存命中取决于依赖版本、features、工具链和编译参数。同一 `CARGO_HOME` 下 registry 源码路径一致，项目目录不同也可命中；路径依赖仍受源码路径变化影响。

缓存上限变更后，若 sccache 服务正在运行，执行 `sccache --stop-server`；构建后用 `sccache --show-stats` 查看命中率和占用。Cargo 显示 `Compiling` 也可能是 sccache 返回了缓存结果。缓存目录默认是 `~/.cache/sccache`。[本地缓存](https://github.com/mozilla/sccache/blob/v0.18.0/docs/Local.md)

全局配置优先级低于更近的项目 `.cargo/config.toml`；环境变量和 `--config` 也可覆盖对应设置。[Cargo 配置](https://doc.rust-lang.org/cargo/reference/config.html) · [profiles](https://doc.rust-lang.org/cargo/reference/profiles.html)
