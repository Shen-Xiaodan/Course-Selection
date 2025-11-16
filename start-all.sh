#!/bin/bash

# 一键启动前后端脚本

echo "=========================================="
echo "Course Selection System - Startup Script"
echo "=========================================="
echo ""

# 获取脚本所在目录
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# 启动后端
echo "1. 启动后端服务..."
cd "$SCRIPT_DIR/backend"

# 检查是否已编译
if [ ! -f "java_backend.class" ]; then
    echo "   编译 Java 代码..."
    javac -cp mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar java_backend.java
    echo "   ✓ 编译成功"
    if [ $? -ne 0 ]; then
        echo "✗ 编译失败"
        exit 1
    fi
fi

echo "   启动 Java 服务器..."
java -cp ".:mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" java_backend &
BACKEND_PID=$!
echo "✓ 后端服务已启动 (PID: $BACKEND_PID)"

# 等待后端启动
sleep 2

# 启动前端
echo ""
echo "2. 启动前端服务..."
cd "$SCRIPT_DIR/frontend"

# 检查依赖
if [ ! -d "node_modules" ]; then
    echo "   安装依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo "✗ 依赖安装失败"
        kill $BACKEND_PID
        exit 1
    fi
fi

echo "   启动 Vite 开发服务器..."
npm run dev &
FRONTEND_PID=$!
echo "✓ 前端服务已启动 (PID: $FRONTEND_PID)"

echo ""
echo "=========================================="
echo "✓ 所有服务已启动！"
echo "=========================================="
echo ""
echo "后端服务: http://localhost:8080"
echo "前端应用: http://localhost:3000"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo ""

# 等待用户中断
trap "kill $BACKEND_PID $FRONTEND_PID; echo '已停止所有服务'; exit 0" SIGINT

wait

