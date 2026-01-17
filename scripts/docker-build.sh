#!/bin/bash
# ============================================
# Docker 构建脚本
# ============================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 镜像名称和标签
IMAGE_NAME="complaint-drama"
IMAGE_TAG="${1:-latest}"

echo -e "${GREEN}🐳 开始构建 Docker 镜像...${NC}"
echo "镜像名称: ${IMAGE_NAME}:${IMAGE_TAG}"
echo ""

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker 未安装，请先安装 Docker${NC}"
    exit 1
fi

# 检查 .env 文件
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env 文件不存在${NC}"
    echo "请复制 .env.template 并配置:"
    echo "  cp .env.template .env"
    echo "  # 编辑 .env 填写腾讯云密钥"
    exit 1
fi

# 构建镜像
echo -e "${GREEN}📦 构建镜像中...${NC}"
docker build -t ${IMAGE_NAME}:${IMAGE_TAG} .

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ 镜像构建成功！${NC}"
    echo ""
    echo "镜像信息:"
    docker images ${IMAGE_NAME}:${IMAGE_TAG}
    echo ""
    echo "运行容器:"
    echo -e "  ${YELLOW}docker-compose up -d${NC}"
    echo ""
    echo "或手动运行:"
    echo -e "  ${YELLOW}docker run -d -p 3000:3000 --env-file .env ${IMAGE_NAME}:${IMAGE_TAG}${NC}"
else
    echo -e "${RED}❌ 镜像构建失败${NC}"
    exit 1
fi
