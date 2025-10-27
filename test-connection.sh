#!/bin/bash

# 前后端连接测试脚本

echo "=========================================="
echo "Course Selection System - Connection Test"
echo "=========================================="
echo ""

# 检查后端是否运行
echo "1. 检查后端服务 (http://localhost:8080)..."
if curl -s http://localhost:8080/api/v1/signup -X OPTIONS > /dev/null 2>&1; then
    echo "✓ 后端服务正在运行"
else
    echo "✗ 后端服务未运行或无法访问"
    echo "  请运行: cd backend && java java_backend"
    exit 1
fi

echo ""

# 检查前端是否运行
echo "2. 检查前端服务 (http://localhost:3000)..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✓ 前端服务正在运行"
else
    echo "✗ 前端服务未运行或无法访问"
    echo "  请运行: cd frontend && npm run dev"
    exit 1
fi

echo ""

# 测试学生登录 API
echo "3. 测试学生登录 API..."
RESPONSE=$(curl -s -X POST http://localhost:8080/api/v1/student_login \
  -H "Content-Type: application/json" \
  -d '{"student_id":"sxd","password":"123"}')

if echo "$RESPONSE" | grep -q "success"; then
    echo "✓ 学生登录 API 正常"
    echo "  响应: $RESPONSE"
else
    echo "✗ 学生登录 API 失败"
    echo "  响应: $RESPONSE"
fi

echo ""

# 测试管理员登录 API
echo "4. 测试管理员登录 API..."
RESPONSE=$(curl -s -X POST http://localhost:8080/api/v1/admin_login \
  -H "Content-Type: application/json" \
  -d '{"admin_id":"sxd","username":"admin","password":"123"}')

if echo "$RESPONSE" | grep -q "success"; then
    echo "✓ 管理员登录 API 正常"
    echo "  响应: $RESPONSE"
else
    echo "✗ 管理员登录 API 失败"
    echo "  响应: $RESPONSE"
fi

echo ""
echo "=========================================="
echo "测试完成！"
echo "=========================================="
echo ""
echo "访问应用: http://localhost:3000"

