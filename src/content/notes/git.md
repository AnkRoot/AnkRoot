---
title: "Git 常用操作速查"
abstract: "提交、分支、同步和撤销；私有分支才 rebase 或 reset --hard，已经推送的历史用 revert。"
tags: [git]
date: 2026-06-26
updated: 2026-10-23
category: kb
draft: false
---
### 参数速查
```bash
git config --global user.name "你的名字"              # 设置全局用户名
git config --global user.email "你的邮箱"             # 设置全局邮箱
git config --global color.ui true                     # 启用颜色高亮
git config --list                                     # 查看全部配置
git init                                              # 初始化新仓库

git status                                            # 查看工作区/暂存区状态
git diff                                              # 审查工作区未暂存修改
git add <文件名>                                      # 添加指定文件到暂存区
git add .                                             # 添加当前目录全部修改到暂存区
git diff --cached                                     # 审查已暂存但未提交修改
git commit -m "feat: 新增用户注册功能"                 # Conventional Commits；本仓库写成 feat(content):…

git switch -c <新分支名>                              # 创建并切换分支
git branch -av                                        # 查看本地和远程分支
git merge <要合并过来的分支名>                         # 合并指定分支到当前分支
git branch -d <分支名>                                # 删除本地分支；-D 强制删除
git stash                                             # 暂存当前工作区+暂存区修改
git stash pop                                         # 应用最近一次 stash 并从栈中删除
git stash list                                        # 查看 stash 列表
git rebase main                                       # 以 main 为新基底线性化当前分支；不要用于公共分支

git log --graph --oneline --all                       # 图形化查看日志
git log --author="作者名"                             # 查看指定作者提交
git cherry-pick <提交哈希>                            # 将指定提交应用到当前分支
git reset --soft <版本>                               # 只移动分支指针，保留暂存区和工作区
git reset --mixed <版本>                              # 移动指针并重置暂存区，默认模式
git reset --hard <版本>                               # 危险：重置暂存区和工作区

git clone <仓库URL>                                   # 克隆远程仓库
git remote -v                                         # 查看远程仓库信息
git remote set-url origin <新URL>                     # 修改远程仓库 URL
git remote rm origin                                  # 删除远程仓库别名
git fetch origin                                      # 只下载远程变更，不自动合并
git pull origin main                                  # fetch + merge origin/main
git push origin <分支名>                              # 推送本地提交到远程分支

git tag                                               # 查看所有标签
git tag <v1.0.0>                                      # 创建轻量标签
git tag -a <v1.0.0> -m "版本描述"                    # 创建附注标签，推荐
git push origin <v1.0.0>                              # 推送单个标签
git push origin --tags                                # 推送所有标签

git restore <文件名>                                  # 撤销工作区修改
git restore --staged <文件名>                         # 从暂存区撤出，保留工作区修改
git revert <提交哈希>                                 # 生成反向提交，安全撤销公共历史
```

### 流程图
```text
提交闭环：
   工作区 ──git diff──> git add ──> 暂存区 ──git diff --cached──> git commit ──> 本地仓库 ──git push──> 远程仓库

远程同步：
   git fetch ──> 只下载远程引用 ──> 手动 merge/rebase
   git pull  ──> fetch + merge ──> 直接更新当前分支

撤销选择：
   工作区误改 ──> git restore <文件>
   已暂存误改 ──> git restore --staged <文件>
   私有历史回退 ──> git reset --soft|--mixed|--hard <版本>
   公共历史撤销 ──> git revert <提交>

分支规则：
   私有分支可 rebase；已推送公共分支不要 rebase / reset --hard。
```

