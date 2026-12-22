---
title: "Docker 从入门到常用命令"
abstract: "先分清镜像、容器和数据卷，再用 run、日志、挂载、Dockerfile 和 Compose 管理容器；prune 会删资源。"
tags: [docker]
date: 2026-06-26
updated: 2026-12-03
category: kb
draft: false
---
### 先记住
```text
Docker 解决的问题：
   把应用、运行环境、依赖、启动命令打包到一起，换一台机器也能用相同方式运行。

三个核心对象：
   镜像 image      ── 应用运行模板，像“安装包”
   容器 container  ── 镜像运行起来后的进程，像“正在运行的软件”
   数据卷 volume   ── 独立保存数据，避免容器删除后数据丢失

最小学习顺序：
   先会运行镜像 ──> 再会看日志/进容器 ──> 再会挂载目录/映射端口 ──> 最后学 Dockerfile 和 Compose
```

### 第一个例子
```bash
docker run --name hello-nginx -d -p 8080:80 nginx    # 启动网页服务
docker ps                                           # 确认容器正在运行
docker logs hello-nginx                             # 查看启动日志
curl http://localhost:8080                          # 测试访问；浏览器也可打开
docker stop hello-nginx                             # 停止容器
docker rm hello-nginx                               # 删除容器
```

### 参数速查
```bash
# 安装与检查
apt update && apt install -y docker.io docker-compose-v2 && systemctl enable --now docker      # Debian/Ubuntu 示例；包名也可能是 docker-compose-plugin
docker version                                      # 查看 Docker 客户端/服务端版本
docker compose version                              # 确认 Compose v2 子命令可用
docker info                                         # 查看 Docker 当前环境信息

# 镜像
docker login                                        # 登录镜像仓库
docker logout                                       # 退出镜像仓库
docker search <镜像名>                              # 搜索镜像
docker pull <镜像名>:<标签>                         # 拉取镜像；不写标签默认 latest
docker images                                       # 查看本地镜像
docker rmi <镜像ID或名称>                           # 删除镜像；被容器使用时需先删容器
docker build -t <镜像名>:<标签> .                   # 使用当前目录 Dockerfile 构建镜像
docker tag <源镜像> <仓库>/<镜像名>:<标签>           # 给镜像打仓库标签
docker push <仓库>/<镜像名>:<标签>                  # 推送镜像到仓库

# 容器
docker run --name <容器名> -d <镜像>                # 后台运行容器
docker run --rm -it <镜像> sh                       # 临时交互容器；退出后自动删除
docker ps                                           # 查看运行中的容器
docker ps -a                                        # 查看全部容器
docker logs -f <容器名或ID>                         # 实时查看容器日志
docker exec -it <容器名或ID> sh                     # 进入运行中的容器
docker inspect <容器名或ID>                         # 查看容器详细信息
docker start <容器名或ID>                           # 启动已停止容器
docker stop <容器名或ID>                            # 停止容器
docker restart <容器名或ID>                         # 重启容器
docker rm <容器名或ID>                              # 删除已停止容器
docker cp <容器>:<路径> <本地路径>                  # 从容器复制文件到本地
docker cp <本地路径> <容器>:<路径>                  # 从本地复制文件到容器

# 端口、目录与文件
docker run -p <宿主端口>:<容器端口> <镜像>           # 端口映射；左宿主右容器
docker run -v <宿主路径>:<容器路径> <镜像>           # 目录挂载；用于持久化或配置注入
docker run --name web2 -d -p 8081:80 nginx          # 端口不能冲突；换成 8081
docker run --name demo -v "$PWD":/app -w /app -it ubuntu bash # 挂载当前目录到容器 /app
docker cp web:/etc/nginx/nginx.conf ./nginx.conf    # 从容器复制文件到本地
docker cp ./nginx.conf web:/etc/nginx/nginx.conf    # 从本地复制文件到容器

# 网络与数据卷
docker network ls                                   # 查看网络
docker network create <网络名>                      # 创建自定义网络
docker volume ls                                    # 查看数据卷
docker volume create <卷名>                         # 创建数据卷
docker volume inspect <卷名>                        # 查看数据卷详情

# Compose
docker compose up -d                                # 后台启动 Compose 服务
docker compose down                                 # 停止并删除 Compose 创建的容器/网络
docker compose ps                                   # 查看 Compose 服务状态
docker compose logs -f                              # 实时查看 Compose 日志
docker compose exec <服务名> sh                     # 进入 Compose 服务容器
docker compose pull                                 # 拉取 Compose 中声明的镜像
docker compose build --no-cache                     # 不使用缓存重新构建镜像

# 查看和清理
docker system df                                    # 查看 Docker 占用空间
docker system prune                                 # 清理未使用容器/网络/悬空镜像/构建缓存
docker image prune -a                               # 清理全部未被容器使用的镜像
docker volume prune                                 # 清理未被使用的数据卷
```

### Dockerfile 入门
```dockerfile
FROM nginx:alpine
COPY ./index.html /usr/share/nginx/html/index.html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
echo '<h1>Hello Docker</h1>' > index.html            # 准备网页文件
docker build -t my-nginx:1.0 .                       # 根据 Dockerfile 构建镜像
docker run --name my-web -d -p 8080:80 my-nginx:1.0  # 运行自制镜像
docker stop my-web && docker rm my-web               # 停止并删除容器
```

通用模板：
```dockerfile
FROM <基础镜像>
WORKDIR /app
COPY . .
RUN <构建命令>
EXPOSE <端口>
CMD ["<启动命令>"]
```

### Compose 入门
```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
```

```bash
docker compose up -d                                # 后台启动 docker-compose.yml 里的服务
docker compose ps                                   # 查看服务状态
docker compose logs -f                              # 实时查看日志
docker compose down                                 # 停止并删除 Compose 创建的容器/网络
```

### 流程图
```text
理解对象：
   镜像 image ──docker run──> 容器 container ──端口映射/目录挂载──> 对外提供服务

第一次运行：
   docker pull ──> docker run -d -p 宿主端口:容器端口 ──> docker ps ──> 浏览器/curl 测试

排查问题：
   容器没起来 ──> docker ps -a ──> docker logs <容器> ──> docker inspect <容器>
   服务打不开 ──> 检查端口映射 ──> 检查容器内服务是否监听 0.0.0.0

构建本地镜像：
   Dockerfile ──> docker build -t <镜像>:<标签> . ──> docker run 验证 ──> docker tag ──> docker push

清理资源：
   stop 容器 ──> rm 容器 ──> rmi 镜像 ──> prune 清理未使用资源
```

### 易混点
```text
镜像不是容器；镜像是模板，容器是运行实例。
删除容器不一定删除镜像；删除镜像也不一定删除数据卷。
-p 8080:80 表示宿主机 8080 端口转发到容器 80 端口。
-v 宿主路径:容器路径表示把本机目录挂进容器。
容器内 localhost 指容器自己，不是宿主机。
容器适合无状态运行；数据库等重要数据必须挂载 volume 或宿主目录。
容器内服务通常要监听 0.0.0.0，宿主机才能通过端口映射访问。
```

### 注意
```text
latest 标签不稳定；学习可以使用，脚本和正式环境优先固定具体版本标签。
容器删除不等于数据卷删除；重要数据使用 volume 或 bind mount 持久化。
docker system prune、image prune -a 和 volume prune 会删除资源，执行前先确认影响范围。
```
