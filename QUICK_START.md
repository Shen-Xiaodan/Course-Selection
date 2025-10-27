# 快速启动指南

## 前置要求

- Java 17+ (已安装)
- Node.js 和 npm (已安装)
- MySQL 服务器 (已运行)
- MySQL Connector JAR 文件 (已有: `mysql-connector-j-9.5.0.jar`)

## 一键启动

### 方式 1: 使用脚本启动（推荐）

#### macOS/Linux:
```bash
cd /Users/shenxiaodan/Documents/Code/Course_Select
bash start-all.sh
```

#### Windows:
```bash
cd C:\Users\shenxiaodan\Documents\Code\Course_Select
start-all.bat
```

### 方式 2: 手动启动

#### 第 1 步：启动后端服务

打开终端 1，运行：
```bash
cd /Users/shenxiaodan/Documents/Code/Course_Select/backend
bash run.sh
```

**预期输出：**
```
Configuration file loaded successfully from config.properties file.
Database URL: jdbc:mysql://localhost:3307/courseselect?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
Database configuration loaded successfully.
Server started on port 8080
Server is running...
```

#### 第 2 步：启动前端服务

打开终端 2，运行：
```bash
cd /Users/shenxiaodan/Documents/Code/Course_Select/frontend
npm run dev
```

**预期输出：**
```
VITE v4.5.14  ready in XXX ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

## 访问应用

打开浏览器访问：**http://localhost:3000**

## 测试账户

### 学生账户
- 学号：`sxd`
- 密码：`123`

### 管理员账户
- 用户名：`sxd`
- 密码：`123`

## 编译后端（如果修改了代码）

```bash
cd /Users/shenxiaodan/Documents/Code/Course_Select/backend
javac -cp "mysql-connector-j-9.5.0/mysql-connector-j-9.5.0.jar" java_backend.java
```

## 常见问题

### 1. 后端无法启动

**错误：** `Address already in use`

**解决：** 端口 8080 已被占用，修改 `backend/config.properties` 中的 `frontend.port`

### 2. 前端无法连接到后端

**错误：** `CORS error` 或 `Network error`

**解决：** 
- 确保后端在 `http://localhost:8080` 运行
- 检查浏览器控制台的网络标签

### 3. 数据库连接失败

**错误：** `No suitable driver found`

**解决：** 
- 确保 MySQL 服务正在运行
- 检查 `backend/config.properties` 中的数据库配置
- 确保 `mysql-connector-j-9.5.0.jar` 在正确的位置

## 项目结构

```
Course_Select/
├── backend/
│   ├── java_backend.java          # 后端主程序
│   ├── mysql-connector-j-9.5.0/   # MySQL JDBC 驱动
│   ├── config.properties          # 数据库配置
│   ├── run.sh                     # 运行脚本
│   └── setup.sh                   # 设置脚本
├── frontend/
│   ├── src/
│   │   ├── App.jsx                # 主应用组件
│   │   ├── api.js                 # API 调用层
│   │   └── ...
│   ├── package.json               # 依赖配置
│   └── vite.config.js             # Vite 配置
└── QUICK_START.md                 # 本文件
```

## API 端点

后端 API 基础 URL：`http://localhost:8080/api/v1`

| 方法 | 端点 | 功能 |
|------|------|------|
| POST | `/signup` | 学生注册 |
| POST | `/student_login` | 学生登录 |
| POST | `/admin_login` | 管理员登录 |
| GET | `/courses` | 获取所有课程 |
| POST | `/addCourse` | 添加课程 |
| POST | `/editCourse` | 编辑课程 |
| DELETE | `/deleteCourse` | 删除课程 |
| POST | `/addRequest` | 添加选课请求 |
| POST | `/approveRequest` | 批准请求 |
| POST | `/rejectRequest` | 拒绝请求 |

## 停止服务

- **后端：** 在后端终端按 `Ctrl+C`
- **前端：** 在前端终端按 `Ctrl+C`

## 下一步

1. 修改 `backend/config.properties` 配置数据库连接
2. 在前端测试各个功能
3. 根据需要修改代码
4. 部署到生产环境

## 需要帮助？

查看详细文档：`FRONTEND_BACKEND_SETUP.md`

