#!/bin/bash

# 后端运行脚本

echo "=========================================="
echo "Course Selection Backend - Running"
echo "=========================================="
echo ""

# 检查驱动是否存在
if [ ! -f "mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" ]; then
    echo "✗ MySQL JDBC 驱动未找到"
    echo "  请确保 mysql-connector-j-9.5.0.jar 在 mysql-connector-j-9.5.0 目录中"
    exit 1
fi

# 检查是否已编译
if [ ! -f "java_backend.class" ]; then
    echo "✗ Java 代码未编译"
    echo "  请先运行: javac -cp mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar java_backend.java"
    exit 1
fi

echo "启动后端服务..."
echo ""

# 运行 Java 程序，指定 classpath
java -cp ".:mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" java_backend

