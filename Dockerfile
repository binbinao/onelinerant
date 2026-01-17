# ============================================
# 一句话吐槽生成小短剧 - Docker 镜像
# ============================================

# 阶段1: 构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

# 安装构建依赖
COPY package*.json ./
RUN npm ci --only=production=false

# 复制源代码并构建
COPY tsconfig.json ./
COPY src/ ./src/

RUN npm run build

# ============================================
# 阶段2: 生产镜像
FROM node:20-alpine AS production

WORKDIR /app

# 安装 FFmpeg 和 OpenH264
RUN apk add --no-cache \
    ffmpeg \
    curl \
    && mkdir -p /usr/lib \
    && curl -sL http://ciscobinary.openh264.org/libopenh264-2.4.1-linux64.7.so.bz2 | bunzip2 > /usr/lib/libopenh264.so.7 2>/dev/null || true

# 设置 LD_LIBRARY_PATH
ENV LD_LIBRARY_PATH=/usr/lib:$LD_LIBRARY_PATH

# 复制 package.json 并安装生产依赖
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# 从构建阶段复制编译后的代码
COPY --from=builder /app/dist ./dist

# 复制前端静态文件
COPY public/ ./public/

# 创建输出目录
RUN mkdir -p /app/output /app/temp

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3000

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# 启动应用
CMD ["node", "dist/index.js"]
