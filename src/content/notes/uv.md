---
title: "uv Python 包管理速查"
abstract: "用 uv 创建环境、锁依赖和跑工具；add 或 sync 会改项目文件，不要再拿 pip 混装同一环境。"
tags: [uv]
date: 2026-06-26
updated: 2026-10-23
category: kb
draft: false
---
### 参数速查
```bash
uv --version                                                         # 查看 uv 版本
curl -LsSf https://astral.sh/uv/install.sh | sh                      # 安装 uv
source "$HOME/.local/bin/env"                                       # 当前 shell 加入 ~/.local/bin（uv 默认安装目录）

uv init my_project                                                   # 初始化新项目
uv init --app my_app                                                 # 初始化应用项目
uv init --lib my_lib                                                 # 初始化库项目
uv venv .venv                                                        # 创建虚拟环境
source .venv/bin/activate                                            # 激活虚拟环境

uv add requests                                                      # 添加运行时依赖；会更新 pyproject.toml / uv.lock
uv add --dev pytest ruff                                             # 添加开发依赖
uv remove requests                                                   # 移除依赖
uv sync                                                              # 按 uv.lock / pyproject.toml 同步环境
uv lock                                                              # 更新锁文件
uv lock --check                                                      # 检查锁文件是否最新

uv run python main.py                                                # 用项目环境运行脚本
uv run -m pytest                                                     # 运行模块
uv run --with httpx python script.py                                 # 临时附加依赖运行

uv pip install -r requirements.txt                                   # 兼容 pip 方式安装依赖
uv pip sync requirements.txt                                         # 按 requirements.txt 精确同步环境
uv pip freeze                                                        # 导出当前环境依赖
uv pip list                                                          # 查看当前环境已安装包

uv python list                                                       # 查看可用/已安装 Python
uv python install 3.12                                               # 安装指定 Python 版本
uv python pin 3.12                                                   # 写入 .python-version 固定版本
uv python find                                                       # 查找当前可用 Python
uv python update-shell                                               # 确保 Python 路径已加入 PATH

uv tool install ruff                                                 # 全局安装命令行工具
uv tool list                                                         # 查看已安装工具
uv tool upgrade --all                                                # 升级全部工具
uv tool uninstall ruff                                               # 卸载工具
uvx ruff check .                                                     # 一次性运行工具，不常驻安装
```

### 流程图
```text
新项目：
   uv init ──> uv python pin 3.12 ──> uv add <deps> ──> uv sync ──> uv run

已有项目：
   git clone ──> 进入目录 ──> uv sync ──> uv run / uv run -m pytest

兼容旧项目：
   requirements.txt ──> uv pip install/sync ──> uv pip freeze / list

工具使用：
   临时执行 ──> uvx <tool>
   常驻工具 ──> uv tool install <tool> ──> uv tool upgrade --all
```

### 高风险规则
```text
uv add/remove/sync/lock 会修改 pyproject.toml、uv.lock 或虚拟环境；提交前先看 diff。
同一项目优先统一用 uv 管理；不要混用 pip 手改环境后又假设 uv.lock 仍准确。
uv pip 面向传统 requirements 工作流；uv add/sync/lock 面向 pyproject.toml 工作流。
切换 Python 版本后建议重新 uv sync；避免解释器版本与锁文件/虚拟环境不一致。
```

