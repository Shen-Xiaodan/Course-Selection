#!/bin/bash

# 快速部署脚本 - 部署到 GitHub Pages

echo "================================================"
echo "课程选择系统 - GitHub Pages 部署脚本"
echo "================================================"
echo ""

# 检查是否在项目根目录
if [ ! -d "frontend" ]; then
    echo "❌ 错误：请在项目根目录运行此脚本"
    exit 1
fi

# 进入前端目录
cd frontend

echo "📦 安装依赖..."
npm install

echo ""
echo "🔧 配置检查..."
echo "请确认以下配置："
echo "1. 仓库名称正确（vite.config.js 中的 base）"
echo "2. GitHub Pages 已启用"
echo ""
read -p "配置是否正确？(y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ 已取消部署"
    exit 1
fi

echo ""
echo "🏗️  构建项目..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ 构建失败"
    exit 1
fi

echo ""
echo "📤 部署到 GitHub Pages..."
npm run deploy

if [ $? -eq 0 ]; then
    echo ""
    echo "================================================"
    echo "✅ 部署成功！"
    echo "================================================"
    echo ""
    echo "📝 后续步骤："
    echo "1. 访问 GitHub 仓库 Settings → Pages"
    echo "2. 确认 Source 设置为 'gh-pages' 分支"
    echo "3. 等待几分钟让 GitHub Pages 生效"
    echo "4. 访问你的网站："
    echo "   https://你的用户名.github.io/course_selection_123090487/"
    echo ""
    echo "📱 默认账号："
    echo "   管理员 - 用户名: admin, 密码: admin123"
    echo "   学生 - 需要先注册"
    echo ""
else
    echo "❌ 部署失败"
    echo "请检查："
    echo "1. gh-pages 包是否已安装"
    echo "2. Git 仓库是否已配置"
    echo "3. 网络连接是否正常"
    exit 1
fi
