#!/bin/bash

# API 测试脚本

echo "=========================================="
echo "Course Selection System - API Test"
echo "=========================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 测试函数
test_api() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4
    
    echo "测试: $description"
    echo "  请求: $method $endpoint"
    
    if [ -z "$data" ]; then
        response=$(curl -s -X $method "http://localhost:8080/api/v1$endpoint" \
            -H "Content-Type: application/json")
    else
        echo "  数据: $data"
        response=$(curl -s -X $method "http://localhost:8080/api/v1$endpoint" \
            -H "Content-Type: application/json" \
            -d "$data")
    fi
    
    echo "  响应: $response"
    
    if echo "$response" | grep -q "error\|failed"; then
        echo -e "  ${RED}✗ 失败${NC}"
    else
        echo -e "  ${GREEN}✓ 成功${NC}"
    fi
    echo ""
}

# 检查后端是否运行
echo "1. 检查后端服务..."
if ! curl -s http://localhost:8080/api/v1/courses > /dev/null 2>&1; then
    echo -e "${RED}✗ 后端服务未运行${NC}"
    echo "  请先运行: cd backend && bash run.sh"
    exit 1
fi
echo -e "${GREEN}✓ 后端服务正在运行${NC}"
echo ""

# 测试各个 API 端点
echo "2. 测试 API 端点..."
echo ""

# 获取所有课程
test_api "GET" "/courses" "" "获取所有课程"

# 学生登录
test_api "POST" "/student_login" \
    '{"student_id":"sxd","password":"123"}' \
    "学生登录"

# 管理员登录
test_api "POST" "/admin_login" \
    '{"admin_id":"sxd","username":"admin","password":"123"}' \
    "管理员登录"

# 学生注册
test_api "POST" "/signup" \
    '{"student_id":"test001","username":"testuser","contact":"123456","password":"test123"}' \
    "学生注册"

echo "=========================================="
echo "测试完成！"
echo "=========================================="
echo ""
echo "访问应用: http://localhost:3000"

