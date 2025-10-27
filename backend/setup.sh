#!/bin/bash

# 后端设置脚本 - 编译 Java 代码

echo "=========================================="
echo "Course Selection Backend - Setup"
echo "=========================================="
echo ""

# 检查 MySQL JDBC 驱动
if [ ! -f "mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" ]; then
    echo "✗ MySQL JDBC 驱动未找到"
    echo "  请确保 mysql-connector-j-9.5.0.jar 在 mysql-connector-j-9.5.0 目录中"
    exit 1
fi

echo "✓ MySQL JDBC 驱动已找到"
echo ""
echo "编译 Java 代码..."

# 编译 Java 文件，指定 classpath
javac -cp "mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" java_backend.java

if [ $? -eq 0 ]; then
    echo "✓ 编译成功"
else
    echo "✗ 编译失败"
    exit 1
fi

echo ""
echo "=========================================="
echo "✓ 设置完成！"
echo "=========================================="
echo ""
echo "运行后端服务:"
echo "  ./run.sh"
echo ""

