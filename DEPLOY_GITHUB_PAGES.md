# 部署到 GitHub Pages 指南

## 🚀 已完成的修改

### 1. 本地存储替代数据库
- ✅ 创建了 `localStorage.js` 模块管理所有数据
- ✅ 使用浏览器 localStorage 存储学生、管理员、课程和选课信息
- ✅ 修改 `api.js` 使用本地存储而非后端 API
- ✅ 保留了所有原有功能（选课、时间冲突检测、审批等）

### 2. 预设数据
系统包含以下初始数据：

**管理员账号：**
- 用户名：`admin`
- 密码：`admin123`

**示例课程：**
- CSC3170 - Database Systems
- CSC3150 - Operating Systems
- CSC3100 - Data Structures
- MAT2040 - Linear Algebra
- STA2001 - Probability and Statistics

### 3. GitHub Pages 配置
- ✅ 配置了 `vite.config.js` 的 base 路径
- ✅ 添加了 GitHub Actions 自动部署工作流
- ✅ 添加了 `deploy` 脚本到 package.json

## 📋 部署步骤

### 方法 1：使用 GitHub Actions（推荐）

1. **推送代码到 GitHub**
   ```bash
   cd /Users/shenxiaodan/Documents/Code/course_selection_123090487
   git add .
   git commit -m "Add GitHub Pages support with localStorage"
   git push origin main
   ```

2. **启用 GitHub Pages**
   - 进入 GitHub 仓库页面
   - 点击 **Settings** → **Pages**
   - Source 选择 **GitHub Actions**
   - 保存

3. **等待部署完成**
   - 查看 **Actions** 标签页
   - 等待工作流运行完成（约 2-3 分钟）
   - 部署成功后会显示网站 URL

4. **访问网站**
   ```
   https://你的用户名.github.io/course_selection_123090487/
   ```

### 方法 2：手动部署

1. **安装依赖**
   ```bash
   cd frontend
   npm install
   npm install gh-pages --save-dev
   ```

2. **修改 vite.config.js 的 base**
   将 `base: '/course_selection_123090487/'` 改为你的仓库名

3. **构建并部署**
   ```bash
   npm run deploy
   ```

4. **配置 GitHub Pages**
   - 进入仓库 Settings → Pages
   - Source 选择 `gh-pages` 分支
   - 保存

## ⚙️ 配置说明

### vite.config.js
```javascript
base: '/course_selection_123090487/'  // 改为你的仓库名
```

如果你的 GitHub 仓库名不是 `course_selection_123090487`，请修改这个值。

### 自定义域名（可选）
如果你有自己的域名：

1. 在 `frontend/public/` 创建 `CNAME` 文件
   ```
   your-domain.com
   ```

2. 在域名 DNS 设置中添加 CNAME 记录：
   ```
   CNAME  →  你的用户名.github.io
   ```

## 💾 数据持久化

**重要提示：**
- 数据存储在浏览器的 localStorage 中
- 清除浏览器缓存会丢失所有数据
- 不同浏览器的数据不共享
- 适合演示和个人使用，不适合多用户生产环境

### 导出/导入数据功能（可选）
如需添加数据导出功能，可以在代码中添加：

```javascript
// 导出数据
export const exportData = () => {
  const data = {
    students: localStorage.getItem('students'),
    courses: localStorage.getItem('courses'),
    applications: localStorage.getItem('course_applications')
  };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'course-data.json';
  a.click();
};

// 导入数据
export const importData = (file) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    const data = JSON.parse(e.target.result);
    localStorage.setItem('students', data.students);
    localStorage.setItem('courses', data.courses);
    localStorage.setItem('course_applications', data.applications);
  };
  reader.readAsText(file);
};
```

## 🧪 本地测试

部署前先本地测试：

```bash
cd frontend
npm install
npm run dev
```

访问 http://localhost:3000 测试所有功能。

## 🔧 故障排除

### 问题 1：404 错误
**解决方案：**
- 检查 `vite.config.js` 中的 `base` 是否与仓库名一致
- 确保 GitHub Pages 设置正确

### 问题 2：页面空白
**解决方案：**
- 打开浏览器开发者工具查看控制台错误
- 检查路由配置是否正确
- 清除浏览器缓存并刷新

### 问题 3：样式丢失
**解决方案：**
- 确保所有资源路径是相对路径
- 检查 base 配置

### 问题 4：数据丢失
**解决方案：**
- localStorage 在清除缓存时会被清空
- 刷新页面会重新初始化默认数据
- 考虑添加数据导出功能

## 🎉 功能特性

### ✅ 保留的功能
- 学生注册和登录
- 管理员登录
- 课程浏览和选课
- 时间冲突检测
- 选课申请审批
- 课程管理（添加/编辑/删除）
- 学生信息更新
- 实时状态更新

### 🆕 新增特性
- 完全离线运行
- 无需后端服务器
- 免费托管在 GitHub Pages
- 快速响应（无网络延迟）

## 📱 移动端支持

网站已支持响应式设计，可在手机、平板上正常使用。

## 🔐 安全说明

⚠️ **注意事项：**
- 密码以明文存储在 localStorage（仅用于演示）
- 不建议在生产环境使用
- 所有数据在浏览器本地，他人无法访问

## 📞 支持

如有问题，请检查：
1. GitHub Actions 运行日志
2. 浏览器开发者工具控制台
3. GitHub Pages 设置页面

---

**开始部署吧！** 🚀
