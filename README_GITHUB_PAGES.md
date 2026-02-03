# 🎓 课程选择系统 - GitHub Pages 版本

> 纯前端实现，无需后端服务器，免费部署到 GitHub Pages

[![Deploy Status](https://img.shields.io/badge/deploy-automated-success)](https://github.com)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

## ✨ 特性

- 🚀 **零配置部署** - 推送代码即可自动部署
- 💾 **本地存储** - 使用浏览器 localStorage，无需数据库
- 📱 **响应式设计** - 完美支持手机、平板、电脑
- ⚡ **快速响应** - 纯前端运行，无网络延迟
- 🔒 **数据隔离** - 每个用户的数据独立存储在本地

## 🎯 功能

### 学生端
- ✅ 注册和登录
- ✅ 浏览所有课程
- ✅ 提交选课申请
- ✅ 查看选课状态（待审批/已批准/已拒绝）
- ✅ 退课功能
- ✅ 时间冲突自动检测
- ✅ 个人信息管理

### 管理员端
- ✅ 管理员登录
- ✅ 课程管理（添加/编辑/删除）
- ✅ 审批选课申请
- ✅ 查看每门课程的选课学生
- ✅ 查看待审批列表
- ✅ 个人信息管理

## 🚀 快速开始

### 在线演示

访问：`https://你的用户名.github.io/course_selection_123090487/`

**默认账号：**
- 管理员：用户名 `admin`，密码 `admin123`
- 学生：需要先注册

### 本地运行

```bash
# 1. 克隆项目
git clone <your-repo-url>
cd course_selection_123090487

# 2. 安装依赖
cd frontend
npm install

# 3. 启动开发服务器
npm run dev

# 4. 访问 http://localhost:3000
```

## 📦 部署到 GitHub Pages

### 方法一：自动部署（推荐）

1. **推送代码到 GitHub**
   ```bash
   git add .
   git commit -m "Deploy to GitHub Pages"
   git push origin main
   ```

2. **启用 GitHub Pages**
   - 进入仓库 Settings → Pages
   - Source 选择 "GitHub Actions"
   - 等待部署完成（约2-3分钟）

3. **访问网站**
   ```
   https://你的用户名.github.io/course_selection_123090487/
   ```

### 方法二：手动部署

```bash
# 运行部署脚本
./deploy.sh
```

或手动执行：

```bash
cd frontend
npm install
npm install gh-pages --save-dev
npm run build
npm run deploy
```

## ⚙️ 配置说明

### 修改仓库名

如果你的 GitHub 仓库名不是 `course_selection_123090487`，需要修改：

**frontend/vite.config.js**
```javascript
export default defineConfig({
  base: '/你的仓库名/',  // 修改这里
  // ...
})
```

### 自定义域名

如果你有自己的域名：

1. 在 `frontend/public/` 创建 `CNAME` 文件
   ```
   your-domain.com
   ```

2. 在域名 DNS 设置中添加 CNAME 记录
   ```
   CNAME  →  你的用户名.github.io
   ```

## 💾 数据说明

### 存储方式
- 所有数据存储在浏览器的 localStorage
- 不同浏览器的数据互不共享
- 清除浏览器缓存会丢失数据

### 初始数据

系统包含以下示例数据：

**课程列表：**
- CSC3170 - Database Systems
- CSC3150 - Operating Systems
- CSC3100 - Data Structures
- MAT2040 - Linear Algebra
- STA2001 - Probability and Statistics

## 🛠️ 技术栈

- **前端框架：** React 18
- **构建工具：** Vite 4
- **路由：** React Router 6
- **样式：** CSS3
- **存储：** localStorage API
- **部署：** GitHub Pages + GitHub Actions

## 📂 项目结构

```
course_selection_123090487/
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # 主应用组件
│   │   ├── api.js            # API 接口（调用 localStorage）
│   │   ├── localStorage.js   # 本地存储管理
│   │   ├── App.css           # 样式文件
│   │   └── main.jsx          # 入口文件
│   ├── index.html
│   ├── package.json
│   └── vite.config.js        # Vite 配置
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Actions 配置
├── deploy.sh                 # 快速部署脚本
└── README.md
```

## 🔧 开发指南

### 添加新功能

1. 修改 `frontend/src/localStorage.js` 添加数据操作
2. 在 `frontend/src/api.js` 中导出新功能
3. 在组件中使用新的 API

### 修改样式

编辑 `frontend/src/App.css`

### 调试

打开浏览器开发者工具：
- Console：查看日志
- Application → Local Storage：查看存储的数据

## ❓ 常见问题

### Q: 页面显示 404
**A:** 检查 `vite.config.js` 中的 `base` 配置是否与仓库名一致

### Q: 数据丢失了
**A:** localStorage 在清除缓存时会被清空，刷新页面会重新初始化默认数据

### Q: 如何重置所有数据
**A:** 打开浏览器开发者工具 → Application → Local Storage → 删除所有条目 → 刷新页面

### Q: 能否多人使用
**A:** 每个用户的数据存在自己的浏览器中，不能共享。如需多人协作，建议使用原版（带后端数据库）

### Q: 如何备份数据
**A:** 打开开发者工具 → Console → 执行：
```javascript
console.log(JSON.stringify({
  students: localStorage.students,
  courses: localStorage.courses,
  applications: localStorage.course_applications
}))
```
复制输出的 JSON，保存为文件

### Q: 如何恢复数据
**A:** 在 Console 执行：
```javascript
const data = { /* 粘贴你的备份数据 */ };
localStorage.students = data.students;
localStorage.courses = data.courses;
localStorage.course_applications = data.applications;
location.reload();
```

## 📸 截图

（可添加应用截图）

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 👨‍💻 作者

CSC3170 Database Systems Project
The Chinese University of Hong Kong, Shenzhen

---

**⭐ 如果这个项目对你有帮助，请给个星标！**

## 🔗 相关链接

- [React 文档](https://react.dev/)
- [Vite 文档](https://vitejs.dev/)
- [GitHub Pages 文档](https://docs.github.com/en/pages)

## 📞 支持

遇到问题？
1. 查看 [常见问题](#❓-常见问题)
2. 查看 GitHub Issues
3. 查看浏览器控制台错误信息
