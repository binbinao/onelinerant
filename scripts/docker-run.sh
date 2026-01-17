#!/bin/bash
# ============================================
# Docker 运行脚本
# ============================================

set -e

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# 检查 .env 文件
if [ ! -f ".env" ]; then
    echo -e "${RED}❌ .env 文件不存在${NC}"
    echo "请先配置环境变量:"
    echo "  cp .env.template .env"
    exit 1
fi

echo -e "${GREEN}🚀 启动容器...${NC}"

# 使用 docker-compose 启动
if command -v docker-compose &> /dev/null; then
    docker-compose up -d
elif docker compose version &> /dev/null; then
    docker compose up -d
else
    echo -e "${YELLOW}docker-compose 未安装，使用 docker run${NC}"
    docker run -d \
        --name complaint-drama-app \
        -p 3000:3000 \
        --env-file .env \
        -v $(pwd)/output:/app/output \
        --restart unless-stopped \
        complaint-drama:latest
fi

echo ""
echo -e "${GREEN}✅ 容器已启动！${NC}"
echo ""
echo "访问地址: http://localhost:3000"
echo ""
echo "查看日志:"
echo -e "  ${YELLOW}docker logs -f complaint-drama-app${NC}"
echo ""
echo "停止容器:"
echo -e "  ${YELLOW}docker-compose down${NC}"
